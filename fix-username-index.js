import mongoose from 'mongoose';
import { Client } from './models/client.schema.js';

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/erika');
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
};

const fixUsernameIndex = async () => {
    try {
        console.log('🔧 Starting username index fix...');
        
        // Get the collection
        const collection = mongoose.connection.collection('clients');
        
        // List all indexes
        const indexes = await collection.indexes();
        console.log('Current indexes:', indexes);
        
        // Check if there's a username index
        const usernameIndex = indexes.find(index => 
            index.key && index.key.username !== undefined
        );
        
        if (usernameIndex) {
            console.log('Found username index:', usernameIndex);
            console.log('Dropping username index...');
            
            // Drop the username index
            await collection.dropIndex('username_1');
            console.log('✅ Username index dropped successfully');
        } else {
            console.log('No username index found');
        }
        
        // List indexes again to confirm
        const updatedIndexes = await collection.indexes();
        console.log('Updated indexes:', updatedIndexes);
        
        console.log('✅ Username index fix completed');
        
    } catch (error) {
        console.error('❌ Error fixing username index:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

// Run the fix
connectDB().then(() => {
    fixUsernameIndex();
}); 