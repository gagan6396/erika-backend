import mongoose from 'mongoose';
import { Order } from './models/order.schema.js';
import { Client } from './models/client.schema.js';
import dotenv from 'dotenv';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

async function testOrderFlow() {
  try {
    console.log('=== TESTING ORDER FLOW ===');
    
    // Get a test user
    const testUser = await Client.findOne();
    if (!testUser) {
      console.log('No users found in database');
      return;
    }
    
    console.log('Test user found:', testUser._id);
    
    // Check existing orders for this user
    const existingOrders = await Order.find({ user: testUser._id });
    console.log('Existing orders for user:', existingOrders.length);
    
    if (existingOrders.length > 0) {
      console.log('Sample order:', {
        _id: existingOrders[0]._id,
        user: existingOrders[0].user,
        amount: existingOrders[0].amount,
        paymentStatus: existingOrders[0].paymentStatus,
        createdAt: existingOrders[0].createdAt
      });
    }
    
    // Test order retrieval
    const orders = await Order.find({ user: testUser._id })
      .sort({ createdAt: -1 })
      .populate('items.productId', 'title price')
      .lean();
    
    console.log('Orders retrieved successfully:', orders.length);
    
    if (orders.length > 0) {
      console.log('First order details:', {
        _id: orders[0]._id,
        items: orders[0].items.length,
        amount: orders[0].amount,
        paymentStatus: orders[0].paymentStatus
      });
    }
    
    console.log('=== ORDER FLOW TEST COMPLETED ===');
    
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    mongoose.disconnect();
  }
}

testOrderFlow(); 