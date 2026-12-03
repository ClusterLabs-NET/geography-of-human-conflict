import { useState, useRef, useEffect, useMemo } from 'react';
import { History, ChevronDown, Repeat } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { trackEvent } from '../utils/analytics';

export const ERAS = [
  { id: 'all', label: 'All Eras' },
  { id: 'ancient', label: 'Ancient' },
  { id: 'medieval', label: 'Medieval' },
  { id: 'early-modern', label: 'Early Modern' },
  { id: 'modern', label: 'Modern' },
  { id: 'contemporary', label: 'Contemporary' }
];

interface TimelineProps {
  yearRange: [number, number];
  onRangeChange: (range: [number, number]) => void;
  isRangeMode: boolean;
  setIsRangeMode: (mode: boolean) => void;
  minYear: number;
  maxYear: number;
  activeEra: string;
  setActiveEra: (era: string) => void;
}

export const Timeline = ({ 
  yearRange, 
  onRangeChange, 
  isRangeMode,
  setIsRangeMode,
  minYear, 
  maxYear,
  activeEra,
  setActiveEra
}: TimelineProps) => {
  const [showEraDropdown, setShowEraDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const years = useMemo(() => 
    Array.from({ length: 21 }, (_, i) => minYear + (i * (maxYear - minYear) / 20)),
  [minYear, maxYear]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowEraDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentEraLabel = ERAS.find(e => e.id === activeEra)?.label || 'All Eras';

  const handleStartChange = (val: number) => {
    if (val <= yearRange[1]) {
      onRangeChange([val, yearRange[1]]);
    }
  };

  const handleEndChange = (val: number) => {
    if (val >= yearRange[0]) {
      onRangeChange([yearRange[0], val]);
    }
  };

  const handleInteractionEnd = () => {
    trackEvent('timeline_changed', {
      year: yearRange[0],
      range_start: yearRange[0],
      range_end: yearRange[1],
      interaction_type: isRangeMode ? 'range_drag' : 'single_drag'
    });
  };

  const getPercent = (val: number) => ((val - minYear) / (maxYear - minYear)) * 100;

  return (
    <div id="timeline-container" className="fixed bottom-18 md:bottom-12 left-1/2 -translate-x-1/2 w-[94%] md:w-[75%] max-w-2xl z-[1000] bg-white/80 backdrop-blur-md rounded-xl md:rounded-2xl p-2 md:p-4 shadow-xl border border-white/50 hover:bg-white/90 transition-all duration-500">
      <div className="flex items-center justify-between mb-2 md:mb-4 px-1 md:px-2 relative">
        <div className="flex items-center gap-2 md:gap-3">
          <History size={12} className="text-zinc-600 md:w-[14px] md:h-[14px]" />
          
          <div className="relative" ref={dropdownRef}>
            <div className="relative group">
              <button 
                onClick={() => setShowEraDropdown(!showEraDropdown)}
                className="flex items-center gap-1 md:gap-1.5 px-2 md:px-3 py-1 rounded-full bg-zinc-900/5 hover:bg-zinc-900/10 transition-colors group"
                id="era-filter-btn"
              >
                <span className="text-[9px] md:text-[11px] font-bold uppercase tracking-widest text-zinc-900">
                  {currentEraLabel}
                </span>
                <ChevronDown size={10} className={`text-zinc-500 transition-transform duration-300 ${showEraDropdown ? 'rotate-180' : ''} md:w-[12px] md:h-[12px]`} />
              </button>
              <div className="hidden md:block absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-2 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[1002] shadow-xl">
                Filter by Historical Era
              </div>
            </div>

            <AnimatePresence>
              {showEraDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-full mb-3 left-0 bg-white rounded-xl shadow-2xl border border-black/5 p-2 min-w-[160px] z-[1001]"
                >
                  {ERAS.map(era => (
                    <button
                      key={era.id}
                      onClick={() => {
                        setActiveEra(era.id);
                        setShowEraDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all ${activeEra === era.id ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:bg-black/5'}`}
                    >
                      {era.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative group">
            <button 
              onClick={() => setIsRangeMode(!isRangeMode)}
              className={`p-1 md:p-1.5 rounded-md transition-colors ${isRangeMode ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:bg-black/5'}`}
            >
              <Repeat size={10} className="md:w-[12px] md:h-[12px]" />
            </button>
            <div className="hidden md:block absolute left-0 bottom-full mb-2 px-3 py-2 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[1002] shadow-xl">
              {isRangeMode ? 'Switch to Single Point' : 'Switch to Year Range'}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5">
          {isRangeMode && (
            <>
              <span className="text-[11px] font-mono font-bold text-zinc-900 bg-white/80 px-2 py-0.5 rounded shadow-sm border border-zinc-200/60">
                {yearRange[0] > 0 ? yearRange[0] : `${Math.abs(yearRange[0])} BC`}
              </span>
              <span className="text-[10px] text-zinc-400">-</span>
            </>
          )}
          <span className="text-[11px] font-mono font-bold text-zinc-900 bg-white/80 px-2 py-0.5 rounded shadow-sm border border-zinc-200/60">
            {yearRange[1] > 0 ? yearRange[1] : `${Math.abs(yearRange[1])} BC`}
          </span>
        </div>
      </div>
      
      <div className="relative pt-2 pb-8 px-2 h-8">
        {isRangeMode && (
          <input 
            type="range" 
            min={minYear} 
            max={maxYear} 
            value={yearRange[0]}
            onChange={(e) => handleStartChange(parseInt(e.target.value))}
            onMouseUp={handleInteractionEnd}
            onTouchEnd={handleInteractionEnd}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 pointer-events-auto dual-range-slider"
            style={{ appearance: 'none' }}
          />
        )}
        <input 
          type="range" 
          min={minYear} 
          max={maxYear} 
          value={yearRange[1]}
          onChange={(e) => handleEndChange(parseInt(e.target.value))}
          onMouseUp={handleInteractionEnd}
          onTouchEnd={handleInteractionEnd}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 pointer-events-auto dual-range-slider"
          style={{ appearance: 'none' }}
        />
        
        <div className="w-full h-1 bg-zinc-200/80 rounded-full relative top-2">
          <div 
            className="absolute top-0 h-full bg-zinc-900/40 rounded-full"
            style={{ 
              left: `${getPercent(isRangeMode ? yearRange[0] : minYear)}%`,
              width: `${getPercent(yearRange[1]) - getPercent(isRangeMode ? yearRange[0] : minYear)}%` 
            }}
          />
          
          {isRangeMode && (
            <div 
              className="absolute top-1/2 -translate-y-1/2 h-3 w-3 bg-zinc-900 border-[1.5px] border-white rounded-full shadow-md pointer-events-none z-30"
              style={{ 
                left: `calc(${getPercent(yearRange[0])}% - 6px)`,
                willChange: 'left'
              }}
            />
          )}
          
          <div 
            className="absolute top-1/2 -translate-y-1/2 h-3 w-3 bg-zinc-900 border-[1.5px] border-white rounded-full shadow-md pointer-events-none z-30"
            style={{ 
              left: `calc(${getPercent(yearRange[1])}% - 6px)`,
              willChange: 'left'
            }}
          />
        </div>

        <div className="absolute top-6 left-2 right-2 flex justify-between pointer-events-none">
          {years.map((y, i) => (
            <div key={i} className="flex flex-col items-center" style={{ width: 0 }}>
              <div className={`w-[1px] mb-1 ${i % 5 === 0 ? 'h-1.5 bg-zinc-400' : 'h-[3px] bg-zinc-300'}`} />
              {i % 5 === 0 && (
                <span className="text-[8px] font-mono font-bold text-zinc-700 whitespace-nowrap">
                  {Math.round(y) > 0 ? Math.round(y) : `${Math.abs(Math.round(y))} BC`}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
