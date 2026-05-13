/* ===== Interactive Campus Map Page ===== */
import { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { LPU_CENTER } from '../../data';
import { CAMPUS_ZONES } from '../../constants/zones';
import './CampusMap.css';

// Custom colored marker creator
function createMarkerIcon(score: number, isTopRated: boolean = false) {
  const color = score >= 80 ? '#00E5B0' : score >= 60 ? '#FFD600' : '#FF4444';
  const size = isTopRated ? 20 : 14;
  const pulseHtml = isTopRated
    ? `<div class="marker-pulse" style="border-color:${color}"></div>`
    : '';

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div class="marker-wrapper">
        ${pulseHtml}
        <div class="marker-dot" style="background:${color};width:${size}px;height:${size}px;box-shadow:0 0 12px ${color}">
          <span class="marker-score">${score}</span>
        </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
}

// GPS Location button component
function LocateButton() {
  const map = useMap();
  const handleLocate = () => {
    map.locate({ setView: true, maxZoom: 17 });
  };
  return (
    <button className="map-locate-btn glass" onClick={handleLocate} title="Find my location" id="locate-btn">
      📍 Find Me
    </button>
  );
}

export default function CampusMap() {
  const { outlets } = useStore();
  const [filterZone, setFilterZone] = useState('');
  const [filterScore, setFilterScore] = useState<[number, number]>([0, 100]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return outlets.filter(o => {
      if (filterZone && o.zone !== filterZone) return false;
      if (o.aiScore < filterScore[0] || o.aiScore > filterScore[1]) return false;
      if (filterOpen && !o.isOpen) return false;
      return true;
    });
  }, [outlets, filterZone, filterScore, filterOpen]);

  return (
    <div className="page map-page">
      {/* Filter sidebar */}
      <div className={`map-filters glass ${showFilters ? 'open' : ''}`}>
        <div className="mf-header">
          <h3>Filters</h3>
          <button className="mf-close hide-desktop" onClick={() => setShowFilters(false)}>✕</button>
        </div>

        <div className="mf-group">
          <label className="mf-label">Campus Zone</label>
          <select
            className="input-field"
            value={filterZone}
            onChange={e => setFilterZone(e.target.value)}
          >
            <option value="">All Zones</option>
            {CAMPUS_ZONES.map(z => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>

        <div className="mf-group">
          <label className="mf-label">Score Range</label>
          <div className="mf-score-range">
            <input
              type="range"
              min="0"
              max="100"
              value={filterScore[0]}
              onChange={e => setFilterScore([parseInt(e.target.value), filterScore[1]])}
              className="mf-range"
            />
            <span className="mf-range-val">{filterScore[0]} – {filterScore[1]}</span>
          </div>
        </div>

        <div className="mf-group">
          <label className="mf-toggle-wrap">
            <input
              type="checkbox"
              checked={filterOpen}
              onChange={e => setFilterOpen(e.target.checked)}
            />
            <span className="mf-toggle-label">Open Now Only</span>
          </label>
        </div>

        <div className="mf-results">
          <span>{filtered.length} outlets found</span>
        </div>

        <button
          className="btn btn-secondary btn-sm w-full"
          onClick={() => { setFilterZone(''); setFilterScore([0, 100]); setFilterOpen(false); }}
        >
          Clear Filters
        </button>

        {/* Legend */}
        <div className="mf-legend">
          <h4>Score Legend</h4>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: 'var(--score-green)' }} />
            <span>80–100 Excellent</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: 'var(--score-yellow)' }} />
            <span>60–79 Fair</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: 'var(--score-red)' }} />
            <span>Below 60 Poor</span>
          </div>
        </div>
      </div>

      {/* Mobile filter toggle */}
      <button className="map-filter-toggle btn btn-primary hide-desktop" onClick={() => setShowFilters(true)}>
        🎛️ Filters
      </button>

      {/* Map */}
      <MapContainer
        center={[LPU_CENTER.lat, LPU_CENTER.lng]}
        zoom={15}
        className="campus-map-container"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <LocateButton />

        {filtered.map(outlet => (
          <Marker
            key={outlet.id}
            position={[outlet.lat, outlet.lng]}
            icon={createMarkerIcon(outlet.aiScore, outlet.aiScore >= 90)}
          >
            <Popup className="map-popup">
              <div className="popup-card">
                <img src={outlet.photos[0]?.url} alt={outlet.name} className="popup-img" />
                <div className="popup-body">
                  <h4 className="popup-name">{outlet.name}</h4>
                  <span className="popup-zone">{outlet.zone}</span>
                  <div className="popup-scores">
                    <div className="popup-ai">
                      <span className="popup-score" style={{
                        color: outlet.aiScore >= 80 ? '#00E5B0' : outlet.aiScore >= 60 ? '#FFD600' : '#FF4444'
                      }}>
                        {outlet.aiScore}
                      </span>
                      <span className="popup-conf">{outlet.aiConfidence}%</span>
                    </div>
                    <div className="popup-stars">
                      {'★'.repeat(Math.round(outlet.userRating.overall))}
                      <span>{outlet.userRating.overall.toFixed(1)}</span>
                    </div>
                  </div>
                  <Link to={`/outlet/${outlet.id}`} className="btn btn-primary btn-sm w-full" style={{ marginTop: '8px' }}>
                    View Full Profile
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
