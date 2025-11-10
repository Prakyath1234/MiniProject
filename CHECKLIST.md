# ✅ Pre-Launch Checklist

Use this checklist to ensure everything is set up correctly before running the application.

## Backend Setup

### Environment Configuration
- [ ] MySQL server is installed and running
- [ ] Database `timetable_db` is created
- [ ] `.env` file created from `env.example`
- [ ] DB_HOST configured correctly (localhost)
- [ ] DB_USER configured correctly (root or your MySQL user)
- [ ] DB_PASSWORD configured correctly
- [ ] DB_NAME set to `timetable_db`
- [ ] JWT_SECRET configured (any strong string)
- [ ] PORT configured (default: 5000)

### Backend Installation
- [ ] Navigated to `backend` directory
- [ ] Ran `npm install`
- [ ] All packages installed successfully
- [ ] No error messages during installation

### Backend Start
- [ ] Ran `npm start` or `npm run dev`
- [ ] Server started on port 5000
- [ ] Database initialized message shown
- [ ] Default admin user created message shown
- [ ] No error messages in console

## Frontend Setup

### Frontend Installation
- [ ] Navigated to `frontend` directory
- [ ] Ran `npm install`
- [ ] All packages installed successfully (React, Vite, Tailwind, etc.)
- [ ] No error messages during installation

### Frontend Start
- [ ] Ran `npm run dev`
- [ ] Server started on port 3000
- [ ] No error messages in console
- [ ] Can access http://localhost:3000 in browser

## Database Verification

### Tables Created
- [ ] `users` table exists
- [ ] `teachers` table exists
- [ ] `subjects` table exists
- [ ] `classrooms` table exists
- [ ] `timetable` table exists

### Default Data
- [ ] Admin user exists (username: admin)
- [ ] Password is hashed

## Application Testing

### Authentication
- [ ] Can access login page
- [ ] Login page displays correctly
- [ ] Can login with admin/admin123
- [ ] Redirects to admin dashboard after login
- [ ] Logout works correctly

### Admin Features
- [ ] Can see admin dashboard
- [ ] Statistics show correct counts (0 initially)
- [ ] "Add Teacher" button works
- [ ] "Add Subject" button works
- [ ] "Add Classroom" button works
- [ ] "Generate Timetable" button works
- [ ] "View Timetable" button works

### Data Creation
- [ ] Can add a teacher
- [ ] Teacher appears in teachers table
- [ ] Can add a subject
- [ ] Subject appears in subjects table
- [ ] Can add a classroom
- [ ] Classroom appears in classrooms table

### Timetable Generation
- [ ] Can generate timetable
- [ ] Generation completes without errors
- [ ] Timetable entries created
- [ ] Can view full timetable

### Timetable View
- [ ] Full timetable displays
- [ ] All days shown (Monday-Friday)
- [ ] All time slots shown
- [ ] Subject colors work
- [ ] Teacher names visible
- [ ] Classroom names visible

## UI/UX Testing

### Design
- [ ] Login page looks good
- [ ] Gradient backgrounds work
- [ ] Glassmorphism effects visible
- [ ] Cards display correctly
- [ ] Colors look professional
- [ ] Buttons are clickable

### Responsiveness
- [ ] Works on desktop
- [ ] Works on tablet
- [ ] Works on mobile (basic)
- [ ] Grid layouts adapt
- [ ] Text is readable

### Navigation
- [ ] Navbar displays correctly
- [ ] User name and role shown
- [ ] Logout button works
- [ ] No broken links
- [ ] Can navigate between pages

## API Testing (Optional)

### Health Check
- [ ] GET /api/health returns success

### Authentication Endpoints
- [ ] POST /api/auth/login works
- [ ] GET /api/auth/me works (with token)

### Data Endpoints
- [ ] GET /api/teachers returns data
- [ ] GET /api/subjects returns data
- [ ] GET /api/classrooms returns data
- [ ] GET /api/timetable returns data

## Performance Testing

### Load Times
- [ ] Login page loads quickly
- [ ] Dashboard loads quickly
- [ ] Data tables load quickly
- [ ] No long waiting times

### Interactions
- [ ] Buttons respond quickly
- [ ] Modal popups work smoothly
- [ ] Navigation is instant
- [ ] No freezing or lag

## Security Testing

### Authentication
- [ ] Cannot access protected routes without login
- [ ] Token expires after time
- [ ] Passwords are hashed
- [ ] No plain text passwords stored

### Authorization
- [ ] Admin can access admin routes
- [ ] Teacher cannot access admin routes
- [ ] Role middleware works correctly

## Browser Compatibility

- [ ] Works in Chrome
- [ ] Works in Firefox
- [ ] Works in Edge
- [ ] Works in Safari (if available)

## Final Checks

- [ ] No console errors in browser
- [ ] No errors in backend terminal
- [ ] All features tested
- [ ] Documentation read
- [ ] Ready to use

## Troubleshooting Common Issues

If any item is not checked:

### Backend Issues
- Check MySQL is running: `mysql -u root -p`
- Verify `.env` file exists and is correct
- Check port 5000 is not in use
- Review backend terminal for errors

### Frontend Issues
- Clear browser cache
- Hard refresh (Ctrl+F5)
- Check port 3000 is not in use
- Review browser console for errors
- Try incognito/private mode

### Database Issues
- Verify database exists: `SHOW DATABASES;`
- Check user permissions
- Verify MySQL version is 8.0+
- Check connection string

### Installation Issues
- Delete `node_modules` and reinstall
- Check Node.js version (need 16+)
- Update npm: `npm install -g npm@latest`
- Clear npm cache: `npm cache clean --force`

---

## Success Criteria

✅ All backend setup items checked  
✅ All frontend setup items checked  
✅ All database verification items checked  
✅ All application testing items checked  
✅ All UI/UX testing items checked  
✅ No errors or warnings  

**If all items are checked, you're ready to go! 🚀**

---

**Last Updated:** Project Initial Setup  
**Status:** Complete System Ready for Use




