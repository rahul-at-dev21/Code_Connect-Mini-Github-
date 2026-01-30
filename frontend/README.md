# Code Connect - Frontend

A modern, responsive frontend for the Code Connect mini GitHub-like repository hosting system.

## 🎨 Features

- **Modern UI**: Clean, responsive design with professional styling
- **User Authentication**: Register, login, and session management
- **Dashboard**: Manage repositories with create, edit, and delete operations
- **File Management**: Upload, download, and delete files with drag-and-drop support
- **Version Control**: View and download previous versions of files
- **Share Links**: Generate and manage secure share links for private repositories
- **Real-time Feedback**: Loading states, error messages, and success notifications

## 📁 Project Structure

```
frontend/
├── pages/
│   ├── index.html          # Landing page
│   ├── register.html       # User registration
│   ├── login.html          # User login
│   ├── dashboard.html      # User dashboard (repository list)
│   ├── repo.html           # Repository detail and file management
│   └── versions.html       # File version history
├── assets/
│   ├── style.css           # Global styles
│   └── app.js              # Shared utility functions
└── README.md               # This file
```

## 🚀 Getting Started

### Prerequisites

- A web browser (Chrome, Firefox, Safari, or Edge)
- Code Connect backend server running on `http://localhost:5000`
- Live Server (VS Code extension) or any HTTP server

### Installation

1. **No installation required!** The frontend uses vanilla HTML, CSS, and JavaScript.

2. **Start the backend server first**:
   ```bash
   cd backend
   npm run dev
   ```

3. **Serve the frontend**:

   **Option 1: Using VS Code Live Server (Recommended)**
   - Install "Live Server" extension in VS Code
   - Right-click on `pages/index.html`
   - Select "Open with Live Server"
   - Frontend will open at `http://127.0.0.1:5500`

   **Option 2: Using Python HTTP Server**
   ```bash
   cd frontend
   python -m http.server 5500
   ```
   Then open `http://localhost:5500/pages/index.html`

   **Option 3: Using Node.js http-server**
   ```bash
   npx http-server -p 5500
   ```

4. **Important**: If you use a different port, update the `API_URL` and backend `.env` file:
   - In each HTML file, update: `const API_URL = 'http://localhost:5000/api';`
   - In backend `.env`, update: `FRONTEND_URL=http://127.0.0.1:YOUR_PORT`

## 📖 User Guide

### 1. Registration & Login

**Register New Account:**
1. Go to the homepage
2. Click "Get Started" or navigate to `register.html`
3. Fill in your name, email, and password (min 6 characters)
4. Click "Create Account"
5. You'll be redirected to login page

**Login:**
1. Navigate to `login.html`
2. Enter your email and password
3. Click "Login"
4. You'll be redirected to your dashboard

### 2. Managing Repositories

**Create Repository:**
1. From dashboard, fill in the "Create New Repository" form
2. Enter repository name (required)
3. Choose visibility: Public or Private
4. Add description (optional)
5. Click "Create Repository"

**View Repositories:**
- All your repositories are displayed as cards
- Each card shows:
  - Repository name and visibility badge
  - Description
  - File count and creation date
  - Action buttons

**Edit Repository:**
1. Click "Edit" button on any repository card
2. Follow the prompts to update name, description, and visibility

**Delete Repository:**
1. Click "Delete" button on any repository card
2. Confirm the deletion
3. All files in the repository will also be deleted

### 3. File Management

**Upload Files:**
1. Click "View Repository" on any repo
2. In the "Upload File" section:
   - Click "Choose File"
   - Select any file up to 50MB
   - Click "Upload File"
3. If you upload a file with the same name, it creates a new version

**Download Files:**
1. View repository files in the table
2. Click "Download" button next to any file

**View File Versions:**
1. If a file has multiple versions, click "Versions" button
2. You'll see all versions with upload dates
3. Download any specific version

**Delete Files:**
1. Click "Delete" button next to any file (owner only)
2. Confirm deletion

