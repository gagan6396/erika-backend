import mongoose from 'mongoose';
import { Product } from './models/product.schema.js';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/erika', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createTestProduct = async () => {
  try {
    console.log('Creating test product with new fields...');
    
    const testProduct = new Product({
      title: 'Test Product with New Fields',
      description: 'This is a test product to verify the new description sections are working.',
      brand: 'Test Brand',
      category: 'Test Category',
      sku_id: 'TEST-001',
      images: ['https://via.placeholder.com/400x400?text=Test+Product'],
      variants: [{
        weight: 100,
        price: 500,
        selling_price: 400,
        stock: 50
      }],
      color: '#ff6b6b',
      tags: ['test', 'new-fields'],
      benefits: [
        'Natural ingredients for healthy skin',
        'Safe for daily use',
        'Effective results in just 7 days',
        'Suitable for all skin types'
      ],
      howToUse: [
        'Apply a small amount to clean skin',
        'Massage gently in circular motions',
        'Use twice daily for best results',
        'Store in a cool, dry place'
      ],
      features: [
        'Sulfate-free formula',
        'Paraben-free',
        'Made with natural ingredients',
        'ISO Certified',
        'Cruelty-free'
      ],
      manufacturerInfo: 'Erika Industries Ltd.\nProviding reliable products since 1992\nMade in India\nISO Certified\nContact: info@erika.com'
    });
    
    await testProduct.save();
    console.log('Test product created successfully!');
    console.log('Product ID:', testProduct._id);
    console.log('Product Title:', testProduct.title);
    
  } catch (error) {
    console.error('Error creating test product:', error);
  } finally {
    mongoose.connection.close();
  }
};

createTestProduct(); 