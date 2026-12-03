import { motion, AnimatePresence } from 'motion/react';
import { Filter } from 'lucide-react';

interface FilterPanelProps {
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
  activeContinent: string;
  setActiveContinent: (continent: string) => void;
}

export const FilterPanel = ({
  showFilters,
  setShowFilters,
  activeContinent,
  setActiveContinent
}: FilterPanelProps) => {
  return (
    <div className="fixed right-3 md:right-6 top-32 md:top-24 z-[1000] flex flex-col items-end gap-3">
      <div className="relative group">
        <button 
          id="filter-toggle-btn"
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2.5 md:p-3 glass rounded-xl md:rounded-2xl shadow-lg transition-all active:scale-95 group ${showFilters ? 'bg-zinc-900' : 'hover:bg-white'}`}
        >
          <Filter size={18} className={`md:w-[20px] md:h-[20px] ${showFilters ? 'text-white' : 'text-zinc-600 group-hover:text-zinc-900'}`} />
        </button>
        <div className="hidden md:block absolute right-14 top-1/2 -translate-y-1/2 px-3 py-2 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[1002] shadow-xl">
          Filter Battles
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="glass rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-2xl border border-black/5 w-56 md:w-64 space-y-4 md:space-y-6"
          >
            <div className="space-y-2 md:space-y-3">
              <label className="text-[9px] md:text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Continent</label>
              <div className="flex flex-col gap-1 max-h-40 md:max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {[
                  { id: 'all', label: 'Global' },
                  { id: 'Africa', label: 'Africa' },
                  { id: 'Antarctica', label: 'Antarctica' },
                  { id: 'Asia', label: 'Asia' },
                  { id: 'Europe', label: 'Europe' },
                  { id: 'North America', label: 'North America' },
                  { id: 'South America', label: 'South America' },
                  { id: 'Oceania', label: 'Oceania' }
                ].map(c => (
                  <button
                    key={c.id}
                    onClick={() => setActiveContinent(c.id)}
                    className={`text-left px-3 py-2 rounded-xl text-xs transition-all ${activeContinent === c.id ? 'bg-zinc-900 text-white font-semibold' : 'text-zinc-500 hover:bg-black/5'}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
