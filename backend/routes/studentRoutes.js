import express from 'express';
import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';
import protect from '../middleware/auth.js';

const router = express.Router();

// Helper: generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Helper: sanitize student output (never send password)
const sanitize = (student) => {
  const obj = student.toObject();
  delete obj.password;
  return obj;
};

// ─────────────────────────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────────────────────────

// @desc    Register a new student account
// @route   POST /api/students/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, rollNumber, department, age, phone, address } = req.body;

    if (!name || !email || !password || !rollNumber || !department) {
      return res.status(400).json({ message: 'Name, email, password, roll number and department are required.' });
    }

    const student = await Student.create({ name, email, password, rollNumber, department, age, phone, address });
    const token = generateToken(student._id);

    res.status(201).json({ token, student: sanitize(student) });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const friendly = field === 'email' ? 'Email address' : 'Roll number';
      return res.status(400).json({ message: `${friendly} is already registered.` });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// @desc    Login student
// @route   POST /api/students/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const student = await Student.findOne({ email: email.toLowerCase().trim() });
    if (!student) {
      return res.status(401).json({ message: 'Invalid credentials. Please check your email and password.' });
    }

    const isMatch = await student.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Please check your email and password.' });
    }

    const token = generateToken(student._id);
    res.json({ token, student: sanitize(student) });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// ─────────────────────────────────────────────────────────────
// PROTECTED ROUTES (require valid JWT)
// ─────────────────────────────────────────────────────────────



// @desc    Get current logged-in student profile
// @route   GET /api/students/me
router.get('/me', protect, (req, res) => {
  res.json(req.student);
});

// @desc    Update current logged-in student's own profile
// @route   PUT /api/students/me
router.put('/me', protect, async (req, res) => {
  try {
    const { name, email, rollNumber, department, age, phone, address, password } = req.body;

    const student = await Student.findById(req.student._id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    if (name !== undefined) student.name = name;
    if (email !== undefined) student.email = email;
    if (rollNumber !== undefined) student.rollNumber = rollNumber;
    if (department !== undefined) student.department = department;
    if (age !== undefined) student.age = age;
    if (phone !== undefined) student.phone = phone;
    if (address !== undefined) student.address = address;
    if (password) student.password = password; // re-hash triggered by pre-save hook

    const updated = await student.save();
    res.json(sanitize(updated));
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const friendly = field === 'email' ? 'Email address' : 'Roll number';
      return res.status(400).json({ message: `${friendly} is already registered.` });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// @desc    Delete current logged-in student's own account
// @route   DELETE /api/students/me
router.delete('/me', protect, async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.student._id);
    res.json({ message: 'Your account has been successfully deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

export default router;
