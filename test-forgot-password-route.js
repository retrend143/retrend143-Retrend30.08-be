const axios = require('axios');

console.log('🔍 Testing Forgot Password Route...');
console.log('==================================\n');

async function testForgotPasswordRoute() {
  try {
    console.log('📧 Testing /auth/forgot-password route...');
    
    const response = await axios.post('http://localhost:5000/auth/forgot-password', {
      email: 'abbupasha61@gmail.com'
    });
    
    console.log('✅ Response received:');
    console.log('Status:', response.status);
    console.log('Data:', response.data);
    
    if (response.data.otp) {
      console.log('❌ Still in development mode - OTP returned in response');
      console.log('🔧 Backend server needs to be restarted to pick up the corrected emailConfig.js');
    } else {
      console.log('✅ Real email mode - OTP sent via email');
      console.log('🎉 Check your Gmail inbox for the OTP!');
    }
    
  } catch (error) {
    console.log('❌ Error testing forgot password route:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testForgotPasswordRoute();
