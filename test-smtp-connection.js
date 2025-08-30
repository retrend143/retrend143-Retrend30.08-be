image.pngconst nodemailer = require('nodemailer');
require('dotenv').config();

console.log('🚀 Testing SMTP Connection...');
console.log('============================\n');

// Check configuration
console.log('📋 Configuration Check:');
console.log('SMTP_EMAIL:', process.env.SMTP_EMAIL);
console.log('SMTP_PASS length:', process.env.SMTP_PASS ? process.env.SMTP_PASS.length : 'Not set');
console.log('SMTP_PASS has spaces:', process.env.SMTP_PASS ? process.env.SMTP_PASS.includes(' ') : 'N/A');

// Validate configuration
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isEmailValid = emailRegex.test(process.env.SMTP_EMAIL);
const isPasswordValid = process.env.SMTP_PASS && process.env.SMTP_PASS.length === 19 && process.env.SMTP_PASS.includes(' ');

console.log('\n🔧 Validation:');
console.log('Email valid:', isEmailValid ? '✅ Yes' : '❌ No');
console.log('Password valid:', isPasswordValid ? '✅ Yes' : '❌ No');

if (isEmailValid && isPasswordValid) {
  console.log('\n🚀 Creating SMTP transporter...');
  
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASS
    }
  });

  console.log('✅ Transporter created successfully!');
  console.log('\n🔍 Testing connection...');
  
  // Test the connection
  transporter.verify(function(error, success) {
    if (error) {
      console.log('❌ SMTP Connection Failed:', error.message);
      console.log('\n🔧 Common Solutions:');
      console.log('1. Make sure 2-Factor Authentication is enabled on your Gmail');
      console.log('2. Generate a new App Password from Google Account settings');
      console.log('3. Use the App Password, not your regular Gmail password');
      console.log('4. Check that the App Password is exactly 16 characters with spaces');
    } else {
      console.log('✅ SMTP Connection Successful!');
      console.log('🎉 Your email configuration is working correctly.');
      console.log('\n📧 You can now test the forgot password feature!');
    }
  });
} else {
  console.log('\n❌ Configuration is invalid. Please check your .env file.');
}
