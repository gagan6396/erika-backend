// Cookie utility functions for consistent cookie configuration

// Default cookie expiration time (24 hours)
const DEFAULT_COOKIE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Generate cookie options for login
export const getLoginCookieOptions = () => {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Only secure in production
    sameSite: 'lax',
    path: '/',
    maxAge: DEFAULT_COOKIE_EXPIRY,
    expires: new Date(Date.now() + DEFAULT_COOKIE_EXPIRY)
  };
};

// Generate cookie options for logout (clearing cookies)
export const getLogoutCookieOptions = () => {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(0) // Expire immediately
  };
};

// Generate cookie options for admin (without sameSite for compatibility)
export const getAdminLoginCookieOptions = () => {
  return {
    httpOnly: true,
    secure: false, // Set to false for HTTP development
    path: '/',
    maxAge: DEFAULT_COOKIE_EXPIRY,
    expires: new Date(Date.now() + DEFAULT_COOKIE_EXPIRY)
  };
};

// Generate cookie options for admin logout
export const getAdminLogoutCookieOptions = () => {
  return {
    httpOnly: true,
    secure: false,
    path: '/',
    expires: new Date(0) // Expire immediately
  };
};

// Check if cookies are expired
export const isCookieExpired = (cookieExpiry) => {
  if (!cookieExpiry) return true;
  return new Date(cookieExpiry) < new Date();
};

// Get cookie expiry time as string for debugging
export const getCookieExpiryString = (maxAge) => {
  const expiryDate = new Date(Date.now() + maxAge);
  return expiryDate.toISOString();
}; 