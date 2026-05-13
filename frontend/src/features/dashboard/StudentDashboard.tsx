/* ===== Student/Faculty Dashboard ===== */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import OutletCard from '../../components/OutletCard';
import './Dashboard.css';

export default function StudentDashboard() {
  const { user, outlets, reviews, notifications, toggleFavorite } = useStore();
  const [activeTab, setActiveTab] = useState<'feed' | 'favorites' | 'reviews' | 'notifications'>('feed');

  const favoriteOutlets = useMemo(() =>
    outlets.filter(o => user?.favoriteOutlets.includes(o.id)),
    [outlets, user]
  );

  const myReviews = useMemo(() =>
    reviews.filter(r => r.userId === user?.id),
    [reviews, user]
  );

  const feedOutlets = useMemo(() => {
    // Personalized: show outlets from favorite zones first, then top-rated
    const favZones = favoriteOutlets.map(o => o.zoneId);
    const zoneOutlets = outlets.filter(o => favZones.includes(o.zoneId) && !user?.favoriteOutlets.includes(o.id));
    const others = outlets.filter(o => !favZones.includes(o.zoneId) && !user?.favoriteOutlets.includes(o.id));
    return [...zoneOutlets.sort((a, b) => b.aiScore - a.aiScore), ...others.sort((a, b) => b.aiScore - a.aiScore)].slice(0, 8);
  }, [outlets, favoriteOutlets, user]);

  return (
    <div className="page dashboard-page">
      <div className="dashboard-layout">
        {/* Sidebar */}
        <aside className="dash-sidebar glass">
          <div className="ds-user">
            <div className="ds-avatar">{user?.name?.charAt(0)}</div>
            <div className="ds-user-info">
              <span className="ds-user-name">{user?.name}</span>
              <span className="ds-user-role">{user?.role}</span>
            </div>
          </div>
          <nav className="ds-nav">
            {(['feed', 'favorites', 'reviews', 'notifications'] as const).map(tab => (
              <button
                key={tab}
                className={`ds-nav-item ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'feed' && '📊'}
                {tab === 'favorites' && '❤️'}
                {tab === 'reviews' && '💬'}
                {tab === 'notifications' && '🔔'}
                <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
                {tab === 'notifications' && notifications.filter(n => !n.read).length > 0 && (
                  <span className="ds-nav-badge">{notifications.filter(n => !n.read).length}</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="dash-content">
          {activeTab === 'feed' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">Your Feed</h2>
              <p className="section-subtitle">Based on your favorite zones and top-rated outlets</p>
              <div className="outlet-grid stagger-children">
                {feedOutlets.map(outlet => (
                  <OutletCard key={outlet.id} outlet={outlet} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'favorites' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">❤️ Saved Outlets</h2>
              {favoriteOutlets.length === 0 ? (
                <div className="dash-empty">
                  <span>🤍</span>
                  <p>No favorites yet. Start exploring!</p>
                  <Link to="/outlets" className="btn btn-primary">Browse Outlets</Link>
                </div>
              ) : (
                <div className="outlet-grid stagger-children">
                  {favoriteOutlets.map(outlet => (
                    <div key={outlet.id} className="fav-card-wrap">
                      <OutletCard outlet={outlet} />
                      <button className="fav-remove btn btn-sm btn-secondary" onClick={() => toggleFavorite(outlet.id)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">💬 My Reviews</h2>
              {myReviews.length === 0 ? (
                <div className="dash-empty">
                  <span>💬</span>
                  <p>You haven't written any reviews yet.</p>
                </div>
              ) : (
                <div className="dash-review-list">
                  {myReviews.map(review => {
                    const outlet = outlets.find(o => o.id === review.outletId);
                    return (
                      <div key={review.id} className="dash-review card">
                        <div className="dr-header">
                          <Link to={`/outlet/${review.outletId}`} className="dr-outlet">{outlet?.name}</Link>
                          <span className="dr-date">{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="dr-stars">
                          {'★'.repeat(Math.round(review.ratings.overall))}
                          {'☆'.repeat(5 - Math.round(review.ratings.overall))}
                          <span>{review.ratings.overall.toFixed(1)}</span>
                        </div>
                        <p className="dr-comment">{review.comment}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">🔔 Notifications</h2>
              <div className="dash-notif-list">
                {notifications.map(n => (
                  <div key={n.id} className={`dash-notif card ${!n.read ? 'unread' : ''}`}>
                    <span className="dn-icon">
                      {n.type === 'score_change' ? '📊' : n.type === 'review' ? '⭐' : n.type === 'flag' ? '🚩' : '🔔'}
                    </span>
                    <div className="dn-content">
                      <span className="dn-title">{n.title}</span>
                      <span className="dn-msg">{n.message}</span>
                      <span className="dn-time">{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
