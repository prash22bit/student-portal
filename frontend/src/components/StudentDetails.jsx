import React from 'react';

export default function StudentDetails({ student, onClose }) {
  if (!student) return null;

  // Format date to local readable format
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get initials for profile placeholder
  const getInitials = (name) => {
    if (!name) return 'S';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Student Profile</h3>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>
        <div className="student-detail-profile">
          <div className="detail-avatar">{getInitials(student.name)}</div>
          <div>
            <h2 className="detail-name">{student.name}</h2>
            <span className="detail-roll">{student.rollNumber}</span>
          </div>
          
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">Department</span>
              <span className="detail-value">{student.department}</span>
            </div>
            
            <div className="detail-item">
              <span className="detail-label">Email</span>
              <span className="detail-value">{student.email}</span>
            </div>
            
            <div className="detail-item">
              <span className="detail-label">Age</span>
              <span className="detail-value">{student.age || 'N/A'}</span>
            </div>
            
            <div className="detail-item">
              <span className="detail-label">Phone</span>
              <span className="detail-value">{student.phone || 'N/A'}</span>
            </div>
            
            <div className="detail-item full-width">
              <span className="detail-label">Address</span>
              <span className="detail-value address">{student.address || 'No address provided'}</span>
            </div>
            
            <div className="detail-item">
              <span className="detail-label">Enrolled On</span>
              <span className="detail-value" style={{ fontSize: '0.8rem' }}>
                {formatDate(student.createdAt)}
              </span>
            </div>
            
            <div className="detail-item">
              <span className="detail-label">Last Updated</span>
              <span className="detail-value" style={{ fontSize: '0.8rem' }}>
                {formatDate(student.updatedAt)}
              </span>
            </div>
          </div>
        </div>
        <div className="form-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}
