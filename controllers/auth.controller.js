import jwt from "jsonwebtoken";
import { Client } from "../models/client.schema.js";
import { User } from "../models/admin.schema.js";

const checkAuth = async(req,res) => {
    return res.json({ 
        authenticated: true, 
        user: req.user // optional user data
      });
}

// Refresh token endpoint for users
const refreshUserToken = async (req, res) => {
    try {
        const refreshToken = req.cookies?.clientRefreshToken;
        
        if (!refreshToken) {
            return res.status(401).json({ message: "Refresh token missing" });
        }
        
        const decoded = jwt.verify(refreshToken, "user");
        const user = await Client.findById(decoded._id).select("-password");
        
        if (!user || user.clientRefreshToken !== refreshToken) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }
        
        // Generate new access token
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
        
        res.json({ 
            message: "Token refreshed successfully",
            user: user
        });
        
    } catch (error) {
        console.log("Token refresh error:", error.message);
        return res.status(401).json({ message: "Token refresh failed" });
    }
};

// Refresh token endpoint for admins
const refreshAdminToken = async (req, res) => {
    try {
        const refreshToken = req.cookies?.adminRefreshToken;
        
        if (!refreshToken) {
            return res.status(401).json({ message: "Refresh token missing" });
        }
        
        const decoded = jwt.verify(refreshToken, "admin");
        const user = await User.findById(decoded._id).select("-password");
        
        if (!user || user.refreshToken !== refreshToken) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }
        
        // Generate new access token
        const newAccessToken = jwt.sign(
            { _id: user._id },
            "admin",
            { expiresIn: "1h" }
        );
        
        // Set new access token in cookie
        res.cookie("adminAccessToken", newAccessToken, {
            httpOnly: true,
            secure: false, // Set to false for HTTP development
            path: '/',
            maxAge: 60 * 60 * 1000 // 1 hour
        });
        
        res.json({ 
            message: "Token refreshed successfully",
            user: user
        });
        
    } catch (error) {
        console.log("Admin token refresh error:", error.message);
        return res.status(401).json({ message: "Token refresh failed" });
    }
};

export { checkAuth, refreshUserToken, refreshAdminToken }