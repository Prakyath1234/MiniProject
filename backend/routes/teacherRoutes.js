const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Get all teachers
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [teachers] = await pool.query('SELECT * FROM teachers ORDER BY createdAt DESC');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single teacher
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [teachers] = await pool.query('SELECT * FROM teachers WHERE _id = ?', [req.params.id]);
    
    if (teachers.length === 0) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    res.json(teachers[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add teacher (Admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, department, email } = req.body;

    if (!name || !department || !email) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await pool.query(
      'INSERT INTO teachers (name, department, email) VALUES (?, ?, ?)',
      [name, department, email]
    );

    const [newTeacher] = await pool.query('SELECT * FROM teachers WHERE _id = ?', [result.insertId]);
    res.status(201).json(newTeacher[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update teacher (Admin only)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, department, email } = req.body;

    const [result] = await pool.query(
      'UPDATE teachers SET name = ?, department = ?, email = ? WHERE _id = ?',
      [name, department, email, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    const [updatedTeacher] = await pool.query('SELECT * FROM teachers WHERE _id = ?', [req.params.id]);
    res.json(updatedTeacher[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete teacher (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM teachers WHERE _id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;


