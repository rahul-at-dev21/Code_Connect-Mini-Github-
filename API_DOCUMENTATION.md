# 📡 API Documentation - Code Connect

Complete API reference for Code Connect backend.

**Base URL:** `http://localhost:5000/api`

**Authentication:** JWT Bearer Token (except public endpoints)

---

## 📑 Table of Contents

1. [Authentication](#authentication)
2. [Repositories](#repositories)
3. [Files](#files)
4. [Share Links](#share-links)
5. [Error Responses](#error-responses)
6. [Status Codes](#status-codes)

---

## 🔐 Authentication

### Register User

Create a new user account.

**Endpoint:** `POST /auth/register`

**Authentication:** None required

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Validation:**
- `name`: Required, string
- `email`: Required, valid email format, unique
- `password`: Required, minimum 6 characters

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

---

### Login User

Authenticate and receive JWT token.

**Endpoint:** `POST /auth/login`

**Authentication:** None required

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### Get User Profile

Get current authenticated user's profile.

**Endpoint:** `GET /auth/profile`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2026-01-30T10:00:00.000Z"
  }
}
```

---

## 📦 Repositories

### Create Repository

Create a new repository.

**Endpoint:** `POST /repos`

**Authentication:** Required

**Request Body:**
```json
{
  "repo_name": "my-project",
  "description": "My awesome project",
  "visibility": "private"
}
```

**Fields:**
- `repo_name`: Required, string
- `description`: Optional, string
- `visibility`: Optional, "public" or "private" (default: "private")

**Success Response (201):**
```json
{
  "success": true,
  "message": "Repository created successfully",
  "data": {
    "repoId": 1,
    "repo_name": "my-project",
    "description": "My awesome project",
    "visibility": "private"
  }
}
```

---

### Get My Repositories

Get all repositories owned by the authenticated user.

**Endpoint:** `GET /repos`

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "repo_name": "my-project",
      "description": "My awesome project",
      "visibility": "private",
      "created_at": "2026-01-30T10:00:00.000Z",
      "updated_at": "2026-01-30T10:00:00.000Z",
      "file_count": 5
    }
  ]
}
```

---

### Get Repository by ID

Get details of a specific repository.

**Endpoint:** `GET /repos/:repoId`

**Authentication:** Required

**URL Parameters:**
- `repoId`: Repository ID (integer)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "repo_name": "my-project",
    "description": "My awesome project",
    "visibility": "private",
    "user_id": 1,
    "owner_name": "John Doe",
    "owner_email": "john@example.com",
    "file_count": 5,
    "created_at": "2026-01-30T10:00:00.000Z",
    "updated_at": "2026-01-30T10:00:00.000Z",
    "isOwner": true
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Repository not found"
}
```

**Error Response (403):**
```json
{
  "success": false,
  "message": "Access denied. This is a private repository."
}
```

---

### Update Repository

Update repository details (owner only).

**Endpoint:** `PUT /repos/:repoId`

**Authentication:** Required

**Request Body:**
```json
{
  "repo_name": "updated-name",
  "description": "Updated description",
  "visibility": "public"
}
```

**Note:** All fields are optional. Only provide fields you want to update.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Repository updated successfully"
}
```

---

### Delete Repository

Delete a repository and all its files (owner only).

**Endpoint:** `DELETE /repos/:repoId`

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Repository deleted successfully"
}
```

---

## 📁 Files

### Upload File

Upload a file to a repository.

**Endpoint:** `POST /repos/:repoId/files/upload`

**Authentication:** Required

**Content-Type:** `multipart/form-data`

**Form Data:**
- `file`: File to upload (max 50MB)

**Success Response (201):**
```json
{
  "success": true,
  "message": "File uploaded successfully (version 2)",
  "data": {
    "fileId": 1,
    "filename": "example.txt",
    "version": 2,
    "size": 1024,
    "mimetype": "text/plain"
  }
}
```

**Notes:**
- If filename exists, creates new version
- Version increments automatically
- Supports all file types

---

### Get Repository Files

Get all files in a repository (latest versions only).

**Endpoint:** `GET /repos/:repoId/files`

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "original_filename": "example.txt",
      "file_size": 1024,
      "mime_type": "text/plain",
      "version": 2,
      "created_at": "2026-01-30T10:00:00.000Z",
      "uploaded_by_name": "John Doe",
      "version_count": 2
    }
  ],
  "isOwner": true
}
```

---

### Download File

Download a file.

**Endpoint:** `GET /files/:fileId/download`

**Authentication:** Required

**Success Response:** File download (binary data)

**Headers:**
```
Content-Disposition: attachment; filename="example.txt"
Content-Type: <file mime type>
```

---

### Delete File

Delete a file (owner only).

**Endpoint:** `DELETE /files/:fileId`

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

---

### Get File Versions

Get all versions of a file.

**Endpoint:** `GET /files/:fileId/versions`

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "filename": "example.txt",
    "versions": [
      {
        "id": 2,
        "version": 2,
        "file_size": 2048,
        "mime_type": "text/plain",
        "created_at": "2026-01-30T11:00:00.000Z",
        "uploaded_by_name": "John Doe"
      },
      {
        "id": 1,
        "version": 1,
        "file_size": 1024,
        "mime_type": "text/plain",
        "created_at": "2026-01-30T10:00:00.000Z",
        "uploaded_by_name": "John Doe"
      }
    ]
  }
}
```

---

### Download Specific Version

Download a specific version of a file.

**Endpoint:** `GET /files/:fileId/versions/:version/download`

**Authentication:** Required

**URL Parameters:**
- `fileId`: File ID (any version ID of that file)
- `version`: Version number (integer)

**Success Response:** File download (binary data)

**Filename:** Original filename with version suffix (e.g., `example_v2.txt`)

---

## 🔗 Share Links

### Generate Share Link

Generate a share link for a private repository (owner only).

**Endpoint:** `POST /repos/:repoId/share`

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Share link generated successfully",
  "data": {
    "shareToken": "550e8400-e29b-41d4-a716-446655440000",
    "shareLink": "http://127.0.0.1:5500/pages/repo.html?repoId=1&token=550e8400-e29b-41d4-a716-446655440000",
    "repoName": "my-project"
  }
}
```

