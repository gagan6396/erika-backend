import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { 
  createBlog, 
  getAllBlogs, 
  getBlogBySlug, 
  updateBlog, 
  deleteBlog
} from '../controllers/blog.controller.js';
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Public routes (for frontend)
router.route('/getallblogs').get(getAllBlogs);
router.route('/getblog/:slug').get(getBlogBySlug);

// Test route without authentication (temporary for debugging)
router.route('/test-createblog').post(upload.single('featuredImage'), createBlog);

// Protected routes (admin only)
router.route('/createblog').post(verifyJWT, upload.single('featuredImage'), createBlog);
router.route('/updateblog').patch(verifyJWT, updateBlog);
router.route('/deleteblog').delete(verifyJWT, deleteBlog);

export default router; 