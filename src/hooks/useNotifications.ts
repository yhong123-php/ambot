import { useState, useCallback } from "react";
import { localDb } from "@/lib/localDb";
import { useAuth } from "./useAuth";

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
  reference_id: string | null;
  reference_type: string | null;
  created_at: string;
};

export function useNotifications() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const notifications: Notification[] = user
    ? localDb.query('notifications', { user_id: user.id })
        .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    : [];

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    localDb.update('notifications', id, { read: true });
    refresh();
  };

  const markAllAsRead = () => {
    notifications.filter((n) => !n.read).forEach((n) => {
      localDb.update('notifications', n.id, { read: true });
    });
    refresh();
  };

  // Use tick to avoid unused variable warning
  void tick;

  return { notifications, unreadCount, isLoading: false, markAsRead, markAllAsRead };
}
