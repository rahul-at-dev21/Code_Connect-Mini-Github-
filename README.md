# 🚀 Code Connect

A complete mini GitHub-like repository hosting system with authentication, file uploads, version control, and secure sharing capabilities.

## 📋 Overview

Code Connect is a full-stack web application that allows users to:
- Register and authenticate securely
- Create public/private repositories
- Upload files of any type (up to 50MB)
- Automatically track file versions
- Generate secure share links for private repositories
- Download files and specific versions
- Manage repositories with full CRUD operations

## 🛠️ Tech Stack

### Backend
- **Node.js** & **Express.js** - Server framework
- **MySQL** - Database (using mysql2)
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **multer** - File upload handling
- **uuid** - Share token generation
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment configuration

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling (responsive design)
- **Vanilla JavaScript** - Client-side logic
- **Fetch API** - HTTP requests
- **localStorage** - JWT token storage

## 📁 Project Structure

```
CodeConnect/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                    # Database connection
│   │   ├── controllers/
│   │   │   ├── authController.js        # Authentication logic
│   │   │   ├── repoController.js        # Repository CRUD
│   │   │   ├── fileController.js        # File upload & versioning
│   │   │   └── shareController.js       # Share link management
│   │   ├── middleware/
│   │   │   └── auth.js                  # JWT middleware
│   │   ├── routes/
│   │   │   ├── authRoutes.js            # Auth endpoints
│   │   │   ├── repoRoutes.js            # Repo endpoints
│   │   │   ├── fileRoutes.js            # File endpoints
│   │   │   └── shareRoutes.js           # Share endpoints
│   │   └── server.js                    # Express app entry
│   ├── uploads/                         # Uploaded files storage
│   ├── database.sql                     # MySQL schema
│   ├── .env.example                     # Environment template
│   ├── package.json                     # Dependencies
│   ├── postman_collection.json          # API testing
│   └── README.md                        # Backend docs
│
├── frontend/
│   ├── pages/
│   │   ├── index.html                   # Landing page
│   │   ├── register.html                # User registration
│   │   ├── login.html                   # User login
│   │   ├── dashboard.html               # Repository dashboard
│   │   ├── repo.html                    # Repository details
│   │   └── versions.html                # File version history
│   ├── assets/
│   │   ├── style.css                    # Global styles
│   │   └── app.js                       # Shared utilities
│   └── README.md                        # Frontend docs
│
└── README.md                            # This file
```

## 🚀 Quick Start Guide

### Prerequisites

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
3. **MySQL Workbench** (optional, for database management)
4. **VS Code** with Live Server extension (recommended for frontend)

### Step 1: Database Setup

1. Open **MySQL Workbench** and connect to your MySQL server

2. Run the database schema:
   ```sql
   -- Open and execute: backend/database.sql
   ```
   This creates:
   - `code_connect_db` database
   - `users`, `repositories`, `files`, `share_links` tables

3. Verify installation:
   ```sql
   USE code_connect_db;
   SHOW TABLES;
   ```

### Step 2: Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   copy .env.example .env
   ```

4. Edit `.env` with your MySQL credentials:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=code_connect_db
   DB_PORT=3306
   
   JWT_SECRET=your_secret_key_here
   JWT_EXPIRES_IN=7d
   
   PORT=5000
   FRONTEND_URL=http://127.0.0.1:5500
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```
   
   You should see:
   ```
   ✅ MySQL Database connected successfully
   🚀 Code Connect Server is running!
   📡 Server: http://localhost:5000
   ```

### Step 3: Frontend Setup

1. Open VS Code in the project root directory

2. Install "Live Server" extension (if not already installed)

3. Navigate to `frontend/pages/index.html`

4. Right-click and select "Open with Live Server"

5. Your browser will open at `http://127.0.0.1:5500/pages/index.html`

### Step 4: Start Using Code Connect!

1. **Register**: Click "Get Started" and create an account
2. **Login**: Use your credentials to login
3. **Create Repository**: From dashboard, create your first repo
4. **Upload Files**: Open a repository and upload files
5. **Share**: Generate share links for private repositories

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login user
GET    /api/auth/profile       - Get user profile
```

### Repositories
```
POST   /api/repos              - Create repository
GET    /api/repos              - Get my repositories
GET    /api/repos/:repoId      - Get repository details
PUT    /api/repos/:repoId      - Update repository
DELETE /api/repos/:repoId      - Delete repository
```

### Files
```
POST   /api/repos/:repoId/files/upload              - Upload file
GET    /api/repos/:repoId/files                     - List files
GET    /api/files/:fileId/download                  - Download file
DELETE /api/files/:fileId                           - Delete file
GET    /api/files/:fileId/versions                  - Get versions
GET    /api/files/:fileId/versions/:v/download      - Download version
```

### Share Links
```
POST   /api/repos/:repoId/share                     - Generate share link
DELETE /api/repos/:repoId/share                     - Disable share link
GET    /api/shared/repos/:repoId?token=xxx          - Access shared repo
GET    /api/shared/repos/:repoId/files?token=xxx    - List shared files
GET    /api/shared/files/:fileId/download?token=xxx - Download shared file
```

## 🧪 Testing with Postman

1. Import the collection:
   - Open Postman
   - Click "Import"
   - Select `backend/postman_collection.json`

2. Set environment variables:
   - `baseUrl`: `http://localhost:5000/api`
   - `token`: (will be set after login)

