import axios from 'axios';

const testCloudinaryDeletion = async () => {
  try {
    // Test with a sample public_id (you'll need to replace this with a real one)
    const testData = {
      publicId: 'your_cloudinary_public_id_here'
    };

    console.log('Testing Cloudinary deletion...');
    console.log('Test data:', testData);

    const response = await axios.post('http://localhost:8000/api/v1/blogs/test-delete', testData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('Response:', response.data);

  } catch (error) {
    console.error('Error testing Cloudinary deletion:', error.response?.data || error.message);
  }
};

// Run the test
testCloudinaryDeletion(); 