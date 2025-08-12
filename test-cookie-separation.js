import axios from 'axios';

// Test script to verify cookie separation between user and admin authentication

const BASE_URL = 'http://localhost:3000';

// Test user login
const testUserLogin = async () => {
  try {
    console.log('🔐 Testing user login...');
    const response = await axios.post(`${BASE_URL}/api/v2/user/userlogin`, {
      email: 'test@example.com',
      password: 'testpassword'
    }, {
      withCredentials: true
    });
    
    console.log('✅ User login successful');
    console.log('User cookies:', response.headers['set-cookie']);
    return response;
  } catch (error) {
    console.log('❌ User login failed:', error.response?.data?.message || error.message);
    return null;
  }
};

// Test admin login
const testAdminLogin = async () => {
  try {
    console.log('🔐 Testing admin login...');
    const response = await axios.post(`${BASE_URL}/api/v1/admin/adminLogin`, {
      email: 'admin@example.com',
      password: 'adminpassword'
    }, {
      withCredentials: true
    });
    
    console.log('✅ Admin login successful');
    console.log('Admin cookies:', response.headers['set-cookie']);
    return response;
  } catch (error) {
    console.log('❌ Admin login failed:', error.response?.data?.message || error.message);
    return null;
  }
};

// Test user authentication check
const testUserAuth = async () => {
  try {
    console.log('🔍 Testing user authentication...');
    const response = await axios.get(`${BASE_URL}/api/v2/user/getcurrentuser`, {
      withCredentials: true
    });
    
    console.log('✅ User authentication successful');
    return response;
  } catch (error) {
    console.log('❌ User authentication failed:', error.response?.data?.message || error.message);
    return null;
  }
};

// Test admin authentication check
const testAdminAuth = async () => {
  try {
    console.log('🔍 Testing admin authentication...');
    const response = await axios.get(`${BASE_URL}/api/v1/auth/check`, {
      withCredentials: true
    });
    
    console.log('✅ Admin authentication successful');
    return response;
  } catch (error) {
    console.log('❌ Admin authentication failed:', error.response?.data?.message || error.message);
    return null;
  }
};

// Test user logout
const testUserLogout = async () => {
  try {
    console.log('🚪 Testing user logout...');
    const response = await axios.get(`${BASE_URL}/api/v2/user/userlogout`, {
      withCredentials: true
    });
    
    console.log('✅ User logout successful');
    return response;
  } catch (error) {
    console.log('❌ User logout failed:', error.response?.data?.message || error.message);
    return null;
  }
};

// Test admin logout
const testAdminLogout = async () => {
  try {
    console.log('🚪 Testing admin logout...');
    const response = await axios.get(`${BASE_URL}/api/v1/admin/adminLogout`, {
      withCredentials: true
    });
    
    console.log('✅ Admin logout successful');
    return response;
  } catch (error) {
    console.log('❌ Admin logout failed:', error.response?.data?.message || error.message);
    return null;
  }
};

// Main test function
const runTests = async () => {
  console.log('🧪 Starting cookie separation tests...\n');
  
  // Test 1: User login
  const userLogin = await testUserLogin();
  if (!userLogin) {
    console.log('❌ Test failed: User login required for further tests');
    return;
  }
  
  // Test 2: Admin login (should not affect user session)
  const adminLogin = await testAdminLogin();
  if (!adminLogin) {
    console.log('❌ Test failed: Admin login required for further tests');
    return;
  }
  
  // Test 3: User authentication should still work after admin login
  const userAuth = await testUserAuth();
  if (!userAuth) {
    console.log('❌ Test failed: User authentication should work after admin login');
    return;
  }
  
  // Test 4: Admin authentication should work
  const adminAuth = await testAdminAuth();
  if (!adminAuth) {
    console.log('❌ Test failed: Admin authentication should work');
    return;
  }
  
  // Test 5: User logout should not affect admin session
  const userLogout = await testUserLogout();
  if (!userLogout) {
    console.log('❌ Test failed: User logout should work');
    return;
  }
  
  // Test 6: Admin authentication should still work after user logout
  const adminAuthAfterUserLogout = await testAdminAuth();
  if (!adminAuthAfterUserLogout) {
    console.log('❌ Test failed: Admin authentication should work after user logout');
    return;
  }
  
  // Test 7: Admin logout
  const adminLogout = await testAdminLogout();
  if (!adminLogout) {
    console.log('❌ Test failed: Admin logout should work');
    return;
  }
  
  console.log('\n🎉 All tests passed! Cookie separation is working correctly.');
  console.log('✅ User and admin sessions are now independent.');
};

// Run the tests
runTests().catch(console.error); 