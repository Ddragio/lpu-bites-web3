/* ===== Authentication Page ===== */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import './Auth.css';

export default function Auth() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const { login } = useStore();
  const navigate = useNavigate();

  const validateEmail = (email: string) => {
    if (role === 'student' || role === 'faculty') {
      return email.endsWith('@lpu.in');
    }
    return email.includes('@');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill all fields');
      return;
    }
    if (!validateEmail(email)) {
      setError('Student/Faculty accounts require @lpu.in email');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    login(email, password, role);

    switch (role) {
      case 'admin': navigate('/dashboard/admin'); break;
      case 'vendor': navigate('/dashboard/vendor'); break;
      default: navigate('/dashboard'); break;
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-container animate-scale-in">
        <div className="auth-brand">
          <span className="auth-logo">🍽️</span>
          <h1 className="auth-title">
            LPU <span className="brand-accent">Bites</span>
          </h1>
          <p className="auth-desc">AI-powered food hygiene for LPU campus</p>
        </div>

        <div className="auth-tabs tabs">
          <button
            className={`tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            className={`tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
          >
            Register
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="auth-field">
              <label className="auth-label">Full Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="Enter your name"
                value={name}
                onChange={e => setName(e.target.value)}
                id="auth-name"
              />
            </div>
          )}

          <div className="auth-field">
            <label className="auth-label">Email</label>
            <input
              type="email"
              className="input-field"
              placeholder={role === 'student' || role === 'faculty' ? 'your.name@lpu.in' : 'your@email.com'}
              value={email}
              onChange={e => setEmail(e.target.value)}
              id="auth-email"
            />
          </div>

          <div className="auth-field">
            <label className="auth-label">Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              id="auth-password"
            />
          </div>

          <div className="auth-field">
            <label className="auth-label">Role</label>
            <div className="auth-roles">
              {['student', 'faculty', 'vendor', 'admin'].map(r => (
                <button
                  key={r}
                  type="button"
                  className={`auth-role-btn ${role === r ? 'active' : ''}`}
                  onClick={() => setRole(r)}
                >
                  {r === 'student' && '🎓'}
                  {r === 'faculty' && '👨‍🏫'}
                  {r === 'vendor' && '🏪'}
                  {r === 'admin' && '🔐'}
                  <span>{r.charAt(0).toUpperCase() + r.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>

          {(role === 'student' || role === 'faculty') && (
            <div className="auth-note">
              <span>ℹ️</span> University email (@lpu.in) required for {role} accounts
            </div>
          )}

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-lg w-full" id="auth-submit">
            {mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-text">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button className="auth-switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
