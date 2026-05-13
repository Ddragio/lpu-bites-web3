/* ===== NotificationBadge — Bell icon with dropdown ===== */
import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import './NotificationBadge.css';

export default function NotificationBadge() {
  const { notifications, unreadCount, markNotificationRead } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const count = unreadCount();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'score_change': return '📊';
      case 'review': return '⭐';
      case 'flag': return '🚩';
      default: return '🔔';
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="notif-container" ref={ref}>
      <button className="notif-bell" onClick={() => setOpen(!open)} id="notification-bell">
        🔔
        {count > 0 && <span className="notif-count">{count}</span>}
      </button>
      {open && (
        <div className="notif-dropdown animate-scale-in">
          <div className="notif-header">
            <h4>Notifications</h4>
            <span className="notif-badge-count">{count} new</span>
          </div>
          <div className="notif-list">
            {notifications.slice(0, 8).map(n => (
              <button
                key={n.id}
                className={`notif-item ${!n.read ? 'unread' : ''}`}
                onClick={() => markNotificationRead(n.id)}
              >
                <span className="notif-icon">{getIcon(n.type)}</span>
                <div className="notif-content">
                  <span className="notif-title">{n.title}</span>
                  <span className="notif-msg">{n.message}</span>
                  <span className="notif-time">{timeAgo(n.createdAt)}</span>
                </div>
                {!n.read && <span className="notif-dot" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
