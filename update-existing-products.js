import mongoose from 'mongoose';
import { Product } from './models/product.schema.js';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/erika', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const updateExistingProducts = async () => {
  try {
    console.log('Starting to update existing products...');
    
    // Find all products that don't have the new fields
    const productsToUpdate = await Product.find({
      $or: [
        { benefits: { $exists: false } },
        { howToUse: { $exists: false } },
        { features: { $exists: false } },
        { manufacturerInfo: { $exists: false } }
      ]
    });
    
    console.log(`Found ${productsToUpdate.length} products to update`);
    
    // Update each product with default values
    for (const product of productsToUpdate) {
      const updateData = {
        benefits: product.benefits || ['Natural ingredients', 'Safe for daily use', 'Effective results'],
        howToUse: product.howToUse || ['Apply as directed', 'Use regularly for best results', 'Store in a cool, dry place'],
        features: product.features || ['Premium quality', 'Made in India', 'ISO Certified'],
        manufacturerInfo: product.manufacturerInfo || "Erika Industries Ltd.\nProviding reliable products since 1992\nMade in India\nISO Certified"
      };
      
      await Product.findByIdAndUpdate(product._id, updateData);
      console.log(`Updated product: ${product.title}`);
    }
    
    console.log('All products updated successfully!');
    
  } catch (error) {
    console.error('Error updating products:', error);
  } finally {
    mongoose.connection.close();
  }
};

updateExistingProducts(); 