import { motion } from 'motion/react';
import { ExternalLink } from 'lucide-react';

interface InfoModalProps {
  onClose: () => void;
}

export const InfoModal = ({ onClose }: InfoModalProps) => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[3000] bg-white md:bg-black/20 md:backdrop-blur-sm flex items-center justify-center md:p-6"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white md:rounded-[32px] p-8 md:p-10 w-full h-full md:h-auto md:max-w-md shadow-2xl md:border border-black/5 space-y-6 overflow-y-auto flex flex-col justify-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center space-y-4">
          <img 
            src="https://images.squarespace-cdn.com/content/v1/6197b76a9e2e511f1b937899/1637574393429-ROHPN37LAVOTWTPMMH9Q/Cluster-Labs_Visual-Assets-08.png?format=1500w" 
            alt="Cluster Labs" 
            className="h-10 object-contain"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-1">
            <h3 className="text-2xl font-light tracking-tight text-zinc-900 serif italic">CityMap Protocol</h3>
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold">Build 11.0.4-Pocket</p>
          </div>
        </div>
        
        <div className="space-y-4 text-sm text-zinc-600 leading-relaxed font-light text-center">
          <p>
            CityMap is a spatial intelligence platform developed by Cluster Labs. This Pocket Edition offers a condensed exploration of the geographic patterns of conflict throughout history via an interactive global timeline.
          </p>
          <p>
            By examining the spatial record of past conflicts, we aim to understand how human conflict has shaped geography over a 5,000-year continuum.
          </p>
        </div>

        <div className="pt-4 flex flex-col gap-3">
          <a 
            href="https://clusterlabs.net" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 bg-zinc-900 text-white rounded-2xl hover:bg-zinc-800 transition-colors text-xs font-semibold tracking-widest uppercase"
          >
            Visit clusterlabs.net
            <ExternalLink size={14} />
          </a>
          <button 
            onClick={onClose}
            className="w-full py-3 text-zinc-400 hover:text-zinc-600 transition-colors text-[10px] font-bold uppercase tracking-widest"
          >
            Close Protocol Info
          </button>
        </div>

        <div className="pt-4 border-t border-black/5 text-center">
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-medium">
            © 2026 Cluster Labs. All rights reserved.
          </p>
        </div>
      </motion.div>
  </motion.div>
);
