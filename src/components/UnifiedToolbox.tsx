import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  X, 
  Pencil, 
  Eraser, 
  Highlighter, 
  Palette, 
  Pipette, 
  Square, 
  Circle, 
  ArrowUpRight, 
  Minus, 
  Image as ImageIcon, 
  Sparkles, 
  Undo2, 
  Redo2, 
  MoreVertical, 
  Download, 
  FilePlus, 
  Presentation, 
  Radar,
  MousePointer2,
  Layers,
  Sun,
  Moon
} from 'lucide-react';
import { Tool } from '../types';

interface UnifiedToolboxProps {
  currentTool: Tool;
  currentColor: string;
  strokeWidth: number;
  eraserWidth: number;
  brightness: number;
  isSmartMode: boolean;
  canUndo: boolean;
  canRedo: boolean;
  currentBgColor: string;
  isDarkMode: boolean;
  showRadar: boolean;
  
  onSelectTool: (tool: Tool) => void;
  onSelectColor: (color: string) => void;
  onSelectWidth: (width: number) => void;
  onSelectEraserWidth: (width: number) => void;
  onSelectBrightness: (brightness: number) => void;
  onToggleSmartMode: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleRadar: () => void;
  onSelectBgColor: (color: string) => void;
  onNewBoard: () => void;
  onAddSlide: () => void;
  onExport: () => void;
  onImageUpload: () => void;
  onToggleDarkMode: () => void;
  onToggleLayers: () => void;
  isLayersOpen: boolean;
}

