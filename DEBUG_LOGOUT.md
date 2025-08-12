# Debugging Logout Issues

## Current Issues
1. **404 Error** on logout endpoint
2. **Cookies not clearing** after logout
3. **Using axios** instead of fetch
4. **Using proxy** (no CORS needed)

## Quick Debug Steps

### 1. Test if routes are working
```bash
# Test basic route
curl http://localhost:3000/api/v1/admin/test

# Should return: {"message":"Admin routes working"}
```

### 2. Test debug endpoint
```bash
# Check cookies
curl http://localhost:3000/api/v1/admin/debug-cookies

# Should return cookie information
```

### 3. Test logout endpoint (without auth)
```bash
# This should return 401 (not 404)
curl http://localhost:3000/api/v1/admin/adminLogout

# Should return: {"message":"User not authenticated"}
```

## Frontend Implementation

### Axios Configuration
```javascript
import axios from 'axios';

const api = axios.create({
    baseURL: '/api/v1/admin', // Use relative path for proxy
    withCredentials: true, // CRUCIAL for cookies
    headers: {
        'Content-Type': 'application/json'
    }
});
```

### Logout Function
```javascript
const handleLogout = async () => {
    try {
        const response = await api.get('/adminLogout');
        console.log('Logout successful:', response.data);
        
        // Clear local storage
        localStorage.removeItem('user');
        
        // Redirect
        window.location.href = '/login';
    } catch (error) {
        console.error('Logout failed:', error);
        
        if (error.response?.status === 401) {
            // User not authenticated, redirect anyway
            window.location.href = '/login';
        }
    }
};
```

## Common Issues & Solutions

### Issue 1: 404 Error
**Possible causes:**
- Wrong URL path
- Route not properly exported
- Server not running

**Solutions:**
1. Check server is running on correct port
2. Verify URL: `/api/v1/admin/adminLogout`
3. Test with curl first
4. Check browser network tab for exact URL

### Issue 2: Cookies Not Clearing
**Possible causes:**
- Cookie options mismatch
- `withCredentials: false`
- Wrong domain/path

**Solutions:**
1. Ensure `withCredentials: true` in axios
2. Check cookie options match login/logout
3. Use browser dev tools to check cookies
4. Try the debug endpoint

### Issue 3: Authentication Error (401)
**Possible causes:**
- User not logged in
- JWT token expired
- Token not in cookies

**Solutions:**
1. Login first
2. Check cookies in browser dev tools
3. Verify JWT middleware is working

## Testing Checklist

### Backend Testing
- [ ] Server running on correct port
- [ ] `/api/v1/admin/test` returns success
- [ ] `/api/v1/admin/debug-cookies` works
- [ ] `/api/v1/admin/adminLogout` returns 401 (not 404)

### Frontend Testing
- [ ] Axios configured with `withCredentials: true`
- [ ] Using correct URL path
- [ ] User is logged in before logout
- [ ] Check browser network tab for requests
- [ ] Check browser application tab for cookies

### Cookie Testing
- [ ] Login and verify cookies are set
- [ ] Check cookie properties (httpOnly, secure, path)
- [ ] Logout and verify cookies are cleared
- [ ] Try accessing protected route after logout

## Debug Commands

### Test with curl
```bash
# Test basic connectivity
curl http://localhost:3000/api/v1/admin/test

# Test debug endpoint
curl http://localhost:3000/api/v1/admin/debug-cookies

# Test logout (should return 401)
curl http://localhost:3000/api/v1/admin/adminLogout
```

### Test with axios script
```bash
# Install axios if needed
npm install axios

# Run test script
node test-axios-logout.js
```

## Browser Debugging

### Network Tab
1. Open Dev Tools (F12)
2. Go to Network tab
3. Click logout
4. Check if request is made
5. Check response status and data

### Application Tab
1. Open Dev Tools (F12)
2. Go to Application tab
3. Look for Cookies under your domain
4. Check if accessToken and refreshToken exist
5. After logout, verify they're cleared

## Environment Variables
```bash
# For development
NODE_ENV=development

# Start server
npm start
# or
node index.js
```

## Proxy Configuration
If using Create React App, ensure your `package.json` has:
```json
{
  "proxy": "http://localhost:3000"
}
```

If using Vite, ensure your `vite.config.js` has:
```javascript
export default {
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
}
``` 