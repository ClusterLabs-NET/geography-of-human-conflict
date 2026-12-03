import { Map as MapIcon, BarChart2, Info } from 'lucide-react';

interface HeaderProps {
  activeTab: 'map' | 'analytics';
  onTabChange: (tab: 'map' | 'analytics') => void;
  onInfoClick: () => void;
}

export const Header = ({ activeTab, onTabChange, onInfoClick }: HeaderProps) => (
  <header className="fixed top-0 left-0 right-0 z-[1000] flex items-center justify-between px-4 md:px-6 py-2.5 md:py-4 glass border-b border-black/5">
    <div className="flex items-center gap-3 md:gap-4">
      <a href="https://clusterlabs.net" target="_blank" rel="noopener noreferrer" className="flex items-center">
        <img 
          src="https://images.squarespace-cdn.com/content/v1/6197b76a9e2e511f1b937899/1637574393429-ROHPN37LAVOTWTPMMH9Q/Cluster-Labs_Visual-Assets-08.png?format=1500w" 
          alt="Cluster Labs" 
          className="h-6 md:h-8 object-contain hover:opacity-80 transition-opacity"
          referrerPolicy="no-referrer"
        />
      </a>
      <div className="h-5 md:h-6 w-[1px] bg-black/10" />
      <h1 className="text-base md:text-xl font-semibold tracking-tight text-zinc-900">
        CityMap <span className="text-[8px] md:text-xs font-normal text-zinc-500 ml-1 uppercase tracking-widest">Pocket Edition</span>
      </h1>
    </div>

    <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 bg-zinc-100 p-1 rounded-full border border-black/5">
      <button 
        id="map-tab-btn"
        onClick={() => onTabChange('map')}
        className={`flex items-center gap-2 px-6 py-1.5 rounded-full text-xs font-semibold transition-all ${activeTab === 'map' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
      >
        <MapIcon size={14} />
        Map View
      </button>
      <button 
        id="analytics-tab-btn"
        onClick={() => onTabChange('analytics')}
        className={`flex items-center gap-2 px-6 py-1.5 rounded-full text-xs font-semibold transition-all ${activeTab === 'analytics' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
      >
        <BarChart2 size={14} />
        Analytics
      </button>
    </div>

    <div className="hidden md:flex items-center gap-3">
      <button 
        onClick={onInfoClick}
        className="p-2 hover:bg-black/5 rounded-full transition-colors"
      >
        <Info size={18} className="text-zinc-600" />
      </button>
    </div>
  </header>
);
