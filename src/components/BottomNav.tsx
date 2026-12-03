import { Map as MapIcon, BarChart2, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface BottomNavProps {
  activeTab: 'map' | 'analytics';
  onTabChange: (tab: 'map' | 'analytics') => void;
  onInfoClick: () => void;
}

export const BottomNav = ({ activeTab, onTabChange, onInfoClick }: BottomNavProps) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[1500] glass border-t border-black/5 px-10 py-2 flex justify-between items-center shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
      <button
        id="map-tab-btn-mobile"
        onClick={() => onTabChange('map')}
        className={`flex flex-col items-center gap-0.5 transition-all ${
          activeTab === 'map' ? 'text-zinc-900' : 'text-zinc-400'
        }`}
      >
        <div className={`p-1 rounded-lg transition-all ${activeTab === 'map' ? 'bg-zinc-100' : ''}`}>
          <MapIcon size={18} />
        </div>
        <span className="text-[8px] font-bold uppercase tracking-wider">Map</span>
      </button>

      <button
        id="analytics-tab-btn-mobile"
        onClick={() => onTabChange('analytics')}
        className={`flex flex-col items-center gap-0.5 transition-all ${
          activeTab === 'analytics' ? 'text-zinc-900' : 'text-zinc-400'
        }`}
      >
        <div className={`p-1 rounded-lg transition-all ${activeTab === 'analytics' ? 'bg-zinc-100' : ''}`}>
          <BarChart2 size={18} />
        </div>
        <span className="text-[8px] font-bold uppercase tracking-wider">Analytics</span>
      </button>

      <button
        onClick={onInfoClick}
        className="flex flex-col items-center gap-0.5 text-zinc-400"
      >
        <div className="p-1 rounded-lg">
          <Info size={18} />
        </div>
        <span className="text-[8px] font-bold uppercase tracking-wider">Info</span>
      </button>
    </div>
  );
};