3. Test workflow:
   - Register a user
   - Login (copy token from response)
   - Update `token` variable in Postman
   - Test other endpoints

## 🎯 Key Features

### 1. User Authentication
- Secure registration with bcrypt password hashing
- JWT-based authentication
- Token expiration (7 days default)
- Protected routes middleware

### 2. Repository Management
- Create public or private repositories
- Full CRUD operations
- Owner-based access control
- File count tracking

### 3. File Upload & Storage
- Upload any file type
- 50MB file size limit
- Files stored in `backend/uploads/`
- Metadata stored in database

### 4. Version Control
- Automatic versioning for files with same name
- Track all file versions
- Download specific versions
- Version history with timestamps

### 5. Secure Sharing
- Generate UUID-based share tokens
- Share private repositories via link
- Token-based read-only access
- Enable/disable share links

### 6. Clean UI/UX
- Responsive design (mobile, tablet, desktop)
- Loading states and error handling
- Success/error notifications
- Intuitive navigation

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication
- **Input Validation**: Server-side validation
- **SQL Injection Prevention**: Parameterized queries
- **CORS Protection**: Configured origins
- **Owner Verification**: All write operations checked
- **Share Token Security**: UUID v4 tokens

## 📊 Database Schema

### users
```sql
id, name, email (unique), password (hashed), created_at
```

### repositories
```sql
id, repo_name, description, visibility (public/private),
user_id (FK), created_at, updated_at
```

### files
```sql
id, repo_id (FK), filename, original_filename, file_path,
file_size, mime_type, version, uploaded_by (FK), created_at
```

### share_links
```sql
id, repo_id (FK, unique), share_token (UUID), 
is_active (boolean), created_at
```

## 🐛 Troubleshooting

### Backend Issues

**MySQL Connection Error**
```
Solution: Check MySQL is running and credentials in .env are correct
```

**Port Already in Use**
```
Solution: Change PORT in .env or kill process using port 5000
```

**File Upload Fails**
```
Solution: Ensure uploads/ directory exists and has write permissions
```

### Frontend Issues

**CORS Error**
```
Solution: Ensure FRONTEND_URL in backend .env matches your frontend URL
```

**API Calls Fail**
```
Solution: Verify backend is running on http://localhost:5000
```

**Token Expired**
```
Solution: Login again to get a new token
```

## 📈 Future Enhancements

- [ ] Markdown file preview
- [ ] Code syntax highlighting
- [ ] Repository cloning
- [ ] Commit history
- [ ] Branch management
- [ ] User profiles with avatars
- [ ] Repository stars/favorites
- [ ] Search functionality
- [ ] File preview for images
- [ ] Real-time notifications

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

ISC License - Feel free to use this project for learning and development.

## 👨‍💻 Development Notes

### Running in Development

**Backend (with auto-reload):**
```bash
cd backend
npm run dev
```

**Frontend (with Live Server):**
- Use VS Code Live Server extension
- Or use: `python -m http.server 5500` in frontend directory

### Production Considerations

1. **Environment Variables**
   - Use strong JWT_SECRET
   - Enable HTTPS
   - Set secure CORS origins

2. **Database**
   - Use connection pooling (already implemented)
   - Regular backups
   - Index optimization

3. **File Storage**
   - Consider cloud storage (AWS S3, Azure Blob)
   - Implement file cleanup for deleted repos
   - Add virus scanning

4. **Security**
   - Rate limiting
   - Input sanitization
   - HTTPS only
   - Security headers (helmet.js)

## 📞 Support

For questions or issues:
- Check the README files in backend/ and frontend/
- Review the Postman collection for API examples
- Check console logs for error messages

## 🎓 Learning Resources

This project demonstrates:
- RESTful API design
- JWT authentication
- File upload handling
- Version control concepts
- Responsive web design
- MySQL database design
- Full-stack integration

---

**Built with ❤️ for developers learning full-stack development**

**Happy Coding! 🚀**
