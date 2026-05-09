import { useCallback, useEffect, useState } from 'react';
import { notificationApi } from '../api/notificationApi';
import type { Notificacion } from '../types';

export function useNotificaciones() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notificacion[]>([]);

  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await notificationApi.countNoLeidas();
      setCount(response.data.count);
    } catch {
      // Keep the previous count if notifications cannot be loaded.
    }
  }, []);

  const loadUnreadNotifications = useCallback(async () => {
    try {
      const response = await notificationApi.getNoLeidas();
      setNotifications(response.data);
    } catch {
      // Keep the previous list if notifications cannot be loaded.
    }
  }, []);

  useEffect(() => {
    void loadUnreadCount();
    const intervalId = setInterval(() => {
      void loadUnreadCount();
    }, 30000);

    return () => {
      clearInterval(intervalId);
    };
  }, [loadUnreadCount]);

  const toggleNotifications = useCallback(() => {
    setOpen((currentOpen) => {
      const nextOpen = !currentOpen;
      if (!currentOpen) {
        void loadUnreadNotifications();
      }
      return nextOpen;
    });
  }, [loadUnreadNotifications]);

  const markAllRead = useCallback(async () => {
    try {
      await notificationApi.marcarTodasLeidas();
      setCount(0);
      setNotifications([]);
      setOpen(false);
    } catch {
      // Ignore failure for now; the UI keeps the current state.
    }
  }, []);

  const markOneRead = useCallback(async (id: number) => {
    try {
      await notificationApi.marcarLeida(id);
      setNotifications((currentNotifications) => currentNotifications.filter((notification) => notification.id !== id));
      setCount((currentCount) => Math.max(0, currentCount - 1));
    } catch {
      // Ignore failure for now; the UI keeps the current state.
    }
  }, []);

  return { count, open, notifications, toggleNotifications,
    markAllRead, markOneRead, setOpen };
}
