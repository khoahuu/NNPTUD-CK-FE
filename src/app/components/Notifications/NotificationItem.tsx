import { Notification } from '../../services/notificationService';
import { Bell, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/button';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function NotificationItem({
  notification,
  onMarkAsRead,
  onDelete,
}: NotificationItemProps) {
  const handleMarkAsRead = async () => {
    await onMarkAsRead(notification.id);
  };

  const handleDelete = async () => {
    await onDelete(notification.id);
  };

  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'order':
      case 'order_status_updated':
        return '📦';
      case 'promotion':
        return '🎁';
      case 'message':
        return '💬';
      case 'system':
      default:
        return '🔔';
    }
  };

  const getTypeLabel = () => {
    switch (notification.type) {
      case 'order':
        return 'Đơn hàng';
      case 'order_status_updated':
        return 'Cập nhật đơn hàng';
      case 'promotion':
        return 'Khuyến mãi';
      case 'message':
        return 'Tin nhắn';
      case 'system':
        return 'Hệ thống';
      default:
        return 'Thông báo';
    }
  };

  const timeAgo = formatDistanceToNow(new Date(notification.created_at), {
    addSuffix: true,
    locale: vi,
  });

  return (
    <div
      className={`p-4 border-b transition-colors ${
        notification.is_read
          ? 'bg-white hover:bg-gray-50'
          : 'bg-blue-50 hover:bg-blue-100'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="text-2xl pt-1">{getNotificationIcon()}</div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-gray-900 truncate">
                  {notification.title}
                </h3>
                <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full whitespace-nowrap">
                  {getTypeLabel()}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {notification.content}
              </p>
              <p className="text-xs text-gray-400 mt-1">{timeAgo}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1 pt-1">
          {!notification.is_read && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={handleMarkAsRead}
              title="Đánh dấu là đã đọc"
            >
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={handleDelete}
            title="Xóa thông báo"
          >
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      </div>

      {/* Unread indicator */}
      {!notification.is_read && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-600 rounded-r"></div>
      )}
    </div>
  );
}
