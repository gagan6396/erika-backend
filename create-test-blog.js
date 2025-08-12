import { Blog } from "./models/blog.schema.js";
import { db } from "./db/index.js";

async function createTestBlog() {
  try {
    console.log('Connecting to database...');
    await db();
    
    const testBlog = new Blog({
      title: "Test Blog Post",
      content: "This is a test blog post content. It contains some sample text to test the blog functionality.",
      author: "Test Author",
      excerpt: "A test blog post to verify the blog system is working correctly.",
      tags: ["test", "debug", "sample"],
      status: "published"
    });
    
    await testBlog.save();
    
    console.log('Test blog created successfully!');
    console.log('Blog details:');
    console.log('- Title:', testBlog.title);
    console.log('- Slug:', testBlog.slug);
    console.log('- ID:', testBlog._id);
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating test blog:', error);
    process.exit(1);
  }
}

createTestBlog(); 