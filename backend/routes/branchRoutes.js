const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Get all branches
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [branches] = await pool.query('SELECT * FROM branches ORDER BY name ASC');
    res.json(branches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single branch
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [branches] = await pool.query('SELECT * FROM branches WHERE _id = ?', [req.params.id]);
    
    if (branches.length === 0) {
      return res.status(404).json({ error: 'Branch not found' });
    }

    res.json(branches[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add branch (Admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, code, description } = req.body;

    if (!name || !code) {
      return res.status(400).json({ error: 'Missing required fields (name and code)' });
    }

    const [result] = await pool.query(
      'INSERT INTO branches (name, code, description) VALUES (?, ?, ?)',
      [name, code, description || null]
    );

    const [newBranch] = await pool.query('SELECT * FROM branches WHERE _id = ?', [result.insertId]);
    res.status(201).json(newBranch[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Branch name or code already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update branch (Admin only)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, code, description } = req.body;

    const [result] = await pool.query(
      'UPDATE branches SET name = ?, code = ?, description = ? WHERE _id = ?',
      [name, code, description || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Branch not found' });
    }

    const [updatedBranch] = await pool.query('SELECT * FROM branches WHERE _id = ?', [req.params.id]);
    res.json(updatedBranch[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Branch name or code already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Delete branch (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM branches WHERE _id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Branch not found' });
    }

    res.json({ message: 'Branch deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

