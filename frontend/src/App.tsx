/* ===== LPU Bites — Main App with Routing ===== */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import RoleGuard from './components/RoleGuard';

/* Pages */
import Landing from './features/landing/Landing';
import CampusMap from './features/map/CampusMap';
import OutletProfile from './features/outlet/OutletProfile';
import OutletsList from './features/outlet/OutletsList';
import Auth from './features/auth/Auth';
import StudentDashboard from './features/dashboard/StudentDashboard';
import VendorDashboard from './features/dashboard/VendorDashboard';
import AdminDashboard from './features/dashboard/AdminDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/map" element={<CampusMap />} />
        <Route path="/outlets" element={<OutletsList />} />
        <Route path="/outlet/:id" element={<OutletProfile />} />
        <Route path="/login" element={<Auth />} />

        {/* Student/Faculty Dashboard */}
        <Route
          path="/dashboard"
          element={
            <RoleGuard allowedRoles={['student', 'faculty', 'visitor']}>
              <StudentDashboard />
            </RoleGuard>
          }
        />

        {/* Vendor Dashboard */}
        <Route
          path="/dashboard/vendor"
          element={
            <RoleGuard allowedRoles={['vendor']}>
              <VendorDashboard />
            </RoleGuard>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/dashboard/admin"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <AdminDashboard />
            </RoleGuard>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🍽️</div>
                <h2 style={{ fontFamily: 'var(--font-heading)' }}>Page Not Found</h2>
                <p style={{ color: 'var(--text-secondary)', margin: '8px 0 24px' }}>The page you're looking for doesn't exist.</p>
                <a href="/" className="btn btn-primary">Back to Home</a>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
