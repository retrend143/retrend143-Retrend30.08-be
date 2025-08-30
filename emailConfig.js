const nodemailer = require('nodemailer');
require('dotenv').config();

// Validate SMTP configuration
const validateSmtpConfig = () => {
  const email = process.env.SMTP_EMAIL;
  const pass = process.env.SMTP_PASS;
  
  if (!email || !pass) {
    console.log('SMTP configuration missing:');
    console.log('SMTP_EMAIL:', email ? 'Set' : 'Missing');
    console.log('SMTP_PASS:', pass ? 'Set' : 'Missing');
    return false;
  }
  
  // Check if email is valid
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.log('Invalid SMTP_EMAIL format:', email);
    return false;
  }
  
  // Check if password is valid (should be 19 characters with spaces for Gmail App Password)
  if (pass.length !== 19 || !pass.includes(' ')) {
    console.log('SMTP_PASS should be 19 characters with spaces (Gmail App Password)');
    console.log('Current length:', pass.length);
    console.log('Contains spaces:', pass.includes(' '));
    return false;
  }
  
  return true;
};

// Create transporter for Gmail SMTP
let transporter = null;

try {
  if (validateSmtpConfig()) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASS
      }
    });
    console.log('SMTP transporter created successfully');
  } else {
    console.log('SMTP configuration invalid - email sending disabled');
  }
} catch (error) {
  console.error('Error creating SMTP transporter:', error);
}

// Function to send welcome email
const sendWelcomeEmail = async (email, name) => {
  try {
    // Check if SMTP is configured
    if (!transporter) {
      console.log('SMTP not configured - welcome email not sent');
      return { 
        success: false, 
        error: 'SMTP not configured',
        developmentMode: true
      };
    }

    const mailOptions = {
      from: process.env.SMTP_EMAIL,
      to: email,
      subject: 'Welcome to ReTrend Online! 🎉',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #37bac1; margin: 0; font-size: 28px;">Welcome to ReTrend Online!</h1>
              <p style="color: #666; font-size: 16px; margin: 10px 0;">Your trusted marketplace for buying and selling</p>
            </div>
            
            <div style="background-color: #f0f8ff; padding: 25px; border-radius: 8px; margin: 20px 0;">
              <h2 style="color: #333; margin: 0 0 15px 0;">Hello ${name || 'there'}! 👋</h2>
              <p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0;">
                Thank you for joining ReTrend Online! We're excited to have you as part of our community.
              </p>
            </div>
            
            <div style="margin: 25px 0;">
              <h3 style="color: #333; margin-bottom: 15px;">What you can do on ReTrend Online:</h3>
              <ul style="color: #666; font-size: 16px; line-height: 1.8; padding-left: 20px;">
                <li>🚗 Buy and sell vehicles</li>
                <li>🏠 Find and list properties</li>
                <li>📱 Trade electronics and appliances</li>
                <li>💼 Post and find job opportunities</li>
                <li>🛋️ Buy and sell furniture</li>
                <li>🚲 Trade bikes and commercial vehicles</li>
              </ul>
            </div>
            
            <div style="background-color: #e8f5e8; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #2d5a2d; margin: 0 0 10px 0;">Getting Started:</h3>
              <p style="color: #4a6b4a; font-size: 16px; line-height: 1.6; margin: 0;">
                Ready to start buying or selling? Head over to our platform and explore the amazing deals waiting for you!
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://retrendonline.com" 
                 style="background-color: #37bac1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                Start Exploring Now
              </a>
            </div>
            
            <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
              <h4 style="color: #333; margin-bottom: 15px;">Need Help?</h4>
              <p style="color: #666; font-size: 14px; line-height: 1.6; margin: 0;">
                Our support team is here to help you get the most out of ReTrend Online. 
                Feel free to reach out if you have any questions or need assistance.
              </p>
            </div>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #999; font-size: 12px; text-align: center;">
              This is an automated welcome email from ReTrend Online. Please do not reply to this email.
            </p>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Welcome email sending error:', error);
    return { success: false, error: error.message };
  }
};

// Function to send OTP email
const sendOtpEmail = async (email, otp) => {
  try {
    // Check if SMTP is configured
    if (!transporter) {
      console.log('SMTP not configured - returning OTP for development');
      return { 
        success: false, 
        error: 'SMTP not configured',
        developmentMode: true,
        otp: otp
      };
    }

    const mailOptions = {
      from: process.env.SMTP_EMAIL,
      to: email,
      subject: 'Password Reset OTP - ReTrend Online',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
          <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h2 style="color: #333; text-align: center; margin-bottom: 30px;">Password Reset Request</h2>
            <p style="color: #666; font-size: 16px; line-height: 1.6;">
              You have requested to reset your password for your ReTrend Online account.
            </p>
            <div style="background-color: #f0f8ff; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <h3 style="color: #333; margin: 0 0 10px 0;">Your OTP Code</h3>
              <div style="font-size: 32px; font-weight: bold; color: #007bff; letter-spacing: 5px; padding: 15px; background-color: white; border-radius: 5px; display: inline-block;">
                ${otp}
              </div>
            </div>
            <p style="color: #666; font-size: 14px; line-height: 1.6;">
              <strong>Important:</strong>
            </p>
            <ul style="color: #666; font-size: 14px; line-height: 1.6;">
              <li>This OTP is valid for 5 minutes only</li>
              <li>Do not share this OTP with anyone</li>
              <li>If you didn't request this password reset, please ignore this email</li>
            </ul>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #999; font-size: 12px; text-align: center;">
              This is an automated email from ReTrend Online. Please do not reply to this email.
            </p>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Email sending error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendOtpEmail, sendWelcomeEmail };
