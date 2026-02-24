"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import type { Notification, NotificationContextType } from "@/types/notification";
import { useCRMStore } from "@/store/crm-store";
// CRM store Notification type (different from API Notification)
type CrmNotif = { id: string; title: string; message?: string; read: boolean; type: string; createdAt: string };

const defaultContextValue: NotificationContextType = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isConnected: false,
  fetchNotifications: async () => { },
  fetchUnreadCount: async () => { },
  markAsRead: async () => { },
  markAllAsRead: async () => { },
  deleteNotification: async () => { },
  deleteAll: async () => { },
  clearAll: async () => { },
};

const NotificationContext = createContext<NotificationContextType>(defaultContextValue);

interface NotificationProviderProps {
  children: ReactNode;
}

function mapCrmToNotification(n: CrmNotif): Notification {
  const type = n.type === "reminder" ? "alert" : n.type === "success" ? "message" : "ticket";
  return {
    id: n.id,
    title: n.title,
    message: n.message || "",
    type: type as Notification["type"],
    status: n.read ? "read" : "unread",
    createdAt: n.createdAt,
    read_at: n.read ? n.createdAt : null,
    readAt: n.read ? n.createdAt : null,
  };
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const crmNotifications = useCRMStore((s) => s.notifications);
  const markCrmRead = useCRMStore((s) => s.markNotificationRead);
  const markAllCrmRead = useCRMStore((s) => s.markAllNotificationsRead);
  const deleteCrmNotification = useCRMStore((s) => s.deleteNotification);

  useEffect(() => {
    const mapped = crmNotifications.map(mapCrmToNotification);
    setNotifications(mapped);
    setUnreadCount(crmNotifications.filter((n) => !n.read).length);
  }, [crmNotifications]);

  const markAsRead = useCallback(async (id: number | string) => {
    markCrmRead(String(id));
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status: "read" as const, read_at: new Date().toISOString() } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, [markCrmRead]);

  const markAllAsRead = useCallback(async () => {
    markAllCrmRead();
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, status: "read" as const, read_at: new Date().toISOString() }))
    );
    setUnreadCount(0);
  }, [markAllCrmRead]);

  const fetchUnreadCount = useCallback(async () => {
    setUnreadCount(crmNotifications.filter((n) => !n.read).length);
  }, [crmNotifications]);

  const fetchNotifications = useCallback(async () => {
    setNotifications(crmNotifications.map(mapCrmToNotification));
    setUnreadCount(crmNotifications.filter((n) => !n.read).length);
  }, [crmNotifications]);

  const deleteNotification = useCallback(async (id: number | string) => {
    deleteCrmNotification(String(id));
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, [deleteCrmNotification]);

  const deleteAll = useCallback(async (ids: (number | string)[]) => {
    if (!ids?.length) return;
    const idSet = new Set(ids.map(String));
    setNotifications((prev) => prev.filter((n) => !idSet.has(String(n.id))));
    setUnreadCount(0);
  }, []);

  const clearAll = useCallback(async () => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    isLoading: false,
    isConnected: false,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll,
    clearAll,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications(): NotificationContextType {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
