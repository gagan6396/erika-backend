import jwt from "jsonwebtoken"
import { User } from "../models/admin.schema.js"

export const verifyJWT = (async(req, res, next) => {
    try {
        const token = req.cookies?.adminAccessToken || req.header("Authorization")?.replace("Bearer ", "")
        const refreshToken = req.cookies?.adminRefreshToken
        
        if (!token) {
            console.log("🔐 Admin: No access token found in cookies or headers");
            clearAuthCookies(res);
            return res.status(401).json({message:"Access token missing or invalid"})
        }
    
        try {
            const decodedToken = jwt.verify(token, "admin")
            
            const user = await User.findById(decodedToken?._id).select("-password -refreshToken")
            
            if (!user) {
                console.log("🔐 Admin: User not found in database for token:", decodedToken?._id);
                clearAuthCookies(res);
                return res.status(400).json({message:"Invalid access token"})
            }
            
            req.user = user;
            next()
        } catch (jwtError) {
            console.log("🔐 Admin: JWT verification failed:", jwtError.message);
            
            // If access token is expired, try to use refresh token
            if (jwtError.name === 'TokenExpiredError' && refreshToken) {
                try {
                    const decodedRefresh = jwt.verify(refreshToken, "admin");
                    const user = await User.findById(decodedRefresh?._id).select("-password -refreshToken");
                    
                    if (user && user.refreshToken === refreshToken) {
                        // Refresh token is valid, generate new access token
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
                        
                        req.user = user;
                        next();
                        return;
                    }
                } catch (refreshError) {
                    console.log("🔐 Admin: Refresh token also failed:", refreshError.message);
                }
            }
            
            clearAuthCookies(res);
            return res.status(401).json({
                message: "Token verification failed.", 
                error: jwtError.message,
                expired: jwtError.name === 'TokenExpiredError'
            })
        }
    } catch (error) {
        console.log("🔐 Admin: Authentication middleware error:", error.message);
        clearAuthCookies(res);
        return res.status(401).json({ message: "Authentication failed.", error: error.message });
    }
});

// Helper function to clear authentication cookies
const clearAuthCookies = (res) => {
    const cookieOptions = {
        httpOnly: true,
        secure: false, // Set to false for HTTP development
        sameSite: 'lax',
        path: '/',
        expires: new Date(0)
    };
    
    res.clearCookie("adminAccessToken", cookieOptions);
    res.clearCookie("adminRefreshToken", cookieOptions);
};