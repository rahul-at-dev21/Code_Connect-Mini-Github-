# Code Connect - Backend API

A mini GitHub-like repository hosting system backend built with Node.js, Express, and MySQL.

## 🚀 Features

- **User Authentication**: Register/Login with JWT tokens and bcrypt password hashing
- **Repository Management**: Create, read, update, delete repositories (public/private)
- **File Upload**: Upload files up to 50MB with version tracking
- **Version History**: Automatic versioning when uploading files with same name
- **Share Links**: Generate secure share tokens for private repositories
- **Access Control**: Owner-based permissions and token-based sharing

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- MySQL Workbench (for database setup)

## 🛠️ Installation & Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Database Setup

**Step 1:** Open MySQL Workbench and connect to your MySQL server

**Step 2:** Run the database schema

- Open the `database.sql` file in MySQL Workbench
- Execute the entire script to create the database and tables
- This will create:
  - `code_connect_db` database
  - `users` table
  - `repositories` table
  - `files` table
  - `share_links` table

**Step 3:** Verify the tables were created

```sql
USE code_connect_db;
SHOW TABLES;
```

### 3. Environment Configuration

**Step 1:** Copy the example environment file

```bash
copy .env.example .env
```

**Step 2:** Update the `.env` file with your MySQL credentials

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=code_connect_db
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_secret_key_change_this
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=5000
```

**Important:** Replace `your_mysql_password_here` with your actual MySQL root password!

### 4. Create Uploads Directory

The uploads directory will be created automatically when you run the server, but you can create it manually:

```bash
mkdir uploads
```

## 🎯 Running the Server

### Development Mode (with auto-restart)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:5000`

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/profile` | Get user profile | Yes |

### Repositories

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/repos` | Create repository | Yes |
| GET | `/api/repos` | Get my repositories | Yes |
| GET | `/api/repos/:repoId` | Get repo details | Yes |
| PUT | `/api/repos/:repoId` | Update repository | Yes |
| DELETE | `/api/repos/:repoId` | Delete repository | Yes |

### Files

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/repos/:repoId/files/upload` | Upload file | Yes |
| GET | `/api/repos/:repoId/files` | Get repo files | Yes |
| GET | `/api/files/:fileId/download` | Download file | Yes |
| DELETE | `/api/files/:fileId` | Delete file | Yes |
| GET | `/api/files/:fileId/versions` | Get file versions | Yes |
| GET | `/api/files/:fileId/versions/:version/download` | Download specific version | Yes |

### Share Links

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/repos/:repoId/share` | Generate share link | Yes |
| DELETE | `/api/repos/:repoId/share` | Disable share link | Yes |
| GET | `/api/shared/repos/:repoId?token=xxx` | Get shared repo | No (token) |
| GET | `/api/shared/repos/:repoId/files?token=xxx` | Get shared files | No (token) |
| GET | `/api/shared/files/:fileId/download?token=xxx` | Download shared file | No (token) |

## 🔐 Authentication

Protected routes require JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## 📝 API Examples

### Register User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Repository

```bash
POST /api/repos
Authorization: Bearer <token>
Content-Type: application/json

{
  "repo_name": "my-project",
  "description": "My awesome project",
  "visibility": "private"
}
```

### Upload File

```bash
POST /api/repos/1/files/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <binary_file>
```

## 🗄️ Database Schema

### Users Table
- id (Primary Key)
- name
- email (Unique)
- password (Hashed)
- created_at

### Repositories Table
- id (Primary Key)
- repo_name
- description
- visibility (public/private)
- user_id (Foreign Key)
- created_at
- updated_at

### Files Table
- id (Primary Key)
- repo_id (Foreign Key)
- filename
- original_filename
- file_path
- file_size
- mime_type
- version
- uploaded_by (Foreign Key)
- created_at

### Share Links Table
- id (Primary Key)
- repo_id (Foreign Key, Unique)
- share_token (UUID)
- is_active
- created_at

## 🔧 Troubleshooting

### MySQL Connection Error

If you see "MySQL connection error":
1. Verify MySQL is running
2. Check your `.env` credentials
3. Ensure the database `code_connect_db` exists
4. Check MySQL port (default: 3306)

### File Upload Error

If file uploads fail:
1. Check the `uploads/` directory exists
2. Verify file size is under 50MB
3. Check disk space

## 📦 Dependencies

- **express**: Web framework
- **mysql2**: MySQL client
- **bcrypt**: Password hashing
- **jsonwebtoken**: JWT authentication
- **multer**: File upload handling
- **uuid**: Generate unique share tokens
- **dotenv**: Environment variables
- **cors**: Cross-origin resource sharing

## 📄 License

ISC

## 👤 Author

Code Connect Team
