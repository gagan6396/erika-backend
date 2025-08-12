import { Blog } from "./models/blog.schema.js";
import { db } from "./db/index.js";

// Function to generate slug from title
function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Function to fix blog slugs
async function fixBlogSlugs() {
  try {
    console.log('Connecting to database...');
    await db();
    
    console.log('Finding blogs without slugs...');
    const blogsWithoutSlugs = await Blog.find({ 
      $or: [
        { slug: { $exists: false } },
        { slug: null },
        { slug: "" }
      ]
    });
    
    console.log(`Found ${blogsWithoutSlugs.length} blogs without slugs`);
    
    for (const blog of blogsWithoutSlugs) {
      const slug = generateSlug(blog.title);
      console.log(`Updating blog "${blog.title}" with slug: ${slug}`);
      
      // Check if slug already exists
      const existingBlog = await Blog.findOne({ slug });
      if (existingBlog && existingBlog._id.toString() !== blog._id.toString()) {
        // Add timestamp to make slug unique
        const uniqueSlug = `${slug}-${Date.now()}`;
        await Blog.findByIdAndUpdate(blog._id, { slug: uniqueSlug });
        console.log(`Updated with unique slug: ${uniqueSlug}`);
      } else {
        await Blog.findByIdAndUpdate(blog._id, { slug });
        console.log(`Updated with slug: ${slug}`);
      }
    }
    
    console.log('All blog slugs have been fixed!');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing blog slugs:', error);
    process.exit(1);
  }
}

// Run the script
fixBlogSlugs(); 