/* ===== TrendingStrip — Horizontal scroll with momentum ===== */
import { useRef } from 'react';
import OutletCard from './OutletCard';
import type { Outlet } from '../types';
import './TrendingStrip.css';

interface Props {
  outlets: Outlet[];
  title?: string;
}

export default function TrendingStrip({ outlets, title = '🔥 Trending Today' }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = 280;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <section className="trending-section">
      <div className="trending-header">
        <h2 className="section-title trending-title">{title}</h2>
        <div className="trending-nav">
          <button className="trending-btn" onClick={() => scroll('left')} aria-label="Scroll left">←</button>
          <button className="trending-btn" onClick={() => scroll('right')} aria-label="Scroll right">→</button>
        </div>
      </div>
      <div className="trending-scroll" ref={scrollRef}>
        {outlets.map(outlet => (
          <OutletCard key={outlet.id} outlet={outlet} compact />
        ))}
      </div>
    </section>
  );
}
