import { motion, AnimatePresence } from 'motion/react';
import { Map as MapIcon, BarChart2, Info, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface MobileNavProps {
  activeTab: 'map' | 'analytics';
  onTabChange: (tab: 'map' | 'analytics') => void;
  onInfoClick: () => void;
}

export const MobileNav = ({ activeTab, onTabChange, onInfoClick }: MobileNavProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleTabChange = (tab: 'map' | 'analytics') => {
    onTabChange(tab);
    setIsOpen(false);
  };

  return (
    <div className="md:hidden fixed bottom-8 right-6 z-[2000]">
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleMenu}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[-1]"
            />
            
            {/* Menu Items */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="flex flex-col gap-3 mb-4 items-end"
            >
              <button
                onClick={() => handleTabChange('map')}
                className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border transition-all ${
                  activeTab === 'map' 
                    ? 'bg-zinc-900 text-white border-zinc-900' 
                    : 'bg-white text-zinc-600 border-black/5'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-widest">Map View</span>
                <MapIcon size={18} />
              </button>

              <button
                onClick={() => handleTabChange('analytics')}
                className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border transition-all ${
                  activeTab === 'analytics' 
                    ? 'bg-zinc-900 text-white border-zinc-900' 
                    : 'bg-white text-zinc-600 border-black/5'
                }`}
              >
                <span className="text-xs font-bold uppercase tracking-widest">Analytics</span>
                <BarChart2 size={18} />
              </button>

              <button
                onClick={() => {
                  onInfoClick();
                  setIsOpen(false);
                }}
                className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white text-zinc-600 border border-black/5 shadow-xl transition-all"
              >
                <span className="text-xs font-bold uppercase tracking-widest">Information</span>
                <Info size={18} />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Toggle Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={toggleMenu}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all ${
          isOpen ? 'bg-zinc-900 text-white rotate-90' : 'bg-white text-zinc-900'
        } border border-black/5`}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </motion.button>
    </div>
  );
};
