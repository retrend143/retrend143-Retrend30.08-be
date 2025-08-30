# Welcome Email Feature Setup

This document explains how the welcome email feature works and how to set it up.

## Overview

The welcome email feature automatically sends a welcome email to users when they:
1. **Register** - New users receive a welcome email immediately after registration
2. **Login for the first time** - Existing users who haven't received a welcome email will get one on their first login

## Features

- **One-time sending**: Each user receives the welcome email only once
- **SMTP integration**: Uses the existing SMTP configuration
- **Fallback handling**: Login/registration doesn't fail if email sending fails
- **Beautiful HTML template**: Professional-looking welcome email with ReTrend branding

## Email Template Features

The welcome email includes:
- Personalized greeting with user's name
- Overview of ReTrend Online features
- Call-to-action button to visit the platform
- Professional styling with ReTrend colors (#37bac1)
- Mobile-responsive design

## Database Changes

The User model has been updated with two new fields:
- `welcomeEmailSent` (Boolean): Tracks if welcome email has been sent
- `lastLoginAt` (Date): Tracks the last login time

## Setup Instructions

### 1. SMTP Configuration

Ensure your `.env` file has the correct SMTP settings:

```env
SMTP_EMAIL=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 2. Test the Feature

Run the test script to verify SMTP configuration:

```bash
node test-welcome-email.js
```

### 3. API Endpoints

#### Test Welcome Email
```bash
POST /test-welcome-email
Content-Type: application/json

{
  "email": "test@example.com",
  "name": "Test User"
}
```

#### User Registration
```bash
POST /register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "User Name",
  "password": "password123"
}
```

#### User Login
```bash
POST /login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

## How It Works

### Registration Flow
1. User registers with email and name
2. User is saved to database with `welcomeEmailSent: false`
3. Welcome email is sent immediately
4. If email sends successfully, `welcomeEmailSent` is set to `true`

### Login Flow
1. User logs in with email and password
2. System checks if `welcomeEmailSent` is `false`
3. If not sent before, welcome email is sent
4. `welcomeEmailSent` is set to `true` if email sends successfully
5. Login proceeds normally regardless of email success/failure

## Error Handling

- **SMTP not configured**: Email sending is skipped, login/registration continues
- **Email sending fails**: Error is logged, but login/registration doesn't fail
- **Network issues**: Graceful fallback, user experience is not affected

## Customization

### Modify Email Template

Edit the HTML template in `emailConfig.js` in the `sendWelcomeEmail` function:

```javascript
const mailOptions = {
  from: process.env.SMTP_EMAIL,
  to: email,
  subject: 'Welcome to ReTrend Online! 🎉',
  html: `
    // Your custom HTML template here
  `
};
```

### Change Email Subject

Modify the subject line in the `sendWelcomeEmail` function:

```javascript
subject: 'Your Custom Welcome Subject',
```

### Add More Personalization

You can add more user data to the email template by modifying the function signature and template:

```javascript
const sendWelcomeEmail = async (email, name, additionalData) => {
  // Use additionalData in your template
}
```

## Monitoring

Check the server logs for email sending status:
- `Welcome email sent successfully to: user@example.com`
- `Failed to send welcome email to: user@example.com - Error message`

## Troubleshooting

### Email Not Sending
1. Check SMTP configuration in `.env`
2. Verify Gmail App Password is correct
3. Check server logs for error messages
4. Run the test script: `node test-welcome-email.js`

### Multiple Emails Sent
- The system prevents duplicate emails using the `welcomeEmailSent` flag
- If you need to reset this flag, update the user document in the database

### Development Mode
- When SMTP is not configured, emails are skipped but login/registration works
- This allows development without email configuration

## Security Considerations

- Email sending failures don't affect authentication
- User data is only used for personalization
- No sensitive information is included in welcome emails
- SMTP credentials are stored securely in environment variables
