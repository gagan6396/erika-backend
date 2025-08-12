// Test script for logout functionality using axios
// Run this with: node test-axios-logout.js

const axios = require('axios');

// Configure axios to handle cookies
const api = axios.create({
    baseURL: 'http://localhost:3000/api/v1/admin', // Update with your backend URL
    withCredentials: true, // Important for cookies
    headers: {
        'Content-Type': 'application/json'
    }
});

async function testLogout() {
    console.log('Testing logout functionality with axios...\n');
    
    try {
        // Step 1: Check cookies before logout
        console.log('1. Checking cookies before logout...');
        try {
            const debugResponse = await api.get('/debug-cookies');
            console.log('Debug data:', debugResponse.data);
        } catch (error) {
            console.log('Debug endpoint failed:', error.response?.status || error.message);
        }
        
        // Step 2: Attempt logout
        console.log('\n2. Attempting logout...');
        try {
            const logoutResponse = await api.get('/adminLogout');
            console.log('Logout response:', logoutResponse.data);
        } catch (error) {
            console.log('Logout failed:', error.response?.status || error.message);
            if (error.response) {
                console.log('Error details:', error.response.data);
            }
        }
        
        // Step 3: Check cookies after logout
        console.log('\n3. Checking cookies after logout...');
        try {
            const debugResponse2 = await api.get('/debug-cookies');
            console.log('Debug data after logout:', debugResponse2.data);
        } catch (error) {
            console.log('Debug endpoint failed after logout:', error.response?.status || error.message);
        }
        
    } catch (error) {
        console.error('Test failed:', error.message);
    }
}

// Run the test
testLogout(); 