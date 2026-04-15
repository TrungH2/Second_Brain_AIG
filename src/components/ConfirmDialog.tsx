/* eslint-disable react-refresh/only-export-components */
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'default';
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmDialogInternal({
  isOpen, title, message,
  confirmText = 'Confirm', cancelText = 'Cancel',
  variant = 'default', onConfirm, onCancel,
}: ConfirmDialogProps) {
  const variantStyles = {
    danger: { icon: <Trash2 className="w-5 h-5" />, iconBg: 'bg-red-500/10', iconColor: 'text-red-400', btnBg: 'bg-red-500 hover:bg-red-600' },
    warning: { icon: <AlertTriangle className="w-5 h-5" />, iconBg: 'bg-amber-500/10', iconColor: 'text-amber-400', btnBg: 'bg-amber-500 hover:bg-amber-600' },
    default: { icon: <AlertTriangle className="w-5 h-5" />, iconBg: 'bg-accent/10', iconColor: 'text-accent', btnBg: 'bg-accent hover:bg-accent-hover' },
  };
  const v = variantStyles[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} transition={{ type: 'spring', duration: 0.3, bounce: 0.1 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-[60] mx-4">
            <div className="bg-surface border border-surface-border rounded-xl shadow-2xl p-6">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl ${v.iconBg} ${v.iconColor} flex items-center justify-center shrink-0`}>{v.icon}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-display font-semibold text-text-primary mb-1">{title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{message}</p>
                </div>
                <button onClick={onCancel} className="p-1 rounded-lg hover:bg-primary text-text-muted hover:text-text-primary transition-colors shrink-0"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex gap-3 mt-6 justify-end">
                <button onClick={onCancel} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary bg-primary border border-surface-border rounded-lg transition-colors">{cancelText}</button>
                <button onClick={onConfirm} className={`px-4 py-2 text-sm text-white font-medium rounded-lg transition-colors ${v.btnBg}`}>{confirmText}</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// useConfirm is the only export — avoids React Refresh warning
export function useConfirm() {
  const [state, setState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    variant: 'default' as 'danger' | 'warning' | 'default',
  });
  const resolveRef = useRef<((v: boolean) => void) | null>(null);

  const confirm = (opts: {
    title: string;
    message: string;
    confirmText?: string;
    variant?: 'danger' | 'warning' | 'default';
  }): Promise<boolean> => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setState({
        isOpen: true,
        title: opts.title,
        message: opts.message,
        confirmText: opts.confirmText || 'Confirm',
        variant: opts.variant || 'default',
      });
    });
  };

  const handleConfirm = () => {
    resolveRef.current?.(true);
    resolveRef.current = null;
    setState((s) => ({ ...s, isOpen: false }));
  };

  const handleCancel = () => {
    resolveRef.current?.(false);
    resolveRef.current = null;
    setState((s) => ({ ...s, isOpen: false }));
  };

  const dialog = (
    <ConfirmDialogInternal
      isOpen={state.isOpen}
      title={state.title}
      message={state.message}
      confirmText={state.confirmText}
      variant={state.variant}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );

  return { confirm, dialog };
}
