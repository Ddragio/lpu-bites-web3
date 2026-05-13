/* ===== HygieneScoreGauge — Animated circular SVG gauge ===== */
import { useEffect, useState } from 'react';
import './HygieneScoreGauge.css';

interface Props {
  score: number;
  confidence: number;
  size?: number;
  showConfidence?: boolean;
  animated?: boolean;
}

export default function HygieneScoreGauge({ score, confidence, size = 140, showConfidence = true, animated = true }: Props) {
  const [currentScore, setCurrentScore] = useState(animated ? 0 : score);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (currentScore / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 80) return 'var(--score-green)';
    if (s >= 60) return 'var(--score-yellow)';
    return 'var(--score-red)';
  };

  const getLabel = (s: number) => {
    if (s >= 80) return 'Excellent';
    if (s >= 60) return 'Fair';
    return 'Poor';
  };

  useEffect(() => {
    if (!animated) return;
    let frame: number;
    let start: number | null = null;
    const duration = 1200;
    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setCurrentScore(Math.round(eased * score));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [score, animated]);

  return (
    <div className="gauge-container" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="gauge-svg">
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="6"
        />
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={getColor(currentScore)}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="gauge-progress"
          style={{ filter: `drop-shadow(0 0 8px ${getColor(currentScore)})` }}
        />
      </svg>
      <div className="gauge-center">
        <span className="gauge-score" style={{ color: getColor(currentScore), fontSize: size * 0.22 }}>
          {currentScore}
        </span>
        <span className="gauge-label">{getLabel(currentScore)}</span>
      </div>
      {showConfidence && (
        <div className="gauge-confidence">
          <span className="confidence-dot" />
          {confidence}% confidence
        </div>
      )}
    </div>
  );
}
