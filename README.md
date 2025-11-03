# Cyber Club Attendance & Student Management System

A complete full-stack web application for managing student attendance and events for Cyber Club. This project implements a digital system where students can register, mark attendance for events, view their history, and administrators can manage events, students, and view comprehensive analytics.

## 🚀 Features

### Core Features (Mandatory)

- ✅ **Landing Page** - Welcome page with Cyber Club intro, upcoming events, and contact information
- ✅ **User Authentication** - Secure registration and login with password hashing
- ✅ **Profile Management** - Update profile details and upload profile pictures
- ✅ **Attendance System** - Mark attendance for events with confirmation
- ✅ **Attendance History** - View complete attendance records

### Advanced Features

- ✅ **Admin Dashboard** - Comprehensive overview with statistics and charts
- ✅ **Event Management** - Create, update, and delete events (Admin only)
- ✅ **Student Management** - View all students with search and filter options
- ✅ **Data Visualization** - Charts showing attendance trends and leaderboards
- ✅ **Export Functionality** - Export attendance data to CSV
- ✅ **Search & Filter** - Search students by name/branch/year

## 🛠️ Tech Stack

### Frontend

- **React 18** - Modern UI library
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **React Toastify** - Toast notifications
- **date-fns** - Date formatting

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Relational database
- **bcrypt** - Password hashing
- **JSON Web Tokens** - Authentication
- **Multer** - File upload handling
- **Express Validator** - Input validation

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v14 or higher)
- npm or yarn
- PostgreSQL (v12 or higher)
- Git

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd "Cyberclub Project"
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Database Setup

1. Create a PostgreSQL database:

```sql
CREATE DATABASE cyber_club_db;
```

2. Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

3. Update the `.env` file with your database credentials:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=cyber_club_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

FRONTEND_URL=http://localhost:3000
```

### 4. Run Database Migrations

```bash
cd backend
npm run migrate
```

This will:

- Create all necessary database tables
- Set up indexes and triggers
- Create a default admin user:
  - Email: `admin@cyberclub.com`
  - Password: `admin123`

### 5. Create Frontend Environment File

Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 6. Start the Application

From the root directory:

```bash
# Start both backend and frontend concurrently
npm run dev
```

Or start them separately:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

The application will be available at:

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📁 Project Structure

```
Cyberclub Project/
├── backend/
│   ├── config/
│   │   └── database.js          # Database connection
│   ├── database/
│   │   └── schema.sql            # Database schema
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   └── upload.js            # File upload middleware
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── users.js             # User management routes
│   │   ├── events.js            # Event management routes
│   │   ├── attendance.js        # Attendance routes
│   │   └── admin.js             # Admin routes
│   ├── scripts/
│   │   └── migrate.js           # Database migration script
│   ├── uploads/                 # Uploaded files directory
│   ├── server.js                # Express server setup
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/           # Auth components
│   │   │   └── Layout/         # Layout components
│   │   ├── context/
│   │   │   └── AuthContext.js  # Authentication context
│   │   ├── pages/
│   │   │   ├── Auth/           # Auth pages
│   │   │   ├── Admin/          # Admin pages
│   │   │   └── ...             # Other pages
│   │   ├── services/
│   │   │   └── api.js          # API service
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## 🔐 Security Features

- ✅ Password hashing with bcrypt (no plain-text passwords)
- ✅ JWT-based authentication
- ✅ Input validation and sanitization
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS prevention
- ✅ Role-based access control (Student vs Admin)
- ✅ Session management with token expiration

## 👤 Default Admin Account

After running migrations, you can login with:

- **Email:** admin@cyberclub.com
- **Password:** admin123

**⚠️ Important:** Change the admin password immediately after first login!

## 📱 User Roles

### Student

- Register and login
- Mark attendance for events
- View attendance history
- Update profile information
- Upload profile picture

### Admin

- All student features
- View admin dashboard with statistics
- Create, update, and delete events
- View all students with search/filter
- View all attendance records
- Export attendance data to CSV

## 🎨 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users

- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update profile
- `POST /api/users/me/profile-pic` - Upload profile picture
- `GET /api/users` - Get all users (Admin only)

### Events

- `GET /api/events` - Get all events
- `GET /api/events?past=true` - Get past events
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event (Admin only)
- `PUT /api/events/:id` - Update event (Admin only)
- `DELETE /api/events/:id` - Delete event (Admin only)

### Attendance

- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/history` - Get user's attendance history
- `GET /api/attendance/stats` - Get attendance statistics
- `GET /api/attendance/all` - Get all attendance records (Admin only)

### Admin

- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/search/students` - Search students
- `GET /api/admin/export/attendance` - Export attendance data

## 🧪 Testing

### Manual Testing Checklist

1. **User Registration**

   - [ ] Register with valid data
   - [ ] Register with duplicate email (should fail)
   - [ ] Register with invalid email (should fail)
   - [ ] Register with short password (should fail)

2. **User Login**

   - [ ] Login with correct credentials
   - [ ] Login with wrong password (should fail)
   - [ ] Login with non-existent email (should fail)

3. **Profile Management**

   - [ ] Update profile information
   - [ ] Upload profile picture
   - [ ] Verify profile picture displays correctly

4. **Attendance System**

   - [ ] Mark attendance for an event
   - [ ] Try to mark attendance twice (should fail)
   - [ ] View attendance history
   - [ ] Check attendance statistics

5. **Admin Features**
   - [ ] Access admin dashboard
   - [ ] Create new event
   - [ ] Edit existing event
   - [ ] Delete event
   - [ ] Search students
   - [ ] Filter students
   - [ ] Export attendance data

## 🚢 Deployment

### Backend Deployment (Heroku Example)

1. Create a Heroku app
2. Add PostgreSQL addon
3. Set environment variables
4. Deploy:

```bash
cd backend
git subtree push --prefix backend heroku main
```

### Frontend Deployment (Netlify Example)

1. Build the React app:

```bash
cd frontend
npm run build
```

2. Deploy the `build` folder to Netlify
3. Set environment variable: `REACT_APP_API_URL`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Development Team

Cyber Club Development Team

## 📞 Support

For support, email contact@cyberclub.com or open an issue in the repository.

## 🎯 Future Enhancements

- [ ] Email notifications for attendance confirmation
- [ ] SMS alerts for upcoming events
- [ ] Badge system for consistent attendees
- [ ] Mobile app version
- [ ] Real-time notifications
- [ ] Advanced analytics and reporting
- [ ] QR code attendance marking
- [ ] Bulk student import

---

**Built with ❤️ for Cyber Club**