const COLORS = ['#000000', '#EF4444', '#22C55E', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899'];
const BG_COLORS = ['#FFFFFF', '#F8FAFC', '#F1F5F9', '#E2E8F0', '#0F172A', '#1E293B', '#334155'];

export const UnifiedToolbox: React.FC<UnifiedToolboxProps> = (props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showShapes, setShowShapes] = useState(false);
  const [showMore, setShowMore] = useState(false);
  
  const colorInputRef = useRef<HTMLInputElement>(null);
  const bgColorInputRef = useRef<HTMLInputElement>(null);

  const toggleToolbox = () => setIsOpen(!isOpen);

  return (
    <div className="fixed right-6 bottom-12 z-[1000] flex flex-row-reverse items-center">
      {/* Plus Button */}
      <motion.button
        id="main-plus-button"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleToolbox}
        className={`w-12 h-12 rounded-full flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.4)] z-50 transition-all duration-500 overflow-hidden ${
          isOpen ? 'bg-zinc-100 text-zinc-950' : 'bg-brand-accent text-white hover:shadow-[0_0_30px_rgba(59,130,246,0.3)]'
        }`}
      >
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <Plus size={20} strokeWidth={2.5} />
        </motion.div>
      </motion.button>

      {/* Expanded Tools */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20, y: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20, y: 20 }}
            className="absolute right-14 bottom-0 flex items-center pointer-events-none"
          >
            <div className="flex items-center space-x-4 pointer-events-auto pr-6 pl-8 max-w-[80vw] overflow-x-auto overflow-y-hidden custom-scrollbar snap-x py-4 shadow-[-20px_0_40px_-20px_black]">
              {/* Group 1: Drawing & Style */}
              <ToolGroup title="Pencil & Eraser" className="w-[180px] flex-shrink-0 snap-center">
                <div className="flex justify-center space-x-2 mb-4">
                  <ToolButton 
                    active={props.currentTool === 'pencil'} 
                    onClick={() => props.onSelectTool('pencil')} 
                    icon={Pencil} 
                    label="Pencil" 
                  />
                  <ToolButton 
                    active={props.currentTool === 'eraser'} 
                    onClick={() => props.onSelectTool('eraser')} 
                    icon={Eraser} 
                    label="Eraser" 
                  />
                  <ToolButton 
                    active={props.currentTool === 'highlighter'} 
                    onClick={() => props.onSelectTool('highlighter')} 
                    icon={Highlighter} 
                    label="Highlight" 
                  />
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="grid grid-cols-4 gap-1 flex-shrink-0">
                      {COLORS.slice(0, 4).map(c => (
                        <ColorSwatch key={c} color={c} active={props.currentColor === c} onClick={() => props.onSelectColor(c)} />
                      ))}
                      <input type="color" ref={colorInputRef} className="hidden" value={props.currentColor} onChange={e => props.onSelectColor(e.target.value)} />
                      <button 
                        onClick={() => colorInputRef.current?.click()} 
                        className="w-4 h-4 rounded-full border border-white/20 flex items-center justify-center bg-zinc-800"
                        title="Custom Ink"
                      >
                        <Pipette size={8} />
                      </button>
                    </div>
                    <div className="flex-1 flex flex-col">
                      <input 
                        type="range" min="1" max="100" value={props.strokeWidth} 
                        onChange={e => props.onSelectWidth(parseInt(e.target.value))}
                        className="w-full accent-brand-accent h-1"
                      />
                      <span className="text-[8px] font-mono text-zinc-500 mt-1 text-right">Size: {props.strokeWidth}px</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 pt-1 border-t border-white/5">
                    <Eraser size={10} className="text-zinc-500 flex-shrink-0" />
                    <div className="flex-1 flex flex-col">
                      <input 
                        type="range" min="5" max="250" value={props.eraserWidth} 
                        onChange={e => props.onSelectEraserWidth(parseInt(e.target.value))}
                        className="w-full accent-orange-500 h-1"
                      />
                      <span className="text-[8px] font-mono text-zinc-500 mt-1 text-right">Eraser: {props.eraserWidth}px</span>
                    </div>
                  </div>
                </div>
              </ToolGroup>

              {/* Group 2: Background Group */}
              <ToolGroup title="Canvas" className="w-[100px] flex-shrink-0 snap-center">
                <div className="grid grid-cols-3 gap-2 justify-items-center">
                  {BG_COLORS.slice(0, 5).map(c => (
                    <ColorSwatch key={c} color={c} active={props.currentBgColor === c} onClick={() => props.onSelectBgColor(c)} />
                  ))}
                  <input type="color" ref={bgColorInputRef} className="hidden" value={props.currentBgColor} onChange={e => props.onSelectBgColor(e.target.value)} />
                  <button onClick={() => bgColorInputRef.current?.click()} className="w-5 h-5 rounded-full border border-white/20 flex items-center justify-center bg-zinc-800">
                    <Pipette size={10} />
                  </button>
                </div>
              </ToolGroup>

              {/* Group 3: Assets, Shapes & AI */}
              <ToolGroup title="Tools & AI" className="w-[180px] flex-shrink-0 snap-center">
                <div className="flex justify-center space-x-2 mb-4">
                  <ToolButton 
                    active={props.currentTool === 'pointer'} 
                    onClick={() => props.onSelectTool('pointer')} 
                    icon={MousePointer2} 
                    label="Select" 
                  />
                  <ToolButton active={false} onClick={props.onImageUpload} icon={ImageIcon} label="Add Image" />
                  <ToolButton active={props.isSmartMode} onClick={props.onToggleSmartMode} icon={Sparkles} label="AI Mode" className={props.isSmartMode ? 'text-orange-500 bg-orange-500/10' : ''} />
                  <div className="relative">
                    <ToolButton active={showShapes} onClick={() => setShowShapes(!showShapes)} icon={Square} label="Shapes" />
                    <AnimatePresence>
                      {showShapes && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 p-2 hardware-card grid grid-cols-2 gap-1 border border-white/10"
                        >
                          {[
                            { id: 'rect', icon: Square },
                            { id: 'circle', icon: Circle },
                            { id: 'arrow', icon: ArrowUpRight },
                            { id: 'line', icon: Minus }
                          ].map((s: any) => (
                            <button 
                              key={s.id} 
                              onClick={() => { props.onSelectTool(s.id); setShowShapes(false); }}
                              className={`p-2 rounded-lg hover:bg-white/10 ${props.currentTool === s.id ? 'text-brand-accent bg-white/5' : 'text-zinc-500'}`}
                            >
                              <s.icon size={16} />
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                
                <div className="flex items-center justify-center space-x-3 pt-2 border-t border-white/5">
                  <ToolButton active={props.showRadar} onClick={props.onToggleRadar} icon={Radar} label="Radar" className="transform scale-90" />
                  <ToolButton active={props.isLayersOpen} onClick={props.onToggleLayers} icon={Layers} label="Layers" className="transform scale-90" />
                </div>
              </ToolGroup>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ToolGroup: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={`p-3 hardware-card min-w-[110px] ${className}`}>
    <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest mb-2 text-center">{title}</div>
    {children}
  </div>
);

const ToolButton: React.FC<{ active: boolean; onClick: () => void; icon: any; label: string; className?: string }> = ({ active, onClick, icon: Icon, label, className }) => (
  <button
    onClick={onClick}
    className={`w-9 h-9 flex flex-col items-center justify-center rounded-xl transition-all relative ${
      active ? 'bg-brand-accent text-white shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
    } ${className}`}
    title={label}
  >
    <Icon size={18} />
  </button>
);

const ColorSwatch: React.FC<{ color: string; active: boolean; onClick: () => void }> = ({ color, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-4 h-4 rounded-full border border-white/10 transition-all ${active ? 'ring-2 ring-white/50 ring-offset-2 ring-offset-zinc-900 scale-110' : 'hover:scale-110'}`}
    style={{ backgroundColor: color }}
  />
);

const MenuOption: React.FC<{ icon: any; label: string; onClick: () => void }> = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center space-x-3 w-full px-3 py-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-all text-xs font-medium"
  >
    <Icon size={14} />
    <span>{label}</span>
  </button>
);
