import { useState, useEffect } from 'react';
import type { ToastMessage } from '../types';
import { toast as toastManager } from '../utils/toast';

export default function Toast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const unsubscribe = toastManager.subscribe((newToast) => {
      setToasts(prev => [...prev, newToast]);

      // Auto-remove after duration
      if (newToast.duration) {
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== newToast.id));
        }, newToast.duration);
      }
    });

    return unsubscribe;
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const getToastStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-500/90 border-green-400';
      case 'error':
        return 'bg-red-500/90 border-red-400';
      case 'warning':
        return 'bg-yellow-500/90 border-yellow-400';
      case 'info':
        return 'bg-blue-500/90 border-blue-400';
      default:
        return 'bg-slate-700/90 border-slate-600';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '';
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`${getToastStyles(toast.type)} border-2 rounded-lg shadow-lg p-4 flex items-start space-x-3 animate-slide-in backdrop-blur-sm`}
        >
          <span className="text-white text-xl font-bold flex-shrink-0">
            {getIcon(toast.type)}
          </span>
          <p className="text-white flex-1 text-sm">{toast.message}</p>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-white hover:text-gray-200 transition-colors flex-shrink-0"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
