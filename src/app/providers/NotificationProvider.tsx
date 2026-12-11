// NotificationProvider.tsx
import type { NotificationType } from "@/features/notification/types";
import {
  createContext,
  useEffect,
  useState,
  useContext,
  type ReactNode,
} from "react";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { hasRole } from "@/features/auth/utils/authHelpers";

interface NotificationContextType {
  notifications: NotificationType[];
  unreadCount: number;
  markAsRead: (id: string | number) => void;
  markAllAsRead: () => void;
}

export const NotificationContext = createContext<NotificationContextType | null>(null);

interface NotificationProviderProps {
  children: ReactNode;
}

interface OrderCreatedEvent {
  order_id: number | string;
  order_number?: string;
  is_test?: boolean;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const isAdmin = hasRole(user, "admin");

  useEffect(() => {
    const echo = window.Echo;

    if (!isAuthenticated || !isAdmin || !echo) {
      return;
    }

    echo.private("admin.orders").listen(".order.created", (event: OrderCreatedEvent) => {
      if (event.is_test) {
        return;
      }

      const displayId = event.order_number || event.order_id;

      const newNotification: NotificationType = {
        id: event.order_id,
        title: `طلب جديد #${displayId}`,
        message: `تم إنشاء طلب جديد برقم #${displayId}`,
        time: "الآن",
        isRead: false,
        type: "order",
      };

      setNotifications((prev) => [newNotification, ...prev]);
    });

    return () => {
      echo.leave("admin.orders");
    };
  }, [isAuthenticated, isAdmin]);

  const markAsRead = (id: string | number) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === id ? { ...notif, isRead: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notif) => ({ ...notif, isRead: true }))
    );
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}