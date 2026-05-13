import { useState, useRef, useCallback } from 'react';
import { useStore } from '../store';
import { analyzeHygiene } from '../services/api';
import HygieneScoreGauge from './HygieneScoreGauge';
import './PhotoUploadZone.css';

interface Props {
  label?: string;
}

interface UploadedPhoto {
  id: string;
  file: File;
  preview: string;
  status: 'idle' | 'scanning' | 'success' | 'error';
  progress: number;
  score?: number;
}

export default function PhotoUploadZone({ label = 'Upload 5–15 photos for inspection' }: Props) {
  const { setAiScanning } = useStore();
  const [dragging, setDragging] = useState(false);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [overallResult, setOverallResult] = useState<any | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const getScoreColor = (s: number) => {
    if (s >= 80) return 'var(--score-green)';
    if (s >= 60) return 'var(--score-yellow)';
    return 'var(--score-red)';
  };

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const newFiles = Array.from(files)
      .filter(f => f.type.startsWith('image/'))
      .slice(0, 15 - photos.length);

    if (newFiles.length === 0) return;

    const newPhotos = newFiles.map(file => {
      return {
        id: Math.random().toString(36).substring(7),
        file,
        preview: URL.createObjectURL(file),
        status: 'scanning',
        progress: 0
      } as UploadedPhoto;
    });

    const allPhotos = [...photos, ...newPhotos];
    setPhotos(allPhotos);
    setOverallResult(null);
    setAiScanning(true);

    const progressInterval = setInterval(() => {
      setPhotos(prev => prev.map(p => {
        if (p.status === 'scanning') {
          return { ...p, progress: Math.min(p.progress + Math.random() * 15, 90) };
        }
        return p;
      }));
    }, 300);

    try {
      const allFiles = allPhotos.map(p => p.file);
      const result = await analyzeHygiene(allFiles);
      
      clearInterval(progressInterval);
      setPhotos(prev => prev.map((p, index) => ({ 
        ...p, 
        status: 'success', 
        progress: 100,
        score: result.individual_scores ? result.individual_scores[index] : undefined
      })));
      setOverallResult(result);
    } catch (err) {
      clearInterval(progressInterval);
      setPhotos(prev => prev.map(p => newPhotos.find(np => np.id === p.id) ? { ...p, status: 'error', progress: 0 } : p));
    } finally {
      setAiScanning(false);
    }
  }, [photos, setAiScanning]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleRemove = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
    if (photos.length <= 1) setOverallResult(null);
  };

  return (
    <div className="upload-zone-wrapper">
      <div
        className={`upload-zone ${dragging ? 'dragging' : ''} ${photos.length > 0 ? 'has-files' : ''}`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg, image/png, image/webp"
          multiple
          className="upload-input hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="upload-input hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />

        <div className="upload-actions-panel" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1rem' }}>
          <button className="btn btn-primary" onClick={() => inputRef.current?.click()} disabled={photos.length >= 15}>
            📂 Browse Files
          </button>
          <button className="btn btn-secondary" onClick={() => cameraInputRef.current?.click()} disabled={photos.length >= 15}>
            📸 Take Photo
          </button>
        </div>
        
        <div className="upload-hint" style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--text-primary)' }}>{label}</strong>
          <span style={{ color: photos.length < 5 ? 'var(--score-red)' : 'var(--score-green)' }}>
            {photos.length}/15 photos uploaded.
            {photos.length < 5 ? ` (${5 - photos.length} more required)` : ' ✓ Ready for analysis'}
          </span>
          <br />
          <span style={{ fontSize: '0.85rem' }}>Accepted: JPG, PNG, WebP (Max 10MB each)</span>
          {photos.length >= 15 && <span style={{ display: 'block', color: 'var(--score-red)', marginTop: '4px' }}>Maximum 15 photos allowed per inspection</span>}
        </div>

        {photos.length > 0 && (
          <div className="photo-preview-grid">
            {photos.map(p => (
              <div key={p.id} className="photo-thumbnail">
                <img src={p.preview} alt="preview" className="pt-img" />
                <button className="remove-btn" onClick={() => handleRemove(p.id)}>×</button>
                
                {p.status === 'scanning' && (
                  <div className="thumb-overlay scanning">
                    <span className="spinner"></span>
                    <span className="small-text">AI Analyzing...</span>
                    <div className="progress-bar-bg">
                      <div className="progress-bar-fill" style={{ width: `${p.progress}%` }}></div>
                    </div>
                  </div>
                )}
                
                {p.status === 'success' && p.score !== undefined && (
                  <div className="thumb-overlay success" style={{ background: 'rgba(0,0,0,0.6)' }}>
                    <span className="small-text" style={{ color: getScoreColor(p.score) }}>
                      Score: {p.score}
                    </span>
                  </div>
                )}

                {p.status === 'error' && (
                  <div className="thumb-overlay error">
                    <span className="small-text text-red">Analysis Failed</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {overallResult && (
        <div className="results-panel animate-fade-in card">
          {overallResult.flagged && (
            <div className="warning-banner" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--score-red)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              ⚠️ Critical hygiene issue detected — immediate inspection required
            </div>
          )}
          
          <div className="results-header" style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem' }}>
            <div className="gauge-wrap">
              <HygieneScoreGauge score={overallResult.score} confidence={overallResult.confidence * 100} size={120} animated={true} />
            </div>
            <div className="results-meta" style={{ flex: 1 }}>
              <div className="grade-badge" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
                Grade: <strong style={{ color: getScoreColor(overallResult.score) }}>{overallResult.grade}</strong>
              </div>
              <div className="confidence-bar" style={{ width: '100%' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Confidence: {(overallResult.confidence * 100).toFixed(0)}%</span>
                <div className="c-bar-bg" style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden', marginTop: '4px' }}>
                  <div className="c-bar-fill" style={{ height: '100%', width: `${overallResult.confidence * 100}%`, background: 'var(--accent-primary)', transition: 'width 1s ease' }}></div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="results-summary" style={{ marginBottom: '2rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '8px', borderLeft: '4px solid var(--accent-primary)' }}>
            <strong>AI Summary:</strong> {overallResult.summary}
          </div>

          <div className="factors-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="factors-col">
              <h4 style={{ marginBottom: '1rem', color: 'var(--score-green)' }}>✅ Good Factors</h4>
              <div className="chips" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {overallResult.good_factors?.map((f: string, i: number) => <span key={i} className="chip chip-green" style={{ background: 'rgba(34, 197, 94, 0.1)', color: 'var(--score-green)', padding: '4px 12px', borderRadius: '100px', fontSize: '0.85rem' }}>{f}</span>)}
                {(!overallResult.good_factors || overallResult.good_factors.length === 0) && <span style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>None identified</span>}
              </div>
            </div>
            <div className="factors-col">
              <h4 style={{ marginBottom: '1rem', color: 'var(--score-red)' }}>❌ Bad Factors</h4>
              <div className="chips" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {overallResult.bad_factors?.map((f: string, i: number) => <span key={i} className="chip chip-red" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--score-red)', padding: '4px 12px', borderRadius: '100px', fontSize: '0.85rem' }}>{f}</span>)}
                {(!overallResult.bad_factors || overallResult.bad_factors.length === 0) && <span style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>None identified</span>}
              </div>
            </div>
          </div>

          <div className="results-actions" style={{ display: 'flex', gap: '1rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
            <button className="btn btn-mint" onClick={() => alert('Score published!')} style={{ flex: 1 }}>✓ Approve & Publish Score</button>
            <button className="btn btn-danger" onClick={() => alert('Inspection rejected!')} style={{ flex: 1 }}>✕ Reject & Request Re-inspection</button>
          </div>
        </div>
      )}
    </div>
  );
}
