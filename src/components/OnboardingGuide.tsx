import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, X } from 'lucide-react';

interface Step {
  id: string;
  targetId: string;
  title: string;
  content: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

interface OnboardingGuideProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export const OnboardingGuide = ({ onComplete, onSkip }: OnboardingGuideProps) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 768;

  const steps: Step[] = useMemo(() => [
    {
      id: 'map',
      targetId: 'map-container',
      title: 'Interactive Map',
      content: 'Click on any battle site (black dots) to explore historical details, war context, and outcomes.',
      position: 'center'
    },
    {
      id: 'filters',
      targetId: 'filter-toggle-btn',
      title: 'Geographic Filters',
      content: 'Narrow down your search by specific continents to see regional conflict patterns.',
      position: 'left'
    },
    {
      id: 'view-mode',
      targetId: 'view-mode-dots',
      title: 'Visualization Modes',
      content: 'Switch between individual battle points or a heatmap to see spatial density of conflicts.',
      position: 'right'
    },
    {
      id: 'timeline',
      targetId: 'timeline-container',
      title: 'Time Travel',
      content: 'Drag the slider to animate history. You can also click the Era name on the left to jump between historical periods.',
      position: 'top'
    },
    {
      id: 'analytics',
      targetId: 'analytics-tab-btn',
      title: 'Deep Analytics',
      content: 'Switch to the Analytics tab to see statistical breakdowns of wars, eras, and global trends.',
      position: 'bottom'
    }
  ], []);

  useEffect(() => {
    const updateRect = () => {
      const step = steps[currentStepIndex];
      const isMobile = window.innerWidth < 768;
      
      // Map desktop IDs to mobile IDs where they differ
      let targetId = step.targetId;
      if (isMobile) {
        if (targetId === 'analytics-tab-btn') targetId = 'analytics-tab-btn-mobile';
        if (targetId === 'map-tab-btn') targetId = 'map-tab-btn-mobile';
      }

      const element = document.getElementById(targetId);
      if (element) {
        setTargetRect(element.getBoundingClientRect());
      } else {
        setTargetRect(null);
      }
    };

    updateRect();
    // Use a small timeout to ensure layout has settled, especially on mobile tab switches
    const timer = setTimeout(updateRect, 100);
    
    window.addEventListener('resize', updateRect);
    return () => {
      window.removeEventListener('resize', updateRect);
      clearTimeout(timer);
    };
  }, [currentStepIndex, steps]);

  const nextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      onComplete();
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  if (!targetRect && steps[currentStepIndex].position !== 'center') return null;

  const getTooltipPosition = () => {
    if (isMobile) {
      // On mobile, keep the guide card fixed in the center of the screen
      return {
        top: '50%',
        left: '50%',
        x: '-50%',
        y: '-50%',
        width: 'calc(100% - 48px)',
        maxWidth: '320px',
        position: 'fixed' as const
      };
    }

    if (!targetRect) return { top: '50%', left: '50%', x: '-50%', y: '-50%', position: 'fixed' as const };

    const step = steps[currentStepIndex];
    const padding = 20;

    switch (step.position) {
      case 'top':
        return {
          top: targetRect.top - padding,
          left: targetRect.left + targetRect.width / 2,
          x: '-50%',
          y: '-100%',
          position: 'absolute' as const
        };
      case 'bottom':
        return {
          top: targetRect.bottom + padding,
          left: targetRect.left + targetRect.width / 2,
          x: '-50%',
          y: '0%',
          position: 'absolute' as const
        };
      case 'left':
        return {
          top: targetRect.top + targetRect.height / 2,
          left: targetRect.left - padding,
          x: '-100%',
          y: '-50%',
          position: 'absolute' as const
        };
      case 'right':
        return {
          top: targetRect.top + targetRect.height / 2,
          left: targetRect.right + padding,
          x: '0%',
          y: '-50%',
          position: 'absolute' as const
        };
      case 'center':
      default:
        return {
          top: '50%',
          left: '50%',
          x: '-50%',
          y: '-50%',
          position: 'fixed' as const
        };
    }
  };

