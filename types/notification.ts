/**
 * Notification Type Definitions
 * Types for real-time notification system
 */

export type NotificationType = "follow" | "favorite" | "listing" | "ticket" | "message" | "team" | "system" | "alert";

export type NotificationStatus = "read" | "unread";

export interface NotificationUser {
  id: string | number;
  name: string;
  avatar?: string;
}

export interface NotificationAction {
  label: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  action?: string;
}

export interface Notification {
  id: number | string;
  title: string;
  message: string;
  type: NotificationType;
  status: NotificationStatus;
  createdAt: string;
  /** If null/undefined, notification is unread */
  readAt?: string | null;
  read_at?: string | null;
  user?: NotificationUser;
  actions?: NotificationAction[];
  data?: Record<string, any>;
}

export interface NotificationResponse {
  success: boolean;
  data: Notification[];
  meta?: {
    total: number;
    unread_count: number;
    current_page: number;
    per_page: number;
    last_page: number;
  };
}

export interface NotificationCountResponse {
  success: boolean;
  data: {
    total: number;
    unread: number;
  };
}

export interface MarkReadResponse {
  success: boolean;
  message: string;
}

export interface DeleteNotificationResponse {
  success: boolean;
  message: string;
}

// Pusher event types
export interface PusherNotificationEvent {
  notification: Notification;
}

export interface FetchNotificationsParams {
  page?: number;
  perPage?: number;
  search?: string;
  [key: string]: unknown;
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  isConnected: boolean;
  fetchNotifications: (params?: FetchNotificationsParams) => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: number | string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: number | string) => Promise<void>;
  deleteAll: (ids: (number | string)[]) => Promise<void>;
  clearAll: () => Promise<void>;
}
