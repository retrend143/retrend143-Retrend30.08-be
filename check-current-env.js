require('dotenv').config();

console.log('🔍 Current Environment Variables:');
console.log('================================\n');

console.log('SMTP_EMAIL:', process.env.SMTP_EMAIL);
console.log('SMTP_PASS:', process.env.SMTP_PASS ? `[${process.env.SMTP_PASS.length} chars]` : 'Not set');
console.log('SMTP_PASS contains spaces:', process.env.SMTP_PASS ? process.env.SMTP_PASS.includes(' ') : 'N/A');

// Check if it matches the correct format
if (process.env.SMTP_PASS) {
  const isCorrectFormat = process.env.SMTP_PASS.length === 19 && process.env.SMTP_PASS.includes(' ');
  console.log('Correct format (19 chars with spaces):', isCorrectFormat ? '✅ Yes' : '❌ No');
  
  if (!isCorrectFormat) {
    console.log('\n🔧 To fix:');
    console.log('Change your .env file from:');
    console.log('SMTP_PASS=rssuyhjhrzknryyr');
    console.log('To:');
    console.log('SMTP_PASS=rssu yhjh rzkn ryyr');
  }
}
