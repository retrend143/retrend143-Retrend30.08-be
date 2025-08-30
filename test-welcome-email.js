require('dotenv').config();
const { sendWelcomeEmail } = require('./emailConfig');

async function testWelcomeEmail() {
  console.log('Testing welcome email functionality...');
  console.log('SMTP Configuration:');
  console.log('SMTP_EMAIL:', process.env.SMTP_EMAIL ? 'Set' : 'Missing');
  console.log('SMTP_PASS:', process.env.SMTP_PASS ? 'Set' : 'Missing');
  console.log('');

  const testEmail = 'test@example.com'; // Replace with your test email
  const testName = 'Test User';

  console.log(`Sending welcome email to: ${testEmail}`);
  console.log(`Test name: ${testName}`);
  console.log('');

  try {
    const result = await sendWelcomeEmail(testEmail, testName);
    
    if (result.success) {
      console.log('✅ Welcome email sent successfully!');
      console.log('Message ID:', result.messageId);
    } else {
      console.log('❌ Failed to send welcome email');
      console.log('Error:', result.error);
      
      if (result.developmentMode) {
        console.log('📝 This is expected in development mode when SMTP is not configured');
      }
    }
  } catch (error) {
    console.error('❌ Error testing welcome email:', error);
  }
}

// Run the test
testWelcomeEmail();
