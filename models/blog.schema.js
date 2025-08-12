import mongoose, { Schema } from "mongoose";

const blogSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  excerpt: {
    type: String,
    default: ""
  },
  featuredImage: {
    type: String,
    default: null
  },
  featuredImagePublicId: {
    type: String,
    default: null
  },
  tags: [{
    type: String,
    trim: true
  }],
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'published'
  },
  views: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Generate unique slug from title before saving
blogSchema.pre('save', async function(next) {
  if (this.isModified('title') || !this.slug) {
    let baseSlug = this.title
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
      const existingBlog = await this.constructor.findOne({ slug });
      if (!existingBlog || existingBlog._id.equals(this._id)) {
        break;
      }
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    this.slug = slug;
  }
  next();
});

// Index for better search performance
blogSchema.index({ title: 'text', content: 'text' });
blogSchema.index({ tags: 1 });
blogSchema.index({ status: 1 });
blogSchema.index({ createdAt: -1 });

export const Blog = mongoose.model("Blog", blogSchema); 