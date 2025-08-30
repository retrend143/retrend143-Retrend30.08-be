require('dotenv').config();

console.log('🔍 Testing SMTP Password Format');
console.log('===============================\n');

const password = process.env.SMTP_PASS;

if (password) {
  console.log('Current password:', password);
  console.log('Password length:', password.length);
  console.log('Contains spaces:', password.includes(' '));
  
  // Test with spaces added
  const withSpaces = password.replace(/(.{4})/g, '$1 ').trim();
  console.log('\nWith spaces added:', withSpaces);
  console.log('With spaces length:', withSpaces.length);
  
  if (withSpaces.length === 19 && withSpaces.includes(' ')) {
    console.log('\n✅ Correct format! Update your .env file to:');
    console.log(`SMTP_PASS=${withSpaces}`);
  } else {
    console.log('\n❌ Still not correct format');
  }
} else {
  console.log('❌ SMTP_PASS not found in .env file');
}
