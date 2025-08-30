const fs = require('fs');
const path = require('path');

console.log('🔍 Checking .env file contents...');
console.log('================================\n');

const envPath = path.join(__dirname, '.env');

if (fs.existsSync(envPath)) {
  console.log('✅ .env file exists');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  console.log('\n📋 Current .env contents:');
  console.log('------------------------');
  
  // Split by lines and show each line
  const lines = envContent.split('\n');
  lines.forEach((line, index) => {
    if (line.trim() && !line.startsWith('#')) {
      // Hide the actual password value for security
      if (line.includes('SMTP_PASS=')) {
        const parts = line.split('=');
        const password = parts[1];
        console.log(`${index + 1}: SMTP_PASS=${password ? `[${password.length} characters]` : '[empty]'}`);
      } else {
        console.log(`${index + 1}: ${line}`);
      }
    }
  });
  
  // Check specific variables
  require('dotenv').config();
  console.log('\n🔧 Environment Variables:');
  console.log('SMTP_EMAIL:', process.env.SMTP_EMAIL ? `"${process.env.SMTP_EMAIL}"` : 'Not set');
  console.log('SMTP_PASS length:', process.env.SMTP_PASS ? process.env.SMTP_PASS.length : 'Not set');
  
} else {
  console.log('❌ .env file does not exist');
  console.log('Creating a template .env file...');
  
  const template = `# Database Configuration
MONGODB_URI=your_mongodb_connection_string_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here

# Gmail SMTP Configuration - REPLACE WITH YOUR REAL VALUES
SMTP_EMAIL=abbupasha61@gmail.com
SMTP_PASS=your_16_character_app_password_here

# Other configurations
PORT=5000
NODE_ENV=development
`;
  
  fs.writeFileSync(envPath, template);
  console.log('✅ Template .env file created');
  console.log('📝 Please edit the .env file with your actual credentials');
}
