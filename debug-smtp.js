const nodemailer = require('nodemailer');
require('dotenv').config();

console.log('🔍 SMTP Configuration Diagnostic Tool');
console.log('=====================================\n');

// Check environment variables
console.log('📋 Environment Variables Check:');
console.log('SMTP_EMAIL:', process.env.SMTP_EMAIL ? '✅ Set' : '❌ Missing');
console.log('SMTP_PASS:', process.env.SMTP_PASS ? '✅ Set' : '❌ Missing');

if (process.env.SMTP_EMAIL) {
  console.log('Email value:', process.env.SMTP_EMAIL);
}

if (process.env.SMTP_PASS) {
  console.log('Password length:', process.env.SMTP_PASS.length);
  console.log('Password contains spaces:', process.env.SMTP_PASS.includes(' '));
  console.log('Password format check:', process.env.SMTP_PASS.match(/^[a-z]{4} [a-z]{4} [a-z]{4} [a-z]{4}$/i) ? '✅ Correct format' : '❌ Incorrect format');
}

console.log('\n🔧 Validation Results:');

// Email validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (process.env.SMTP_EMAIL) {
  const isEmailValid = emailRegex.test(process.env.SMTP_EMAIL);
  console.log('Email format:', isEmailValid ? '✅ Valid' : '❌ Invalid');
} else {
  console.log('Email format: ❌ No email provided');
}

// Password validation
if (process.env.SMTP_PASS) {
  const isPasswordValid = process.env.SMTP_PASS.length === 16;
  console.log('Password length (16 chars):', isPasswordValid ? '✅ Correct' : '❌ Incorrect');
} else {
  console.log('Password length: ❌ No password provided');
}

// Overall validation
const isConfigValid = process.env.SMTP_EMAIL && process.env.SMTP_PASS && 
                     emailRegex.test(process.env.SMTP_EMAIL) && 
                     process.env.SMTP_PASS.length === 16;

console.log('\n🎯 Overall Configuration:', isConfigValid ? '✅ Valid' : '❌ Invalid');

if (isConfigValid) {
  console.log('\n🚀 Testing SMTP Connection...');
  
  const transporter = nodemailer.createTransporter({
    service: "gmail",
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASS
    }
  });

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
    }
  });
} else {
  console.log('\n🔧 To fix the configuration:');
  console.log('1. Create a .env file in the backend-retrend-main directory');
  console.log('2. Add your Gmail credentials:');
  console.log('   SMTP_EMAIL=your_email@gmail.com');
  console.log('   SMTP_PASS=your_16_char_app_password');
  console.log('3. Make sure the App Password is exactly 16 characters with spaces');
  console.log('4. Restart the backend server after making changes');
}
