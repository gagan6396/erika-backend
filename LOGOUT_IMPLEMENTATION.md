# Admin Logout Implementation

## Overview
The admin logout functionality has been implemented to properly clear authentication cookies and clean up the user session.

## Backend Implementation

### Route
- **Endpoint**: `GET /api/v1/admin/adminLogout`
- **Authentication**: Required (uses `verifyJWT` middleware)
- **Location**: `routes/admin.routes.js`

### Controller Function
- **File**: `controllers/admin.controller.js`
- **Function**: `adminLogout`

### What happens on logout:

1. **Authentication Check**: Verifies the user is authenticated using JWT middleware
2. **Database Cleanup**: Removes the refresh token from the user's record in the database
3. **Cookie Deletion**: Clears both `accessToken` and `refreshToken` cookies using multiple approaches
4. **Response**: Returns success message

### Cookie Configuration
- **httpOnly**: true (prevents XSS attacks)
- **secure**: false in development, true in production
- **sameSite**: 'lax' for better compatibility
- **path**: '/' to ensure cookies are cleared from all paths

## Frontend Integration

### Making the logout request:
```javascript
// Example frontend logout function
const handleLogout = async () => {
    try {
        const response = await fetch('/api/v1/admin/adminLogout', {
            method: 'GET',
            credentials: 'include', // Important for cookies
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            // Redirect to login page or clear local state
            window.location.href = '/login';
        }
    } catch (error) {
        console.error('Logout failed:', error);
    }
};
```

### Important Frontend Considerations:
1. **Credentials**: Always include `credentials: 'include'` in fetch requests
2. **CORS**: The backend is configured with CORS to allow credentials
3. **Redirect**: After successful logout, redirect to login page
4. **State Management**: Clear any local state/storage related to authentication

## Security Features

1. **Authentication Required**: Only authenticated users can logout
2. **Database Cleanup**: Refresh tokens are removed from database
3. **Secure Cookies**: Cookies are httpOnly and secure in production
4. **Error Handling**: Proper error responses for failed logout attempts

## Debugging

### Debug Endpoint
- **URL**: `GET /api/v1/admin/debug-cookies`
- **Purpose**: Check current cookies and request information
- **Use**: Call this before and after logout to verify cookie status

### Test Script
Run `node test-logout.js` to test the logout functionality:
```bash
node test-logout.js
```

## Troubleshooting

### Common Issues and Solutions:

#### 1. Cookies Not Clearing
**Symptoms**: Cookies remain after logout
**Solutions**:
- Check if you're using HTTPS in development (secure: true requires HTTPS)
- Verify cookie options match between login and logout
- Check browser developer tools for cookie details
- Use the debug endpoint to verify cookie status

#### 2. CORS Errors
**Symptoms**: Frontend can't access logout endpoint
**Solutions**:
- Ensure CORS is properly configured with credentials: true
- Check that frontend origin is in allowed origins
- Verify frontend is making requests with credentials: 'include'

#### 3. Authentication Errors
**Symptoms**: "User not authenticated" error
**Solutions**:
- Ensure user is logged in before attempting logout
- Check that JWT token is valid
- Verify authentication middleware is working

#### 4. Development vs Production Issues
**Symptoms**: Works in one environment but not the other
**Solutions**:
- Set NODE_ENV environment variable appropriately
- Use different cookie settings for development vs production
- Check HTTPS requirements in production

### Manual Testing Steps:

1. **Login as admin**
2. **Check cookies in browser dev tools** (Application/Storage tab)
3. **Call debug endpoint**: `GET /api/v1/admin/debug-cookies`
4. **Click logout button**
5. **Check cookies again** - should be cleared
6. **Call debug endpoint again** - should show no cookies
7. **Try accessing protected route** - should redirect to login

### Browser Developer Tools:
1. Open Dev Tools (F12)
2. Go to Application/Storage tab
3. Look for Cookies under your domain
4. Check if accessToken and refreshToken are present/cleared

### Environment Variables:
```bash
# For development
NODE_ENV=development

# For production  
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
COOKIE_DOMAIN=.yourdomain.com
```

## Testing

To test the logout functionality:

1. Login as admin
2. Verify cookies are set (check browser dev tools)
3. Click logout button
4. Verify cookies are cleared
5. Verify user is redirected to login page
6. Verify user cannot access protected routes

## Additional Notes

- The logout function tries multiple cookie clearing approaches to ensure compatibility
- Debug logging is added to help identify issues
- CORS is configured to handle various development scenarios
- Cookie options are environment-aware (development vs production) 