/* ===== Landing Page — Public Home ===== */
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { STATS } from '../../data';
import TrendingStrip from '../../components/TrendingStrip';
import OutletCard from '../../components/OutletCard';
import './Landing.css';

export default function Landing() {
  const { outlets, searchQuery, setSearchQuery } = useStore();
  const [localSearch, setLocalSearch] = useState('');

  const trendingOutlets = useMemo(() =>
    [...outlets].sort((a, b) => b.totalReviews - a.totalReviews).slice(0, 6),
    [outlets]
  );

  const searchResults = useMemo(() => {
    const q = localSearch.toLowerCase();
    if (!q) return [];
    return outlets.filter(o =>
      o.name.toLowerCase().includes(q) ||
      o.zone.toLowerCase().includes(q)
    );
  }, [localSearch, outlets]);

  return (
    <div className="page landing-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-gradient" />
          <div className="hero-grid" />
        </div>
        <div className="hero-content container animate-fade-in-up">
          <div className="hero-badge badge badge-saffron">🤖 AI-Powered Hygiene Ratings</div>
          <h1 className="hero-title">
            Eat Safe at <span className="hero-accent">LPU</span>
            <br />
            <span className="hero-sub">Know What You're Eating</span>
          </h1>
          <p className="hero-desc">
            Real-time AI hygiene scores, student reviews, and campus food discovery — 
            all in one place for 25,000+ students at Lovely Professional University.
          </p>

          {/* Search */}
          <div className="hero-search-wrap">
            <div className="hero-search glass">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="hero-search-input"
                placeholder="Search outlets or zones..."
                value={localSearch}
                onChange={e => { setLocalSearch(e.target.value); setSearchQuery(e.target.value); }}
                id="hero-search"
              />
              {localSearch && (
                <button className="search-clear" onClick={() => { setLocalSearch(''); setSearchQuery(''); }}>✕</button>
              )}
            </div>

            {/* Autocomplete dropdown */}
            {searchResults.length > 0 && (
              <div className="search-dropdown glass animate-fade-in">
                {searchResults.slice(0, 5).map(outlet => (
                  <Link key={outlet.id} to={`/outlet/${outlet.id}`} className="search-result-item">
                    <span className="sr-name">{outlet.name}</span>
                    <span className="sr-zone">{outlet.zone}</span>
                    <span className={`sr-score ${outlet.aiScore >= 80 ? 'green' : outlet.aiScore >= 60 ? 'yellow' : 'red'}`}>
                      {outlet.aiScore}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="hero-actions">
            <Link to="/map" className="btn btn-primary btn-lg">
              🗺️ Explore Campus Map
            </Link>
            <Link to="/outlets" className="btn btn-secondary btn-lg">
              View All Outlets
            </Link>
          </div>
        </div>

        {/* Floating score badges */}
        <div className="hero-float-badges hide-mobile">
          <div className="float-badge fb-1 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <span className="fb-score" style={{ color: 'var(--score-green)' }}>95</span>
            <span className="fb-name">The Tandoori Hub</span>
          </div>
          <div className="float-badge fb-2 animate-fade-in" style={{ animationDelay: '0.8s' }}>
            <span className="fb-score" style={{ color: 'var(--score-green)' }}>92</span>
            <span className="fb-name">Wow Momo</span>
          </div>
          <div className="float-badge fb-3 animate-fade-in" style={{ animationDelay: '1.1s' }}>
            <span className="fb-score" style={{ color: 'var(--score-yellow)' }}>63</span>
            <span className="fb-name">Chai Nagri</span>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-num">{STATS.totalOutlets}</span>
              <span className="stat-label">Outlets Rated</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-num">{STATS.totalReviews.toLocaleString()}</span>
              <span className="stat-label">Student Reviews</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-num">{STATS.hygieneChecksToday}</span>
              <span className="stat-label">Checks Today</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Strip */}
      <TrendingStrip outlets={trendingOutlets} />

      {/* How It Works */}
      <section className="how-it-works container">
        <div className="text-center">
          <h2 className="section-title">How LPU Bites Works</h2>
          <p className="section-subtitle" style={{ margin: '8px auto 48px' }}>
            Three simple steps to safer eating on campus
          </p>
        </div>
        <div className="hiw-grid stagger-children">
          <div className="hiw-card card">
            <div className="hiw-icon">📸</div>
            <div className="hiw-step">Step 1</div>
            <h3 className="hiw-title">AI Scans Photo</h3>
            <p className="hiw-desc">Our CNN model analyzes food outlet photos for hygiene indicators like cleanliness, storage, and food handling.</p>
          </div>
          <div className="hiw-card card">
            <div className="hiw-icon">🤖</div>
            <div className="hiw-step">Step 2</div>
            <h3 className="hiw-title">Score Generated</h3>
            <p className="hiw-desc">AI generates a hygiene score (0–100) with confidence percentage. Scores below 50 trigger automatic admin review.</p>
          </div>
          <div className="hiw-card card">
            <div className="hiw-icon">⭐</div>
            <div className="hiw-step">Step 3</div>
            <h3 className="hiw-title">Students Review</h3>
            <p className="hiw-desc">Students add their ratings across 5 parameters. Combined AI + user scores create the most reliable hygiene picture.</p>
          </div>
        </div>
      </section>

      {/* Top Rated Grid */}
      <section className="top-rated container">
        <h2 className="section-title">🏆 Top Rated Outlets</h2>
        <p className="section-subtitle">Highest AI hygiene scores on campus</p>
        <div className="outlet-grid stagger-children">
          {[...outlets].sort((a, b) => b.aiScore - a.aiScore).slice(0, 4).map(outlet => (
            <OutletCard key={outlet.id} outlet={outlet} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card glass">
            <h2 className="section-title">Ready to eat safer?</h2>
            <p className="section-subtitle" style={{ margin: '8px 0 24px' }}>
              Join 25,000+ students making informed food choices at LPU.
            </p>
            <Link to="/login" className="btn btn-primary btn-lg">
              Get Started — It's Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <span className="brand-text">🍽️ LPU <span className="brand-accent">Bites</span></span>
              <p className="footer-desc">AI-powered food hygiene rating system for Lovely Professional University, Phagwara, Punjab, India.</p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 LPU Bites. Built for a safer campus.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
