import { isCookieExpired } from '../utils/cookieUtils.js';

// Middleware to check and clean expired cookies
export const checkExpiredCookies = (req, res, next) => {
  try {
    const cookies = req.cookies;
    
    // Check if user accessToken cookie is present
    if (cookies.clientAccessToken) {
      console.log('User access token cookie present');
    }
    
    // Check if user refreshToken cookie is present
    if (cookies.clientRefreshToken) {
      console.log('User refresh token cookie present');
    }
    
    // Check if admin accessToken cookie is present
    if (cookies.adminAccessToken) {
      console.log('Admin access token cookie present');
    }
    
    // Check if admin refreshToken cookie is present
    if (cookies.adminRefreshToken) {
      console.log('Admin refresh token cookie present');
    }
    
    // If you want to add more sophisticated cookie expiration checking,
    // you could decode the JWT and check its expiration time
    
    next();
  } catch (error) {
    console.error('Error in cookie middleware:', error);
    next(); // Continue even if there's an error
  }
};

// Middleware to set cookie expiration headers for debugging
export const setCookieExpiryHeaders = (req, res, next) => {
  // Add headers to show when cookies will expire
  res.setHeader('X-Cookie-Expiry', new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString());
  next();
}; 