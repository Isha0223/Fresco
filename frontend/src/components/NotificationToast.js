import React from 'react';
import { useNotification } from '../context/NotificationContext';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import './NotificationToast.css';

const NotificationToast = () => {
  const { notifications, markAsRead } = useNotification();

  // Filter for unread notifications and only show the latest ones
  const activeNotifications = notifications.filter(n => !n.read).slice(0, 3);

  return (
    <div className="notification-toast-container">
      {activeNotifications.map((note) => (
        <div key={note.id} className={`notification-toast ${note.type}`}>
          <div className="notification-icon">
            {note.type === 'success' && <CheckCircle size={20} />}
            {note.type === 'error' && <AlertCircle size={20} />}
            {note.type === 'warning' && <AlertTriangle size={20} />}
            {note.type === 'info' && <Info size={20} />}
          </div>

          <div className="notification-content">
            <p className="notification-message">{note.message}</p>
            <span className="notification-time">{note.time}</span>
          </div>

          <button
            className="notification-close"
            onClick={() => markAsRead(note.id)}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationToast;