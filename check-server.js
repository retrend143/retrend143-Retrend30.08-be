const axios = require('axios');

console.log('🔍 Checking if server is running...');
console.log('================================\n');

async function checkServer() {
  try {
    console.log('📡 Testing server connection...');
    
    const response = await axios.get('http://localhost:5000/api/check-status');
    
    console.log('✅ Server is running!');
    console.log('Status:', response.status);
    console.log('Data:', response.data);
    
  } catch (error) {
    console.log('❌ Server is not running or not responding:');
    if (error.code === 'ECONNREFUSED') {
      console.log('Connection refused - server not started');
    } else {
      console.log('Error:', error.message);
    }
  }
}

checkServer();
