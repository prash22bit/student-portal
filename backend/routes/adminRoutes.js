import express from 'express';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Student from '../models/Student.js';
import protectAdmin from '../middleware/adminAuth.js';

const router = express.Router();

// ── Helper: generate admin JWT ──────────────────────────────
const generateAdminToken = (id) => {
  return jwt.sign({ id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// ─────────────────────────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────────────────────────

// @desc   Admin login
// @route  POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const token = generateAdminToken(admin._id);
    res.json({
      token,
      admin: {
        _id: admin._id,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// ─────────────────────────────────────────────────────────────
// PROTECTED ADMIN ROUTES
// ─────────────────────────────────────────────────────────────

// @desc   Get all students (with optional search)
// @route  GET /api/admin/students
router.get('/students', protectAdmin, async (req, res) => {
  try {
    const { search, department } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) {
      query.department = { $regex: `^${department}$`, $options: 'i' };
    }

    const students = await Student.find(query).select('-password').sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// @desc   Create a new student (admin only)
// @route  POST /api/admin/students
router.post('/students', protectAdmin, async (req, res) => {
  try {
    const { name, email, password, rollNumber, department, age, phone, address } = req.body;

    if (!name || !email || !password || !rollNumber || !department) {
      return res.status(400).json({ message: 'Name, email, password, roll number and department are required.' });
    }

    const student = await Student.create({ name, email, password, rollNumber, department, age, phone, address });
    const obj = student.toObject();
    delete obj.password;
    res.status(201).json(obj);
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

// @desc   Update any student
// @route  PUT /api/admin/students/:id
router.put('/students/:id', protectAdmin, async (req, res) => {
  try {
    const { name, email, rollNumber, department, age, phone, address } = req.body;
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    if (name !== undefined) student.name = name;
    if (email !== undefined) student.email = email;
    if (rollNumber !== undefined) student.rollNumber = rollNumber;
    if (department !== undefined) student.department = department;
    if (age !== undefined) student.age = age;
    if (phone !== undefined) student.phone = phone;
    if (address !== undefined) student.address = address;

    const updated = await student.save();
    const obj = updated.toObject();
    delete obj.password;
    res.json(obj);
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

// @desc   Delete any student
// @route  DELETE /api/admin/students/:id
router.delete('/students/:id', protectAdmin, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json({ message: 'Student account deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// @desc   Get dashboard stats
// @route  GET /api/admin/stats
router.get('/stats', protectAdmin, async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const departments = await Student.distinct('department');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newToday = await Student.countDocuments({ createdAt: { $gte: today } });

    res.json({ totalStudents, totalDepartments: departments.length, newToday, departments });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

export default router;
