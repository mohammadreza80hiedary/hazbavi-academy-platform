import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-4 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const tone =
          toast.type === 'success'
            ? {
                border: 'border-emerald-500/45 dark:border-[#10B981]/40',
                icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#10B981] shrink-0" />,
                titleColor: 'text-emerald-700 dark:text-[#10B981]',
              }
            : toast.type === 'error'
            ? {
                border: 'border-red-500/45 dark:border-[#EF4444]/40',
                icon: <XCircle className="w-5 h-5 text-red-600 dark:text-[#EF4444] shrink-0" />,
                titleColor: 'text-red-700 dark:text-[#EF4444]',
              }
            : toast.type === 'warning'
            ? {
                border: 'border-amber-500/50 dark:border-[#F59E0B]/40',
                icon: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-[#F59E0B] shrink-0" />,
                titleColor: 'text-amber-700 dark:text-[#F59E0B]',
              }
            : {
                border: 'border-amber-500/45 dark:border-[#F5B800]/40',
                icon: <Info className="w-5 h-5 text-amber-600 dark:text-[#F5B800] shrink-0" />,
                titleColor: 'text-amber-800 dark:text-[#FFD43B]',
              };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-white/96 dark:bg-[#161922]/96 backdrop-blur-md border ${tone.border} shadow-2xl transition-all duration-200`}
          >
            {tone.icon}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-bold leading-snug ${tone.titleColor}`}>{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-slate-600 dark:text-zinc-300 mt-1 leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-1 rounded-md text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shrink-0"
              aria-label="بستن اعلان"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
