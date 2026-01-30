# 🚀 Quick Start Guide - Code Connect

This guide will help you get Code Connect running in under 10 minutes!

## ⚡ Prerequisites Checklist

Before starting, ensure you have:

- [ ] **Node.js** (v14+) installed - [Download](https://nodejs.org/)
- [ ] **MySQL** (v8.0+) running - [Download](https://dev.mysql.com/downloads/)
- [ ] **VS Code** with Live Server extension - [Download](https://code.visualstudio.com/)
- [ ] Your MySQL **root password** ready

## 📝 Step-by-Step Setup

### Step 1: Database Setup (3 minutes)

1. **Open MySQL Workbench**
   - Connect to your local MySQL server
   - Use root or your admin account

2. **Create Database**
   - Open `backend/database.sql` in MySQL Workbench
   - Click the lightning bolt icon to execute
   - Wait for "Action Output" to show success

3. **Verify Creation**
   ```sql
   USE code_connect_db;
   SHOW TABLES;
   ```
   You should see 4 tables: users, repositories, files, share_links

### Step 2: Backend Setup (3 minutes)

1. **Open Terminal** in the project root directory

2. **Navigate to backend**
   ```bash
   cd backend
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```
   This will take 1-2 minutes.

4. **Create Environment File**
   ```bash
   copy .env.example .env
   ```

5. **Edit .env File**
   - Open `backend/.env` in any text editor
   - Replace `your_mysql_password` with your actual MySQL password
   - Optionally change JWT_SECRET to a random string
   
   ```env
   DB_PASSWORD=YOUR_ACTUAL_PASSWORD_HERE
   JWT_SECRET=my_super_secret_key_12345
   ```

6. **Start Backend Server**
   ```bash
   npm run dev
   ```
   
   Look for these messages:
   ```
   ✅ MySQL Database connected successfully
   🚀 Code Connect Server is running!
   📡 Server: http://localhost:5000
   ```

   **Keep this terminal open!**

### Step 3: Frontend Setup (2 minutes)

1. **Open New Terminal** (keep backend running in first terminal)

2. **Open VS Code** in the project root
   ```bash
   code .
   ```

3. **Install Live Server Extension**
   - Click Extensions icon (or Ctrl+Shift+X)
   - Search "Live Server"
   - Click Install on "Live Server by Ritwick Dey"

4. **Start Frontend**
   - In VS Code, navigate to `frontend/pages/index.html`
   - Right-click on the file
   - Select "Open with Live Server"
   - Your browser will open automatically

### Step 4: Test the Application (2 minutes)

1. **Register an Account**
   - Click "Get Started" on the homepage
   - Fill in your details:
     - Name: John Doe
     - Email: john@example.com
     - Password: password123
   - Click "Create Account"

2. **Login**
   - You'll be redirected to login page
   - Enter your credentials
   - Click "Login"

3. **Create a Repository**
   - On the dashboard, fill the form:
     - Repository Name: my-first-repo
     - Description: My first Code Connect repository
     - Visibility: Public
   - Click "Create Repository"

4. **Upload a File**
   - Click "View Repository" on your new repo
   - Click "Choose File" and select any file
   - Click "Upload File"
   - Wait for success message

5. **Test Version Control**
   - Upload the SAME file again
   - You'll see "File uploaded successfully (version 2)"
   - Click "Versions" button to see both versions

Congratulations! 🎉 Code Connect is now running!

## 🔧 Alternative Setup Methods

### Using Setup Script (Windows)

Double-click `setup.bat` in the project root. This will:
- Check Node.js installation
- Install dependencies automatically
- Create .env file
- Create uploads directory

Then just:
1. Run database.sql in MySQL Workbench
2. Edit backend/.env with your password
3. Run backend server
4. Open frontend with Live Server

### Using Python HTTP Server (If no Live Server)

```bash
cd frontend
python -m http.server 5500
```
Then open: http://localhost:5500/pages/index.html

### Using npx http-server

```bash
cd frontend
npx http-server -p 5500
```
Then open: http://localhost:5500/pages/index.html

## 🎯 Testing API with Postman

1. **Import Collection**
   - Open Postman
   - File → Import
   - Select `backend/postman_collection.json`

2. **Set Environment**
   - Create new environment "Code Connect"
   - Add variable: `baseUrl` = `http://localhost:5000/api`
   - Add variable: `token` = (leave empty for now)

3. **Test Flow**
   ```
   1. Auth → Register User (200 OK)
   2. Auth → Login User (200 OK, copy token from response)
   3. Update environment 'token' variable with copied token
   4. Repositories → Create Repository (201 Created)
   5. Repositories → Get My Repositories (200 OK)
   6. Files → Upload File (select a file, 201 Created)
   ```

## 🐛 Common Issues & Solutions

### Issue: "MySQL connection error"
**Solution:**
- Ensure MySQL is running (open MySQL Workbench)
- Check password in .env matches your MySQL password
- Verify database exists: `SHOW DATABASES;`

### Issue: "Port 5000 already in use"
**Solution:**
- Change PORT in backend/.env to 5001
- Update frontend API_URL in HTML files to http://localhost:5001/api

### Issue: "CORS error in browser"
**Solution:**
- Ensure backend FRONTEND_URL matches your frontend URL
- Default is http://127.0.0.1:5500
- If using different port, update backend/.env

### Issue: "Cannot find module"
**Solution:**
- Delete node_modules folder
- Delete package-lock.json
- Run `npm install` again

### Issue: "File upload fails"
**Solution:**
- Check uploads/ directory exists in backend/
- Ensure file size is under 50MB
- Check backend console for specific error

### Issue: "Styles not loading"
**Solution:**
- Don't open HTML files directly (file:// protocol)
- Always use Live Server or HTTP server
- Check browser console for 404 errors

## 📚 What to Do Next

Now that Code Connect is running, try these:

1. **Create Multiple Repositories**
   - Create both public and private repos
   - Test the visibility settings

2. **Test File Versioning**
   - Upload a text file
   - Edit it locally
   - Upload the edited version
   - Download both versions

3. **Try Share Links**
   - Create a private repository
   - Generate a share link
   - Open the link in an incognito window
   - Verify you can view/download without login

4. **Explore the API**
   - Use Postman to test all endpoints
   - Try invalid requests to see error handling
   - Test authentication with wrong credentials

5. **Customize the Frontend**
   - Edit `frontend/assets/style.css` to change colors
   - Add your own logo or branding
   - Modify the landing page content

## 📖 Key Pages

- **Landing Page**: http://127.0.0.1:5500/pages/index.html
- **Register**: http://127.0.0.1:5500/pages/register.html
- **Login**: http://127.0.0.1:5500/pages/login.html
- **Dashboard**: http://127.0.0.1:5500/pages/dashboard.html
- **API Health**: http://localhost:5000/api/health

## 🎓 Learning Points

This project demonstrates:
- ✅ RESTful API design
- ✅ JWT authentication
- ✅ Password hashing with bcrypt
- ✅ File upload with multer
- ✅ MySQL database operations
- ✅ Version control implementation
- ✅ Secure token-based sharing
- ✅ Responsive web design
- ✅ Fetch API usage
- ✅ localStorage for session management

## 💡 Pro Tips

1. **Keep Backend Terminal Open**: Always keep the terminal running `npm run dev` open while using the app

2. **Check Browser Console**: If something doesn't work, open browser DevTools (F12) and check Console tab

3. **Network Tab**: Use browser Network tab to see API requests and responses

4. **Postman for Testing**: Use Postman collection for quick API testing

5. **Fresh Start**: If things break, try:
   - Restart backend server (Ctrl+C, then `npm run dev`)
   - Clear browser localStorage (F12 → Application → Clear Storage)
   - Refresh browser page

## 📞 Need Help?

1. Check the main README.md for detailed documentation
2. Review backend/README.md for API details
3. Check frontend/README.md for UI guidance
4. Look at console logs for error messages
5. Verify all prerequisites are installed correctly

## 🎉 Success Checklist

You're all set when you can:
- [ ] Register a new user
- [ ] Login successfully
- [ ] Create a repository
- [ ] Upload a file
- [ ] Upload same file again (creates version 2)
- [ ] View version history
- [ ] Download a file
- [ ] Generate share link (for private repo)
- [ ] Access repo via share link
- [ ] Delete a file
- [ ] Delete a repository
- [ ] Logout

---

**You're ready to code! Happy developing! 🚀**
