const axios = require('axios');

async function testRecommendation() {
  try {
    // Ganti dengan token user yang valid
    const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTgsInJvbGUiOiJhbmdnb3RhIiwiaWF0IjoxNzM4MjI5NTI3LCJleHAiOjE3Mzg4MzQzMjd9.YOUR_TOKEN_HERE';
    
    console.log('Testing endpoint: http://localhost:5000/api/books/recommendations/for-you\n');
    
    const response = await axios.get('http://localhost:5000/api/books/recommendations/for-you', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    console.log('\nJumlah buku:', response.data.books?.length || 0);
    
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

testRecommendation();
