import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, LabelList,
  LineChart, Line
} from 'recharts';
import { getContinent, getModernCountryCode } from '../utils/geography';
import { Battle } from '../data/battles';
import { motion } from 'motion/react';
import { TrendingUp, Globe, Clock, Swords, MapPin } from 'lucide-react';

const COLORS = ['#1A1A1A', '#333333', '#4D4D4D', '#666666', '#808080', '#999999', '#B3B3B3'];

const ERAS = [
  { id: 'all', label: 'All Eras', range: [-Infinity, Infinity] },
  { id: 'ancient', label: 'Ancient', range: [-Infinity, 500] },
  { id: 'medieval', label: 'Medieval', range: [500, 1500] },
  { id: 'early-modern', label: 'Early Modern', range: [1500, 1800] },
  { id: 'modern', label: 'Modern', range: [1800, 1945] },
  { id: 'contemporary', label: 'Contemporary', range: [1945, Infinity] },
];

const CONTINENTS = [
  { id: 'all', label: 'Global' },
  { id: 'Africa', label: 'Africa' },
  { id: 'Asia', label: 'Asia' },
  { id: 'Europe', label: 'Europe' },
  { id: 'North America', label: 'North America' },
  { id: 'South America', label: 'South America' },
  { id: 'Oceania', label: 'Oceania' }
];

