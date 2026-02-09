import type { ToastMessage, ToastType } from '../types';

type ToastListener = (toast: ToastMessage) => void;

class ToastManager {
  private listeners: ToastListener[] = [];
  private toastId = 0;

  subscribe(listener: ToastListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  show(type: ToastType, message: string, duration = 5000): void {
    const toast: ToastMessage = {
      id: `toast-${++this.toastId}`,
      type,
      message,
      duration,
    };

    this.listeners.forEach(listener => listener(toast));
  }

  success(message: string, duration?: number): void {
    this.show('success', message, duration);
  }

  error(message: string, duration?: number): void {
    this.show('error', message, duration);
  }

  warning(message: string, duration?: number): void {
    this.show('warning', message, duration);
  }

  info(message: string, duration?: number): void {
    this.show('info', message, duration);
  }
}

export const toast = new ToastManager();
