import React from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  FolderOpen, 
  Layout, 
  Maximize2, 
  Clock, 
  Trash2, 
  ChevronRight,
  Monitor,
  Sun,
  Moon
} from 'lucide-react';
import { Board } from '../types';

interface HomeViewProps {
  recentBoards: Board[];
  isDarkMode: boolean;
  onOpenBoard: (id: string) => void;
  onNewBoard: () => void;
  onImportBoard: () => void;
  onDeleteBoard: (id: string) => void;
  onToggleDarkMode: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ 
  recentBoards, 
  isDarkMode,
  onOpenBoard, 
  onNewBoard, 
  onImportBoard, 
  onDeleteBoard,
  onToggleDarkMode
}) => {
  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDarkMode ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-900'} flex flex-col font-sans`}>
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-[10%] -left-[10%] w-[40%] h-[40%] ${isDarkMode ? 'bg-blue-600/10' : 'bg-blue-500/5'} blur-[120px] rounded-full`} />
        <div className={`absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] ${isDarkMode ? 'bg-purple-600/10' : 'bg-purple-500/5'} blur-[120px] rounded-full`} />
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full ${isDarkMode ? 'opacity-[0.03]' : 'opacity-[0.05]'} workspace-dots`} />
      </div>

      <header className="fixed top-0 left-0 w-full p-8 flex justify-end z-20">
        <button 
          onClick={onToggleDarkMode}
          className={`p-3 rounded-2xl border transition-all ${
            isDarkMode 
              ? 'bg-zinc-900/50 border-white/5 text-zinc-400 hover:text-white' 
              : 'bg-zinc-100 border-black/5 text-zinc-500 hover:text-zinc-900'
          }`}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center p-6 sm:p-12 z-10 w-full max-w-7xl mx-auto overflow-y-auto pt-20">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 sm:mb-12"
        >
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[9px] font-mono uppercase tracking-[0.2em] mb-4 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
            <Monitor size={10} />
            <span>Digital Canvas v4.0</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight mb-3">
            Creative <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Workspace</span>
          </h1>
          <p className={`max-w-md mx-auto text-xs sm:text-sm leading-relaxed ${isDarkMode ? 'text-zinc-500' : 'text-zinc-600'}`}>
            Collaborate and iterate on an infinite board or structured slides.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-3xl mb-12 sm:mb-16">
          {/* Action Cards */}
          <motion.button
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            onClick={onNewBoard}
            className={`group relative flex flex-col items-center p-6 sm:p-8 border rounded-3xl transition-all text-center ${
              isDarkMode 
                ? 'bg-zinc-900/40 border-white/5 hover:border-blue-500/40 hover:bg-zinc-900/60' 
                : 'bg-zinc-50 border-black/5 hover:border-blue-500/20 hover:bg-white shadow-sm'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus size={28} />
            </div>
            <h3 className="text-base sm:text-lg font-bold mb-1">New Board</h3>
            <p className={`text-[10px] font-mono uppercase tracking-widest ${isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>Initialize workspace</p>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            onClick={onImportBoard}
            className={`group relative flex flex-col items-center p-6 sm:p-8 border rounded-3xl transition-all text-center ${
              isDarkMode 
                ? 'bg-zinc-900/40 border-white/5 hover:border-purple-500/40 hover:bg-zinc-900/60' 
                : 'bg-zinc-50 border-black/5 hover:border-purple-500/20 hover:bg-white shadow-sm'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <FolderOpen size={28} />
            </div>
            <h3 className="text-base sm:text-lg font-bold mb-1">Open File</h3>
            <p className={`text-[10px] font-mono uppercase tracking-widest ${isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>Import Archive or PDF</p>
          </motion.button>
        </div>

        {/* Recent Section */}
        {recentBoards.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 sm:mt-20 w-full max-w-6xl"
          >
            <div className="flex items-center justify-between mb-6 px-4">
              <div className={`flex items-center space-x-2 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                <Clock size={16} />
                <h2 className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.2em]">Recent Workspace</h2>
              </div>
              <span className={`text-[10px] font-mono uppercase ${isDarkMode ? 'text-zinc-700' : 'text-zinc-300'}`}>{recentBoards.length} UNITS DETECTED</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {recentBoards.map((board, idx) => (
                <div
                  key={board.id}
                  onClick={() => onOpenBoard(board.id)}
                  className={`group relative border rounded-2xl p-5 transition-all cursor-pointer overflow-hidden ${
                    isDarkMode 
                      ? 'bg-zinc-900/60 border-white/5 hover:border-white/10' 
                      : 'bg-zinc-50 border-black/5 hover:border-black/10'
                  }`}
                >
                  {/* Mini Preview/Icon */}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${board.layout === 'infinite' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      {board.layout === 'infinite' ? <Maximize2 size={16} /> : <Layout size={16} />}
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteBoard(board.id);
                      }}
                      className={`opacity-0 group-hover:opacity-100 p-1.5 rounded-md transition-all ${
                        isDarkMode ? 'text-zinc-600 hover:text-red-400 hover:bg-red-400/10' : 'text-zinc-400 hover:text-red-500 hover:bg-red-500/5'
                      }`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <h4 className={`font-bold text-sm transition-colors truncate mb-1 ${isDarkMode ? 'text-zinc-100 group-hover:text-white' : 'text-zinc-800 group-hover:text-zinc-900'}`}>{board.name}</h4>
                  <div className={`flex items-center space-x-2 text-[9px] font-mono uppercase tracking-widest ${isDarkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>
                    <span>{board.slides.length} {board.slides.length === 1 ? 'SLIDE' : 'SLIDES'}</span>
                    <span>•</span>
                    <span>{new Date(board.lastModified).toLocaleDateString()}</span>
                  </div>

                  <div className="absolute bottom-0 right-0 p-3 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all text-blue-500">
                    <ChevronRight size={16} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      <footer className={`p-8 text-center border-t z-10 ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}>
        <p className={`text-[9px] font-mono uppercase tracking-[0.4em] ${isDarkMode ? 'text-zinc-700' : 'text-zinc-300'}`}>Engineered for high performance creative flows • 2026</p>
      </footer>
    </div>
  );
};
