import { useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { NotificationItem } from '../components/Notifications/NotificationItem';
import { Bell } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Notification } from '../services/notificationService';

export function NotificationsPage() {
  const {
    notifications,
    isLoading,
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDeleteNotification,
    refreshNotifications,
  } = useNotifications();

  useEffect(() => {
    refreshNotifications();
  }, []);

  const unreadNotifications = notifications.filter((n: Notification) => !n.is_read);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Thông báo</h1>
          <p className="text-gray-600">
            Quản lý tất cả thông báo của bạn
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg border">
            <p className="text-sm text-gray-600">Tổng thông báo</p>
            <p className="text-2xl font-bold text-gray-900">
              {notifications.length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border">
            <p className="text-sm text-gray-600">Chưa đọc</p>
            <p className="text-2xl font-bold text-blue-600">
              {unreadNotifications.length}
            </p>
          </div>
        </div>

        {/* Toolbar */}
        {unreadNotifications.length > 0 && (
          <div className="mb-4 flex gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Đánh dấu tất cả là đã đọc
            </Button>
          </div>
        )}

        {/* Content */}
        <div className="bg-white rounded-lg border">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg text-gray-500 mb-2">Không có thông báo</p>
              <p className="text-sm text-gray-400">
                Bạn sẽ nhận được thông báo khi có hoạt động mới
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification: Notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={handleMarkAsRead}
                  onDelete={handleDeleteNotification}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
