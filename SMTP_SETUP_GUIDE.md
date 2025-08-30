# SMTP Configuration Guide

## 🔧 **SMTP Password Format**

The SMTP password should be a **Gmail App Password** with the following format:

### ✅ **Correct Format:**
```
SMTP_PASS=abcd efgh ijkl mnop
```
- **16 characters total**
- **4 groups of 4 characters**
- **Spaces between groups**
- **No quotes needed**

### ❌ **Incorrect Formats:**
```
SMTP_PASS=abcdefghijklmnop    # No spaces
SMTP_PASS="abcd efgh ijkl mnop"  # Don't use quotes
SMTP_PASS=abcd-efgh-ijkl-mnop    # Don't use hyphens
```

## 📧 **Gmail App Password Setup**

### **Step 1: Enable 2-Factor Authentication**
1. Go to your Google Account settings
2. Navigate to Security
3. Enable "2-Step Verification"

### **Step 2: Generate App Password**
1. Go to Google Account settings
2. Navigate to Security
3. Under "2-Step Verification", click "App passwords"
4. Select "Mail" as the app
5. Select "Other" as the device
6. Click "Generate"
7. Copy the 16-character password (with spaces)

### **Step 3: Configure Environment Variables**
Create a `.env` file in `backend-retrend-main` directory:

```env
# Database Configuration
MONGODB_URI=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_jwt_secret_key

# Gmail SMTP Configuration
SMTP_EMAIL=yourgmail@gmail.com
SMTP_PASS=abcd efgh ijkl mnop

# Other configurations
PORT=5000
NODE_ENV=development
```

## 🔍 **Testing SMTP Configuration**

### **Step 1: Check Backend Logs**
When you start the backend server, you should see:
```
SMTP transporter created successfully
```

### **Step 2: Test Forgot Password**
1. Start backend: `npm start`
2. Start frontend: `npm start`
3. Go to login page
4. Click "Forgot password?"
5. Enter your email
6. You should see the OTP in the success message

## 🚨 **Common Issues**

### **Issue 1: "SMTP not configured"**
- Check if `.env` file exists
- Verify SMTP_EMAIL and SMTP_PASS are set
- Ensure no quotes around the password

### **Issue 2: "Invalid SMTP_EMAIL format"**
- Make sure email is valid format
- Example: `user@gmail.com`

### **Issue 3: "SMTP_PASS should be 16 characters"**
- Gmail App Password must be exactly 16 characters
- Include spaces between groups
- Example: `abcd efgh ijkl mnop`

### **Issue 4: Authentication failed**
- Verify 2-Factor Authentication is enabled
- Regenerate App Password if needed
- Make sure you're using App Password, not regular password

## 🧪 **Development Mode**

If SMTP is not configured, the system will work in development mode:
- OTP will be shown in the success message
- No emails will be sent
- Perfect for testing

## 📝 **Example .env File**

```env
# Database
MONGODB_URI=mongodb://localhost:27017/retrend

# JWT
JWT_SECRET=my-super-secret-jwt-key

# Gmail SMTP (replace with your actual values)
SMTP_EMAIL=yourname@gmail.com
SMTP_PASS=abcd efgh ijkl mnop

# Server
PORT=5000
NODE_ENV=development
```

## ✅ **Verification Checklist**

- [ ] 2-Factor Authentication enabled on Gmail
- [ ] App Password generated (16 characters)
- [ ] `.env` file created in backend directory
- [ ] SMTP_EMAIL set correctly
- [ ] SMTP_PASS set with spaces (16 characters)
- [ ] Backend server shows "SMTP transporter created successfully"
- [ ] Forgot password feature works and shows OTP
