// Test script for logout functionality
// Run this with: node test-logout.js

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000'; // Update with your backend URL

async function testLogout() {
    console.log('Testing logout functionality...\n');
    
    try {
        // Step 1: Check cookies before logout
        console.log('1. Checking cookies before logout...');
        const debugResponse = await fetch(`${BASE_URL}/api/v1/admin/debug-cookies`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (debugResponse.ok) {
            const debugData = await debugResponse.json();
            console.log('Debug data:', debugData);
        } else {
            console.log('Debug endpoint failed:', debugResponse.status);
        }
        
        // Step 2: Attempt logout
        console.log('\n2. Attempting logout...');
        const logoutResponse = await fetch(`${BASE_URL}/api/v1/admin/adminLogout`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (logoutResponse.ok) {
            const logoutData = await logoutResponse.json();
            console.log('Logout response:', logoutData);
        } else {
            console.log('Logout failed:', logoutResponse.status);
            const errorText = await logoutResponse.text();
            console.log('Error details:', errorText);
        }
        
        // Step 3: Check cookies after logout
        console.log('\n3. Checking cookies after logout...');
        const debugResponse2 = await fetch(`${BASE_URL}/api/v1/admin/debug-cookies`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (debugResponse2.ok) {
            const debugData2 = await debugResponse2.json();
            console.log('Debug data after logout:', debugData2);
        } else {
            console.log('Debug endpoint failed after logout:', debugResponse2.status);
        }
        
    } catch (error) {
        console.error('Test failed:', error);
    }
}

// Run the test
testLogout(); 