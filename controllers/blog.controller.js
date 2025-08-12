import { Blog } from "../models/blog.schema.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { v2 as cloudinary } from "cloudinary";

// Create a new blog
const createBlog = async (req, res) => {
  try {
    console.log('Blog creation request received:', {
      body: req.body,
      file: req.file ? 'File uploaded' : 'No file',
      user: req.user ? 'User authenticated' : 'No user'
    });

    const { title, content, author, excerpt, tags } = req.body;
    
    if (!title || !content || !author) {
      console.log('Validation failed:', { title: !!title, content: !!content, author: !!author });
      return res.status(400).json({
        success: false,
        message: "Title, content, and author are required"
      });
    }

    let featuredImage = null;
    let featuredImagePublicId = null;
    if (req.file) {
      console.log('Processing uploaded file:', req.file.path);
      try {
        const cloudinaryResponse = await uploadOnCloudinary(req.file.path);
        if (cloudinaryResponse) {
          featuredImage = cloudinaryResponse.secure_url;
          featuredImagePublicId = cloudinaryResponse.public_id;
          console.log('Image uploaded to Cloudinary:', featuredImage);
          console.log('Public ID:', featuredImagePublicId);
        } else {
          console.log('Cloudinary upload failed');
        }
      } catch (cloudinaryError) {
        console.error('Cloudinary upload error:', cloudinaryError);
        // Continue without image if Cloudinary fails
      }
    }

    // Parse tags if provided
    let parsedTags = [];
    if (tags) {
      parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
    }

    // Generate slug from title
    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    // Ensure slug is not empty
    if (!baseSlug) {
      baseSlug = 'blog-post';
    }
    
    let slug = baseSlug;
    let counter = 1;
    
    // Check for existing slugs and make unique
    while (true) {
      const existingBlog = await Blog.findOne({ slug });
      if (!existingBlog) {
        break;
      }
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    console.log('Creating blog with data:', {
      title,
      author,
      contentLength: content.length,
      excerptLength: excerpt?.length || 0,
      tagsCount: parsedTags.length,
      hasImage: !!featuredImage,
      slug
    });

    const blog = await Blog.create({
      title,
      content,
      author,
      excerpt: excerpt || content.substring(0, 150),
      tags: parsedTags,
      featuredImage,
      featuredImagePublicId,
      slug
    });

    console.log('Blog created successfully:', blog._id);

    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      blog
    });

  } catch (error) {
    console.error("Error creating blog:", error);
    
    // Check for specific MongoDB errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A blog with this title already exists"
      });
    }
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validationErrors
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error creating blog",
      error: error.message
    });
  }
};

// Get all blogs
const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    
    return res.status(200).json({
      success: true,
      blogs
    });

  } catch (error) {
    console.error("Error fetching blogs:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching blogs",
      error: error.message
    });
  }
};

// Get a single blog by slug
const getBlogBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    
    console.log('Looking for blog with slug:', slug);
    
    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Slug is required"
      });
    }
    
    const blog = await Blog.findOne({ slug });
    
    console.log('Blog found:', blog ? 'Yes' : 'No');
    
    if (!blog) {
      // Try to find by ID as fallback (for backward compatibility)
      console.log('Trying to find by ID as fallback...');
      const blogById = await Blog.findById(slug);
      
      if (blogById) {
        console.log('Found blog by ID, returning it');
        return res.status(200).json({
          success: true,
          blog: blogById
        });
      }
      
      return res.status(404).json({
        success: false,
        message: "Blog not found"
      });
    }

    return res.status(200).json({
      success: true,
      blog
    });

  } catch (error) {
    console.error("Error fetching blog by slug:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching blog",
      error: error.message
    });
  }
};

// Get a single blog by ID (keeping for backward compatibility)
const getBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;
    
    const blog = await Blog.findById(blogId);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found"
      });
    }

    return res.status(200).json({
      success: true,
      blog
    });

  } catch (error) {
    console.error("Error fetching blog:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching blog",
      error: error.message
    });
  }
};

