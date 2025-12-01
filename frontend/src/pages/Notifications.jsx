import { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';
import { FiBell, FiCheck } from 'react-icons/fi';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const response = await notificationAPI.list();
      setNotifications(response.data.results || response.data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      loadNotifications();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'blocked':
        return '🔒';
      case 'ad':
        return '📢';
      case 'progress':
        return '📈';
      default:
        return 'ℹ️';
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'blocked':
        return 'bg-red-100 border-red-300';
      case 'ad':
        return 'bg-blue-100 border-blue-300';
      case 'progress':
        return 'bg-green-100 border-green-300';
      default:
        return 'bg-gray-100 border-gray-300';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
        <div className="flex items-center space-x-2">
          <FiBell className="w-6 h-6 text-gray-600" />
          <span className="text-sm text-gray-600">
            {notifications.filter(n => !n.is_read).length} unread
          </span>
        </div>
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg border ${
                notification.is_read ? 'bg-white' : getNotificationColor(notification.type)
              } ${!notification.is_read ? 'border-l-4' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">{getNotificationIcon(notification.type)}</span>
                    <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                    {!notification.is_read && (
                      <span className="px-2 py-1 text-xs bg-blue-600 text-white rounded-full">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 mb-2">{notification.message}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(notification.created_at).toLocaleString()}
                  </p>
                </div>
                {!notification.is_read && (
                  <button
                    onClick={() => handleMarkRead(notification.id)}
                    className="ml-4 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    title="Mark as read"
                  >
                    <FiCheck className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <FiBell className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500">No notifications yet.</p>
        </div>
      )}
    </div>
  );
};

export default Notifications;

