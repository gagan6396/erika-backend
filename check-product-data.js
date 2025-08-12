import mongoose from 'mongoose';
import { Product } from './models/product.schema.js';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/erika', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const checkProductData = async () => {
  try {
    console.log('Checking product data in database...');
    
    // Get all products
    const products = await Product.find().limit(5);
    
    console.log(`Found ${products.length} products`);
    
    products.forEach((product, index) => {
      console.log(`\n--- Product ${index + 1}: ${product.title} ---`);
      console.log('ID:', product._id);
      console.log('Title:', product.title);
      console.log('Benefits:', product.benefits);
      console.log('How to Use:', product.howToUse);
      console.log('Features:', product.features);
      console.log('Manufacturer Info:', product.manufacturerInfo);
      console.log('Tags:', product.tags);
      console.log('Category:', product.category);
      console.log('Brand:', product.brand);
      console.log('---');
    });
    
  } catch (error) {
    console.error('Error checking product data:', error);
  } finally {
    mongoose.connection.close();
  }
};

checkProductData(); 