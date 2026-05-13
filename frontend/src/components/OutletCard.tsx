/* ===== OutletCard — Compact card with score chip ===== */
import { Link } from 'react-router-dom';
import type { Outlet } from '../types';
import './OutletCard.css';

interface Props {
  outlet: Outlet;
  compact?: boolean;
}

export default function OutletCard({ outlet, compact = false }: Props) {
  const getScoreColor = (s: number) => {
    if (s >= 80) return 'green';
    if (s >= 60) return 'yellow';
    return 'red';
  };

  const isFlagged = outlet.aiScore < 50;
  const recPercent = outlet.totalReviews > 0
    ? Math.round((outlet.recommendYes / (outlet.recommendYes + outlet.recommendNo)) * 100)
    : 0;

  return (
    <Link to={`/outlet/${outlet.id}`} className={`outlet-card ${isFlagged ? 'card-flagged' : ''} ${compact ? 'compact' : ''}`}>
      <div className="oc-image-wrap">
        <img src={outlet.photos[0]?.url} alt={outlet.name} className="oc-image" loading="lazy" />
        <div className={`oc-score-chip score-${getScoreColor(outlet.aiScore)}`}>
          <span className="oc-score-value">{outlet.aiScore}</span>
          <span className="oc-score-conf">{outlet.aiConfidence}%</span>
        </div>
        {isFlagged && <div className="oc-warning-badge">⚠️</div>}
        {outlet.isOpen ? (
          <span className="oc-status-dot open" />
        ) : (
          <span className="oc-status-dot closed" />
        )}
      </div>
      <div className="oc-body">
        <h3 className="oc-name">{outlet.name}</h3>
        <div className="oc-meta">
          <span className="oc-zone">{outlet.zone}</span>
          <span className="oc-divider">·</span>
          <span className="oc-cuisine">{outlet.trendingDish}</span>
        </div>
        {!compact && (
          <>
            <div className="oc-ratings">
              <div className="oc-stars">
                {'★'.repeat(Math.round(outlet.userRating.overall))}
                {'☆'.repeat(5 - Math.round(outlet.userRating.overall))}
                <span className="oc-rating-num">{outlet.userRating.overall.toFixed(1)}</span>
              </div>
              <span className="oc-reviews">({outlet.totalReviews})</span>
            </div>
            <div className="oc-trending">
              <span className="oc-fire">🔥</span>
              <span className="oc-trending-dish">{outlet.trendingDish}</span>
            </div>
            <div className="oc-recommend">
              <div className="oc-rec-bar">
                <div className="oc-rec-fill" style={{ width: `${recPercent}%` }} />
              </div>
              <span className="oc-rec-text">{recPercent}% recommend</span>
            </div>
          </>
        )}
      </div>
    </Link>
  );
}
