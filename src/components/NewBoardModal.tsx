import React from 'react';
import { motion } from 'motion/react';
import { X, Maximize2, Layout } from 'lucide-react';
import { BoardLayout } from '../types';

interface NewBoardModalProps {
  onClose: () => void;
  onCreate: (name: string, layout: BoardLayout) => void;
}

export const NewBoardModal: React.FC<NewBoardModalProps> = ({ onClose, onCreate }) => {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-md" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-[520px] bg-zinc-950 p-10 rounded-[32px] border border-white/10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] z-10 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-neon-blue to-purple-600" />
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-display font-bold text-white leading-tight">Initialize Workspace</h2>
            <p className="text-xs text-zinc-500 font-mono mt-1 uppercase tracking-widest leading-none">Select Architecture</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-zinc-600 hover:text-white"><X size={20} /></button>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-600 ml-1">Configuration Name</label>
            <input 
              autoFocus
              id="new-board-name"
              className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-sm font-semibold text-white focus:border-neon-blue focus:bg-white/[0.08] outline-none transition-all placeholder:text-zinc-700"
              placeholder="ENTER WORKSPACE ID..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const name = (e.currentTarget as HTMLInputElement).value || 'Untitled Board';
                  onCreate(name, 'slides');
                }
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => {
                const name = (document.getElementById('new-board-name') as HTMLInputElement).value || 'Untitled Board';
                onCreate(name, 'infinite');
              }}
              className="relative flex flex-col items-center p-8 bg-zinc-900/50 border border-white/5 rounded-[24px] hover:border-neon-blue/40 hover:bg-neon-blue/5 transition-all group text-center space-y-4"
            >
              <div className="p-4 bg-neon-blue/10 text-neon-blue rounded-2xl group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,210,255,0.2)] transition-all">
                <Maximize2 size={28} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-200 group-hover:text-white">Board</h3>
                <p className="text-[9px] text-zinc-600 mt-1 uppercase tracking-[0.15em] group-hover:text-neon-blue transition-colors font-mono">Infinite Workspace</p>
              </div>
            </button>

            <button 
              onClick={() => {
                const name = (document.getElementById('new-board-name') as HTMLInputElement).value || 'Untitled Board';
                onCreate(name, 'slides');
              }}
              className="relative flex flex-col items-center p-8 bg-zinc-900/50 border border-white/5 rounded-[24px] hover:border-blue-500/40 hover:bg-blue-500/5 transition-all group text-center space-y-4"
            >
              <div className="p-4 bg-blue-500/10 text-blue-400 rounded-2xl group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all">
                <Layout size={28} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-300 group-hover:text-white">Slides</h3>
                <p className="text-[9px] text-zinc-600 mt-1 uppercase tracking-[0.15em] group-hover:text-blue-400 transition-colors font-mono">Paginated Format</p>
              </div>
            </button>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5">
          <p className="text-[9px] text-center text-zinc-700 font-mono uppercase tracking-[0.3em]">System.initialize(uuid_v4)</p>
        </div>
      </motion.div>
    </div>
  );
};
