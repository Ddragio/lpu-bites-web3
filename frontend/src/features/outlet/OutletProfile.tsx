/* ===== Outlet Profile Page ===== */
import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useStore } from '../../store';
import HygieneScoreGauge from '../../components/HygieneScoreGauge';
import ReviewForm from '../../components/ReviewForm';
import './OutletProfile.css';

export default function OutletProfile() {
  const { id } = useParams<{ id: string }>();
  const { outlets, reviews, user, isAuthenticated, toggleFavorite } = useStore();
  const outlet = outlets.find(o => o.id === id);

  const outletReviews = useMemo(() =>
    reviews.filter(r => r.outletId === id),
    [reviews, id]
  );

  if (!outlet) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
          <h2>Outlet not found</h2>
          <Link to="/outlets" className="btn btn-primary" style={{ marginTop: '16px' }}>Browse Outlets</Link>
        </div>
      </div>
    );
  }

  const recPercent = Math.round((outlet.recommendYes / (outlet.recommendYes + outlet.recommendNo)) * 100);
  const noPercent = 100 - recPercent;
  const isFav = user?.favoriteOutlets.includes(outlet.id);
  const isFlagged = outlet.aiScore < 50;

  const ratingParams = [
    { key: 'foodTaste', label: 'Food Taste', value: outlet.userRating.foodTaste },
    { key: 'staffBehavior', label: 'Staff Behavior', value: outlet.userRating.staffBehavior },
    { key: 'portionSize', label: 'Portion Size', value: outlet.userRating.portionSize },
    { key: 'valueForMoney', label: 'Value for Money', value: outlet.userRating.valueForMoney },
    { key: 'packagingQuality', label: 'Packaging', value: outlet.userRating.packagingQuality },
  ];

  return (
    <div className="page outlet-profile">
      {/* Warning banner */}
      {isFlagged && (
        <div className="op-warning animate-fade-in">
          <div className="warning-banner container">
            ⚠️ This outlet is under hygiene review — AI score below 50
          </div>
        </div>
      )}

      {/* Recommend bar — ABOVE THE FOLD per UX rule */}
      <div className="op-recommend-bar">
        <div className="container">
          <div className="rec-bar-inner glass">
            <div className="rec-question">Would You Recommend?</div>
            <div className="rec-visual">
              <div className="rec-bar-track">
                <div className="rec-bar-yes" style={{ width: `${recPercent}%` }}>
                  👍 {recPercent}%
                </div>
                <div className="rec-bar-no" style={{ width: `${noPercent}%` }}>
                  👎 {noPercent}%
                </div>
              </div>
              <span className="rec-total">{outlet.recommendYes + outlet.recommendNo} votes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="op-hero">
        <div className="container">
          <div className="op-hero-grid">
            <div className="op-gallery">
              <img
                src={outlet.photos[0]?.url}
                alt={outlet.name}
                className="op-hero-img"
              />
              <div className="op-gallery-meta">
                <span>📷 {outlet.photos.length} photo(s)</span>
                <span>Last updated: {new Date(outlet.photos[0]?.uploadedAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="op-hero-info">
              <div className="op-badges">
                <span className={`badge ${outlet.status === 'verified' ? 'badge-green' : outlet.status === 'flagged' ? 'badge-red' : 'badge-yellow'}`}>
                  {outlet.status === 'verified' ? '✓ Verified' : outlet.status === 'flagged' ? '⚠ Flagged' : '⏳ Under Review'}
                </span>
                <span className={`badge ${outlet.isOpen ? 'badge-green' : 'badge-red'}`}>
                  {outlet.isOpen ? '● Open' : '● Closed'}
                </span>
              </div>
              <h1 className="op-name">{outlet.name}</h1>
              <div className="op-meta">
                <span className="op-zone">{outlet.zone}</span>
                <span>·</span>
                <span>{outlet.hours}</span>
              </div>
              <div className="op-trending">
                🔥 Trending: <strong>{outlet.trendingDish}</strong>
              </div>
              {isAuthenticated && (
                <div className="op-actions">
                  <button className={`btn ${isFav ? 'btn-primary' : 'btn-secondary'}`} onClick={() => toggleFavorite(outlet.id)}>
                    {isFav ? '❤️ Saved' : '🤍 Save'}
                  </button>
                  <button className="btn btn-outline btn-sm">🚩 Flag for Review</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Dual Rating */}
      <section className="op-ratings container">
        <div className="op-ratings-grid">
          {/* AI Score */}
          <div className="op-ai-card card">
            <h3 className="op-card-title">AI Hygiene Score</h3>
            <div className="op-gauge-wrap">
              <HygieneScoreGauge score={outlet.aiScore} confidence={outlet.aiConfidence} size={180} />
            </div>
            <div className="op-scan-meta">
              <span>Last scanned: {new Date(outlet.lastScanned).toLocaleString()}</span>
            </div>

            {/* Trend Chart */}
            <div className="op-trend-chart">
              <h4>30-Day Trend</h4>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={outlet.scoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#666', fontSize: 10 }}
                    tickFormatter={(v) => v.slice(5)}
                    interval={6}
                  />
                  <YAxis domain={[0, 100]} tick={{ fill: '#666', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    labelStyle={{ color: '#A0A0A0' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#FF6B2B"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, fill: '#FF6B2B' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* User Ratings */}
          <div className="op-user-card card">
            <h3 className="op-card-title">User Ratings</h3>
            <div className="op-overall-stars">
              <span className="op-overall-num">{outlet.userRating.overall.toFixed(1)}</span>
              <div className="op-stars-row">
                {'★'.repeat(Math.round(outlet.userRating.overall))}
                {'☆'.repeat(5 - Math.round(outlet.userRating.overall))}
              </div>
              <span className="op-review-count">{outlet.totalReviews} reviews</span>
            </div>

            <div className="op-param-list">
              {ratingParams.map(p => (
                <div key={p.key} className="op-param">
                  <span className="op-param-label">{p.label}</span>
                  <div className="op-param-bar-wrap">
                    <div className="op-param-bar">
                      <div className="op-param-fill" style={{ width: `${(p.value / 5) * 100}%` }} />
                    </div>
                    <span className="op-param-val">{p.value.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section className="op-menu container">
        <h2 className="section-title">📋 Menu</h2>
        <div className="op-menu-grid">
          {outlet.menuItems.map(item => (
            <div key={item.id} className="menu-item card">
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
      </section>

      {/* Reviews */}
      <section className="op-reviews container">
        <h2 className="section-title">💬 Reviews</h2>

        {isAuthenticated && <ReviewForm outletId={outlet.id} />}

        <div className="op-review-list stagger-children">
          {outletReviews.map(review => (
            <div key={review.id} className="review-card card">
              <div className="rc-header">
                <div className="rc-avatar">{review.userName.charAt(0)}</div>
                <div className="rc-meta">
                  <span className="rc-name">{review.userName}</span>
                  <span className="rc-date">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                <div className={`rc-recommend ${review.recommend ? 'yes' : 'no'}`}>
                  {review.recommend ? '👍' : '👎'}
                </div>
              </div>
              <div className="rc-stars">
                {'★'.repeat(Math.round(review.ratings.overall))}
                {'☆'.repeat(5 - Math.round(review.ratings.overall))}
                <span className="rc-overall">{review.ratings.overall.toFixed(1)}</span>
              </div>
              <p className="rc-comment">{review.comment}</p>
              {review.vendorReply && (
                <div className="rc-reply">
                  <span className="rc-reply-label">Vendor Reply:</span>
                  <p>{review.vendorReply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
