const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Get all timetable entries
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [timetable] = await pool.query(`
      SELECT 
        t._id,
        t.day,
        t.timeSlot,
        c._id as classroomId,
        c.name as classroomName,
        c.capacity,
        s._id as subjectId,
        s.name as subjectName,
        s.credits,
        s.hoursPerWeek,
        te._id as teacherId,
        te.name as teacherName,
        te.department,
        te.email
      FROM timetable t
      JOIN classrooms c ON t.classId = c._id
      JOIN subjects s ON t.subjectId = s._id
      JOIN teachers te ON t.teacherId = te._id
      ORDER BY t.day, t.timeSlot
    `);
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get timetable by teacher
router.get('/teacher/:teacherId', authMiddleware, async (req, res) => {
  try {
    const [timetable] = await pool.query(`
      SELECT 
        t._id,
        t.day,
        t.timeSlot,
        c._id as classroomId,
        c.name as classroomName,
        c.capacity,
        s._id as subjectId,
        s.name as subjectName,
        s.credits,
        s.hoursPerWeek
      FROM timetable t
      JOIN classrooms c ON t.classId = c._id
      JOIN subjects s ON t.subjectId = s._id
      WHERE t.teacherId = ?
      ORDER BY t.day, t.timeSlot
    `, [req.params.teacherId]);
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add timetable entry (Admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { classId, subjectId, teacherId, day, timeSlot } = req.body;

    if (!classId || !subjectId || !teacherId || !day || !timeSlot) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [result] = await pool.query(
      'INSERT INTO timetable (classId, subjectId, teacherId, day, timeSlot) VALUES (?, ?, ?, ?, ?)',
      [classId, subjectId, teacherId, day, timeSlot]
    );

    const [newEntry] = await pool.query(`
      SELECT 
        t._id,
        t.day,
        t.timeSlot,
        c._id as classroomId,
        c.name as classroomName,
        c.capacity,
        s._id as subjectId,
        s.name as subjectName,
        s.credits,
        s.hoursPerWeek,
        te._id as teacherId,
        te.name as teacherName,
        te.department,
        te.email
      FROM timetable t
      JOIN classrooms c ON t.classId = c._id
      JOIN subjects s ON t.subjectId = s._id
      JOIN teachers te ON t.teacherId = te._id
      WHERE t._id = ?
    `, [result.insertId]);

    res.status(201).json(newEntry[0]);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'This time slot is already booked for this classroom' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Generate basic timetable (Admin only)
router.post('/generate', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    // Get all subjects, teachers, and classrooms
    const [subjects] = await pool.query('SELECT * FROM subjects');
    const [teachers] = await pool.query('SELECT * FROM teachers');
    const [classrooms] = await pool.query('SELECT * FROM classrooms');

    if (subjects.length === 0 || teachers.length === 0 || classrooms.length === 0) {
      return res.status(400).json({ error: 'Need at least one subject, teacher, and classroom to generate timetable' });
    }

    // Clear existing timetable
    await pool.query('DELETE FROM timetable');

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00'];
    
    const entries = [];

    // Simple generation: assign subjects to time slots
    for (let i = 0; i < classrooms.length; i++) {
      const classroom = classrooms[i];
      let subjectIndex = 0;

      for (const day of days) {
        for (const timeSlot of timeSlots) {
          if (subjectIndex < subjects.length) {
            const subject = subjects[subjectIndex];
            const teacher = teachers[subjectIndex % teachers.length];

            entries.push({
              classId: classroom._id,
              subjectId: subject._id,
              teacherId: teacher._id,
              day,
              timeSlot
            });

            subjectIndex++;
          }
        }
      }
    }

    // Insert entries
    for (const entry of entries) {
      try {
        await pool.query(
          'INSERT INTO timetable (classId, subjectId, teacherId, day, timeSlot) VALUES (?, ?, ?, ?, ?)',
          [entry.classId, entry.subjectId, entry.teacherId, entry.day, entry.timeSlot]
        );
      } catch (err) {
        // Skip duplicate entries
        continue;
      }
    }

    res.json({ message: 'Timetable generated successfully', entriesCreated: entries.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update timetable entry (Admin only)
router.put('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { classId, subjectId, teacherId, day, timeSlot } = req.body;

    const [result] = await pool.query(
      'UPDATE timetable SET classId = ?, subjectId = ?, teacherId = ?, day = ?, timeSlot = ? WHERE _id = ?',
      [classId, subjectId, teacherId, day, timeSlot, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Timetable entry not found' });
    }

    const [updatedEntry] = await pool.query(`
      SELECT 
        t._id,
        t.day,
        t.timeSlot,
        c._id as classroomId,
        c.name as classroomName,
        c.capacity,
        s._id as subjectId,
        s.name as subjectName,
        s.credits,
        s.hoursPerWeek,
        te._id as teacherId,
        te.name as teacherName,
        te.department,
        te.email
      FROM timetable t
      JOIN classrooms c ON t.classId = c._id
      JOIN subjects s ON t.subjectId = s._id
      JOIN teachers te ON t.teacherId = te._id
      WHERE t._id = ?
    `, [req.params.id]);

    res.json(updatedEntry[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete timetable entry (Admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM timetable WHERE _id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Timetable entry not found' });
    }

    res.json({ message: 'Timetable entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;


