import { Search as SearchIcon, X } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Battle } from '../data/battles';
import { motion, AnimatePresence } from 'motion/react';
import { trackEvent } from '../utils/analytics';

interface SearchBarProps {
  battles: Battle[];
  onSelectBattle: (battle: Battle) => void;
}

export const SearchBar = ({ battles, onSelectBattle }: SearchBarProps) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return battles
      .filter(b => b.name.toLowerCase().includes(q) || b.war.toLowerCase().includes(q))
      .slice(0, 5);
  }, [query, battles]);

  return (
    <div className="absolute top-3 md:top-4 left-1/2 -translate-x-1/2 w-[calc(100%-130px)] md:w-[90%] max-w-md z-[1002]">
      <div className={`relative flex items-center bg-white/90 backdrop-blur-md rounded-xl md:rounded-2xl shadow-lg border border-black/5 transition-all ${isFocused ? 'ring-2 ring-zinc-900/10' : ''}`}>
        <div className="pl-3 md:pl-4 text-zinc-400">
          <SearchIcon size={16} className="md:w-[18px] md:h-[18px]" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder="Search battles or wars..."
          className="w-full py-2.5 md:py-3 px-2 md:px-3 bg-transparent text-xs md:text-sm focus:outline-none text-zinc-900"
        />
        {query && (
          <button 
            onClick={() => setQuery('')}
            className="pr-3 md:pr-4 text-zinc-400 hover:text-zinc-600"
          >
            <X size={14} className="md:w-[16px] md:h-[16px]" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isFocused && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-2xl border border-black/5 overflow-hidden"
          >
            {results.map(battle => (
              <button
                key={battle.id}
                onClick={() => {
                  trackEvent('search_used', {
                    search_term_length: query.length,
                    results_count: results.length
                  });
                  onSelectBattle(battle);
                  setQuery('');
                  setIsFocused(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-zinc-50 flex flex-col gap-0.5 border-b border-black/5 last:border-0"
              >
                <span className="text-sm font-bold text-zinc-900">{battle.name}</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{battle.war}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
