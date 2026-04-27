/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Annotation, SlideData, Tool, WhiteboardState, Point, Board, BoardLayout } from './types';
import { UnifiedToolbox } from './components/UnifiedToolbox';
import { CanvasArea } from './components/CanvasArea';
import { Navigation } from './components/Navigation';
import { LayersPanel } from './components/LayersPanel';
import { MiniMap } from './components/MiniMap';
import { TopControls } from './components/TopControls';
import { HomeView } from './components/HomeView';
import { NewBoardModal } from './components/NewBoardModal';
import * as pdfjsLib from 'pdfjs-dist';
import { AdMob } from '@capacitor-community/admob';

// Set up pdfjs worker using a stable CDN (mjs for version 5+)
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import confetti from 'canvas-confetti';
import { adjustColorBrightness } from './utils/colorUtils';
import { Plus, X, Layout, Maximize2, MoreVertical, Trash2, FolderOpen } from 'lucide-react';

const DEFAULT_BOARD = (id: string, name: string, layout: BoardLayout): Board => ({
  id,
  name,
  layout,
  slides: [{ index: 0, type: 'blank', annotations: [] }],
  currentSlideIndex: 0,
  zoom: 1,
  pan: { x: 0, y: 0 },
  createdAt: Date.now(),
  lastModified: Date.now(),
});

const DEFAULT_STATE: WhiteboardState = {
  currentBoardId: 'default-1',
  boards: [DEFAULT_BOARD('default-1', 'My First Board', 'slides')],
  tool: 'pencil',
  color: '#3B82F6',
  brightness: 1,
  strokeWidth: 3,
  eraserWidth: 40,
  isDarkMode: false,
};

const ASPECT_RATIO = 16 / 9;

