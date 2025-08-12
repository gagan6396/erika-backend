// Test script for authentication system
// Run this with: node test-auth-system.js

const axios = require('axios');

// Configure axios to handle cookies
const api = axios.create({
    baseURL: 'http://localhost:3000/api/v2/user',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

async function testAuthSystem() {
    console.log('🧪 Testing Authentication System...\n');
    
    try {
        // Step 1: Test login
        console.log('1. Testing login...');
        const loginData = {
            email: 'test@example.com', // Replace with actual test user
            password: 'password123'     // Replace with actual test password
        };
        
        try {
            const loginResponse = await api.post('/userlogin', loginData);
            console.log('✅ Login successful:', loginResponse.data.message);
            
            // Step 2: Test getting current user
            console.log('\n2. Testing get current user...');
            try {
                const userResponse = await api.get('/getcurrentuser');
                console.log('✅ Current user fetched:', userResponse.data.user?.email);
            } catch (error) {
                console.log('❌ Get current user failed:', error.response?.status || error.message);
            }
            
            // Step 3: Test token refresh
            console.log('\n3. Testing token refresh...');
            try {
                const refreshResponse = await axios.post('http://localhost:3000/api/v1/auth/refresh-user', {}, {
                    withCredentials: true,
                    headers: { 'Content-Type': 'application/json' }
                });
                console.log('✅ Token refresh successful:', refreshResponse.data.message);
            } catch (error) {
                console.log('❌ Token refresh failed:', error.response?.status || error.message);
            }
            
            // Step 4: Test logout
            console.log('\n4. Testing logout...');
            try {
                const logoutResponse = await api.get('/userlogout');
                console.log('✅ Logout successful:', logoutResponse.data.message);
            } catch (error) {
                console.log('❌ Logout failed:', error.response?.status || error.message);
            }
            
            // Step 5: Test accessing protected route after logout
            console.log('\n5. Testing protected route after logout...');
            try {
                const userResponse2 = await api.get('/getcurrentuser');
                console.log('❌ Should not be able to access protected route after logout');
            } catch (error) {
                if (error.response?.status === 401) {
                    console.log('✅ Correctly blocked after logout (401)');
                } else {
                    console.log('❌ Unexpected error after logout:', error.response?.status || error.message);
                }
            }
            
        } catch (loginError) {
            console.log('❌ Login failed:', loginError.response?.status || loginError.message);
            if (loginError.response?.data) {
                console.log('Error details:', loginError.response.data);
            }
        }
        
    } catch (error) {
        console.error('🧪 Test failed:', error.message);
    }
    
    console.log('\n🧪 Authentication system test completed!');
}

// Run the test
testAuthSystem(); 