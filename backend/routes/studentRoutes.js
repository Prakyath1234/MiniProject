const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Get all students
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [students] = await pool.query(`
      SELECT 
        s._id,
        s.name,
        s.email,
        s.studentId,
        s.classroomId,
        c.name as className,
        c.section,
        c.capacity,
        b._id as branchId,
        b.name as branchName,
        b.code as branchCode,
        s.createdAt
      FROM students s
      JOIN classrooms c ON s.classroomId = c._id
      LEFT JOIN branches b ON c.branchId = b._id
      ORDER BY s.createdAt DESC
    `);
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single student
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [students] = await pool.query(`
      SELECT 
        s._id,
        s.name,
        s.email,
        s.studentId,
        s.classroomId,
        c.name as className,
        c.section,
        c.capacity,
        b._id as branchId,
        b.name as branchName,
        b.code as branchCode,
        s.createdAt
      FROM students s
      JOIN classrooms c ON s.classroomId = c._id
      LEFT JOIN branches b ON c.branchId = b._id
      WHERE s._id = ?
    `, [req.params.id]);
    
    if (students.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(students[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student's own information (for student role)
router.get('/me/info', authMiddleware, roleMiddleware(['student']), async (req, res) => {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(404).json({ error: 'Student information not found' });
    }

    const [students] = await pool.query(`
      SELECT 
        s._id,
        s.name,
        s.email,
        s.studentId,
        s.classroomId,
        c.name as className,
        c.section,
        c.capacity,
        b._id as branchId,
        b.name as branchName,
        b.code as branchCode,
        s.createdAt
      FROM students s
      JOIN classrooms c ON s.classroomId = c._id
      LEFT JOIN branches b ON c.branchId = b._id
      WHERE s._id = ?
    `, [studentId]);
    
    if (students.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(students[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add student (Admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, email, studentId, classroomId } = req.body;

    if (!name || !email || !studentId || !classroomId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await pool.query(
      'INSERT INTO students (name, email, studentId, classroomId) VALUES (?, ?, ?, ?)',
      [name, email, studentId, classroomId]
    );

    const [newStudent] = await pool.query(`
      SELECT 
        s._id,
        s.name,
        s.email,
        s.studentId,
        s.classroomId,
        c.name as className,
        c.section,
        c.capacity,
        b._id as branchId,
        b.name as branchName,
        b.code as branchCode,
        s.createdAt
      FROM students s
      JOIN classrooms c ON s.classroomId = c._id
      LEFT JOIN branches b ON c.branchId = b._id
      WHERE s._id = ?
    `, [result.insertId]);
    
    res.status(201).json(newStudent[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Student ID or email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update student (Admin only)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, email, studentId, classroomId } = req.body;

    const [result] = await pool.query(
      'UPDATE students SET name = ?, email = ?, studentId = ?, classroomId = ? WHERE _id = ?',
      [name, email, studentId, classroomId, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const [updatedStudent] = await pool.query(`
      SELECT 
        s._id,
        s.name,
        s.email,
        s.studentId,
        s.classroomId,
        c.name as className,
        c.section,
        c.capacity,
        b._id as branchId,
        b.name as branchName,
        b.code as branchCode,
        s.createdAt
      FROM students s
      JOIN classrooms c ON s.classroomId = c._id
      LEFT JOIN branches b ON c.branchId = b._id
      WHERE s._id = ?
    `, [req.params.id]);
    
    res.json(updatedStudent[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Student ID or email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete student (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM students WHERE _id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

