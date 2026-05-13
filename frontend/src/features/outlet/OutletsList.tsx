/* ===== Outlets List Page ===== */
import { useState, useMemo } from 'react';
import { useStore } from '../../store';
import { CAMPUS_ZONES } from '../../constants/zones';
import OutletCard from '../../components/OutletCard';
import './OutletsList.css';

export default function OutletsList() {
  const { outlets } = useStore();
  const [sortBy, setSortBy] = useState('score');
  const [filterZone, setFilterZone] = useState('');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let result = [...outlets];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(o =>
        o.name.toLowerCase().includes(q)
      );
    }
    if (filterZone) result = result.filter(o => o.zone === filterZone);

    switch (sortBy) {
      case 'score': result.sort((a, b) => b.aiScore - a.aiScore); break;
      case 'rating': result.sort((a, b) => b.userRating.overall - a.userRating.overall); break;
      case 'reviews': result.sort((a, b) => b.totalReviews - a.totalReviews); break;
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return result;
  }, [outlets, sortBy, filterZone, search]);

  return (
    <div className="page outlets-list-page">
      <div className="container">
        <div className="ol-header animate-fade-in-up">
          <h1 className="section-title">All Campus Outlets</h1>
          <p className="section-subtitle">Browse and discover food outlets across LPU campus</p>
        </div>

        <div className="ol-controls">
          <div className="ol-search">
            <span className="ol-search-icon">🔍</span>
            <input
              type="text"
              className="input-field"
              placeholder="Search outlets..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              id="outlets-search"
            />
          </div>

          <div className="ol-filters">
            <select className="input-field ol-select" value={filterZone} onChange={e => setFilterZone(e.target.value)}>
              <option value="">All Zones</option>
              {CAMPUS_ZONES.map(z => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>

            <select className="input-field ol-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="score">Sort: AI Score</option>
              <option value="rating">Sort: User Rating</option>
              <option value="reviews">Sort: Most Reviews</option>
              <option value="name">Sort: A-Z</option>
            </select>
          </div>
        </div>

        <div className="ol-count">{filtered.length} outlet{filtered.length !== 1 ? 's' : ''} found</div>

        <div className="outlet-grid stagger-children">
          {filtered.map(outlet => (
            <OutletCard key={outlet.id} outlet={outlet} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="ol-empty">
            <span className="ol-empty-icon">🍽️</span>
            <p>No outlets match your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
