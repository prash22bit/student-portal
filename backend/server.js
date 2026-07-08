import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import studentRoutes from './routes/studentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/students', studentRoutes);
app.use('/api/admin', adminRoutes);


// Root Route / Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Welcome to the Student Portal API',
    endpoints: {
      getAllStudents: 'GET /api/students',
      getStudentById: 'GET /api/students/:id',
      createStudent: 'POST /api/students',
      updateStudent: 'PUT /api/students/:id',
      deleteStudent: 'DELETE /api/students/:id'
    }
  });
});

// Port settings
const PORT = process.env.PORT || 5001;

// Start Server
app.listen(PORT, () => {
  console.log(`\x1b[36m%s\x1b[0m`, `Server is running in development mode on port ${PORT}`);
  console.log(`\x1b[36m%s\x1b[0m`, `API Health check available at: http://localhost:${PORT}/`);
});