### 4. Share Private Repositories

**Generate Share Link:**
1. Open a private repository
2. In the "Share Repository" section
3. Click "Generate Share Link"
4. Copy the generated link
5. Share with anyone who needs access

**Using Share Link:**
- Anyone with the link can view repository and download files
- No login required
- Read-only access

**Disable Share Link:**
1. In the share section, click "Disable Share Link"
2. The current link will stop working immediately

### 5. Logout

- Click the "Logout" button in the top navigation
- You'll be redirected to the login page
- Your session token will be cleared

## 🎨 Pages Overview

### index.html (Landing Page)
- Welcome screen with feature highlights
- Call-to-action buttons for registration and login
- Responsive hero section

### register.html
- User registration form
- Client-side validation
- Password confirmation
- Automatic redirect to login after successful registration

### login.html
- User login form
- JWT token storage in localStorage
- Automatic redirect to dashboard after login
- Persistent session management

### dashboard.html
- User profile display in navbar
- Create repository form
- Repository list with cards
- Real-time CRUD operations
- Logout functionality

### repo.html
- Repository information display
- File upload interface (owner only)
- Files table with actions
- Share link generator (private repos only)
- Works with both authenticated and shared access

### versions.html
- Complete version history for a file
- Download any specific version
- Upload date and user information
- Back navigation to repository

## 🔧 Configuration

### API Endpoint

The frontend connects to the backend API. Default configuration:

```javascript
const API_URL = 'http://localhost:5000/api';
```

To change the backend URL:
1. Update `API_URL` in each HTML file
2. Make sure CORS is configured in the backend

### Local Storage

The app uses localStorage for:
- `token`: JWT authentication token
- `user`: User information (name, email, id)

Clear localStorage to logout manually:
```javascript
localStorage.clear();
```

## 📱 Responsive Design

The frontend is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## 🎨 Styling

### Color Scheme

- Primary: `#0366d6` (Blue)
- Secondary: `#6c757d` (Gray)
- Success: `#28a745` (Green)
- Danger: `#dc3545` (Red)
- Info: `#17a2b8` (Cyan)

### Typography

- Font Family: System fonts (-apple-system, BlinkMacSystemFont, Segoe UI, Roboto)
- Clean, readable design

## ⚡ Features Highlight

### Real-time Updates
- Loading states for all async operations
- Success/error messages with auto-hide
- Form validation feedback

### Security
- JWT token-based authentication
- Automatic token expiry handling
- Secure share token URLs

### User Experience
- Intuitive navigation
- Clear action buttons
- Confirmation dialogs for destructive actions
- Responsive tables for file lists

## 🐛 Troubleshooting

### "Network error. Please check if the server is running"
- Ensure backend server is running on port 5000
- Check that backend URL is correct
- Verify CORS is enabled in backend

### "Token expired. Please login again"
- JWT token has expired (default: 7 days)
- Simply login again

### Share link not working
- Verify the share link is still active
- Check that the repository is private
- Ensure the token in URL is correct

### Files not uploading
- Check file size is under 50MB
- Ensure you're the repository owner
- Verify backend upload directory exists

### Page not loading styles
- Check that `style.css` path is correct
- Ensure you're serving via HTTP server (not file://)
- Clear browser cache

## 📝 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🔐 Security Notes

- Never share your JWT token
- Share links provide read-only access
- Tokens are stored in localStorage (clear on public computers)
- Use HTTPS in production

## 📄 License

ISC

## 👨‍💻 Development

### Adding New Features

1. Create new HTML page in `pages/`
2. Link to `style.css` and `app.js`
3. Use existing utility functions from `app.js`
4. Follow the established design patterns

### Customizing Styles

Edit `assets/style.css`:
- Modify CSS variables for colors
- Update component styles
- Add custom animations

## 🆘 Support

For issues or questions:
1. Check backend is running correctly
2. Verify API endpoints in backend documentation
3. Check browser console for errors
4. Review network tab for API call failures

---

**Happy Coding! 🚀**
