import React, { useState, useEffect, useCallback } from 'react';
import Auth from './components/Auth';
import StudentForm from './components/StudentForm';
import StudentDetails from './components/StudentDetails';
import AdminDashboard from './components/AdminDashboard';
import Toast from './components/Toast';
import './App.css';

const API_BASE = 'http://localhost:5001/api/students';


export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('sp_token') || null);
  const [currentStudent, setCurrentStudent] = useState(() => {
    const saved = localStorage.getItem('sp_student');
    return saved ? JSON.parse(saved) : null;
  });

  // ── Admin state ──────────────────────────────────────────────
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('sp_admin_token') || null);
  const [adminUser, setAdminUser] = useState(() => {
    const saved = localStorage.getItem('sp_admin');
    return saved ? JSON.parse(saved) : null;
  });

  const [toasts, setToasts] = useState([]);
  const [viewStudent, setViewStudent] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  // ── Theme ───────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // ── Toast helpers ────────────────────────────────────────────
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Auth helpers ─────────────────────────────────────────────
  const authHeaders = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }), [token]);

  const handleAuthSuccess = useCallback((newToken, student) => {
    localStorage.setItem('sp_token', newToken);
    localStorage.setItem('sp_student', JSON.stringify(student));
    setToken(newToken);
    setCurrentStudent(student);
    addToast(`Welcome back, ${student.name}! 🎉`);
  }, [addToast]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_student');
    setToken(null);
    setCurrentStudent(null);
    setIsFormOpen(false);
    setViewStudent(null);
  }, []);

  // ── Admin auth helpers ──────────────────────────────────────────
  const handleAdminSuccess = useCallback((newToken, admin) => {
    localStorage.setItem('sp_admin_token', newToken);
    localStorage.setItem('sp_admin', JSON.stringify(admin));
    setAdminToken(newToken);
    setAdminUser(admin);
    addToast('🛡️ Admin access granted. Welcome!');
  }, [addToast]);

  const handleAdminLogout = useCallback(() => {
    localStorage.removeItem('sp_admin_token');
    localStorage.removeItem('sp_admin');
    setAdminToken(null);
    setAdminUser(null);
  }, []);

  // ── Update own profile (PUT /api/students/me) ────────────────
  const handleFormSubmit = async (formData) => {
    try {
      const res = await fetch(`${API_BASE}/me`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Could not update profile.');

      setCurrentStudent(result);
      localStorage.setItem('sp_student', JSON.stringify(result));
      addToast('Your profile has been updated successfully! ✨');
      setIsFormOpen(false);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // ── Delete own account (DELETE /api/students/me) ─────────────
  const handleDeleteAccount = async () => {
    if (!window.confirm('Delete your account? This action is permanent and cannot be undone.')) return;
    try {
      const res = await fetch(`${API_BASE}/me`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Deletion failed.');
      addToast('Your account has been deleted. Goodbye! 👋');
      setTimeout(handleLogout, 1500);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // ── Admin authenticated ──────────────────────────────────────────────
  if (adminToken) {
    return (
      <div data-theme={theme}>
        <AdminDashboard
          admin={adminUser}
          token={adminToken}
          onLogout={handleAdminLogout}
        />
      </div>
    );
  }

  // ── Not authenticated: show Auth screen ─────────────────────────────
  if (!token) {
    return (
      <div data-theme={theme}>
        <Auth onAuthSuccess={handleAuthSuccess} onAdminSuccess={handleAdminSuccess} />
        <Toast toasts={toasts} onClose={removeToast} />
      </div>
    );
  }

  // ── Authenticated Dashboard ───────────────────────────────────
  return (
    <div className="app-container">
      <div className="glow-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="content-wrapper">
        {/* Header */}
        <header className="header">
          <div className="brand-section">
            <div className="brand-icon">S</div>
            <h1 className="brand-title">Student Portal</h1>
          </div>

          <div className="controls">
            {/* Logged-in user info */}
            {currentStudent && (
              <div className="current-user-pill">
                <div className="current-user-avatar">
                  {currentStudent.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div className="current-user-info">
                  <span className="current-user-name">{currentStudent.name}</span>
                  <span className="current-user-dept">{currentStudent.department}</span>
                </div>
              </div>
            )}

            <button className="theme-toggle-btn" onClick={() => setTheme((p) => p === 'dark' ? 'light' : 'dark')} title="Toggle Theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <button className="btn btn-secondary" style={{ gap: '0.4rem' }} onClick={handleLogout} title="Logout">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </button>
          </div>
        </header>

        {/* My Profile Section */}
        {currentStudent && (
          <div className="my-profile-section">
            <span className="section-title">My Profile</span>
            <div className="student-card my-card">
              <div>
                <div className="card-header">
                  <div className="avatar-info">
                    <div className="avatar">
                      {currentStudent.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="student-name">{currentStudent.name}</h4>
                      <span className="student-dept">{currentStudent.department}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                    <span className="roll-tag">{currentStudent.rollNumber}</span>
                    <span className="you-badge">You</span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="card-info-row">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                    <span>{currentStudent.email}</span>
                  </div>
                  {currentStudent.phone && (
                    <div className="card-info-row">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                      </svg>
                      <span>{currentStudent.phone}</span>
                    </div>
                  )}
                  {currentStudent.age && (
                    <div className="card-info-row">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                      <span>Age: {currentStudent.age}</span>
                    </div>
                  )}
                  {currentStudent.address && (
                    <div className="card-info-row">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                      <span>{currentStudent.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="card-actions">
                <button className="btn btn-secondary btn-icon" title="View Full Profile" onClick={() => setViewStudent(currentStudent)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
                <button className="btn btn-secondary btn-icon" title="Edit My Profile" onClick={() => setIsFormOpen(true)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button className="btn btn-danger btn-icon" title="Delete My Account" onClick={handleDeleteAccount}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                  </svg>
                </button>
              </div>
            </div>

            {/* Stats chips */}
            <div className="profile-stats">
              <div className="stat-chip">
                <span className="stat-value">{currentStudent.department?.split(' ')[0] || '—'}</span>
                <span className="stat-label">Department</span>
              </div>
              <div className="stat-chip">
                <span className="stat-value">{currentStudent.age || '—'}</span>
                <span className="stat-label">Age</span>
              </div>
              <div className="stat-chip">
                <span className="stat-value">
                  {currentStudent.createdAt
                    ? new Date(currentStudent.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    : '—'}
                </span>
                <span className="stat-label">Member Since</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {isFormOpen && currentStudent && (
        <StudentForm
          studentToEdit={currentStudent}
          onSubmit={handleFormSubmit}
          onClose={() => setIsFormOpen(false)}
        />
      )}

      {/* View Profile Modal */}
      {viewStudent && (
        <StudentDetails
          student={viewStudent}
          onClose={() => setViewStudent(null)}
        />
      )}

      <Toast toasts={toasts} onClose={removeToast} />
    </div>
  );
}
