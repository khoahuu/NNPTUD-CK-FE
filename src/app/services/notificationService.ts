import { api } from '../../lib/api';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  content: string;
  type: string;
  is_read: boolean;
  related_object_type: string | null;
  related_object_id: number | null;
  created_at: string;
}

interface NotificationsResponse {
  success: boolean;
  data: Notification[];
}

interface UnreadCountResponse {
  success: boolean;
  data: {
    unreadCount: number;
  };
}

const BASE_PATH = '/notifications';

export const notificationService = {
  /**
   * Lấy danh sách tất cả notifications
   * @param limit - Số lượng notifications cần lấy (mặc định: 50)
   * @param offset - Vị trí bắt đầu (mặc định: 0)
   */
  getNotifications: async (limit: number = 50, offset: number = 0) => {
    return api.get<NotificationsResponse>(
      `${BASE_PATH}?limit=${limit}&offset=${offset}`
    );
  },

  /**
   * Lấy số lượng notifications chưa đọc
   */
  getUnreadCount: async () => {
    return api.get<UnreadCountResponse>(`${BASE_PATH}/unread/count`);
  },

  /**
   * Đánh dấu notification là đã đọc
   * @param notificationId - ID của notification
   */
  markAsRead: async (notificationId: string) => {
    return api.patch<{ success: boolean; data: Notification }>(
      `${BASE_PATH}/${notificationId}/read`,
      {}
    );
  },

  /**
   * Xóa notification
   * @param notificationId - ID của notification
   */
  deleteNotification: async (notificationId: string) => {
    return api.delete<{ success: boolean }>(`${BASE_PATH}/${notificationId}`);
  },

  /**
   * Đánh dấu tất cả notifications là đã đọc
   */
  markAllAsRead: async () => {
    return api.patch<{ success: boolean }>(
      `${BASE_PATH}/read/all`,
      {}
    );
  },
};
