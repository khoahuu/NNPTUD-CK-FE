import { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import { notificationService, Notification } from '../services/notificationService';
import { toast } from 'sonner';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  isFetching: boolean;
  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  handleMarkAsRead: (notificationId: string) => Promise<void>;
  handleMarkAllAsRead: () => Promise<void>;
  handleDeleteNotification: (notificationId: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const AUTO_REFRESH_INTERVAL = 30000; // 30 giây

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previousNotificationsRef = useRef<Notification[]>([]);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const response = await notificationService.getNotifications(50, 0);
      const newNotifications = response.data;
      
      // Kiểm tra thông báo mới về cập nhật trạng thái đơn hàng
      const previousIds = new Set(previousNotificationsRef.current.map(n => n.id));
      const newOrderStatusNotifications = newNotifications.filter(
        n => !previousIds.has(n.id) && n.type === 'order_status_updated' && !n.is_read
      );
      
      // Hiển thị toast cho thông báo mới
      newOrderStatusNotifications.forEach(notification => {
        toast.info(notification.content, {
          description: notification.title,
          duration: 5000,
        });
      });
      
      setNotifications(newNotifications);
      previousNotificationsRef.current = newNotifications;
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      toast.error('Không thể tải thông báo');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      setIsFetching(true);
      const response = await notificationService.getUnreadCount();
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    } finally {
      setIsFetching(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, is_read: true } : n
        )
      );
      await fetchUnreadCount();
      toast.success('Đã đánh dấu là đã đọc');
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      toast.error('Không thể cập nhật thông báo');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true }))
      );
      setUnreadCount(0);
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      toast.error('Không thể cập nhật thông báo');
    }
  };

  const handleDeleteNotification = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      await fetchUnreadCount();
      toast.success('Đã xóa thông báo');
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast.error('Không thể xóa thông báo');
    }
  };

  const refreshNotifications = async () => {
    await Promise.all([fetchNotifications(), fetchUnreadCount()]);
  };

  // Khởi tạo - Fetch dữ liệu khi mount
  useEffect(() => {
    refreshNotifications();
  }, []);

  // Auto-refresh unread count và notifications mỗi 30 giây
  useEffect(() => {
    refreshIntervalRef.current = setInterval(() => {
      fetchUnreadCount();
      fetchNotifications();
    }, AUTO_REFRESH_INTERVAL);

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    isLoading,
    isFetching,
    fetchNotifications,
    fetchUnreadCount,
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDeleteNotification,
    refreshNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