// Update a blog
const updateBlog = async (req, res) => {
  try {
    console.log('Blog update request received:', {
      body: req.body,
      user: req.user ? 'User authenticated' : 'No user'
    });

    const { _id, title, content, author, excerpt, tags } = req.body;
    
    if (!_id || !title || !content || !author) {
      console.log('Validation failed:', { _id: !!_id, title: !!title, content: !!content, author: !!author });
      return res.status(400).json({
        success: false,
        message: "Blog ID, title, content, and author are required"
      });
    }

    // Handle tags properly - convert to array if it's a string
    let parsedTags = [];
    if (tags) {
      if (typeof tags === 'string') {
        parsedTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      } else if (Array.isArray(tags)) {
        parsedTags = tags;
      }
    }

    console.log('Updating blog with data:', {
      _id,
      title,
      author,
      contentLength: content.length,
      excerptLength: excerpt?.length || 0,
      tagsCount: parsedTags.length
    });

    const blog = await Blog.findById(_id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found"
      });
    }

    let featuredImage = blog.featuredImage;
    let featuredImagePublicId = blog.featuredImagePublicId;
    
    // If a new image is uploaded, delete the old one and upload the new one
    if (req.file) {
      console.log('New image uploaded, processing...');
      
      // Delete old image from Cloudinary if it exists
      if (blog.featuredImagePublicId) {
        try {
          console.log('Deleting old image from Cloudinary:', blog.featuredImagePublicId);
          const deleteResult = await cloudinary.uploader.destroy(blog.featuredImagePublicId);
          console.log('Old image deletion result:', deleteResult);
        } catch (deleteError) {
          console.error('Error deleting old image:', deleteError);
        }
      }
      
      // Upload new image
      try {
        const cloudinaryResponse = await uploadOnCloudinary(req.file.path);
        if (cloudinaryResponse) {
          featuredImage = cloudinaryResponse.secure_url;
          featuredImagePublicId = cloudinaryResponse.public_id;
          console.log('New image uploaded to Cloudinary:', featuredImage);
          console.log('New public ID:', featuredImagePublicId);
        } else {
          console.log('New image upload failed');
        }
      } catch (cloudinaryError) {
        console.error('New image upload error:', cloudinaryError);
      }
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      _id,
      {
        title,
        content,
        author,
        excerpt: excerpt || content.substring(0, 150),
        tags: parsedTags,
        featuredImage,
        featuredImagePublicId
      },
      { new: true }
    );

    if (!updatedBlog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found"
      });
    }

    console.log('Blog updated successfully:', updatedBlog._id);

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      updatedBlog
    });

  } catch (error) {
    console.error("Error updating blog:", error);
    
    // Check for specific MongoDB errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A blog with this title already exists"
      });
    }
    
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validationErrors
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error updating blog",
      error: error.message
    });
  }
};

// Delete a blog
const deleteBlog = async (req, res) => {
  try {
    const { blogId } = req.body;
    
    if (!blogId) {
      return res.status(400).json({
        success: false,
        message: "Blog ID is required"
      });
    }

    // First, get the blog to access the featured image URL
    const blogToDelete = await Blog.findById(blogId);
    
    if (!blogToDelete) {
      return res.status(404).json({
        success: false,
        message: "Blog not found"
      });
    }

    // Delete the blog from database
    const deletedBlog = await Blog.findByIdAndDelete(blogId);
    
    if (!deletedBlog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found"
      });
    }

    // Clean up the featured image from Cloudinary if it exists
    if (blogToDelete.featuredImage) {
      try {
        let publicId = null;
        
        // First try to use the stored public_id (more reliable)
        if (blogToDelete.featuredImagePublicId) {
          publicId = blogToDelete.featuredImagePublicId;
        } else {
          // Fallback: Extract public_id from the Cloudinary URL
          const urlParts = blogToDelete.featuredImage.split('/');
          const uploadIndex = urlParts.findIndex(part => part === 'upload');
          
          if (uploadIndex !== -1 && uploadIndex + 2 < urlParts.length) {
            // Get everything after 'upload' and before the file extension
            const publicIdParts = urlParts.slice(uploadIndex + 2);
            let extractedPublicId = publicIdParts.join('/');
            
            // Remove file extension and version number
            extractedPublicId = extractedPublicId.replace(/\.(jpg|jpeg|png|gif|webp)$/i, '');
            extractedPublicId = extractedPublicId.replace(/^v\d+\//, ''); // Remove version prefix
            
            publicId = extractedPublicId;
          }
        }
        
        if (publicId) {
          // Delete from Cloudinary
          const deleteResult = await cloudinary.uploader.destroy(publicId);
          
          if (deleteResult.result === 'ok') {
            console.log('✅ Image deleted from Cloudinary successfully');
          } else {
            console.log('⚠️ Image deletion from Cloudinary failed:', deleteResult);
          }
        }
      } catch (cloudinaryError) {
        console.error('❌ Error deleting image from Cloudinary:', cloudinaryError);
        // Don't fail the entire operation if Cloudinary deletion fails
      }
    }

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting blog:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting blog",
      error: error.message
    });
  }
};

export {
  createBlog,
  getAllBlogs,
  getBlogBySlug,
  getBlogById,
  updateBlog,
  deleteBlog
}; 