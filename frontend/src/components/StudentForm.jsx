import React, { useState, useEffect } from 'react';

export default function StudentForm({ studentToEdit, onSubmit, onClose, requirePassword = false }) {
  const isNew = !studentToEdit;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    rollNumber: '',
    department: '',
    age: '',
    phone: '',
    address: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (studentToEdit) {
      setFormData({
        name: studentToEdit.name || '',
        email: studentToEdit.email || '',
        password: '',
        rollNumber: studentToEdit.rollNumber || '',
        department: studentToEdit.department || '',
        age: studentToEdit.age || '',
        phone: studentToEdit.phone || '',
        address: studentToEdit.address || '',
      });
    } else {
      setFormData({
        name: '',
        email: '',
        password: '',
        rollNumber: '',
        department: '',
        age: '',
        phone: '',
        address: '',
      });
    }
    setErrors({});
  }, [studentToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      newErrors.email = 'Please provide a valid email';
    }

    if (!formData.rollNumber.trim()) newErrors.rollNumber = 'Roll number is required';
    if (!formData.department.trim()) newErrors.department = 'Department is required';

    // Password required only when creating a new student
    if (isNew || requirePassword) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
    }

    if (formData.age) {
      const ageVal = parseInt(formData.age, 10);
      if (isNaN(ageVal) || ageVal < 5 || ageVal > 100) {
        newErrors.age = 'Age must be between 5 and 100';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const finalData = {
      ...formData,
      age: formData.age ? parseInt(formData.age, 10) : undefined,
    };

    // Don't send empty password on edit (student self-edit flow)
    if (!isNew && !requirePassword && !finalData.password) {
      delete finalData.password;
    }

    onSubmit(finalData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            {isNew ? 'Add New Student' : 'Edit Student Details'}
          </h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>

          {/* Full Name */}
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. John Doe"
              className="form-input"
              required
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          {/* Roll + Department */}
          <div className="form-group-row">
            <div className="form-group">
              <label className="form-label">Roll Number *</label>
              <input
                type="text"
                name="rollNumber"
                value={formData.rollNumber}
                onChange={handleChange}
                placeholder="e.g. CS2026-042"
                className="form-input"
                required
              />
              {errors.rollNumber && <span className="form-error">{errors.rollNumber}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Department *</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                className="form-input"
                required
              />
              {errors.department && <span className="form-error">{errors.department}</span>}
            </div>
          </div>

          {/* Email + Age */}
          <div className="form-group-row">
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. john@example.com"
                className="form-input"
                required
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Age</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="e.g. 20"
                className="form-input"
              />
              {errors.age && <span className="form-error">{errors.age}</span>}
            </div>
          </div>

          {/* Password — shown when creating new student */}
          {(isNew || requirePassword) && (
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                className="form-input"
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
          )}

          {/* Phone */}
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +91 98765 43210"
              className="form-input"
            />
          </div>

          {/* Address */}
          <div className="form-group">
            <label className="form-label">Home Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="e.g. 123 University Ave, Suite 100"
              className="form-input form-textarea"
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isNew ? 'Add Student' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
