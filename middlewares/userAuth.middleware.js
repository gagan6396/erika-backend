import jwt from "jsonwebtoken";
import { Client } from "../models/client.schema.js";

export const verifyUserJWT = async (req, res, next) => {
  try {
    const tokenHeader = req.cookies?.clientAccessToken || req.header("Authorization")?.replace("Bearer ", "");
    const refreshToken = req.cookies?.clientRefreshToken;

    if (!tokenHeader) {
      console.log("🔐 No access token found in cookies or headers");
      clearAuthCookies(res);
      return res.status(401).json({ message: "Access token missing or invalid." });
    }

    try {
      const decodedToken = jwt.verify(tokenHeader, "user"); // Replace 'user' with your secret key/env
      
      const user = await Client.findById(decodedToken?._id).select("-password -refreshToken");
      if (!user) {
        console.log("🔐 User not found in database for token:", decodedToken?._id);
        clearAuthCookies(res);
        return res.status(400).json({ message: "User not found. Clearing tokens." });
      }

      req.client = user;
      next();
    } catch (jwtError) {
      console.log("🔐 JWT verification failed:", jwtError.message);
      
      // If access token is expired, try to use refresh token
      if (jwtError.name === 'TokenExpiredError' && refreshToken) {
        try {
          const decodedRefresh = jwt.verify(refreshToken, "user");
          const user = await Client.findById(decodedRefresh?._id).select("-password -refreshToken");
          
          if (user && user.clientRefreshToken === refreshToken) {
            // Refresh token is valid, generate new access token
            const newAccessToken = jwt.sign(
              { _id: user._id },
              "user",
              { expiresIn: "1h" }
            );
            
            // Set new access token in cookie
            res.cookie("clientAccessToken", newAccessToken, {
              httpOnly: true,
              secure: process.env.NODE_ENV === 'production',
              sameSite: 'lax',
              path: '/',
              maxAge: 60 * 60 * 1000 // 1 hour
            });
            
            req.client = user;
            next();
            return;
          }
        } catch (refreshError) {
          console.log("🔐 Refresh token also failed:", refreshError.message);
        }
      }
      
      clearAuthCookies(res);
      return res.status(401).json({ 
        message: "Token verification failed.", 
        error: jwtError.message,
        expired: jwtError.name === 'TokenExpiredError'
      });
    }
  } catch (error) {
    console.log("🔐 Authentication middleware error:", error.message);
    clearAuthCookies(res);
    return res.status(401).json({ message: "Authentication failed.", error: error.message });
  }
};

// Helper function to clear authentication cookies
const clearAuthCookies = (res) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(0)
  };
  
  res.clearCookie("clientAccessToken", cookieOptions);
  res.clearCookie("clientRefreshToken", cookieOptions);
};
