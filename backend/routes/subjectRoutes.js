const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Get all subjects
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [subjects] = await pool.query('SELECT * FROM subjects ORDER BY createdAt DESC');
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single subject
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [subjects] = await pool.query('SELECT * FROM subjects WHERE _id = ?', [req.params.id]);
    
    if (subjects.length === 0) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    res.json(subjects[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add subject (Admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, credits, hoursPerWeek } = req.body;

    if (!name || !credits || !hoursPerWeek) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await pool.query(
      'INSERT INTO subjects (name, credits, hoursPerWeek) VALUES (?, ?, ?)',
      [name, credits, hoursPerWeek]
    );

    const [newSubject] = await pool.query('SELECT * FROM subjects WHERE _id = ?', [result.insertId]);
    res.status(201).json(newSubject[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Subject already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update subject (Admin only)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, credits, hoursPerWeek } = req.body;

    const [result] = await pool.query(
      'UPDATE subjects SET name = ?, credits = ?, hoursPerWeek = ? WHERE _id = ?',
      [name, credits, hoursPerWeek, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    const [updatedSubject] = await pool.query('SELECT * FROM subjects WHERE _id = ?', [req.params.id]);
    res.json(updatedSubject[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Subject already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete subject (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM subjects WHERE _id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;


