const { sendOtpEmail } = require('./emailConfig');

console.log('🔍 Testing EmailConfig with corrected nodemailer...');
console.log('================================================\n');

// Test the sendOtpEmail function
async function testEmailConfig() {
  try {
    console.log('📧 Testing sendOtpEmail function...');
    const result = await sendOtpEmail('test@example.com', '1234');
    
    console.log('Result:', result);
    
    if (result.success) {
      console.log('✅ Email would be sent successfully!');
      console.log('🎉 SMTP configuration is working correctly.');
    } else if (result.developmentMode) {
      console.log('❌ Still in development mode - SMTP not configured properly');
      console.log('🔧 Check that the backend server was restarted after fixing the typo');
    } else {
      console.log('❌ Email sending failed:', result.error);
    }
  } catch (error) {
    console.log('❌ Error testing email config:', error.message);
  }
}

testEmailConfig();