  const pos = getTooltipPosition();

  return (
    <div className="fixed inset-0 z-[2000] pointer-events-none">
      {/* Backdrop with clear hole using clip-path */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px] pointer-events-auto transition-all duration-500"
        style={{
          clipPath: targetRect ? `polygon(
            0% 0%, 
            0% 100%, 
            100% 100%, 
            100% 0%, 
            0% 0%, 
            ${targetRect.left - 8}px ${targetRect.top - 8}px, 
            ${targetRect.right + 8}px ${targetRect.top - 8}px, 
            ${targetRect.right + 8}px ${targetRect.bottom + 8}px, 
            ${targetRect.left - 8}px ${targetRect.bottom + 8}px, 
            ${targetRect.left - 8}px ${targetRect.top - 8}px
          )` : 'none'
        }}
      />

      {/* Tooltip */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, scale: 0.9, x: pos.x, y: pos.y }}
          animate={{ opacity: 1, scale: 1, x: pos.x, y: pos.y }}
          exit={{ opacity: 0, scale: 0.9, x: pos.x, y: pos.y }}
          className="glass p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-2xl w-[280px] md:w-80 pointer-events-auto border border-white/20"
          style={{
            position: pos.position,
            top: pos.top,
            left: pos.left,
            width: (pos as any).width,
            maxWidth: (pos as any).maxWidth,
            zIndex: 2100
          }}
        >
          {/* Arrow - Hidden on mobile */}
          {!isMobile && steps[currentStepIndex].position !== 'center' && (
            <div 
              className={`absolute w-3 h-3 md:w-4 md:h-4 glass border-white/20 rotate-45 z-[-1] ${
                steps[currentStepIndex].position === 'top' ? 'bottom-[-6px] md:bottom-[-8px] left-1/2 -translate-x-1/2 border-r border-b' :
                steps[currentStepIndex].position === 'bottom' ? 'top-[-6px] md:top-[-8px] left-1/2 -translate-x-1/2 border-l border-t' :
                steps[currentStepIndex].position === 'left' ? 'right-[-6px] md:right-[-8px] top-1/2 -translate-y-1/2 border-r border-t' :
                'left-[-6px] md:left-[-8px] top-1/2 -translate-y-1/2 border-l border-b'
              }`}
            />
          )}

          <div className="flex justify-between items-start mb-3 md:mb-4">
            <div className="flex flex-col">
              <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5 md:mb-1">
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <h3 className="text-base md:text-lg font-bold text-zinc-900 leading-tight">
                {steps[currentStepIndex].title}
              </h3>
            </div>
            <button 
              onClick={() => {
                if (onSkip) onSkip();
                else onComplete();
              }}
              className="p-1 hover:bg-black/5 rounded-full transition-colors"
            >
              <X size={14} className="text-zinc-400 md:w-[16px] md:h-[16px]" />
            </button>
          </div>

          <p className="text-xs md:text-sm text-zinc-600 leading-relaxed mb-4 md:mb-6">
            {steps[currentStepIndex].content}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {steps.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-0.5 md:h-1 rounded-full transition-all duration-300 ${i === currentStepIndex ? 'w-3 md:w-4 bg-zinc-900' : 'w-1 bg-zinc-200'}`} 
                />
              ))}
            </div>

            <div className="flex gap-1.5 md:gap-2">
              {currentStepIndex > 0 && (
                <button 
                  onClick={prevStep}
                  className="p-1.5 md:p-2 hover:bg-black/5 rounded-xl transition-colors text-zinc-600"
                >
                  <ChevronLeft size={18} className="md:w-[20px] md:h-[20px]" />
                </button>
              )}
              <button 
                onClick={nextStep}
                className="flex items-center gap-1.5 md:gap-2 bg-zinc-900 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-xl text-[10px] md:text-xs font-bold hover:bg-zinc-800 transition-all active:scale-95 shadow-lg shadow-black/10"
              >
                {currentStepIndex === steps.length - 1 ? 'Finish' : 'Next'}
                <ChevronRight size={14} className="md:w-[16px] md:h-[16px]" />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
