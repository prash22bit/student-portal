import React, { useState, useEffect, useCallback } from 'react';
import StudentForm from './StudentForm';
import Toast from './Toast';

const API = 'http://localhost:5001/api/admin';

export default function AdminDashboard({ admin, token, onLogout }) {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ totalStudents: 0, totalDepartments: 0, newToday: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [departments, setDepartments] = useState([]);
  const [editStudent, setEditStudent] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const headers = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }), [token]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fetch students
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (deptFilter) params.append('department', deptFilter);
      const res = await fetch(`${API}/students?${params}`, { headers: headers() });
      if (res.status === 401) { onLogout(); return; }
      const data = await res.json();
      setStudents(data);
    } catch {
      addToast('Failed to load students.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter, headers, addToast, onLogout]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API}/stats`, { headers: headers() });
      const data = await res.json();
      setStats(data);
      setDepartments(data.departments || []);
    } catch {}
  }, [headers]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => {
    const timer = setTimeout(() => fetchStudents(), 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  // Update student
  const handleEditSubmit = async (formData) => {
    try {
      const res = await fetch(`${API}/students/${editStudent._id}`, {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Update failed.');
      setStudents(prev => prev.map(s => s._id === result._id ? result : s));
      addToast(`${result.name}'s profile updated! ✨`);
      setEditStudent(null);
      fetchStats();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Add student
  const handleAddSubmit = async (formData) => {
    try {
      const res = await fetch(`${API}/students`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Failed to add student.');
      setStudents(prev => [result, ...prev]);
      addToast(`${result.name} added successfully! 🎉`);
      setShowAddForm(false);
      fetchStats();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Delete student
  const handleDelete = async (student) => {
    try {
      const res = await fetch(`${API}/students/${student._id}`, {
        method: 'DELETE',
        headers: headers(),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Delete failed.');
      setStudents(prev => prev.filter(s => s._id !== student._id));
      addToast(`${student.name}'s account deleted.`);
      setDeleteConfirm(null);
      fetchStats();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const getInitials = (name) => {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="app-container admin-mode">
      {/* Background orbs */}
      <div className="glow-orbs">
        <div className="orb orb-1" style={{ background: 'rgba(239,68,68,0.12)' }}></div>
        <div className="orb orb-2" style={{ background: 'rgba(245,158,11,0.1)' }}></div>
        <div className="orb orb-3" style={{ background: 'rgba(99,102,241,0.1)' }}></div>
      </div>

      <div className="content-wrapper" style={{ maxWidth: '1100px' }}>
        {/* Header */}
        <header className="header">
          <div className="brand-section">
            <div className="brand-icon admin-brand-icon">A</div>
            <div>
              <h1 className="brand-title">Admin Panel</h1>
              <span className="admin-subtitle">Student Portal Management</span>
            </div>
          </div>
          <div className="controls">
            <div className="admin-badge-pill">
              <span className="admin-dot"></span>
              <span className="admin-email-text">{admin?.email}</span>
              <span className="admin-role-tag">ADMIN</span>
            </div>
            <button className="btn btn-danger" style={{ gap: '0.4rem' }} onClick={onLogout}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </button>
          </div>
        </header>

        {/* Stats Row */}
        <div className="admin-stats-row">
          <div className="admin-stat-card">
            <div className="admin-stat-icon" style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div>
              <div className="admin-stat-value">{stats.totalStudents}</div>
              <div className="admin-stat-label">Total Students</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon" style={{ background: 'rgba(6,182,212,0.15)', color: '#67e8f9' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </div>
            <div>
              <div className="admin-stat-value">{stats.totalDepartments}</div>
              <div className="admin-stat-label">Departments</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <div>
              <div className="admin-stat-value">{stats.newToday}</div>
              <div className="admin-stat-label">Joined Today</div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="admin-toolbar">
          <div className="admin-search-wrap">
            <svg className="admin-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              className="form-input admin-search-input"
              placeholder="Search by name, email, roll number, department…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="admin-search-clear" onClick={() => setSearch('')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            )}
          </div>
          <select
            className="select-field"
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <div className="admin-count-chip">
            {loading ? '…' : students.length} student{students.length !== 1 ? 's' : ''}
          </div>
          <button
            className="btn btn-primary"
            style={{ gap: '0.4rem', flexShrink: 0 }}
            onClick={() => setShowAddForm(true)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add Student
          </button>
        </div>

        {/* Students Table */}
        {loading ? (
          <div className="admin-loading">
            <div className="admin-spinner"></div>
            <span>Loading students…</span>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <h3 className="empty-title">No Students Found</h3>
            <p className="empty-desc">
              {search || deptFilter ? 'No students match the current filters.' : 'No students are registered yet.'}
            </p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No.</th>
                  <th>Department</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student._id} className="admin-table-row">
                    <td>
                      <div className="admin-student-cell">
                        <div className="admin-avatar">{getInitials(student.name)}</div>
                        <span className="admin-student-name">{student.name}</span>
                      </div>
                    </td>
                    <td><span className="roll-tag">{student.rollNumber}</span></td>
                    <td><span className="admin-dept-badge">{student.department}</span></td>
                    <td className="admin-muted">{student.email}</td>
                    <td className="admin-muted">{student.phone || '—'}</td>
                    <td className="admin-muted">
                      {new Date(student.createdAt).toLocaleDateString('en-US', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          className="btn btn-secondary btn-icon"
                          title="Edit Student"
                          onClick={() => setEditStudent(student)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          className="btn btn-danger btn-icon"
                          title="Delete Student"
                          onClick={() => setDeleteConfirm(student)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {showAddForm && (
        <StudentForm
          studentToEdit={null}
          requirePassword={true}
          onSubmit={handleAddSubmit}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {/* Edit Student Modal */}
      {editStudent && (
        <StudentForm
          studentToEdit={editStudent}
          onSubmit={handleEditSubmit}
          onClose={() => setEditStudent(null)}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: '420px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <div className="delete-confirm-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </div>
            <h3 className="modal-title" style={{ marginBottom: '0.5rem' }}>Delete Student?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
              You're about to permanently delete <strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm.name}</strong>'s account. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm)}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast toasts={toasts} onClose={removeToast} />
    </div>
  );
}
