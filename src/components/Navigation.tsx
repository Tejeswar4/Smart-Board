import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, ZoomIn, ZoomOut, Save } from 'lucide-react';

interface NavigationProps {
  currentIndex: number;
  totalSlides: number;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  onAddBlank: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  strokeWidth: number;
  tool: string;
  layout: 'infinite' | 'slides';
}

export const Navigation: React.FC<NavigationProps> = ({
  currentIndex,
  totalSlides,
  onPrev,
  onNext,
  onJump,
  onAddBlank,
  zoom,
  onZoomIn,
  onZoomOut,
  strokeWidth,
  tool,
  layout
}) => {
  return (
    <motion.footer 
      initial={{ y: 32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-6 immersive-surface flex items-center justify-between px-4 z-20 text-[8px] font-mono font-medium tracking-wider text-zinc-500 border-t border-white/5"
    >
      <div className="flex items-center space-x-6">
        {layout === 'slides' && (
          <div className="flex items-center space-x-3">
            <button
              onClick={onPrev}
              disabled={currentIndex === 0}
              className="text-zinc-500 hover:text-white disabled:opacity-20 transition-all hover:scale-110"
            >
              <ChevronLeft size={14} />
            </button>
            
            <div className="flex items-center space-x-2 tabular-nums bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
              <input
                type="number"
                value={(currentIndex ?? 0) + 1}
                onChange={(e) => onJump(parseInt(e.target.value) - 1)}
                className="w-8 text-center bg-transparent focus:text-white outline-none text-zinc-400 font-bold"
                min={1}
                max={totalSlides}
              />
              <span className="opacity-30">/</span>
              <span className="opacity-50 text-zinc-400">{totalSlides}</span>
            </div>

            <button
              onClick={onNext}
              disabled={currentIndex === totalSlides - 1}
              className="text-zinc-500 hover:text-white disabled:opacity-20 transition-all hover:scale-110"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}

        {/* Removed tool and stroke info */}
      </div>

      <div className="flex items-center space-x-6">
        {layout === 'slides' && (
          <button
            onClick={onAddBlank}
            className="flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/20 group hover:bg-brand-accent transition-all duration-300"
          >
            <div className="w-3.5 h-3.5 rounded bg-brand-accent/20 flex items-center justify-center group-hover:bg-white group-hover:text-brand-accent transition-colors">
              <Plus size={8} />
            </div>
            <span className="uppercase font-bold tracking-widest text-[8px] text-brand-accent group-hover:text-white">Add Slide</span>
          </button>
        )}
      </div>
    </motion.footer>
  );
};
