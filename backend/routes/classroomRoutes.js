const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Get all classrooms
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { branchId } = req.query;
    let query = `
      SELECT 
        c._id,
        c.name,
        c.branchId,
        c.section,
        c.capacity,
        c.createdAt,
        b.name as branchName,
        b.code as branchCode
      FROM classrooms c
      LEFT JOIN branches b ON c.branchId = b._id
    `;
    
    const params = [];
    if (branchId) {
      query += ' WHERE c.branchId = ?';
      params.push(branchId);
    }
    
    query += ' ORDER BY b.name, c.section ASC';
    
    const [classrooms] = await pool.query(query, params);
    res.json(classrooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single classroom
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [classrooms] = await pool.query(`
      SELECT 
        c._id,
        c.name,
        c.branchId,
        c.section,
        c.capacity,
        c.createdAt,
        b.name as branchName,
        b.code as branchCode
      FROM classrooms c
      LEFT JOIN branches b ON c.branchId = b._id
      WHERE c._id = ?
    `, [req.params.id]);
    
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
    const { name, branchId, section, capacity } = req.body;

    // Check if we have the new schema (branchId) or old schema
    const [columns] = await pool.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'classrooms' 
      AND COLUMN_NAME = 'branchId'
    `);
    
    if (columns.length > 0) {
      // New schema with branchId and section
      if (!name || !branchId || !section || !capacity) {
        return res.status(400).json({ error: 'Missing required fields (name, branchId, section, capacity)' });
      }

      const [result] = await pool.query(
        'INSERT INTO classrooms (name, branchId, section, capacity) VALUES (?, ?, ?, ?)',
        [name, branchId, section, capacity]
      );

      const [newClassroom] = await pool.query(`
        SELECT 
          c._id,
          c.name,
          c.branchId,
          c.section,
          c.capacity,
          c.createdAt,
          b.name as branchName,
          b.code as branchCode
        FROM classrooms c
        LEFT JOIN branches b ON c.branchId = b._id
        WHERE c._id = ?
      `, [result.insertId]);
      
      res.status(201).json(newClassroom[0]);
    } else {
      // Old schema without branchId
      if (!name || !capacity) {
        return res.status(400).json({ error: 'Missing required fields (name, capacity)' });
      }

      const [result] = await pool.query(
        'INSERT INTO classrooms (name, capacity) VALUES (?, ?)',
        [name, capacity]
      );

      const [newClassroom] = await pool.query('SELECT * FROM classrooms WHERE _id = ?', [result.insertId]);
      res.status(201).json(newClassroom[0]);
    }
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Classroom with this branch and section already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update classroom (Admin only)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    // Check if we have the new schema (branchId) or old schema
    const [columns] = await pool.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'classrooms' 
      AND COLUMN_NAME = 'branchId'
    `);
    
    let result;
    if (columns.length > 0) {
      // New schema with branchId and section
      const { name, branchId, section, capacity } = req.body;
      result = await pool.query(
        'UPDATE classrooms SET name = ?, branchId = ?, section = ?, capacity = ? WHERE _id = ?',
        [name, branchId, section, capacity, req.params.id]
      );
    } else {
      // Old schema without branchId
      const { name, capacity } = req.body;
      result = await pool.query(
        'UPDATE classrooms SET name = ?, capacity = ? WHERE _id = ?',
        [name, capacity, req.params.id]
      );
    }

    if (result[0].affectedRows === 0) {
      return res.status(404).json({ error: 'Classroom not found' });
    }

    const [updatedClassroom] = await pool.query(`
      SELECT 
        c._id,
        c.name,
        c.branchId,
        c.section,
        c.capacity,
        c.createdAt,
        b.name as branchName,
        b.code as branchCode
      FROM classrooms c
      LEFT JOIN branches b ON c.branchId = b._id
      WHERE c._id = ?
    `, [req.params.id]);
    
    res.json(updatedClassroom[0] || {});
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Classroom with this branch and section already exists' });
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


