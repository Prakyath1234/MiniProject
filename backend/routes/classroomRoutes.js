const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Get all classrooms
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [classrooms] = await pool.query('SELECT * FROM classrooms ORDER BY createdAt DESC');
    res.json(classrooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single classroom
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [classrooms] = await pool.query('SELECT * FROM classrooms WHERE _id = ?', [req.params.id]);
    
    if (classrooms.length === 0) {
      return res.status(404).json({ error: 'Classroom not found' });
    }

    res.json(classrooms[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add classroom (Admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, capacity } = req.body;

    if (!name || !capacity) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await pool.query(
      'INSERT INTO classrooms (name, capacity) VALUES (?, ?)',
      [name, capacity]
    );

    const [newClassroom] = await pool.query('SELECT * FROM classrooms WHERE _id = ?', [result.insertId]);
    res.status(201).json(newClassroom[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Classroom already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update classroom (Admin only)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, capacity } = req.body;

    const [result] = await pool.query(
      'UPDATE classrooms SET name = ?, capacity = ? WHERE _id = ?',
      [name, capacity, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Classroom not found' });
    }

    const [updatedClassroom] = await pool.query('SELECT * FROM classrooms WHERE _id = ?', [req.params.id]);
    res.json(updatedClassroom[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Classroom already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete classroom (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM classrooms WHERE _id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Classroom not found' });
    }

    res.json({ message: 'Classroom deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;


