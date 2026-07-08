import React, { useState } from 'react';

const API = 'http://localhost:5001/api';

export default function Auth({ onAuthSuccess, onAdminSuccess }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register' | 'admin'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [adminData, setAdminData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '', email: '', password: '', rollNumber: '',
    department: '', age: '', phone: '', address: '',
  });

  const clearError = () => setError('');

  const handleLoginChange = (e) => { setLoginData({ ...loginData, [e.target.name]: e.target.value }); clearError(); };
  const handleAdminChange = (e) => { setAdminData({ ...adminData, [e.target.name]: e.target.value }); clearError(); };
  const handleRegisterChange = (e) => { setRegisterData({ ...registerData, [e.target.name]: e.target.value }); clearError(); };

  // ── Student Login ──
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginData.email || !loginData.password) { setError('Email and password are required.'); return; }
    setLoading(true); clearError();
    try {
      const res = await fetch(`${API}/students/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed.');
      onAuthSuccess(data.token, data.student);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  // ── Student Register ──
  const handleRegister = async (e) => {
    e.preventDefault();
    const { name, email, password, rollNumber, department } = registerData;
    if (!name || !email || !password || !rollNumber || !department) {
      setError('Name, email, password, roll number and department are required.'); return;
    }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); clearError();
    try {
      const body = { ...registerData, age: registerData.age ? parseInt(registerData.age, 10) : undefined };
      const res = await fetch(`${API}/students/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed.');
      onAuthSuccess(data.token, data.student);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  // ── Admin Login ──
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (!adminData.email || !adminData.password) { setError('Email and password are required.'); return; }
    setLoading(true); clearError();
    try {
      const res = await fetch(`${API}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Admin login failed.');
      onAdminSuccess(data.token, data.admin);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-screen">
      <div className="glow-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className={`auth-card ${tab === 'admin' ? 'auth-card--admin' : ''}`}>
        {/* Brand */}
        <div className="auth-brand">
          <div className="brand-icon" style={{ margin: '0 auto 0.75rem', background: tab === 'admin' ? 'linear-gradient(135deg,#ef4444,#f97316)' : undefined }}>
            {tab === 'admin' ? 'A' : 'S'}
          </div>
          <h1 className="brand-title" style={{ textAlign: 'center', fontSize: '1.5rem' }}>
            {tab === 'admin' ? 'Admin Access' : 'Student Portal'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {tab === 'admin' ? 'Restricted to authorised administrators' : 'Manage your academic profile'}
          </p>
        </div>

        {/* Tabs — only show for student flow */}
        {tab !== 'admin' && (
          <div className="auth-tabs">
            <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); clearError(); }}>
              Login
            </button>
            <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); clearError(); }}>
              Register
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="auth-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
            {error}
          </div>
        )}

        {/* ── Student Login ── */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" name="email" className="form-input" placeholder="you@university.edu"
                value={loginData.email} onChange={handleLoginChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" name="password" className="form-input" placeholder="Enter your password"
                value={loginData.password} onChange={handleLoginChange} required />
            </div>
            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
            <p className="auth-switch-text">
              Don't have an account?{' '}
              <span className="auth-link" onClick={() => { setTab('register'); clearError(); }}>Create one</span>
            </p>
          </form>
        )}

        {/* ── Student Register ── */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} className="auth-form">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input type="text" name="name" className="form-input" placeholder="e.g. John Doe"
                value={registerData.name} onChange={handleRegisterChange} required />
            </div>
            <div className="form-group-row">
              <div className="form-group">
                <label className="form-label">Roll Number *</label>
                <input type="text" name="rollNumber" className="form-input" placeholder="e.g. CS-2601"
                  value={registerData.rollNumber} onChange={handleRegisterChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Department *</label>
                <input type="text" name="department" className="form-input" placeholder="e.g. Computer Science"
                  value={registerData.department} onChange={handleRegisterChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" name="email" className="form-input" placeholder="you@university.edu"
                value={registerData.email} onChange={handleRegisterChange} required />
            </div>
            <div className="form-group-row">
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input type="password" name="password" className="form-input" placeholder="Min. 6 characters"
                  value={registerData.password} onChange={handleRegisterChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input type="number" name="age" className="form-input" placeholder="e.g. 20"
                  value={registerData.age} onChange={handleRegisterChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="text" name="phone" className="form-input" placeholder="e.g. +91 98765 43210"
                value={registerData.phone} onChange={handleRegisterChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Home Address</label>
              <textarea name="address" className="form-input form-textarea" placeholder="e.g. 123 Campus Road, City"
                value={registerData.address} onChange={handleRegisterChange} />
            </div>
            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
            <p className="auth-switch-text">
              Already have an account?{' '}
              <span className="auth-link" onClick={() => { setTab('login'); clearError(); }}>Sign in</span>
            </p>
          </form>
        )}

        {/* ── Admin Login ── */}
        {tab === 'admin' && (
          <form onSubmit={handleAdminLogin} className="auth-form">
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input type="email" name="email" className="form-input" placeholder="admin@portal.com"
                value={adminData.email} onChange={handleAdminChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Admin Password</label>
              <input type="password" name="password" className="form-input" placeholder="Enter admin password"
                value={adminData.password} onChange={handleAdminChange} required />
            </div>
            <button type="submit" className="btn admin-login-btn auth-submit-btn" disabled={loading}>
              {loading ? 'Verifying…' : 'Access Admin Panel'}
            </button>
            <p className="auth-switch-text">
              <span className="auth-link" onClick={() => { setTab('login'); clearError(); }}>
                ← Back to Student Login
              </span>
            </p>
          </form>
        )}

        {/* Admin access link at bottom */}
        {tab !== 'admin' && (
          <div className="admin-access-link-wrap">
            <button
              className="admin-access-link"
              onClick={() => { setTab('admin'); clearError(); }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              Admin Access
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
