import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Undo2, 
  Redo2, 
  MoreVertical, 
  ZoomIn, 
  ZoomOut, 
  FilePlus, 
  Presentation, 
  Download, 
  Sun, 
  Moon,
  Home,
  Save
} from 'lucide-react';

interface TopControlsProps {
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  isDarkMode: boolean;
  layout: 'infinite' | 'slides';

  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onNewBoard: () => void;
  onAddSlide: () => void;
  onExport: () => void;
  onSaveProject: () => void;
  onToggleDarkMode: () => void;
  onGoHome: () => void;
}

export const TopControls: React.FC<TopControlsProps> = (props) => {
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="fixed top-4 right-4 z-[1000] flex items-center space-x-2">
      {/* Home Button */}
      <button 
        onClick={props.onGoHome}
        className="p-2 rounded-xl bg-zinc-950/80 backdrop-blur-xl border border-white/10 text-zinc-400 hover:text-white transition-all active:scale-95 shadow-2xl"
        title="Go to Home"
      >
        <Home size={16} />
      </button>

      {/* Zoom Controls */}
      {props.layout === 'infinite' && (
        <div className="flex items-center bg-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl">
          <button 
            onClick={props.onZoomOut}
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-all active:scale-95"
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
          <div className="min-w-[32px] text-center">
            <span className="text-[9px] font-mono font-bold text-zinc-400 tabular-nums">
              {Math.round(props.zoom * 100)}%
            </span>
          </div>
          <button 
            onClick={props.onZoomIn}
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-all active:scale-95"
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>
        </div>
      )}

      {/* Undo/Redo/More */}
      <div className="flex items-center bg-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-xl p-0.5 shadow-2xl">
        <button 
          onClick={props.onUndo} 
          disabled={!props.canUndo}
          className={`p-2 rounded-lg transition-all ${props.canUndo ? 'text-zinc-300 hover:bg-white/10 active:scale-90 hover:text-white' : 'text-zinc-800 cursor-not-allowed'}`}
          title="Undo"
        >
          <Undo2 size={16} />
        </button>
        <button 
          onClick={props.onRedo} 
          disabled={!props.canRedo}
          className={`p-2 rounded-lg transition-all ${props.canRedo ? 'text-zinc-300 hover:bg-white/10 active:scale-90 hover:text-white' : 'text-zinc-800 cursor-not-allowed'}`}
          title="Redo"
        >
          <Redo2 size={16} />
        </button>
        <div className="w-px h-5 bg-white/10 mx-1" />
        <div className="relative">
          <button 
            onClick={() => setShowMore(!showMore)}
            className={`p-2 rounded-lg transition-all ${showMore ? 'bg-brand-accent text-white' : 'text-zinc-400 hover:bg-white/10 hover:text-white'}`}
          >
            <MoreVertical size={18} />
          </button>
          <AnimatePresence>
            {showMore && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full right-0 mt-3 w-48 hardware-card p-2 flex flex-col space-y-1 shadow-2xl border border-white/10"
              >
                <MenuOption icon={FilePlus} label="New Board" onClick={() => { props.onNewBoard(); setShowMore(false); }} />
                <MenuOption icon={Home} label="Dashboard" onClick={() => { props.onGoHome(); setShowMore(false); }} />
                <div className="h-px bg-white/10 my-1" />
                <MenuOption icon={Download} label="Export PDF" onClick={() => { props.onExport(); setShowMore(false); }} />
                <MenuOption icon={Save} label="Save Project" onClick={() => { props.onSaveProject(); setShowMore(false); }} />
                <MenuOption 
                  icon={props.isDarkMode ? Sun : Moon} 
                  label={props.isDarkMode ? "Light Mode" : "Dark Mode"} 
                  onClick={() => { props.onToggleDarkMode(); setShowMore(false); }} 
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const MenuOption: React.FC<{ icon: any; label: string; onClick: () => void }> = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center space-x-3 w-full px-3 py-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-all text-xs font-medium"
  >
    <Icon size={14} />
    <span>{label}</span>
  </button>
);
