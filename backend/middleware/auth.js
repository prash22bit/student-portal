import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach student to request (excluding password)
      req.student = await Student.findById(decoded.id).select('-password');

      if (!req.student) {
        return res.status(401).json({ message: 'Student account no longer exists.' });
      }

      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized — invalid or expired token.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized — no token provided.' });
  }
};

export default protect;
