import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';

interface SplashScreenProps {
  onEnter: () => void;
}

export const SplashScreen = ({ onEnter }: SplashScreenProps) => (
  <motion.div 
    initial={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[2000] bg-white flex flex-col items-center justify-center p-6 md:p-8 text-center overflow-y-auto custom-scrollbar"
  >
    {/* Background Image Container */}
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/1/1a/The_Death_of_Paulus_Aemilius_at_the_Battle_of_Cannae_%28Yale_University_Art_Gallery_scan%29.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(1px) saturate(0)', // 8px blur, 20% desaturation
          opacity: 0.10, // Opacity option
        }}
      />
      {/* Dark Overlay */}
      <div 
        className="absolute inset-0" 
        style={{ backgroundColor: 'rgba(0,0,0,0)' }} 
      />
    </div>

    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="max-w-2xl w-full space-y-6 md:space-y-12 relative z-10 py-12 md:py-0 my-auto"
    >
      <a href="https://clusterlabs.net" target="_blank" rel="noopener noreferrer" className="block">
        <img 
          src="https://images.squarespace-cdn.com/content/v1/6197b76a9e2e511f1b937899/1637574393429-ROHPN37LAVOTWTPMMH9Q/Cluster-Labs_Visual-Assets-08.png?format=1500w" 
          alt="Cluster Labs" 
          className="h-10 md:h-16 mx-auto object-contain mb-2 md:mb-4 hover:opacity-80 transition-opacity"
          referrerPolicy="no-referrer"
        />
      </a>
      <h2 className="text-2xl md:text-4xl font-light tracking-tight text-zinc-900 serif italic leading-tight">
        The Geography of Human Conflict
      </h2>
      <div className="text-[11px] md:text-lg text-zinc-600 leading-relaxed font-light space-y-4 md:space-y-6 px-2 md:px-0">
        <p>
          In a world of complex contemporary tensions, examining the spatial record of past conflicts helps place the present within a much longer historical continuum.
        </p>
        <p>
          This tool visualizes nearly 25,000 recorded battles, sieges, raids, and military campaigns across the world over more than 5,000 years.
        </p>
        <p>
          CityMap is a spatial intelligence platform developed by Cluster Labs. This Pocket Edition offers a condensed exploration of the geographic patterns of conflict throughout history.
        </p>
        <p className="text-[8px] md:text-xs text-zinc-400 uppercase tracking-widest font-semibold pt-1 md:pt-4">
          Data extracted from Wikidata and used with minor accuracy ammendments under the Creative Commons CC0 license.
        </p>
      </div>
      <div className="pt-4 md:pt-8">
        <button 
          onClick={onEnter}
          className="group flex items-center gap-3 mx-auto px-5 py-2.5 md:px-8 md:py-4 bg-zinc-900 text-white rounded-full hover:bg-zinc-800 transition-all active:scale-95"
        >
          <span className="text-[10px] md:text-sm font-medium tracking-widest uppercase">Enter</span>
          <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform md:w-[18px] md:h-[18px]" />
        </button>
      </div>
    </motion.div>
  </motion.div>
);
