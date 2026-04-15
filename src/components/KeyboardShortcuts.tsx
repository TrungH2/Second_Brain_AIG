import { motion, AnimatePresence } from 'framer-motion';
import { X, Command } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const shortcuts = [
  { keys: ['Ctrl', 'K'], desc: 'Add new note' },
  { keys: ['Ctrl', '/'], desc: 'Toggle chat panel' },
  { keys: ['?'], desc: 'Show keyboard shortcuts' },
  { keys: ['Esc'], desc: 'Close modal / panel' },
];

export default function KeyboardShortcuts({ isOpen, onClose }: Props) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-[70] mx-4"
          >
            <div className="bg-surface border border-surface-border rounded-xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
                <div className="flex items-center gap-2">
                  <Command className="w-4 h-4 text-accent" />
                  <h3 className="text-sm font-display font-semibold text-text-primary">Keyboard Shortcuts</h3>
                </div>
                <button onClick={onClose} className="p-1 rounded-lg hover:bg-primary text-text-muted hover:text-text-primary transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                {shortcuts.map(({ keys, desc }) => (
                  <div key={desc} className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary">{desc}</span>
                    <div className="flex gap-1">
                      {keys.map((k) => (
                        <kbd key={k} className="px-2 py-1 bg-primary border border-surface-border rounded text-xs font-mono text-text-primary min-w-[28px] text-center">
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
