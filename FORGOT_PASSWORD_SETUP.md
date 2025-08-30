# Forgot Password Feature Setup Guide

## Backend Setup

### 1. Environment Variables
Create a `.env` file in the `backend-retrend-main` directory with the following variables:

```env
# Database Configuration
MONGODB_URI=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_jwt_secret_key

# Gmail SMTP Configuration for Password Reset
SMTP_EMAIL=yourgmail@gmail.com
SMTP_PASS=your-16-digit-app-password

# Other configurations
PORT=5000
NODE_ENV=development
```

### 2. Gmail App Password Setup

To use Gmail SMTP for sending OTP emails, you need to set up an App Password:

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Navigate to Security
   - Under "2-Step Verification", click on "App passwords"
   - Select "Mail" as the app and "Other" as the device
   - Generate the 16-digit password
   - Use this password in your `SMTP_PASS` environment variable

### 3. Dependencies
The following packages are already installed in your project:
- `nodemailer` - for sending emails
- `bcrypt` - for password hashing
- `dotenv` - for environment variables

### 4. Backend Routes Added

The following new routes have been added to `authRoutes.js`:

- `POST /auth/forgot-password` - Send OTP to user's email
- `POST /auth/verify-otp` - Verify the OTP
- `POST /auth/reset-password` - Reset password with valid OTP

### 5. Database Schema Updates

The User model has been updated with new fields:
- `resetOtp` (String) - stores the 4-digit OTP
- `resetOtpExpiry` (Date) - stores OTP expiration time

## Frontend Setup

### 1. New Components Added

Three new React components have been created:

1. **ForgotPassword.js** - Email input form
2. **VerifyOtp.js** - OTP verification with timer
3. **ResetPassword.js** - New password setup

### 2. Routes Added

The following routes have been added to `App.js`:
- `/forgot-password` - Forgot password page
- `/verify-otp` - OTP verification page
- `/reset-password` - Password reset page

### 3. Login Page Update

The "Forgot password?" link in the login form now navigates to `/forgot-password`.

## Security Features

1. **OTP Expiration**: OTP expires after 5 minutes
2. **Password Hashing**: All passwords are hashed using bcrypt
3. **OTP Cleanup**: OTP is removed after successful password reset
4. **Input Validation**: Email format and password strength validation
5. **Rate Limiting**: Consider implementing rate limiting for production

## Testing the Feature

1. Start your backend server: `npm start`
2. Start your frontend: `npm start`
3. Navigate to the login page
4. Click "Forgot password?"
5. Enter your email address
6. Check your email for the OTP
7. Enter the OTP and verify
8. Set a new password

## Troubleshooting

### Email Not Sending
- Verify your Gmail App Password is correct
- Check that 2-Factor Authentication is enabled
- Ensure your Gmail account allows "less secure app access" or use App Password

### OTP Not Working
- Check if the OTP has expired (5 minutes)
- Verify the email address is correct
- Check server logs for any errors

### Database Issues
- Ensure MongoDB is running
- Check your MongoDB connection string
- Verify the User model has been updated with new fields

## Production Considerations

1. **Environment Variables**: Use proper environment variables in production
2. **Rate Limiting**: Implement rate limiting for OTP requests
3. **Email Service**: Consider using a dedicated email service like SendGrid or AWS SES
4. **Logging**: Add proper logging for debugging
5. **Error Handling**: Implement comprehensive error handling
6. **Security Headers**: Add security headers to your application
