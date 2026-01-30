# 🔧 Troubleshooting Guide - Code Connect

Common issues and their solutions for Code Connect setup and usage.

## 🚨 Installation Issues

### Issue: Node.js not found
**Error:** `'node' is not recognized as an internal or external command`

**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart your terminal/command prompt
3. Verify: `node --version`

### Issue: npm install fails
**Error:** Various npm errors during installation

**Solutions:**
1. Delete `node_modules` and `package-lock.json`
2. Clear npm cache: `npm cache clean --force`
3. Run `npm install` again
4. If still fails, try: `npm install --legacy-peer-deps`

### Issue: Python not found (for http-server)
**Error:** `'python' is not recognized`

**Solution:**
- Use VS Code Live Server instead (recommended)
- Or install Python from https://www.python.org/

## 💾 Database Issues

### Issue: MySQL connection refused
**Error:** `ER_ACCESS_DENIED_ERROR` or `ECONNREFUSED`

**Solutions:**
1. Verify MySQL is running:
   - Open MySQL Workbench
   - Try to connect
   - Start MySQL service if stopped

2. Check credentials in `.env`:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_actual_password
   DB_PORT=3306
   ```

3. Test connection manually:
   ```bash
   mysql -u root -p
   ```

### Issue: Database doesn't exist
**Error:** `ER_BAD_DB_ERROR: Unknown database 'code_connect_db'`

**Solution:**
1. Open MySQL Workbench
2. Execute `backend/database.sql`
3. Verify: `SHOW DATABASES;`
4. Should see `code_connect_db`

### Issue: Tables not found
**Error:** `ER_NO_SUCH_TABLE`

**Solution:**
1. Run full schema again:
   ```sql
   USE code_connect_db;
   SOURCE /path/to/backend/database.sql;
   ```
2. Verify: `SHOW TABLES;`

### Issue: Foreign key constraint fails
**Error:** `ER_ROW_IS_REFERENCED` or `ER_NO_REFERENCED_ROW`

**Solution:**
- Recreate database from scratch
- Run `DROP DATABASE code_connect_db;`
- Then run `database.sql` again

## 🌐 Backend Issues

### Issue: Port already in use
**Error:** `EADDRINUSE: address already in use :::5000`

**Solutions:**
1. Change port in `.env`:
   ```env
   PORT=5001
   ```

2. Or kill process on port 5000:
   - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
   - Mac/Linux: `lsof -ti:5000 | xargs kill -9`

### Issue: JWT token errors
**Error:** `JsonWebTokenError` or `TokenExpiredError`

**Solutions:**
1. Set longer expiration in `.env`:
   ```env
   JWT_EXPIRES_IN=30d
   ```

2. Clear localStorage and login again
3. Verify JWT_SECRET is set in `.env`

### Issue: File upload fails
**Error:** `ENOENT: no such file or directory, open 'uploads/...'`

**Solutions:**
1. Create uploads directory:
   ```bash
   cd backend
   mkdir uploads
   ```

2. Check file permissions (Linux/Mac):
   ```bash
   chmod 755 uploads
   ```

3. Verify multer configuration in fileController.js

### Issue: File size limit exceeded
**Error:** `LIMIT_FILE_SIZE`

**Solutions:**
1. Check file is under 50MB
2. Adjust limit in `.env`:
   ```env
   MAX_FILE_SIZE=104857600
   ```
   (This sets 100MB limit)

### Issue: CORS errors
**Error:** `Access to fetch blocked by CORS policy`

**Solutions:**
1. Verify backend CORS configuration
2. Update `.env`:
   ```env
   FRONTEND_URL=http://127.0.0.1:5500
   ```
3. Match your frontend URL exactly
4. Restart backend server

## 🎨 Frontend Issues

### Issue: API calls return 404
**Error:** `GET http://localhost:5000/api/... 404 (Not Found)`

**Solutions:**
1. Verify backend is running
2. Check browser console for exact URL
3. Verify API_URL in HTML files:
   ```javascript
   const API_URL = 'http://localhost:5000/api';
   ```

### Issue: Token expired immediately
**Error:** User logged out right after login

**Solutions:**
1. Check system time is correct
2. Increase JWT_EXPIRES_IN in backend
3. Clear browser cache and cookies

### Issue: Styles not loading
**Error:** CSS not applied, page looks unstyled

**Solutions:**
1. DON'T open HTML files directly (file:// protocol)
2. MUST use HTTP server (Live Server)
3. Check CSS path in HTML:
   ```html
   <link rel="stylesheet" href="../assets/style.css">
   ```
4. Clear browser cache (Ctrl+Shift+Delete)

