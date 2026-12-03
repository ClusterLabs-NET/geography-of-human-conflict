import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, MapPin, Calendar, Sword, Globe, Loader2 } from 'lucide-react';
import { Battle } from '../data/battles';

interface BattleCardProps {
  battle: Battle;
  onClose: () => void;
}

const getEra = (year: number) => {
  if (year < 500) return 'Ancient';
  if (year < 1500) return 'Medieval';
  if (year < 1800) return 'Early Modern';
  if (year < 1945) return 'Modern';
  return 'Contemporary';
};

export const BattleCard = ({ battle, onClose }: BattleCardProps) => {
  const [modernCountry, setModernCountry] = useState<string | null>(null);
  const [isLoadingCountry, setIsLoadingCountry] = useState(false);

  useEffect(() => {
    const fetchModernCountry = async () => {
      setIsLoadingCountry(true);
      try {
        const token = import.meta.env.VITE_MAPBOX_TOKEN;
        if (!token) throw new Error('No Mapbox token');

        const palestineKeywords = [
          'israel', 
          'palestine', 
          'west bank', 
          'gaza', 
          'palestinian territories',
          'golan heights',
          'maale levona'
        ];

        // Helper to check if any part of the Mapbox data matches our sensitive regions
        const checkSensitiveRegion = (data: any) => {
          if (!data.features || data.features.length === 0) return null;
          
          for (const feature of data.features) {
            const fullText = (feature.place_name || '').toLowerCase();
            if (palestineKeywords.some(kw => fullText.includes(kw))) return 'Occupied Palestine';
            if (fullText.includes('syria')) return 'Syria';
            if (fullText.includes('lebanon')) return 'Lebanon';

            if (feature.context) {
              for (const ctx of feature.context) {
                const ctxText = (ctx.text || '').toLowerCase();
                if (palestineKeywords.some(kw => ctxText.includes(kw))) return 'Occupied Palestine';
                if (ctxText.includes('syria')) return 'Syria';
                if (ctxText.includes('lebanon')) return 'Lebanon';
              }
            }
          }
          return null;
        };

        // Helper to extract country/region from Mapbox response
        const getGeographicName = (data: any) => {
          if (!data.features || data.features.length === 0) return '';
          
          // 1. Look for a feature that is explicitly a country
          const countryFeature = data.features.find((f: any) => f.id.startsWith('country'));
          if (countryFeature) return countryFeature.text;

          // 2. Look at the context of the first feature for a country
          const firstFeature = data.features[0];
          const countryContext = firstFeature.context?.find((c: any) => c.id.startsWith('country'));
          if (countryContext) return countryContext.text;

          // 3. Look at the context of the first feature for a region
          const regionContext = firstFeature.context?.find((c: any) => c.id.startsWith('region'));
          if (regionContext) return regionContext.text;

          // 4. Fallback to place_name but filter out numeric-only strings
          const name = firstFeature.place_name;
          if (name && !/^\d+$/.test(name)) return name;
          
          return '';
        };

        // First try to get the country specifically
        let response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${battle.location.lng},${battle.location.lat}.json?access_token=${token}&types=country`
        );
        let data = await response.json();
        
        // Check for sensitive regions first in the country-specific response
        let country = checkSensitiveRegion(data);
        
        if (!country) {
          country = getGeographicName(data);
        }

        if (!country) {
          // Fallback: search without the country filter to catch disputed regions or specific places
          response = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${battle.location.lng},${battle.location.lat}.json?access_token=${token}`
          );
          data = await response.json();
          
          // Again, check for sensitive regions first in the broader response
          country = checkSensitiveRegion(data);
          
          if (!country) {
            country = getGeographicName(data);
          }
        }

        if (country) {
          setModernCountry(country);
        } else {
          setModernCountry('Modern location unavailable');
        }
      } catch (error) {
        console.error('Error fetching modern country:', error);
        setModernCountry('Error resolving location');
      } finally {
        setIsLoadingCountry(false);
      }
    };

    fetchModernCountry();
  }, [battle]);

  return (
    <motion.div
      initial={{ y: '100%', opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed bottom-0 left-0 right-0 md:bottom-auto md:left-auto md:right-6 md:top-24 md:max-h-[calc(100vh-12rem)] md:w-80 z-[2001] bg-white md:glass rounded-t-[24px] md:rounded-2xl shadow-2xl overflow-hidden flex flex-col border-t-2 border-x-2 md:border-2 border-zinc-900/10"
    >
      <div className="relative p-4 md:p-5 bg-zinc-900 border-b border-white/10 shrink-0">
        <div className="md:hidden w-10 h-1 bg-white/20 rounded-full mx-auto mb-3" />
        <h3 className="text-base md:text-xl font-bold text-white pr-8 leading-tight">
          {battle.name}
        </h3>
        <button 
          onClick={onClose}
          className="absolute top-4 md:top-5 right-4 md:right-5 text-white/50 hover:text-white transition-colors p-1"
        >
          <X size={18} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5 md:space-y-6 custom-scrollbar max-h-[60vh] md:max-h-none">
        {/* Time Period */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <Calendar size={14} />
            <label className="text-[10px] uppercase tracking-widest font-bold">Time Period</label>
          </div>
          <div className="pl-6">
            <p className="text-sm font-semibold text-zinc-900">{battle.date || `${battle.year > 0 ? battle.year : `${Math.abs(battle.year)} BC`}`}</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">{getEra(battle.year)} Era</p>
          </div>
        </div>

        {/* Location */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <MapPin size={14} />
            <label className="text-[10px] uppercase tracking-widest font-bold">Modern Day Location</label>
          </div>
          <div className="pl-6 space-y-2">
            <div className="flex items-center gap-2">
              {isLoadingCountry ? (
                <div className="flex items-center gap-2 text-zinc-400">
                  <Loader2 size={12} className="animate-spin" />
                  <span className="text-xs italic">Resolving modern location...</span>
                </div>
              ) : (
                <p className="text-sm font-semibold text-zinc-900">
                  {modernCountry || 'Resolving location...'}
                </p>
              )}
            </div>
            <div className="flex gap-4">
              <div className="space-y-0.5">
                <span className="text-[9px] text-zinc-400 uppercase font-bold">Latitude</span>
                <p className="text-[11px] font-mono text-zinc-600">{battle.location.lat.toFixed(4)}°</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-zinc-400 uppercase font-bold">Longitude</span>
                <p className="text-[11px] font-mono text-zinc-600">{battle.location.lng.toFixed(4)}°</p>
              </div>
            </div>
          </div>
        </div>

        {/* War Context */}
        {battle.war && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-zinc-400">
              <Sword size={14} />
              <label className="text-[10px] uppercase tracking-widest font-bold">Conflict</label>
            </div>
            <div className="pl-6 space-y-3">
              <p className="text-sm font-semibold text-zinc-900 leading-snug">{battle.war}</p>
              
              {/* Details - Shown after conflict if available */}
              {battle.description && (
                <div className="pt-2 border-t border-black/5">
                  <p className="text-xs text-zinc-600 leading-relaxed italic">
                    "{battle.description}"
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Wikipedia Link */}
        {battle.wikipediaUrl && (
          <div className="pl-6 pt-2">
            <a 
              href={battle.wikipediaUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-900 hover:underline"
            >
              <Globe size={12} />
              View on Wikipedia
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
};
