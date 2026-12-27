import { create } from 'zustand';
import type { Notification } from '../types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  setNotifications: (notifications: Notification[]) => void;
  markRead: (id: string) => void;
  addToast: (toast: ToastMessage) => void;
  removeToast: (id: string) => void;
  toasts: ToastMessage[];
}

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  toasts: [],
  setNotifications: (notifications) =>
    set({ notifications, unreadCount: notifications.filter((n) => !n.isRead).length }),
  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),
  addToast: (toast) =>
    set((state) => ({ toasts: [...state.toasts, toast] })),
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  success: (title: string, message?: string) =>
    useNotificationStore.getState().addToast({ id: crypto.randomUUID(), title, message, type: 'success', duration: 4000 }),
  error: (title: string, message?: string) =>
    useNotificationStore.getState().addToast({ id: crypto.randomUUID(), title, message, type: 'error', duration: 6000 }),
  info: (title: string, message?: string) =>
    useNotificationStore.getState().addToast({ id: crypto.randomUUID(), title, message, type: 'info', duration: 4000 }),
  warning: (title: string, message?: string) =>
    useNotificationStore.getState().addToast({ id: crypto.randomUUID(), title, message, type: 'warning', duration: 5000 }),
};
