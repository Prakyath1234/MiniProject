const mysql = require('mysql2');
require('dotenv').config();

// Create MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'timetable_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

// Initialize database tables
const initializeDB = async () => {
  try {
        // Teachers table - MUST be created FIRST (before users table references it)

    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS teachers (
        _id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        department VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    // Users table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS users (
        _id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'teacher') NOT NULL,
        teacherId INT DEFAULT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (teacherId) REFERENCES teachers(_id) ON DELETE SET NULL
      )
    `);

    // Teachers table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS teachers (
        _id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        department VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Subjects table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        _id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        credits INT NOT NULL,
        hoursPerWeek INT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Classrooms table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS classrooms (
        _id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        capacity INT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Timetable table
    await promisePool.query(`
      CREATE TABLE IF NOT EXISTS timetable (
        _id INT AUTO_INCREMENT PRIMARY KEY,
        classId INT NOT NULL,
        subjectId INT NOT NULL,
        teacherId INT NOT NULL,
        day VARCHAR(50) NOT NULL,
        timeSlot VARCHAR(50) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (classId) REFERENCES classrooms(_id) ON DELETE CASCADE,
        FOREIGN KEY (subjectId) REFERENCES subjects(_id) ON DELETE CASCADE,
        FOREIGN KEY (teacherId) REFERENCES teachers(_id) ON DELETE CASCADE,
        UNIQUE KEY unique_slot (classId, day, timeSlot)
      )
    `);

    console.log('✅ Database initialized successfully');

    // Create default admin user if not exists
    const [users] = await promisePool.query('SELECT * FROM users WHERE role = "admin"');
    if (users.length === 0) {
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await promisePool.query(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
        ['admin', hashedPassword, 'admin']
      );
      console.log('✅ Default admin user created: username=admin, password=admin123');
    }

  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
  }
};

module.exports = { pool: promisePool, initializeDB };


