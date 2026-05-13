/* ===== Admin Moderation Panel ===== */
import { useState } from 'react';
import { useStore } from '../../store';
import { auditLog, STATS } from '../../data';
import PhotoUploadZone from '../../components/PhotoUploadZone';
import ConfirmModal from '../../components/ConfirmModal';
import HygieneScoreGauge from '../../components/HygieneScoreGauge';
import './Dashboard.css';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { user, outlets, pendingScores, approveScore, rejectScore } = useStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'queue' | 'flagged' | 'inspect' | 'users' | 'audit'>('overview');
  const [confirmAction, setConfirmAction] = useState<{ type: string; id: string; details: string } | null>(null);
  const [assignModal, setAssignModal] = useState<{ id: string, name: string } | null>(null);
  const [detailsModal, setDetailsModal] = useState<any>(null);

  const flaggedOutlets = outlets.filter(o => o.status === 'flagged' || o.aiScore < 50);
  const pending = pendingScores.filter(p => p.status === 'pending');

  const handleConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'approve') approveScore(confirmAction.id);
    if (confirmAction.type === 'reject') rejectScore(confirmAction.id);
    setConfirmAction(null);
  };

  return (
    <div className="page dashboard-page">
      <div className="dashboard-layout">
        <aside className="dash-sidebar glass">
          <div className="ds-user">
            <div className="ds-avatar" style={{ background: 'var(--score-yellow)' }}>🔐</div>
            <div className="ds-user-info">
              <span className="ds-user-name">{user?.name}</span>
              <span className="ds-user-role">Admin</span>
            </div>
          </div>
          <nav className="ds-nav">
            {(['overview', 'queue', 'flagged', 'inspect', 'users', 'audit'] as const).map(tab => (
              <button
                key={tab}
                className={`ds-nav-item ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'overview' && '📊'}
                {tab === 'queue' && '🤖'}
                {tab === 'flagged' && '🚩'}
                {tab === 'inspect' && '📷'}
                {tab === 'users' && '👥'}
                {tab === 'audit' && '📝'}
                <span>{tab === 'queue' ? 'AI Queue' : tab === 'inspect' ? 'Inspect' : tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
                {tab === 'queue' && pending.length > 0 && (
                  <span className="ds-nav-badge">{pending.length}</span>
                )}
                {tab === 'flagged' && flaggedOutlets.length > 0 && (
                  <span className="ds-nav-badge">{flaggedOutlets.length}</span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        <main className="dash-content">
          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">Admin Overview</h2>
              <div className="admin-stats-grid">
                <div className="admin-stat card">
                  <span className="as-icon">🏪</span>
                  <span className="as-num">{STATS.totalOutlets}</span>
                  <span className="as-label">Total Outlets</span>
                </div>
                <div className="admin-stat card">
                  <span className="as-icon">🤖</span>
                  <span className="as-num" style={{ color: 'var(--accent-saffron)' }}>{pending.length}</span>
                  <span className="as-label">Pending AI Scores</span>
                </div>
                <div className="admin-stat card">
                  <span className="as-icon">🚩</span>
                  <span className="as-num" style={{ color: 'var(--score-red)' }}>{flaggedOutlets.length}</span>
                  <span className="as-label">Flagged Outlets</span>
                </div>
                <div className="admin-stat card">
                  <span className="as-icon">📋</span>
                  <span className="as-num" style={{ color: 'var(--accent-mint)' }}>{STATS.hygieneChecksToday}</span>
                  <span className="as-label">Checks Today</span>
                </div>
              </div>

              <div className="admin-recent card">
                <h3>Recent Activity</h3>
                <div className="admin-activity-list">
                  {auditLog.slice(0, 5).map(log => (
                    <div key={log.id} className="admin-activity-item">
                      <span className="aa-action">{log.action}</span>
                      <span className="aa-target">{log.target}</span>
                      <span className="aa-time">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AI Score Queue */}
          {activeTab === 'queue' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">🤖 AI Score Approval Queue</h2>
              <p className="section-subtitle">{pending.length} pending score(s) require review</p>

              <div className="admin-queue-list">
                {pendingScores.map(ps => (
                  <div key={ps.id} className={`admin-queue-card card ${ps.status !== 'pending' ? 'processed' : ''}`}>
                    <div className="aq-image-wrap">
                      <img src={ps.photo} alt={ps.outletName} className="aq-image" />
                    </div>
                    <div className="aq-info">
                      <h4 className="aq-name">{ps.outletName}</h4>
                      <span className="aq-time">Submitted: {new Date(ps.submittedAt).toLocaleString()}</span>
                    </div>
                    <div className="aq-score-wrap">
                      <HygieneScoreGauge score={ps.aiScore} confidence={ps.confidence} size={90} animated={false} />
                    </div>
                    <div className="aq-actions">
                      {ps.status === 'pending' ? (
                        <>
                          <button
                            className="btn btn-mint btn-sm"
                            onClick={() => setConfirmAction({ type: 'approve', id: ps.id, details: `Approve AI score ${ps.aiScore} (${ps.confidence}% confidence) for ${ps.outletName}` })}
                          >
                            ✓ Approve
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmAction({ type: 'reject', id: ps.id, details: `Reject AI score for ${ps.outletName} and request re-scan` })}
                          >
                            ✕ Reject
                          </button>
                        </>
                      ) : (
                        <span className={`badge ${ps.status === 'approved' ? 'badge-green' : 'badge-red'}`}>
                          {ps.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Flagged Outlets */}
          {activeTab === 'flagged' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">🚩 Flagged Outlets</h2>
              <div className="admin-flagged-list">
                {flaggedOutlets.map(outlet => (
                  <div key={outlet.id} className="admin-flagged-card card card-flagged">
                    <img src={outlet.photos[0]?.url} alt={outlet.name} className="af-image" />
                    <div className="af-info">
                      <h4>{outlet.name}</h4>
                      <span className="af-zone">{outlet.zone}</span>
                      <span className="af-reason">AI Score: {outlet.aiScore} ({outlet.aiConfidence}% confidence)</span>
                    </div>
                    <div className="af-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => setAssignModal({ id: outlet.id, name: outlet.name })}>Assign Inspection</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setDetailsModal(outlet)}>View Details</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Real-time Inspection */}
          {activeTab === 'inspect' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">📷 On-site Inspection</h2>
              <p className="section-subtitle">Upload photos during inspections for immediate AI evaluation</p>

              <div className="admin-inspect-form card">
                <div className="ai-select-outlet">
                  <label className="auth-label">Select Outlet</label>
                  <select className="input-field">
                    {outlets.map(o => (
                      <option key={o.id} value={o.id}>{o.name} — {o.zone}</option>
                    ))}
                  </select>
                </div>
                <PhotoUploadZone label="Capture or upload inspection photo" />
              </div>
            </div>
          )}

          {/* Users */}
          {activeTab === 'users' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">👥 User Management</h2>
              <div className="admin-users-table card">
                <table className="au-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {['Arjun Patel', 'Priya Sharma', 'Rohit Kumar', 'Sneha Reddy', 'Vikram Singh'].map((name, i) => (
                      <tr key={i}>
                        <td>{name}</td>
                        <td>{name.toLowerCase().replace(' ', '.')}@lpu.in</td>
                        <td><span className="badge badge-saffron">{i < 3 ? 'Student' : i < 4 ? 'Vendor' : 'Faculty'}</span></td>
                        <td>
                          <div className="au-actions">
                            <button className="btn btn-sm btn-secondary">Promote</button>
                            <button className="btn btn-sm btn-danger">Suspend</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Audit Log */}
          {activeTab === 'audit' && (
            <div className="dash-section animate-fade-in">
              <h2 className="section-title">📝 Audit Log</h2>
              <div className="admin-audit card">
                {auditLog.map(log => (
                  <div key={log.id} className="audit-entry">
                    <div className="ae-left">
                      <span className="ae-action">{log.action}</span>
                      <span className="ae-target">Target: {log.target}</span>
                      <span className="ae-details">{log.details}</span>
                    </div>
                    <div className="ae-right">
                      <span className="ae-admin">{log.adminName}</span>
                      <span className="ae-time">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <ConfirmModal
          title={confirmAction.type === 'approve' ? 'Approve AI Score' : 'Reject AI Score'}
          message={`Are you sure you want to ${confirmAction.type} this score?`}
          details={confirmAction.details}
          confirmLabel={confirmAction.type === 'approve' ? 'Approve' : 'Reject'}
          confirmVariant={confirmAction.type === 'approve' ? 'primary' : 'danger'}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      {/* Assign Inspection Modal */}
      {assignModal && (
        <div className="modal-overlay animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="modal-card card" style={{ padding: '24px', width: '400px' }}>
            <h3 style={{ marginBottom: '16px' }}>Assign Inspection: {assignModal.name}</h3>
            <div className="input-group" style={{ marginBottom: '24px' }}>
              <label className="auth-label">Inspection Date</label>
              <input type="date" className="input-field" style={{ width: '100%' }} />
            </div>
            <div className="modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setAssignModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                alert('Inspection Scheduled successfully!');
                setAssignModal(null);
              }}>Confirm Assignment</button>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {detailsModal && (
        <div className="modal-overlay animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="modal-card card" style={{ padding: '24px', width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '16px' }}>Outlet Details: {detailsModal.name}</h3>
            <div style={{ marginBottom: '16px' }}>
              <p><strong>Current Score:</strong> <span style={{ color: detailsModal.aiScore < 50 ? 'var(--score-red)' : 'var(--text-primary)' }}>{detailsModal.aiScore}</span></p>
              <p><strong>Flagged Reason:</strong> Score below 50</p>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <strong>Photo History:</strong>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                {detailsModal.photos.map((p: any) => (
                  <img src={p.url} key={p.id} alt="History" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                ))}
              </div>
            </div>
            <div className="modal-actions" style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setDetailsModal(null)}>Close</button>
              <button className="btn btn-mint" onClick={() => {
                alert('Marked as Resolved!');
                setDetailsModal(null);
              }}>Mark as Resolved</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