export const AnalyticsDashboard = ({ 
  battles,
  activeEra, 
  setActiveEra, 
  activeContinent, 
  setActiveContinent,
  yearRange,
  setYearRange,
  isRangeMode,
  setIsRangeMode,
  minYear,
  maxYear
}: { 
  battles: Battle[];
  activeEra: string; 
  setActiveEra: (era: string) => void;
  activeContinent: string;
  setActiveContinent: (continent: string) => void;
  yearRange: [number, number];
  setYearRange: (range: [number, number]) => void;
  isRangeMode: boolean;
  setIsRangeMode: (mode: boolean) => void;
  minYear: number;
  maxYear: number;
}) => {
  // Filtered data
  const filteredData = useMemo(() => {
    const era = ERAS.find(e => e.id === activeEra);
    return battles.filter(b => {
      const inEra = era ? b.year >= era.range[0] && b.year < era.range[1] : true;
      const continent = getContinent(b.location.lat, b.location.lng);
      const inContinent = activeContinent === 'all' || continent === activeContinent;
      const inYear = isRangeMode 
        ? (b.year >= yearRange[0] && b.year <= yearRange[1])
        : (b.year <= yearRange[1]);
      return inEra && inContinent && inYear;
    });
  }, [battles, activeEra, activeContinent, yearRange, isRangeMode]);

  const warData = useMemo(() => {
    const counts: Record<string, { name: string; count: number }> = {};
    filteredData.forEach(b => {
      if (!counts[b.war]) {
        counts[b.war] = { name: b.war, count: 0 };
      }
      counts[b.war].count += 1;
    });
    return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [filteredData]);

  const timelineData = useMemo(() => {
    if (filteredData.length === 0) return [];
    
    const grouped: Record<number, number> = {};
    let minYearInSelection = Infinity;
    let maxYearInSelection = -Infinity;

    filteredData.forEach(b => {
      const decade = Math.floor(b.year / 10) * 10;
      grouped[decade] = (grouped[decade] || 0) + 1;
      if (decade < minYearInSelection) minYearInSelection = decade;
      if (decade > maxYearInSelection) maxYearInSelection = decade;
    });

    const result = [];
    // Fill gaps between min and max decade in selection
    for (let y = minYearInSelection; y <= maxYearInSelection; y += 10) {
      result.push({ year: y, count: grouped[y] || 0 });
    }
    return result;
  }, [filteredData]);

  const continentDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredData.forEach(b => {
      const continent = getContinent(b.location.lat, b.location.lng);
      counts[continent] = (counts[continent] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  const eraDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredData.forEach(b => {
      const era = ERAS.find(e => b.year >= e.range[0] && b.year < e.range[1] && e.id !== 'all');
      if (era) {
        counts[era.label] = (counts[era.label] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  const countryDistribution = useMemo(() => {
    const counts: Record<string, { name: string; code: string; count: number }> = {};
    filteredData.forEach(b => {
      const { code, name } = getModernCountryCode(b.location.lat, b.location.lng);
      if (name !== 'Unknown') {
        if (!counts[code]) {
          counts[code] = { name, code, count: 0 };
        }
        counts[code].count += 1;
      }
    });
    return Object.values(counts)
      .sort((a, b) => b.count - a.count);
  }, [filteredData]);

  const totalBattles = filteredData.length;
  const uniqueConflicts = new Set(filteredData.map(b => b.war)).size;
  const avgBattlesPerConflict = uniqueConflicts > 0 ? (totalBattles / uniqueConflicts).toFixed(1) : 0;

  const getPercent = (val: number) => ((val - minYear) / (maxYear - minYear)) * 100;

  return (
    <div className="p-3 md:p-8 max-w-7xl mx-auto space-y-6 md:space-y-12 pb-32">
      <header className="flex flex-col gap-4">
        <div className="space-y-1 md:space-y-2">
          <h2 className="text-2xl md:text-3xl font-light tracking-tight text-zinc-900 serif italic">Conflict Analytics</h2>
          <p className="text-[10px] md:text-sm text-zinc-500 max-w-xl">
            A quantitative overview of historical global conflicts, aggregating battle frequency, temporal patterns, and modern geographic distribution.
          </p>
        </div>
      </header>

      {/* Info Bubbles (Stat Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        {[
          { label: 'Total Engagements', value: totalBattles.toLocaleString(), icon: Swords, color: 'text-zinc-900', bg: 'bg-zinc-50' },
          { label: 'Unique Conflicts', value: uniqueConflicts.toLocaleString(), icon: Globe, color: 'text-zinc-900', bg: 'bg-zinc-50' },
          { label: 'Avg. Battles/War', value: avgBattlesPerConflict, icon: TrendingUp, color: 'text-zinc-900', bg: 'bg-zinc-50' },
          { label: 'Temporal Span', value: `${minYear < 0 ? Math.abs(minYear) + ' BC' : minYear} - ${maxYear < 0 ? Math.abs(maxYear) + ' BC' : maxYear}`, icon: Clock, color: 'text-zinc-900', bg: 'bg-zinc-50' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-3 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-black/5 flex flex-col sm:flex-row items-start sm:items-center gap-2 md:gap-4 hover:shadow-md transition-shadow overflow-hidden"
          >
            <div className={`p-2 md:p-3 ${stat.bg} rounded-xl md:rounded-2xl shrink-0`}>
              <stat.icon size={20} className={`${stat.color} md:w-6 md:h-6`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[8px] md:text-[10px] uppercase tracking-widest text-zinc-400 font-bold truncate">{stat.label}</p>
              <p className="text-sm md:text-xl font-mono font-bold text-zinc-900 truncate md:whitespace-normal">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Era/Continent Selection Bubbles */}
      <div className="flex flex-col items-center gap-6 pb-8 border-b border-black/5">
        <div className="flex flex-wrap justify-center gap-2">
          {ERAS.map(era => (
            <button
              key={era.id}
              onClick={() => setActiveEra(era.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border ${activeEra === era.id ? 'bg-zinc-900 text-white border-zinc-900 shadow-lg' : 'bg-white text-zinc-400 border-black/5 hover:border-zinc-200'}`}
            >
              <Clock size={14} className={activeEra === era.id ? 'text-white' : 'text-zinc-300'} />
              {era.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {CONTINENTS.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveContinent(c.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border ${activeContinent === c.id ? 'bg-zinc-900 text-white border-zinc-900 shadow-md' : 'bg-white text-zinc-400 border-black/5 hover:border-zinc-200'}`}
            >
              <Globe size={14} className={activeContinent === c.id ? 'text-white' : 'text-zinc-300'} />
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analytics Timeline Slider */}
      <div className="bg-white/50 backdrop-blur-sm p-4 md:p-6 rounded-3xl border border-black/5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">Timeline Range</span>
            <span className="text-sm font-mono font-bold text-zinc-900">
              {yearRange[0] < 0 ? `${Math.abs(yearRange[0])} BC` : yearRange[0]} — {yearRange[1] < 0 ? `${Math.abs(yearRange[1])} BC` : yearRange[1]}
            </span>
          </div>
          <button 
            onClick={() => setIsRangeMode(!isRangeMode)}
            className={`px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all ${isRangeMode ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500'}`}
          >
            {isRangeMode ? 'Range Mode' : 'Single Point'}
          </button>
        </div>
        
        <div className="relative h-12 flex items-center px-2">
          <div className="absolute inset-x-2 h-1 bg-zinc-100 rounded-full" />
          <div 
            className="absolute h-1 bg-zinc-900/30 rounded-full"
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

          <input
            type="range"
            min={minYear}
            max={maxYear}
            value={yearRange[0]}
            onChange={(e) => setYearRange([parseInt(e.target.value), yearRange[1]])}
            className={`absolute inset-x-0 w-full appearance-none bg-transparent pointer-events-auto cursor-pointer dual-range-slider opacity-0 ${!isRangeMode ? 'hidden' : ''}`}
            style={{ zIndex: 40, height: '100%' }}
          />
          <input
            type="range"
            min={minYear}
            max={maxYear}
            value={yearRange[1]}
            onChange={(e) => setYearRange([isRangeMode ? yearRange[0] : minYear, parseInt(e.target.value)])}
            className="absolute inset-x-0 w-full appearance-none bg-transparent pointer-events-auto cursor-pointer dual-range-slider opacity-0"
            style={{ zIndex: 41, height: '100%' }}
          />
        </div>
      </div>

      {filteredData.length > 0 ? (
        <div className="space-y-12">
          {/* Temporal Distribution - Full Width */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-4 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm border border-black/5 h-[350px] md:h-[500px] flex flex-col"
          >
            <div className="mb-4 md:mb-8">
              <h3 className="text-xs md:text-sm font-semibold uppercase tracking-widest text-zinc-500">Temporal Distribution</h3>
              <p className="text-[10px] md:text-xs text-zinc-400 mt-1">Timeline of engagements recorded over history (by decade)</p>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="year" 
                    fontSize={9} 
                    tick={{ fill: '#a1a1aa' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(year) => year < 0 ? `${Math.abs(year)} BC` : year}
                  />
                  <YAxis 
                    fontSize={9} 
                    tick={{ fill: '#a1a1aa' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px', fontSize: '10px' }}
                    labelFormatter={(year) => year < 0 ? `${Math.abs(year)} BC` : year}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#1A1A1A" 
                    strokeWidth={2} 
                    fill="url(#colorCount)"
                    fillOpacity={1}
                  />
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Conflict Density - Full Width */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-4 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm border border-black/5 h-[300px] md:h-[500px] flex flex-col"
          >
            <div className="mb-4 md:mb-8">
              <h3 className="text-xs md:text-sm font-semibold uppercase tracking-widest text-zinc-500">Conflict Density</h3>
              <p className="text-[10px] md:text-xs text-zinc-400 mt-1">Number of recorded battles per major conflict</p>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={warData} layout="vertical" margin={{ left: -20, right: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={120} 
                    fontSize={9} 
                    tick={{ fill: '#1A1A1A', fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8f8f8' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px', fontSize: '10px' }}
                  />
                  <Bar dataKey="count" fill="#1A1A1A" radius={[0, 4, 4, 0]} barSize={16}>
                    <LabelList dataKey="count" position="right" style={{ fontSize: '9px', fontWeight: 'bold', fill: '#1A1A1A' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Conditional Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Continent Distribution - Shown if Global or Era selected */}
            {(activeContinent === 'all' || activeEra !== 'all') && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-4 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm border border-black/5 h-[350px] md:h-[450px] flex flex-col"
              >
                <div className="mb-4 md:mb-8">
                  <h3 className="text-xs md:text-sm font-semibold uppercase tracking-widest text-zinc-500">Continent Distribution</h3>
                  <p className="text-[10px] md:text-xs text-zinc-400 mt-1">Geographic breakdown of engagements</p>
                </div>
                <div className="flex-1 min-h-0 flex items-center gap-4">
                  <div className="flex-1 h-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={continentDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {continentDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px', fontSize: '10px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="w-1/2 md:w-1/3 space-y-1 md:space-y-2">
                    {continentDistribution.map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-[8px] md:text-[10px] font-bold text-zinc-600 truncate">{item.name}</span>
                        <span className="text-[8px] md:text-[10px] font-mono text-zinc-400 ml-auto">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Era Distribution - Shown if All Eras or Continent selected */}
            {(activeEra === 'all' || activeContinent !== 'all') && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5 h-[450px] flex flex-col"
              >
                <div className="mb-8">
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">Era Distribution</h3>
                  <p className="text-xs text-zinc-400 mt-1">Historical breakdown of engagements</p>
                </div>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={eraDistribution} margin={{ left: 20, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{ fill: '#f8f8f8' }}
                        contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" fill="#1A1A1A" radius={[6, 6, 0, 0]} barSize={40}>
                        <LabelList dataKey="value" position="top" style={{ fontSize: '10px', fontWeight: 'bold', fill: '#1A1A1A' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}
          </div>

          {/* Modern Day Locations - Always shown if data exists */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[40px] shadow-sm border border-black/5"
          >
            <div className="mb-6 md:mb-10 flex items-center justify-between">
              <div>
                <h3 className="text-xs md:text-sm font-semibold uppercase tracking-widest text-zinc-500">Modern Day Locations</h3>
                <p className="text-[10px] md:text-xs text-zinc-400 mt-1">Modern countries where these historical battles occurred</p>
              </div>
              <MapPin className="text-zinc-200" size={32} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
              {countryDistribution.map((country, i) => (
                <div key={i} className="flex flex-col items-center p-3 md:p-4 bg-zinc-50 rounded-[20px] md:rounded-[24px] border border-black/5 hover:bg-zinc-100 transition-colors">
                  <img 
                    src={`https://flagcdn.com/w80/${country.code}.png`} 
                    alt={country.name}
                    className="w-8 h-5 md:w-10 md:h-6 object-cover rounded shadow-sm mb-2 md:mb-3"
                    referrerPolicy="no-referrer"
                  />
                  <p className="text-[9px] md:text-[10px] font-bold text-zinc-900 text-center truncate w-full">{country.name}</p>
                  <p className="text-[8px] md:text-[9px] font-mono font-bold text-zinc-400 mt-1 uppercase tracking-widest">{country.count}</p>
                </div>
              ))}
              {countryDistribution.length === 0 && (
                <div className="col-span-full py-12 text-center text-zinc-400 italic text-sm">
                  No modern country data available for this selection
                </div>
              )}
            </div>
          </motion.div>
        </div>
      ) : (
        <div className="bg-white p-20 rounded-[40px] border border-black/5 text-center space-y-4">
          <Globe size={48} className="mx-auto text-zinc-200" />
          <h3 className="text-xl font-medium text-zinc-900">No data for this selection</h3>
          <p className="text-zinc-500 text-sm">Try adjusting your era or continent filters to see more results.</p>
          <button 
            onClick={() => { setActiveEra('all'); setActiveContinent('all'); }}
            className="text-xs font-bold uppercase tracking-widest text-zinc-900 underline underline-offset-4"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
