# Quick Setup Guide

## Step-by-Step Installation

### 1. Prerequisites Check

```bash
# Check Node.js version (should be 14+)
node --version

# Check npm version
npm --version

# Check PostgreSQL
psql --version
```

### 2. Database Setup

#### Windows (using pgAdmin or psql)

```sql
-- Open pgAdmin or psql and run:
CREATE DATABASE cyber_club_db;
```

#### Linux/Mac (using psql)

```bash
sudo -u postgres psql
CREATE DATABASE cyber_club_db;
\q
```

### 3. Environment Configuration

#### Backend

Create `backend/.env` file:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=cyber_club_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=change_this_to_a_random_secret_string_in_production
JWT_EXPIRE=7d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

FRONTEND_URL=http://localhost:3000
```

#### Frontend

Create `frontend/.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Install Dependencies

```bash
# From project root
npm run install-all

# Or manually:
npm install
cd backend && npm install && cd ..
cd frontend && npm install
```

### 5. Initialize Database

```bash
cd backend
npm run migrate
```

This creates:

- All database tables
- Indexes and triggers
- Default admin user (admin@cyberclub.com / admin123)

### 6. Start Development Servers

#### Option 1: Run both together

```bash
# From project root
npm run dev
```

#### Option 2: Run separately

Terminal 1 (Backend):

```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):

```bash
cd frontend
npm start
```

### 7. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

### 8. First Login

Use the default admin account:

- Email: `admin@cyberclub.com`
- Password: `admin123`

**⚠️ Change this password immediately!**

## Troubleshooting

### Database Connection Error

- Verify PostgreSQL is running
- Check database credentials in `backend/.env`
- Ensure database `cyber_club_db` exists

### Port Already in Use

- Change `PORT` in `backend/.env` for backend
- React uses port 3000 by default (will prompt to use another if occupied)

### Migration Fails

- Ensure database exists
- Check PostgreSQL user has CREATE privileges
- Verify `.env` file has correct credentials

### CORS Errors

- Ensure `FRONTEND_URL` in `backend/.env` matches your frontend URL
- Check both servers are running

### Module Not Found

- Run `npm install` in the respective directory
- Delete `node_modules` and `package-lock.json`, then reinstall

## Common Issues

### Windows: Cannot find module 'pg'

```bash
cd backend
npm install pg --save
```

### Windows: Permission denied (uploads folder)

- Create `backend/uploads` folder manually
- Or run: `mkdir backend/uploads`

### Frontend: Blank page / API errors

- Check `.env` file exists in `frontend/`
- Verify `REACT_APP_API_URL` is set correctly
- Check browser console for errors

## Next Steps

1. ✅ Create admin account (or use default)
2. ✅ Create some events
3. ✅ Register student accounts
4. ✅ Mark attendance for events
5. ✅ Explore admin dashboard

Happy coding! 🚀
