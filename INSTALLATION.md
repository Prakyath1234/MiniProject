# 🚀 Step-by-Step Installation Guide

Follow these instructions to set up the Timetable Management System on your local machine.

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
2. **MySQL Server** (v8.0 or higher) - [Download here](https://dev.mysql.com/downloads/mysql/)
3. **Git** (optional) - [Download here](https://git-scm.com/)

Verify installations:
```bash
node --version  # Should show v16 or higher
npm --version   # Should show any version
mysql --version # Should show MySQL 8.0 or higher
```

## Step 1: Create MySQL Database

1. Open your MySQL command line or MySQL Workbench
2. Login with your MySQL root credentials:
   ```bash
   mysql -u root -p
   ```
3. Create a new database:
   ```sql
   CREATE DATABASE timetable_db;
   ```
4. Verify the database was created:
   ```sql
   SHOW DATABASES;
   ```
   You should see `timetable_db` in the list.

## Step 2: Set Up Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```
   This will install all required packages (express, mysql2, bcrypt, jsonwebtoken, etc.)

3. Create environment file:
   - Copy `env.example` to `.env`:
     ```bash
     # On Windows
     copy env.example .env
     
     # On Mac/Linux
     cp env.example .env
     ```

4. Edit the `.env` file with your MySQL credentials:
   ```env
   PORT=5000
   
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password_here
   DB_NAME=timetable_db
   
   JWT_SECRET=my_super_secret_jwt_key_12345
   ```

5. Start the backend server:
   ```bash
   npm start
   ```
   
   OR for development with auto-reload:
   ```bash
   npm run dev
   ```

6. You should see:
   ```
   ✅ Database initialized successfully
   ✅ Default admin user created: username=admin, password=admin123
   🚀 Server running on port 5000
   📡 API available at http://localhost:5000/api
   ```

   **Keep this terminal window open!**

## Step 3: Set Up Frontend

1. Open a **NEW terminal window** (keep the backend running)
2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```
   This will install React, Vite, Tailwind CSS, and other frontend packages.

4. Start the frontend development server:
   ```bash
   npm run dev
   ```

5. You should see:
   ```
   VITE v5.x.x  ready in xxx ms
   
     ➜  Local:   http://localhost:3000/
     ➜  Network: use --host to expose
   ```

## Step 4: Access the Application

1. Open your web browser
2. Navigate to: `http://localhost:3000`

3. You should see the login page with a beautiful gradient background

## Step 5: Login

Use the default admin credentials:
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: Admin

Click "Sign In" to access the admin dashboard.

## 🎉 Success!

You should now see the Admin Dashboard with:
- Welcome message
- Action buttons (Add Teacher, Add Subject, etc.)
- Statistics cards
- Empty tables for teachers, subjects, and classrooms

## Next Steps

### Add Sample Data

1. **Add a Teacher:**
   - Click "👨‍🏫 Add Teacher"
   - Fill in: Name, Department, Email
   - Click "Add"

2. **Add a Subject:**
   - Click "📚 Add Subject"
   - Fill in: Name, Credits, Hours Per Week
   - Click "Add"

3. **Add a Classroom:**
   - Click "🏫 Add Classroom"
   - Fill in: Name, Capacity
   - Click "Add"

4. **Generate a Timetable:**
   - Click "⏰ Generate Timetable"
   - Wait for the success message
   - Click "📅 View Timetable" to see the generated schedule

### Create a Teacher Account (Optional)

To test the teacher role:

1. Go back to Admin Dashboard
2. Add at least one teacher (e.g., "John Doe", "Computer Science", "john@example.com")
3. Note the teacher's ID from the table (e.g., 1)
4. Use the register endpoint (or add directly to database):
   ```sql
   INSERT INTO users (username, password, role, teacherId)
   VALUES ('teacher1', '$2b$10$hashed_password', 'teacher', 1);
   ```
   Note: You'll need to hash the password first using bcrypt.

## Troubleshooting

### Backend Won't Start

**Error: "Can't connect to MySQL server"**
- Make sure MySQL is running
- Check your DB_HOST, DB_USER, and DB_PASSWORD in `.env`
- Verify the database `timetable_db` exists

**Error: "Port 5000 already in use"**
- Change PORT in `.env` to another number (e.g., 5001)
- Update frontend proxy in `frontend/vite.config.js` if needed

**Error: "JWT_SECRET is not defined"**
- Make sure `.env` file exists in the backend directory
- Check that JWT_SECRET is set in `.env`

### Frontend Won't Start

**Error: "Port 3000 already in use"**
- Kill the process using port 3000 or
- Change port in `frontend/vite.config.js`:
  ```js
  server: {
    port: 3001, // Change this
  }
  ```

**Error: "Cannot connect to API"**
- Make sure backend is running on port 5000
- Check `frontend/src/api.js` - API_URL should be correct
- Check console for CORS errors

### Database Issues

**Tables not created:**
- Check your MySQL version (8.0+)
- Verify database user has CREATE privileges
- Check backend terminal for specific error messages

**Can't login with admin/admin123:**
- Check backend terminal for "Default admin user created" message
- If not shown, the admin might already exist
- Try clearing the database and restarting:
  ```sql
  DROP DATABASE timetable_db;
  CREATE DATABASE timetable_db;
  ```
- Then restart the backend server

### Frontend Not Loading

**Blank page:**
- Open browser console (F12)
- Check for JavaScript errors
- Verify all npm packages installed correctly
- Try: `cd frontend && rm -rf node_modules && npm install`

**Styling looks broken:**
- Make sure Tailwind CSS is installed
- Check that `frontend/index.css` imports Tailwind
- Verify `tailwind.config.js` exists

## Production Deployment

For production deployment:

1. **Build frontend:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Serve frontend:**
   - Use Nginx, Apache, or serve the `dist` folder
   - Or serve with a static file server

3. **Run backend:**
   ```bash
   cd backend
   npm start
   ```

4. **Set environment variables:**
   - Use strong JWT_SECRET in production
   - Configure production database
   - Set up SSL/HTTPS
   - Configure CORS properly

## Getting Help

If you encounter issues:

1. Check the error messages in terminal
2. Check browser console (F12)
3. Verify all prerequisites are installed
4. Ensure MySQL is running
5. Double-check `.env` configuration
6. Try deleting `node_modules` and reinstalling

## Common Commands Reference

```bash
# Backend
cd backend
npm install          # Install dependencies
npm start           # Start production server
npm run dev         # Start development server with auto-reload

# Frontend
cd frontend
npm install          # Install dependencies
npm run dev         # Start development server
npm run build       # Build for production

# Database
mysql -u root -p    # Connect to MySQL
CREATE DATABASE timetable_db;  # Create database
DROP DATABASE timetable_db;    # Delete database
```

---

**Need more help?** Check the main README.md file or open an issue on GitHub.




