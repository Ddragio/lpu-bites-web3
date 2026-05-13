/* ===== Vendor Dashboard ===== */
import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useStore } from '../../store';
import PhotoUploadZone from '../../components/PhotoUploadZone';
import HygieneScoreGauge from '../../components/HygieneScoreGauge';
import './Dashboard.css';
import './VendorDashboard.css';

export default function VendorDashboard() {
  const { user, outlets, reviews } = useStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'photos' | 'reviews' | 'menu'>('overview');

  // Vendor sees only their own outlet
  const myOutlet = useMemo(() =>
    outlets.find(o => o.vendorId === 'v1'), // Mock: first vendor
    [outlets]
  );

  const myReviews = useMemo(() =>
    reviews.filter(r => r.outletId === myOutlet?.id),
    [reviews, myOutlet]
  );

  if (!myOutlet) {
    return (
      <div className="page dashboard-page">
        <div className="container dash-empty">
          <span>🏪</span>
          <p>No outlet assigned to your account yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page dashboard-page">
      <div className="dashboard-layout">
        <aside className="dash-sidebar glass">
          <div className="ds-user">
            <div className="ds-avatar" style={{ background: 'var(--accent-mint)' }}>🏪</div>
            <div className="ds-user-info">
              <span className="ds-user-name">{user?.name}</span>
              <span className="ds-user-role">Vendor</span>
            </div>
          </div>
          <div className="vd-outlet-status">
            <span className={`badge ${myOutlet.status === 'verified' ? 'badge-green' : myOutlet.status === 'flagged' ? 'badge-red' : 'badge-yellow'}`}>
              {myOutlet.status === 'verified' ? '✓ Verified' : myOutlet.status === 'flagged' ? '⚠ Flagged' : '⏳ Under Review'}
            </span>
          </div>
          <nav className="ds-nav">
            {(['overview', 'photos', 'reviews', 'menu'] as const).map(tab => (
              <button
                key={tab}
                className={`ds-nav-item ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'overview' && '📊'}
                {tab === 'photos' && '📸'}
                {tab === 'reviews' && '💬'}
                {tab === 'menu' && '📋'}
                <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="dash-content">
          {activeTab === 'overview' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">{myOutlet.name}</h2>
              <p className="section-subtitle">{myOutlet.zone}</p>

              <div className="vd-overview-grid">
                <div className="vd-score-card card">
                  <h3>AI Hygiene Score</h3>
                  <HygieneScoreGauge score={myOutlet.aiScore} confidence={myOutlet.aiConfidence} size={160} />
                </div>

                <div className="vd-stats-card card">
                  <div className="vd-stat">
                    <span className="vd-stat-num">{myOutlet.totalReviews}</span>
                    <span className="vd-stat-label">Total Reviews</span>
                  </div>
                  <div className="vd-stat">
                    <span className="vd-stat-num">{myOutlet.userRating.overall.toFixed(1)}</span>
                    <span className="vd-stat-label">Avg Rating</span>
                  </div>
                  <div className="vd-stat">
                    <span className="vd-stat-num" style={{ color: 'var(--accent-mint)' }}>
                      {Math.round((myOutlet.recommendYes / (myOutlet.recommendYes + myOutlet.recommendNo)) * 100)}%
                    </span>
                    <span className="vd-stat-label">Recommend</span>
                  </div>
                </div>
              </div>

              <div className="vd-chart card">
                <h3>Score History (30 Days)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={myOutlet.scoreHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fill: '#666', fontSize: 10 }} tickFormatter={(v) => v.slice(5)} interval={6} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#666', fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="score" stroke="#FF6B2B" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'photos' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">📸 Photo Management</h2>
              <p className="section-subtitle">Upload new photos to trigger AI re-evaluation</p>
              <PhotoUploadZone label="Upload outlet photo for AI analysis" />

              <div className="vd-photo-grid">
                {myOutlet.photos.map(photo => (
                  <div key={photo.id} className="vd-photo card">
                    <img src={photo.url} alt="Outlet" />
                    <div className="vd-photo-meta">
                      <span>{new Date(photo.uploadedAt).toLocaleDateString()}</span>
                      <span className="badge badge-green">{photo.uploadedBy}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">💬 Reviews Inbox</h2>
              <p className="section-subtitle">{myReviews.length} reviews for {myOutlet.name}</p>

              <div className="dash-review-list">
                {myReviews.map(review => (
                  <div key={review.id} className="dash-review card">
                    <div className="dr-header">
                      <div className="vd-reviewer">
                        <div className="rc-avatar">{review.userName.charAt(0)}</div>
                        <span className="dr-outlet">{review.userName}</span>
                      </div>
                      <span className="dr-date">{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="dr-stars">
                      {'★'.repeat(Math.round(review.ratings.overall))}
                      {'☆'.repeat(5 - Math.round(review.ratings.overall))}
                      <span>{review.ratings.overall.toFixed(1)}</span>
                      <span className={`vd-rec-badge ${review.recommend ? 'yes' : 'no'}`}>
                        {review.recommend ? '👍 Recommended' : '👎 Not Recommended'}
                      </span>
                    </div>
                    <p className="dr-comment">{review.comment}</p>
                    <button className="btn btn-sm btn-outline" style={{ marginTop: '12px' }}>
                      Reply to Review
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">📋 Menu Management</h2>
              <div className="vd-menu-list">
                {myOutlet.menuItems.map(item => (
                  <div key={item.id} className="vd-menu-item card">
                    <div className="mi-info">
                      <span className="mi-name">{item.name}</span>
                      <span className="mi-category">{item.category}</span>
                    </div>
                    <div className="mi-right">
                      <span className="mi-price">₹{item.price}</span>
                      <span className={`mi-avail ${item.isAvailable ? 'available' : ''}`}>
                        {item.isAvailable ? '● Available' : '● Unavailable'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" style={{ marginTop: '16px' }}>+ Add Menu Item</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