**Notes:**
- Only works for private repositories
- Returns existing link if already generated
- Token is UUID v4 format

---

### Disable Share Link

Disable share link for a repository (owner only).

**Endpoint:** `DELETE /repos/:repoId/share`

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Share link disabled successfully"
}
```

---

### Get Shared Repository

Access repository via share token (no authentication).

**Endpoint:** `GET /shared/repos/:repoId`

**Authentication:** None (requires token)

**Query Parameters:**
- `token`: Share token (UUID)

**Example:** `/shared/repos/1?token=550e8400-e29b-41d4-a716-446655440000`

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "repo_name": "my-project",
    "description": "My awesome project",
    "visibility": "private",
    "created_at": "2026-01-30T10:00:00.000Z",
    "owner_name": "John Doe",
    "file_count": 5,
    "isSharedView": true,
    "shareToken": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

**Error Response (403):**
```json
{
  "success": false,
  "message": "Invalid or expired share link"
}
```

---

### Get Shared Repository Files

Get files from a shared repository.

**Endpoint:** `GET /shared/repos/:repoId/files`

**Authentication:** None (requires token)

**Query Parameters:**
- `token`: Share token (UUID)

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "original_filename": "example.txt",
      "file_size": 1024,
      "mime_type": "text/plain",
      "version": 2,
      "created_at": "2026-01-30T10:00:00.000Z",
      "uploaded_by_name": "John Doe",
      "version_count": 2
    }
  ],
  "isSharedView": true
}
```

---

### Download Shared File

Download a file from a shared repository.

**Endpoint:** `GET /shared/files/:fileId/download`

**Authentication:** None (requires token)

**Query Parameters:**
- `token`: Share token (UUID)

**Success Response:** File download (binary data)

---

## ❌ Error Responses

### Common Error Format

```json
{
  "success": false,
  "message": "Error description"
}
```

### Validation Errors

**Example:**
```json
{
  "success": false,
  "message": "Please provide name, email and password"
}
```

### Authentication Errors

**No Token:**
```json
{
  "success": false,
  "message": "No token provided. Access denied."
}
```

**Invalid Token:**
```json
{
  "success": false,
  "message": "Invalid token. Access denied."
}
```

**Expired Token:**
```json
{
  "success": false,
  "message": "Token expired. Please login again."
}
```

### Authorization Errors

```json
{
  "success": false,
  "message": "Access denied. You are not the owner of this repository."
}
```

### Not Found Errors

```json
{
  "success": false,
  "message": "Repository not found"
}
```

---

## 📊 HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Validation errors, invalid input |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Authenticated but not authorized |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Server-side error |

---

## 🔑 Authentication Header Format

For all protected endpoints:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Example in JavaScript:**
```javascript
fetch('http://localhost:5000/api/repos', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
```

**Example in cURL:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:5000/api/repos
```

**Example in Postman:**
1. Authorization tab
2. Type: Bearer Token
3. Token: `<your_token>`

---

## 📝 Notes

1. **All timestamps are in ISO 8601 format** (UTC)
2. **File sizes are in bytes**
3. **Version numbers start at 1**
4. **Share tokens are UUIDs** (36 characters)
5. **Cascade delete:** Deleting repo deletes files and share links
6. **Public repos** are accessible without authentication
7. **Private repos** require authentication OR valid share token

---

**Last Updated:** January 30, 2026
