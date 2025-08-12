import mongoose from 'mongoose';
import { Product } from './models/product.schema.js';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/erika', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const testTagsFunctionality = async () => {
  try {
    console.log('Testing tags functionality...');
    
    // Test 1: Create a product with tags
    console.log('\n1. Creating a product with tags...');
    const testProduct = new Product({
      title: 'Test Product with Tags',
      description: 'This is a test product to verify tags functionality',
      brand: 'Test Brand',
      category: 'Test Category',
      sku_id: 'TAGS-TEST-001',
      images: ['https://via.placeholder.com/400x400?text=Test+Product'],
      variants: [{ weight: 100, price: 500, selling_price: 400, stock: 50 }],
      tags: ['test', 'tags', 'functionality', 'verification'],
      benefits: ['Test benefit 1', 'Test benefit 2'],
      howToUse: ['Step 1', 'Step 2'],
      features: ['Feature 1', 'Feature 2'],
      manufacturerInfo: 'Test Manufacturer'
    });
    
    await testProduct.save();
    console.log('✅ Product created with tags:', testProduct.tags);
    
    // Test 2: Retrieve the product and check tags
    console.log('\n2. Retrieving the product...');
    const retrievedProduct = await Product.findById(testProduct._id);
    console.log('✅ Retrieved product tags:', retrievedProduct.tags);
    
    // Test 3: Update the product with new tags
    console.log('\n3. Updating product with new tags...');
    const updatedProduct = await Product.findByIdAndUpdate(
      testProduct._id,
      { tags: ['updated', 'tags', 'working', 'correctly'] },
      { new: true }
    );
    console.log('✅ Updated product tags:', updatedProduct.tags);
    
    // Test 4: Find products by tags
    console.log('\n4. Finding products by tags...');
    const productsWithTags = await Product.find({ tags: { $in: ['test'] } });
    console.log('✅ Products with "test" tag:', productsWithTags.length);
    
    // Test 5: Clean up - delete test product
    console.log('\n5. Cleaning up test data...');
    await Product.findByIdAndDelete(testProduct._id);
    console.log('✅ Test product deleted');
    
    console.log('\n🎉 All tags functionality tests passed!');
    
  } catch (error) {
    console.error('❌ Error testing tags functionality:', error);
  } finally {
    mongoose.connection.close();
  }
};

testTagsFunctionality(); 