### Issue: JavaScript not working
**Error:** Functions undefined, no interactivity

**Solutions:**
1. Open browser console (F12)
2. Look for JavaScript errors
3. Verify script tags in HTML
4. Check for syntax errors in JS code

### Issue: localStorage not persisting
**Error:** User logged out on page refresh

**Solutions:**
1. Don't use Incognito/Private mode
2. Check browser localStorage isn't disabled
3. Clear localStorage and try again:
   ```javascript
   localStorage.clear();
   ```

### Issue: Can't click share link copy button
**Error:** Copy button doesn't work

**Solutions:**
1. Use HTTPS (or localhost)
2. Check browser console for errors
3. Use manual copy as fallback

## 🔄 Version Control Issues

### Issue: Version not incrementing
**Error:** File overwritten instead of new version

**Solutions:**
1. Verify filename is EXACTLY the same
2. Check database `files` table
3. Review fileController.js logic

### Issue: Can't download old versions
**Error:** Version download fails

**Solutions:**
1. Check file still exists in uploads/ directory
2. Verify version number in database
3. Check file permissions

## 🔗 Share Link Issues

### Issue: Share link returns 403
**Error:** `Invalid or expired share link`

**Solutions:**
1. Verify token in URL is correct
2. Check `share_links` table:
   ```sql
   SELECT * FROM share_links WHERE repo_id = YOUR_REPO_ID;
   ```
3. Ensure `is_active = 1`
4. Generate new share link if needed

### Issue: Can't generate share link
**Error:** Only works for private repositories

**Solutions:**
- Share links are ONLY for private repos
- Change repo visibility to private first
- Then generate share link

## 📱 Mobile/Responsive Issues

### Issue: Layout broken on mobile
**Error:** Elements overlapping or too wide

**Solutions:**
1. Clear browser cache
2. Check viewport meta tag in HTML
3. Test on different devices/browsers
4. Use browser DevTools mobile emulator

## 🧪 Testing Issues

### Issue: Postman requests fail
**Error:** Various Postman errors

**Solutions:**
1. Verify backend is running
2. Check `baseUrl` variable: `http://localhost:5000/api`
3. For protected routes, set `token` variable
4. Check request body format (JSON)

### Issue: Token not working in Postman
**Error:** 401 Unauthorized

**Solutions:**
1. Login first to get token
2. Copy token from login response
3. Set as environment variable
4. Use in Authorization header: `Bearer {{token}}`

## 🔍 General Debugging Tips

### Check Backend Logs
```bash
cd backend
npm run dev
```
Look for:
- MySQL connection success/failure
- Request logs
- Error stack traces

### Check Browser Console
1. Press F12
2. Go to Console tab
3. Look for:
   - JavaScript errors (red text)
   - Network errors
   - Warning messages

### Check Network Tab
1. Press F12
2. Go to Network tab
3. Click on failed request
4. Check:
   - Request URL
   - Request headers
   - Response status
   - Response body

### Verify Environment
```bash
# Check Node version
node --version

# Check npm version
npm --version

# Check MySQL connection
mysql -u root -p -e "SELECT VERSION();"

# Check ports in use
netstat -an | findstr "5000"
netstat -an | findstr "5500"
```

## 🆘 Emergency Reset

If everything is broken, start fresh:

### 1. Reset Database
```sql
DROP DATABASE IF EXISTS code_connect_db;
SOURCE /path/to/backend/database.sql;
```

### 2. Reset Backend
```bash
cd backend
rm -rf node_modules
rm package-lock.json
npm install
```

### 3. Reset Frontend
```javascript
// In browser console
localStorage.clear();
location.reload();
```

### 4. Restart Everything
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend (or use Live Server)
cd frontend
python -m http.server 5500
```

## 📞 Still Having Issues?

1. **Check README files**:
   - Main README.md
   - backend/README.md
   - frontend/README.md
   - GETTING_STARTED.md

2. **Verify Prerequisites**:
   - Node.js installed
   - MySQL installed and running
   - Correct MySQL credentials
   - HTTP server for frontend

3. **Review Code**:
   - Check for typos in .env
   - Verify file paths are correct
   - Check for port conflicts

4. **Test Components Separately**:
   - Test backend API with Postman first
   - Then test frontend

5. **Check System Requirements**:
   - Disk space for uploads
   - Memory for MySQL
   - Firewall not blocking ports

## 💡 Pro Tips

- Always check console logs first
- Use browser DevTools Network tab
- Test API with Postman before frontend
- Keep backend terminal visible
- Use descriptive error messages
- Take screenshots of errors
- Note what you changed before error occurred

---

**If you find a bug not listed here, please document it! 🐛**
