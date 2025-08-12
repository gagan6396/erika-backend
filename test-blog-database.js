import { Blog } from "./models/blog.schema.js";
import { db } from "./db/index.js";

async function checkBlogDatabase() {
  try {
    console.log('Connecting to database...');
    await db();
    
    console.log('\n=== CHECKING ALL BLOGS ===');
    const allBlogs = await Blog.find({}).select('title slug _id createdAt');
    
    if (allBlogs.length === 0) {
      console.log('No blogs found in database!');
      return;
    }
    
    console.log(`Found ${allBlogs.length} blogs:`);
    allBlogs.forEach((blog, index) => {
      console.log(`${index + 1}. Title: "${blog.title}"`);
      console.log(`   Slug: ${blog.slug || 'MISSING SLUG'}`);
      console.log(`   ID: ${blog._id}`);
      console.log(`   Created: ${blog.createdAt}`);
      console.log('');
    });
    
    console.log('\n=== CHECKING FOR MISSING SLUGS ===');
    const blogsWithoutSlugs = await Blog.find({ 
      $or: [
        { slug: { $exists: false } },
        { slug: null },
        { slug: "" }
      ]
    });
    
    if (blogsWithoutSlugs.length > 0) {
      console.log(`Found ${blogsWithoutSlugs.length} blogs without slugs:`);
      blogsWithoutSlugs.forEach(blog => {
        console.log(`- "${blog.title}" (ID: ${blog._id})`);
      });
    } else {
      console.log('All blogs have slugs!');
    }
    
    console.log('\n=== CHECKING SPECIFIC SLUG ===');
    const specificSlug = 'titekmnneffk';
    const blogWithSlug = await Blog.findOne({ slug: specificSlug });
    
    if (blogWithSlug) {
      console.log(`Found blog with slug "${specificSlug}":`);
      console.log(`- Title: "${blogWithSlug.title}"`);
      console.log(`- ID: ${blogWithSlug._id}`);
    } else {
      console.log(`No blog found with slug "${specificSlug}"`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking database:', error);
    process.exit(1);
  }
}

checkBlogDatabase(); 