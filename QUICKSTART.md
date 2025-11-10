# ⚡ Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites Check
```bash
node --version  # Need v16+
mysql --version # Need v8.0+
```

## Setup (5 Steps)

### 1. Database Setup (30 seconds)
```bash
mysql -u root -p
CREATE DATABASE timetable_db;
EXIT;
```

### 2. Backend Setup (2 minutes)
```bash
cd backend
npm install
copy env.example .env    # Windows
# OR cp env.example .env # Mac/Linux
```
Edit `.env` with your MySQL password, then:
```bash
npm start
```
✅ Keep this terminal open!

### 3. Frontend Setup (2 minutes)
Open **NEW** terminal:
```bash
cd frontend
npm install
npm run dev
```

### 4. Login
Go to `http://localhost:3000`

**Credentials:**
- Username: `admin`
- Password: `admin123`

### 5. Add Data & Generate Timetable
1. Click "👨‍🏫 Add Teacher" → Add a teacher
2. Click "📚 Add Subject" → Add a subject
3. Click "🏫 Add Classroom" → Add a classroom
4. Click "⏰ Generate Timetable"
5. Click "📅 View Timetable" to see it!

## Done! 🎉

Your timetable management system is now running!

---

**Need more details?** See INSTALLATION.md for detailed instructions.

**Having issues?** Check INSTALLATION.md troubleshooting section.




