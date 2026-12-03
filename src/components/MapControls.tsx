import { Dot, Flame } from 'lucide-react';

interface MapControlsProps {
  viewMode: 'dots' | 'heat';
  setViewMode: (mode: 'dots' | 'heat') => void;
  totalBattles: number;
}

export const MapControls = ({ 
  viewMode, 
  setViewMode,
  totalBattles
}: MapControlsProps) => {
  return (
    <div className="fixed left-4 md:left-6 top-32 md:top-24 z-[1000] flex flex-col gap-3 md:gap-4">
      <div className="glass rounded-xl md:rounded-2xl shadow-lg px-3 md:px-4 py-2 md:py-3 flex flex-col items-center justify-center border-zinc-200/50 bg-white/90 backdrop-blur-md">
        <span className="text-xl md:text-2xl font-mono font-bold text-zinc-900 leading-none">{totalBattles}</span>
        <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest text-zinc-500 mt-1">Battles</span>
      </div>

      <div className="relative group">
        <button 
          id="view-mode-dots"
          onClick={() => setViewMode('dots')}
          className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center glass rounded-xl md:rounded-2xl shadow-lg transition-all active:scale-95 ${viewMode === 'dots' ? 'bg-zinc-900 border-zinc-700' : 'hover:bg-white'}`}
        >
          <Dot size={18} className={`md:w-[20px] md:h-[20px] ${viewMode === 'dots' ? 'text-white' : 'text-zinc-600'}`} />
        </button>
        <div className="hidden md:block absolute left-14 top-1/2 -translate-y-1/2 px-3 py-2 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[1002] shadow-xl">
          Dot View: Fixed Size
        </div>
      </div>

      <div className="relative group">
        <button 
          id="view-mode-heat"
          onClick={() => setViewMode('heat')}
          className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center glass rounded-xl md:rounded-2xl shadow-lg transition-all active:scale-95 ${viewMode === 'heat' ? 'bg-zinc-900 border-zinc-700' : 'hover:bg-white'}`}
        >
          <Flame size={18} className={`md:w-[20px] md:h-[20px] ${viewMode === 'heat' ? 'text-white' : 'text-zinc-600'}`} />
        </button>
        <div className="hidden md:block absolute left-14 top-1/2 -translate-y-1/2 px-3 py-2 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[1002] shadow-xl">
          Heatmap: Spatial Density
        </div>
      </div>
    </div>
  );
};
