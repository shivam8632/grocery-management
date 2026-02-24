/**
 * CRM Store - Leads, Activities, Tasks, Tags, Notifications
 * Complements hotel-store with enterprise CRM features.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ───────────────────────────────────────────────────────────────
export type LeadStage = "new" | "contacted" | "qualified" | "proposal" | "won" | "lost";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  stage: LeadStage;
  value?: number;
  source?: string;
  tags: string[];
  notes?: string;
  guestId?: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType = "call" | "email" | "note" | "meeting" | "task";

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  entityType: "guest" | "booking" | "lead";
  entityId: string;
  userId?: string;
  createdAt: string;
}

export type TaskStatus = "todo" | "in_progress" | "done" | "cancelled";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  entityType?: "guest" | "booking" | "lead";
  entityId?: string;
  assignedTo?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export type NotificationType = "info" | "success" | "warning" | "reminder";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  read: boolean;
  entityType?: string;
  entityId?: string;
  createdAt: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────
const generateId = () =>
  (Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 12);
const now = () => new Date().toISOString();

// ─── Default Tags ─────────────────────────────────────────────────────────
const defaultTags: Tag[] = [
  { id: "t1", name: "VIP", color: "#8b5cf6" },
  { id: "t2", name: "Repeat", color: "#06b6d4" },
  { id: "t3", name: "Corporate", color: "#3b82f6" },
  { id: "t4", name: "Family", color: "#22c55e" },
  { id: "t5", name: "Honeymoon", color: "#ec4899" }
];

// ─── Store ────────────────────────────────────────────────────────────────
interface CRMState {
  leads: Lead[];
  activities: Activity[];
  tasks: Task[];
  tags: Tag[];
  notifications: Notification[];

  // Leads
  addLead: (lead: Omit<Lead, "id" | "createdAt" | "updatedAt">) => Lead;
  updateLead: (id: string, data: Partial<Lead>) => Lead | undefined;
  updateLeadStage: (id: string, stage: LeadStage) => void;
  deleteLead: (id: string) => void;
  getLeadsByStage: (stage: LeadStage) => Lead[];

  // Activities
  addActivity: (activity: Omit<Activity, "id" | "createdAt">) => Activity;
  getActivitiesByEntity: (entityType: string, entityId: string) => Activity[];

  // Tasks
  addTask: (task: Omit<Task, "id" | "createdAt">) => Task;
  updateTask: (id: string, data: Partial<Task>) => Task | undefined;
  deleteTask: (id: string) => void;
  getTasksByEntity: (entityType: string, entityId: string) => Task[];
  getUpcomingTasks: (limit?: number) => Task[];
  getOverdueTasks: () => Task[];

  // Tags
  addTag: (tag: Omit<Tag, "id">) => Tag;
  getTag: (id: string) => Tag | undefined;

  // Notifications
  addNotification: (n: Omit<Notification, "id" | "read" | "createdAt">) => Notification;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  getUnreadCount: () => number;

  // Export
  exportToCSV: (entity: "leads" | "guests" | "bookings", data: unknown[]) => string;
}

export const useCRMStore = create<CRMState>()(
  persist(
    (set, get) => ({
      leads: [],
      activities: [],
      tasks: [],
      tags: defaultTags,
      notifications: [
        {
          id: "welcome",
          type: "info",
          title: "Welcome to your CRM",
          message: "Track leads, activities, and tasks to grow your business.",
          read: false,
          createdAt: now()
        }
      ],

      addLead: (lead) => {
        const newLead: Lead = {
          ...lead,
          id: generateId(),
          tags: lead.tags || [],
          createdAt: now(),
          updatedAt: now()
        };
        set((s) => ({ leads: [...s.leads, newLead] }));
        return newLead;
      },
      updateLead: (id, data) => {
        let updated: Lead | undefined;
        set((s) => ({
          leads: s.leads.map((l) => {
            if (l.id !== id) return l;
            updated = { ...l, ...data, updatedAt: now() };
            return updated;
          })
        }));
        return updated;
      },
      updateLeadStage: (id, stage) => {
        set((s) => ({
          leads: s.leads.map((l) => (l.id === id ? { ...l, stage, updatedAt: now() } : l))
        }));
      },
      deleteLead: (id) => set((s) => ({ leads: s.leads.filter((l) => l.id !== id) })),
      getLeadsByStage: (stage) => get().leads.filter((l) => l.stage === stage),

      addActivity: (activity) => {
        const newActivity: Activity = {
          ...activity,
          id: generateId(),
          createdAt: now()
        };
        set((s) => ({ activities: [...s.activities, newActivity] }));
        return newActivity;
      },
      getActivitiesByEntity: (entityType, entityId) =>
        get()
          .activities.filter((a) => a.entityType === entityType && a.entityId === entityId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

      addTask: (task) => {
        const newTask: Task = {
          ...task,
          id: generateId(),
          createdAt: now()
        };
        set((s) => ({ tasks: [...s.tasks, newTask] }));
        return newTask;
      },
      updateTask: (id, data) => {
        let updated: Task | undefined;
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== id) return t;
            updated = {
              ...t,
              ...data,
              ...(data.status === "done" ? { completedAt: now() } : {})
            };
            return updated;
          })
        }));
        return updated;
      },
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      getTasksByEntity: (entityType, entityId) =>
        get().tasks.filter(
          (t) => t.entityType === entityType && t.entityId === entityId && t.status !== "cancelled"
        ),
      getUpcomingTasks: (limit = 10) => {
        const today = new Date().toISOString().slice(0, 10);
        return get()
          .tasks.filter((t) => t.status === "todo" || t.status === "in_progress")
          .filter((t) => t.dueDate && t.dueDate >= today)
          .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""))
          .slice(0, limit);
      },
      getOverdueTasks: () => {
        const today = new Date().toISOString().slice(0, 10);
        return get().tasks.filter(
          (t) =>
            (t.status === "todo" || t.status === "in_progress") && t.dueDate && t.dueDate < today
        );
      },

      addTag: (tag) => {
        const newTag: Tag = { ...tag, id: generateId() };
        set((s) => ({ tags: [...s.tags, newTag] }));
        return newTag;
      },
      getTag: (id) => get().tags.find((t) => t.id === id),

      addNotification: (n) => {
        const newN: Notification = {
          ...n,
          id: generateId(),
          read: false,
          createdAt: now()
        };
        set((s) => ({ notifications: [newN, ...s.notifications] }));
        return newN;
      },
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
        })),
      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true }))
        })),
      deleteNotification: (id) =>
        set((s) => ({
          notifications: s.notifications.filter((n) => n.id !== id)
        })),
      getUnreadCount: () => get().notifications.filter((n) => !n.read).length,

      exportToCSV: (entity, data) => {
        if (!data.length) return "";
        const headers = Object.keys(data[0] as object).join(",");
        const rows = (data as object[]).map((row) =>
          Object.values(row)
            .map((v) => (typeof v === "string" && v.includes(",") ? `"${v}"` : v))
            .join(",")
        );
        return [headers, ...rows].join("\n");
      }
    }),
    { name: "crm-storage" }
  )
);
