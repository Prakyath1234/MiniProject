const express = require('express');
const cors = require('cors');
const { initializeDB } = require('./config/db');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/authRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const branchRoutes = require('./routes/branchRoutes');
const classroomRoutes = require('./routes/classroomRoutes');
const timetableRoutes = require('./routes/timetableRoutes');
const studentRoutes = require('./routes/studentRoutes');
const breakRoutes = require('./routes/breakRoutes');

app.use('/EduPlanner/auth', authRoutes);
app.use('/EduPlanner/teachers', teacherRoutes);
app.use('/EduPlanner/subjects', subjectRoutes);
app.use('/EduPlanner/branches', branchRoutes);
app.use('/EduPlanner/classrooms', classroomRoutes);
app.use('/EduPlanner/timetable', timetableRoutes);
app.use('/EduPlanner/students', studentRoutes);
app.use('/EduPlanner/breaks', breakRoutes);

// Health check
app.get('/EduPlanner/health', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server with simple port fallback if in use
const BASE_PORT = parseInt(process.env.PORT, 10) || 5000;

async function listenWithFallback(port, remainingAttempts) {
  return new Promise((resolve, reject) => {
    const server = app
      .listen(port, () => resolve({ server, port }))
      .on('error', (err) => {
        if (err && err.code === 'EADDRINUSE' && remainingAttempts > 0) {
          const nextPort = port + 1;
          console.warn(`⚠️  Port ${port} in use, trying ${nextPort}...`);
          server.removeAllListeners();
          resolve(listenWithFallback(nextPort, remainingAttempts - 1));
        } else {
          reject(err);
        }
      });
  });
}

const startServer = async () => {
  try {
    await initializeDB();
    const { port } = await listenWithFallback(BASE_PORT, 5);
    console.log(`🚀 Server running on port ${port}`);
    console.log(`📡 API available at http://localhost:${port}/EduPlanner`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();