export default function App() {
  const [view, setView] = useState<'home' | 'canvas'>('home');
  const [state, setState] = useState<WhiteboardState>(() => {
    const saved = localStorage.getItem('whiteboard-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.boards && Array.isArray(parsed.boards)) {
          return { ...DEFAULT_STATE, ...parsed };
        }
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    return DEFAULT_STATE;
  });
  
  const [isNewBoardModalOpen, setIsNewBoardModalOpen] = useState(false);
  const [isBoardListOpen, setIsBoardListOpen] = useState(false);
  const [isLayersOpen, setIsLayersOpen] = useState(false);
  const [isSmartMode, setIsSmartMode] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 1280, height: 720 });
  const [isMiniMapVisible, setIsMiniMapVisible] = useState(false);
  const [redoStack, setRedoStack] = useState<Annotation[]>([]);
  const [pendingImagePos, setPendingImagePos] = useState<Point | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize AdMob on mount
  useEffect(() => {
    const initAdMob = async () => {
      try {
        await AdMob.initialize({
          testingDevices: ['2077ef9a63d2b398840261c8221a0c9b'], // Common test device IDs
          initializeForTesting: true,
        });
      } catch (e) {
        console.warn('AdMob initialization failed (likely browser mode):', e);
      }
    };
    initAdMob();
  }, []);

  const showAdAndExecute = async (callback: () => void) => {
    try {
      // @ts-ignore - Check if running in native environment
      if (!window.Capacitor) {
        console.log('AdMob: Simulator/Browser detected, executing action immediately.');
        callback();
        return;
      }

      const options = {
        adId: 'ca-app-pub-3940256099942544/1033173712', // TEST ID
      };

      await AdMob.prepareInterstitial(options);
      await AdMob.showInterstitial();

      // Listen for dismissal via string events (version 8 style)
      const dismissListener = await AdMob.addListener('interstitialAdDismissed', () => {
        dismissListener.remove();
        callback();
      });

      const failedListener = await AdMob.addListener('interstitialAdFailedToLoad', () => {
        failedListener.remove();
        callback();
      });
      
      const failedToShowListener = await AdMob.addListener('interstitialAdFailedToShow', () => {
        failedToShowListener.remove();
        callback();
      });

    } catch (e) {
      console.error('AdMob Execution Error:', e);
      callback(); // Proceed anyway if anything fails
    }
  };

  const currentBoard = state.boards.find(b => b.id === state.currentBoardId) || state.boards[0];

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('whiteboard-state', JSON.stringify(state));
      } catch (e) {
        console.error("Storage limit exceeded!", e);
        // We only notify if it's a QuotaExceededError and the view is not home
        if (e instanceof Error && e.name === 'QuotaExceededError' && view === 'canvas') {
          alert("Storage limit reached! Your work is too large to save automatically. Please use 'Save Project' from the menu to keep your changes.");
        }
      }
    }, 1000); // Debounce save to 1s
    return () => clearTimeout(timer);
  }, [state, view]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        
        // Auto-adjust board dimensions to fill the container perfectly on all devices
        // This removes "waste space" and ensures the canvas is exactly the same size as the visible area
        setDimensions({ width: clientWidth, height: clientHeight });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentBoard.layout, view]);

  const updateCurrentBoard = useCallback((updates: Partial<Board>) => {
    setState(prev => ({
      ...prev,
      boards: prev.boards.map(b => 
        b.id === prev.currentBoardId ? { ...b, ...updates, lastModified: Date.now() } : b
      )
    }));
  }, []);

  const handleAddAnnotation = (ann: Annotation) => {
    const newSlides = [...currentBoard.slides];
    const current = newSlides[currentBoard.currentSlideIndex];
    if (current) {
      current.annotations = [...current.annotations, ann];
      updateCurrentBoard({ slides: newSlides });
      setRedoStack([]); // Clear redo on new action
    }
  };

  const handleUpdateAnnotation = (id: string, updates: Partial<Annotation>) => {
    const newSlides = [...currentBoard.slides];
    const current = newSlides[currentBoard.currentSlideIndex];
    if (current) {
      current.annotations = current.annotations.map(ann => 
        ann.id === id ? { ...ann, ...updates } : ann
      );
      updateCurrentBoard({ slides: newSlides });
    }
  };

  const handleDeleteAnnotation = (id: string) => {
    const newSlides = [...currentBoard.slides];
    const current = newSlides[currentBoard.currentSlideIndex];
    if (current) {
      current.annotations = current.annotations.filter(ann => ann.id !== id);
      updateCurrentBoard({ slides: newSlides });
    }
  };

  const handleUndo = () => {
    const newSlides = [...currentBoard.slides];
    const current = newSlides[currentBoard.currentSlideIndex];
    if (current && current.annotations.length > 0) {
      const removed = current.annotations[current.annotations.length - 1];
      setRedoStack(prev => [...prev, removed]);
      current.annotations = current.annotations.slice(0, -1);
      updateCurrentBoard({ slides: newSlides });
    }
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextAnn = redoStack[redoStack.length - 1];
    const newSlides = [...currentBoard.slides];
    const current = newSlides[currentBoard.currentSlideIndex];
    if (current) {
      current.annotations = [...current.annotations, nextAnn];
      setRedoStack(prev => prev.slice(0, -1));
      updateCurrentBoard({ slides: newSlides });
    }
  };

  const handleReorderAnnotation = (id: string, direction: 'up' | 'down') => {
    const newSlides = [...currentBoard.slides];
    const current = newSlides[currentBoard.currentSlideIndex];
    if (current) {
      const idx = current.annotations.findIndex(a => a.id === id);
      if (idx === -1) return;
      
      const newAnns = [...current.annotations];
      if (direction === 'up' && idx < newAnns.length - 1) {
        [newAnns[idx], newAnns[idx + 1]] = [newAnns[idx + 1], newAnns[idx]];
      } else if (direction === 'down' && idx > 0) {
        [newAnns[idx], newAnns[idx - 1]] = [newAnns[idx - 1], newAnns[idx]];
      }
      current.annotations = newAnns;
      updateCurrentBoard({ slides: newSlides });
    }
  };

  const handleAddBlankPage = () => {
    if (currentBoard.layout === 'infinite') return;
    const newSlides = [...currentBoard.slides];
    newSlides.splice(currentBoard.currentSlideIndex + 1, 0, {
      index: newSlides.length,
      type: 'blank',
      annotations: [],
    });
    updateCurrentBoard({ 
      slides: newSlides, 
      currentSlideIndex: currentBoard.currentSlideIndex + 1 
    });
  };

  const createNewBoard = (name: string, layout: BoardLayout) => {
    const id = `board-${Date.now()}`;
    const newBoard = DEFAULT_BOARD(id, name, layout);
    setState(prev => ({
      ...prev,
      boards: [newBoard, ...prev.boards],
      currentBoardId: id
    }));
    setIsNewBoardModalOpen(false);
    setView('canvas');
    confetti();
  };

  const deleteBoard = (id: string) => {
    if (state.boards.length <= 1) return;
    setState(prev => {
      const remainingBoards = prev.boards.filter(b => b.id !== id);
      return {
        ...prev,
        boards: remainingBoards,
        currentBoardId: id === prev.currentBoardId ? remainingBoards[0].id : prev.currentBoardId
      };
    });
  };

  const handleImageUpload = (file: File, position?: Point) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const id = `img-${Date.now()}`;
        const annotation: Annotation = {
          id,
          type: 'image',
          points: [position || { x: 50, y: 50 }], // Use click position or default
          color: '#000000',
          width: 0,
          opacity: 1,
          imageSrc: src,
          imageDimensions: { width: img.width / 4, height: img.height / 4 }
        };
        handleAddAnnotation(annotation);
        setPendingImagePos(null);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const triggerImageUpload = (pos?: Point) => {
    setPendingImagePos(pos || null);
    fileInputRef.current?.click();
  };

  const exportPDF = async () => {
    showAdAndExecute(async () => {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [dimensions.width, dimensions.height]
      });

      const whiteboardElement = containerRef.current;
      if (!whiteboardElement) return;

      try {
        alert('Starting high-quality export. Please wait...');

        for (let i = 0; i < currentBoard.slides.length; i++) {
          if (i > 0) doc.addPage();
          updateCurrentBoard({ currentSlideIndex: i });
          await new Promise(resolve => setTimeout(resolve, 300));

          const canvas = await html2canvas(whiteboardElement, {
            scale: 2,
            useCORS: true,
            backgroundColor: currentBoard.layout === 'slides' 
              ? (currentBoard.slides[i].backgroundColor || (state.isDarkMode ? '#0f172a' : '#ffffff'))
              : (currentBoard.backgroundColor || (state.isDarkMode ? '#0f172a' : '#ffffff'))
          });
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          doc.addImage(imgData, 'JPEG', 0, 0, dimensions.width, dimensions.height);
        }
        
        doc.save(`${currentBoard.name}-annotated.pdf`);
        confetti();
      } catch (err) {
        console.error("PDF Export failed", err);
        alert("Failed to export PDF. This can happen with very large boards or cross-origin images.");
      }
    });
  };
  
  const handleSaveBoard = () => {
    showAdAndExecute(() => {
      const data = JSON.stringify(currentBoard, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentBoard.name}.json`;
      link.click();
      URL.revokeObjectURL(url);
    });
  };

  const handleSaveProject = () => {
    showAdAndExecute(() => {
      try {
        const dataStr = JSON.stringify(state, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `whiteboard-project-${new Date().toISOString().slice(0, 10)}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        confetti();
      } catch (err) {
        console.error("Failed to save project", err);
        alert("Failed to export project file.");
      }
    });
  };

  const handleOpenBoard = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        
        if (parsed.boards && Array.isArray(parsed.boards)) {
          setState(prev => ({ ...prev, ...parsed }));
          setView('canvas');
          confetti();
        } else if (parsed.id && parsed.slides) {
          const newBoard: Board = {
            ...parsed,
            id: `board-${Date.now()}`,
            createdAt: Date.now(),
            lastModified: Date.now()
          };
          setState(prev => ({
            ...prev,
            boards: [newBoard, ...prev.boards],
            currentBoardId: newBoard.id
          }));
          setView('canvas');
          confetti();
        } else {
          throw new Error('Invalid format');
        }
      } catch (err) {
        console.error("Failed to parse board file", err);
        alert("Failed to open file. Please make sure it's a valid whiteboard project or board JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const handlePdfUpload = async (file: File) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const slides: SlideData[] = [];
      const boardName = file.name.replace(/\.pdf$/i, '') || 'Imported PDF';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 }); // High resolution
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({ 
            canvasContext: context, 
            viewport,
            canvas: canvas
          }).promise;
          const imageSrc = canvas.toDataURL('image/png');
          
          slides.push({
            index: i - 1,
            type: 'slide',
            annotations: [{
              id: `pdf-page-${i}-${Date.now()}`,
              type: 'image',
              points: [{ x: 0, y: 0 }],
              color: '#000',
              width: 1,
              opacity: 1,
              imageSrc: imageSrc,
              imageDimensions: { width: viewport.width, height: viewport.height }
            }],
            backgroundColor: '#ffffff'
          });
        }
      }

      const newBoard: Board = {
        id: `board-pdf-${Date.now()}`,
        name: boardName,
        layout: 'slides', // Default to slides for PDFs
        slides: slides,
        currentSlideIndex: 0,
        zoom: 1,
        pan: { x: 0, y: 0 },
        createdAt: Date.now(),
        lastModified: Date.now()
      };

      setState(prev => ({
        ...prev,
        boards: [newBoard, ...prev.boards],
        currentBoardId: newBoard.id
      }));
      setView('canvas');
      confetti();
    } catch (err) {
      console.error("Failed to process PDF", err);
      alert("Failed to process PDF file.");
    }
  };

  const handleSelectBgColor = (color: string) => {
    if (currentBoard.layout === 'slides') {
      const newSlides = [...currentBoard.slides];
      const current = newSlides[currentBoard.currentSlideIndex];
      if (current) {
        current.backgroundColor = color;
        updateCurrentBoard({ slides: newSlides });
      }
    } else {
      updateCurrentBoard({ backgroundColor: color });
    }
  };

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (currentBoard.layout === 'slides') return;
    
    if (e.ctrlKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      updateCurrentBoard({ zoom: Math.max(0.1, currentBoard.zoom + delta) });
    } else {
      updateCurrentBoard({
        pan: { x: currentBoard.pan.x - e.deltaX, y: currentBoard.pan.y - e.deltaY }
      });
    }
  }, [currentBoard]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (currentBoard.layout === 'slides') return;

    if (e.buttons === 4 || (e.buttons === 1 && e.altKey)) {
      updateCurrentBoard({
        pan: { x: currentBoard.pan.x + e.movementX, y: currentBoard.pan.y + e.movementY }
      });
    }
  }, [currentBoard]);

  // Touch Navigation for Mobile/Tablet
  const touchState = useRef<{ lastDist: number; lastCenter: Point | null }>({ lastDist: 0, lastCenter: null });

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (currentBoard.layout === 'slides' || e.touches.length < 2) return;
    
    // Pinch to Zoom & Two-finger Pan
    const t1 = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    const t2 = { x: e.touches[1].clientX, y: e.touches[1].clientY };
    
    const dist = Math.sqrt(Math.pow(t2.x - t1.x, 2) + Math.pow(t2.y - t1.y, 2));
    const center = { x: (t1.x + t2.x) / 2, y: (t1.y + t2.y) / 2 };
    
    if (touchState.current.lastDist > 0) {
      const zoomDelta = (dist - touchState.current.lastDist) * 0.01;
      const panDelta = touchState.current.lastCenter 
        ? { x: center.x - touchState.current.lastCenter.x, y: center.y - touchState.current.lastCenter.y }
        : { x: 0, y: 0 };
        
      updateCurrentBoard({ 
        zoom: Math.max(0.1, currentBoard.zoom + zoomDelta),
        pan: { x: currentBoard.pan.x + panDelta.x, y: currentBoard.pan.y + panDelta.y }
      });
    }
    
    touchState.current = { lastDist: dist, lastCenter: center };
  }, [currentBoard]);

  const handleTouchEnd = () => {
    touchState.current = { lastDist: 0, lastCenter: null };
  };

  const currentSlide = currentBoard?.slides?.[currentBoard.currentSlideIndex] || currentBoard?.slides?.[0];

  useEffect(() => {
    setRedoStack([]); // Reset redo on slide/board change
  }, [state.currentBoardId, currentBoard.currentSlideIndex]);

  if (view === 'home') {
    return (
      <>
        <HomeView 
          recentBoards={state.boards}
          isDarkMode={state.isDarkMode}
          onOpenBoard={(id) => {
            setState(prev => ({ ...prev, currentBoardId: id }));
            setView('canvas');
          }}
          onNewBoard={() => setIsNewBoardModalOpen(true)}
          onImportBoard={() => triggerImageUpload()} 
          onDeleteBoard={deleteBoard}
          onToggleDarkMode={() => setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }))}
        />
        
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".json,image/*,.pdf" 
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              if (file.name.endsWith('.json')) {
                handleOpenBoard(file);
              } else if (file.name.endsWith('.pdf')) {
                handlePdfUpload(file);
              } else {
                handleImageUpload(file, pendingImagePos || undefined);
              }
            }
            e.target.value = ''; 
          }}
        />

        <AnimatePresence>
          {isNewBoardModalOpen && (
            <NewBoardModal 
              onClose={() => setIsNewBoardModalOpen(false)} 
              onCreate={createNewBoard} 
            />
          )}
        </AnimatePresence>
      </>
    );
  }

  const adjustedColor = adjustColorBrightness(state.color, state.brightness);

  return (
    <div 
      className={`flex flex-col h-screen overflow-hidden ${state.isDarkMode ? 'dark bg-slate-900 text-white' : 'bg-white text-slate-900'}`}
      onWheel={handleWheel}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <TopControls 
        canUndo={(currentSlide?.annotations?.length || 0) > 0}
        canRedo={redoStack.length > 0}
        zoom={currentBoard.zoom}
        isDarkMode={state.isDarkMode}
        layout={currentBoard.layout}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onZoomIn={() => {
          if (currentBoard.layout === 'infinite') {
            updateCurrentBoard({ zoom: currentBoard.zoom + 0.1 });
          }
        }}
        onZoomOut={() => {
          if (currentBoard.layout === 'infinite') {
            updateCurrentBoard({ zoom: Math.max(0.1, currentBoard.zoom - 0.1) });
          }
        }}
        onNewBoard={() => setIsNewBoardModalOpen(true)}
        onAddSlide={handleAddBlankPage}
        onExport={exportPDF}
        onSaveProject={handleSaveProject}
        onToggleDarkMode={() => setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }))}
        onGoHome={() => setView('home')}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <UnifiedToolbox
          currentTool={state.tool}
          currentColor={state.color}
          strokeWidth={state.strokeWidth}
          eraserWidth={state.eraserWidth}
          brightness={state.brightness}
          isSmartMode={isSmartMode}
          canUndo={(currentSlide?.annotations?.length || 0) > 0}
          canRedo={redoStack.length > 0}
          currentBgColor={currentBoard.layout === 'slides' ? (currentSlide?.backgroundColor || '#ffffff') : (currentBoard.backgroundColor || '#ffffff')}
          isDarkMode={state.isDarkMode}
          showRadar={isMiniMapVisible}
          isLayersOpen={isLayersOpen}
          
          onSelectTool={(tool) => setState(prev => ({ ...prev, tool }))}
          onSelectColor={(color) => setState(prev => ({ ...prev, color }))}
          onSelectWidth={(width) => setState(prev => ({ ...prev, strokeWidth: width }))}
          onSelectEraserWidth={(width) => setState(prev => ({ ...prev, eraserWidth: width }))}
          onSelectBrightness={(brightness) => setState(prev => ({ ...prev, brightness }))}
          onToggleSmartMode={() => setIsSmartMode(prev => !prev)}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onToggleRadar={() => setIsMiniMapVisible(prev => !prev)}
          onSelectBgColor={handleSelectBgColor}
          onNewBoard={() => setIsNewBoardModalOpen(true)}
          onAddSlide={handleAddBlankPage}
          onExport={exportPDF}
          onImageUpload={() => triggerImageUpload()}
          onToggleDarkMode={() => setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }))}
          onToggleLayers={() => setIsLayersOpen(prev => !prev)}
        />
        
        <main 
          ref={containerRef} 
          className="flex-1 relative workspace-dots overflow-hidden transition-colors duration-500"
          style={{ 
            backgroundColor: currentBoard.layout === 'infinite' 
              ? (currentBoard.backgroundColor || (state.isDarkMode ? '#0f172a' : '#ffffff'))
              : '#18181b' // zinc-900
          }}
        >
          <div 
               id="whiteboard-container"
               className="w-full h-full overflow-hidden relative"
               style={{ 
                 backgroundColor: 'transparent'
               }}>
            <CanvasArea
              tool={state.tool}
              color={adjustedColor}
              strokeWidth={state.strokeWidth}
              annotations={currentSlide?.annotations || []}
              onAddAnnotation={handleAddAnnotation}
              onUpdateAnnotation={handleUpdateAnnotation}
              width={dimensions.width}
              height={dimensions.height}
              zoom={currentBoard.layout === 'slides' ? 1 : currentBoard.zoom}
              pan={currentBoard.layout === 'slides' ? { x: 0, y: 0 } : currentBoard.pan}
              isDarkMode={state.isDarkMode}
              backgroundColor={currentBoard.layout === 'slides' ? currentSlide?.backgroundColor : currentBoard.backgroundColor}
              onDeleteAnnotation={handleDeleteAnnotation}
              onImageClick={(pos) => triggerImageUpload(pos)}
              selectedId={selectedId}
              onSelectId={setSelectedId}
              isSmartMode={isSmartMode}
            />
          </div>
        </main>

        <AnimatePresence>
          {isLayersOpen && (
            <LayersPanel 
              annotations={currentSlide?.annotations || []}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onDelete={handleDeleteAnnotation}
              onReorder={handleReorderAnnotation}
            />
          )}
        </AnimatePresence>

        {isMiniMapVisible && currentBoard.layout === 'infinite' && (
          <MiniMap 
            annotations={currentSlide?.annotations || []}
            width={containerRef.current?.clientWidth || 800}
            height={containerRef.current?.clientHeight || 600}
            zoom={currentBoard.zoom}
            pan={currentBoard.pan}
            isDarkMode={state.isDarkMode}
            onNavigate={(pos) => updateCurrentBoard({ pan: pos })}
          />
        )}
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImageUpload(file, pendingImagePos || undefined);
          e.target.value = ''; // Reset for same file re-upload
        }}
      />

      <Navigation 
        currentIndex={currentBoard.currentSlideIndex}
        totalSlides={currentBoard.slides.length}
        onPrev={() => updateCurrentBoard({ currentSlideIndex: Math.max(0, currentBoard.currentSlideIndex - 1) })}
        onNext={() => updateCurrentBoard({ currentSlideIndex: Math.min(currentBoard.slides.length - 1, currentBoard.currentSlideIndex + 1) })}
        onJump={(index) => updateCurrentBoard({ currentSlideIndex: Math.min(currentBoard.slides.length - 1, Math.max(0, index)) })}
        onAddBlank={handleAddBlankPage}
        zoom={currentBoard.zoom}
        onZoomIn={() => {
          if (currentBoard.layout === 'infinite') {
            updateCurrentBoard({ zoom: currentBoard.zoom + 0.1 });
          }
        }}
        onZoomOut={() => {
          if (currentBoard.layout === 'infinite') {
            updateCurrentBoard({ zoom: Math.max(0.1, currentBoard.zoom - 0.1) });
          }
        }}
        strokeWidth={state.strokeWidth}
        tool={state.tool}
        layout={currentBoard.layout}
      />

      {/* New Board Modal */}
      <AnimatePresence>
        {isNewBoardModalOpen && (
          <NewBoardModal 
            onClose={() => setIsNewBoardModalOpen(false)} 
            onCreate={createNewBoard} 
          />
        )}
      </AnimatePresence>

      {/* Board List Sidebar/Drawer */}
      <AnimatePresence>
        {isBoardListOpen && (
          <div className="fixed inset-0 z-[1000] flex">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 bg-black/60 backdrop-blur-sm" 
              onClick={() => setIsBoardListOpen(false)} 
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-80 bg-zinc-950 border-l border-white/5 p-8 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <FolderOpen size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg font-display font-bold text-white leading-none">Workspace</h2>
                    <p className="text-[10px] text-zinc-600 font-mono mt-1 uppercase tracking-widest">Active Boards</p>
                  </div>
                </div>
                <button onClick={() => setIsBoardListOpen(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors text-zinc-500 hover:text-white"><X size={20} /></button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {state.boards.map(board => (
                  <div 
                    key={board.id}
                    onClick={() => {
                      setState(prev => ({ ...prev, currentBoardId: board.id }));
                      setIsBoardListOpen(false);
                    }}
                    className={`group relative p-4 rounded-xl border transition-all cursor-pointer ${
                      board.id === state.currentBoardId 
                        ? 'bg-blue-500/10 border-blue-500/30' 
                        : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          {board.id === state.currentBoardId && (
                            <div className="w-1 h-1 rounded-full bg-blue-500 shadow-[0_0_5px_#3b82f6]" />
                          )}
                          <h3 className={`text-sm font-bold ${board.id === state.currentBoardId ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`}>{board.name}</h3>
                        </div>
                        <div className="flex items-center space-x-3 text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
                          <span className="flex items-center space-x-1">
                            {board.layout === 'infinite' ? <Maximize2 size={10} /> : <Layout size={10} />}
                            <span>{board.layout}</span>
                          </span>
                          <span>•</span>
                          <span>{board.slides.length} Pages</span>
                        </div>
                      </div>
                      
                      {state.boards.length > 1 && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteBoard(board.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-2 text-zinc-600 hover:text-red-500 transition-all rounded-lg hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => {
                  setIsBoardListOpen(false);
                  setIsNewBoardModalOpen(true);
                }}
                className="mt-6 flex items-center justify-center space-x-2 w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-xs transition-all border border-white/5 border-dashed"
              >
                <Plus size={16} />
                <span>Create New Board</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
