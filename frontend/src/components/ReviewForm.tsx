/* ===== ReviewForm — Multi-parameter star rating + recommend toggle ===== */
import { useState } from 'react';
import { useStore } from '../store';
import './ReviewForm.css';

interface Props {
  outletId: string;
  onSubmit?: () => void;
}

const PARAMS = [
  { key: 'foodTaste', label: 'Food Taste' },
  { key: 'staffBehavior', label: 'Staff Behavior' },
  { key: 'portionSize', label: 'Portion Size' },
  { key: 'valueForMoney', label: 'Value for Money' },
  { key: 'packagingQuality', label: 'Packaging Quality' },
];

export default function ReviewForm({ outletId, onSubmit }: Props) {
  const { user, addReview } = useStore();
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [recommend, setRecommend] = useState<boolean | null>(null);
  const [comment, setComment] = useState('');
  const [hoveredStars, setHoveredStars] = useState<Record<string, number>>({});

  const setRating = (key: string, val: number) => {
    setRatings(prev => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || recommend === null) return;

    const overall = Object.values(ratings).reduce((a, b) => a + b, 0) / Object.values(ratings).length;

    addReview({
      id: `r_${Date.now()}`,
      outletId,
      userId: user.id,
      userName: user.name,
      ratings: {
        foodTaste: ratings.foodTaste || 0,
        staffBehavior: ratings.staffBehavior || 0,
        portionSize: ratings.portionSize || 0,
        valueForMoney: ratings.valueForMoney || 0,
        packagingQuality: ratings.packagingQuality || 0,
        overall: parseFloat(overall.toFixed(1)),
      },
      recommend,
      comment,
      createdAt: new Date().toISOString(),
    });

    setRatings({});
    setRecommend(null);
    setComment('');
    onSubmit?.();
  };

  return (
    <form className="review-form card" onSubmit={handleSubmit} id="review-form">
      <h3 className="rf-title">Leave a Review</h3>

      {/* Recommend toggle — FIRST as per UX rule */}
      <div className="rf-recommend">
        <span className="rf-rec-label">Would you recommend this outlet?</span>
        <div className="rf-rec-buttons">
          <button
            type="button"
            className={`rf-rec-btn ${recommend === true ? 'active yes' : ''}`}
            onClick={() => setRecommend(true)}
          >
            👍 Yes
          </button>
          <button
            type="button"
            className={`rf-rec-btn ${recommend === false ? 'active no' : ''}`}
            onClick={() => setRecommend(false)}
          >
            👎 No
          </button>
        </div>
      </div>

      {/* Parameter ratings */}
      <div className="rf-params">
        {PARAMS.map(({ key, label }) => (
          <div key={key} className="rf-param">
            <span className="rf-param-label">{label}</span>
            <div className="rf-stars">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  className={`rf-star ${star <= (hoveredStars[key] || ratings[key] || 0) ? 'filled' : ''}`}
                  onClick={() => setRating(key, star)}
                  onMouseEnter={() => setHoveredStars(p => ({ ...p, [key]: star }))}
                  onMouseLeave={() => setHoveredStars(p => ({ ...p, [key]: 0 }))}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Comment */}
      <textarea
        className="rf-textarea input-field"
        placeholder="Share your experience... (optional)"
        value={comment}
        onChange={e => setComment(e.target.value)}
        rows={3}
      />

      <button type="submit" className="btn btn-primary btn-lg w-full" disabled={recommend === null || Object.keys(ratings).length < 5}>
        Submit Review
      </button>
    </form>
  );
}
