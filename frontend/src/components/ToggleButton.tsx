import { Play, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SimulationState } from '../types/api';

export const ToggleButton = ({ state, onStart, onStop }: { state: SimulationState | null; onStart: () => void; onStop: () => void }) => {
  const running = !!state?.running;

  const handleClick = () => {
    if (running) {
      onStop();
    } else {
      onStart();
    }
  };

  const bgClasses = running 
    ? 'bg-transparent border border-[#ef4444] text-white hover:text-white'
    : 'bg-white text-black hover:bg-[#e5e5e5]';

  return (
    <motion.button
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 cursor-pointer active:scale-[0.98] ${bgClasses}`}
      whileTap={{ scale: 0.98 }}
      animate={{
        backgroundColor: running ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 1)',
        borderColor: running ? '#ef4444' : '#262626',
      }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {running ? (
          <motion.div
            key="stop"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2"
          >
            <Square className="h-4 w-4" strokeWidth={2} />
            Stop Simulation
          </motion.div>
        ) : (
          <motion.div
            key="start"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2"
          >
            <Play className="h-4 w-4" strokeWidth={2} />
            Start Simulation
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export default ToggleButton;