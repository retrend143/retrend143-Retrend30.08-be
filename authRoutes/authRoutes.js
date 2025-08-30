const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import the User model here
const { sendOtpEmail, sendWelcomeEmail } = require('../emailConfig');

const app = express();
const auth = require("../middleware/auth");

app.get('/api/check-status', (req, res) => {
  const isBackendOnline = true;

  if (isBackendOnline) {
    res.json({ status: 'online' });
  } else {
    res.json({ status: 'offline' });
  }
});

// Test route for forgot password
app.get('/test-forgot-password', (req, res) => {
  res.json({ message: 'Forgot password route is working!' });
});

// Test route for welcome email
app.post('/test-welcome-email', async (req, res) => {
  try {
    const { email, name } = req.body;
    
    if (!email) {
      return res.status(400).json({
        message: "Email is required"
      });
    }

    const emailResult = await sendWelcomeEmail(email, name || 'Test User');
    
    if (emailResult.success) {
      res.status(200).json({
        message: "Welcome email sent successfully",
        messageId: emailResult.messageId
      });
    } else {
      res.status(500).json({
        message: "Failed to send welcome email",
        error: emailResult.error,
        developmentMode: emailResult.developmentMode
      });
    }
  } catch (error) {
    console.error('Test welcome email error:', error);
    res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
});

app.get("/auth-endpoint", auth, (request, response) => {
  response.json({ isAuthenticated: true });
});

app.post("/register", async (request, response) => {
    try {
      // check if user exists first
      const foundUser = await User.findOne({ email: request.body.email });
      
      if (foundUser) {
        // check if user already exists
        return response.status(409).json({
          message: "User already exists",
        });
      }

      // hash the password
      const hashedPassword = await bcrypt.hash(request.body.password, 10);
      
      // create a new user instance and collect the data
      const newUser = new User({
        email: request.body.email,
        name: request.body.name,
        password: hashedPassword,
        welcomeEmailSent: false, // Will be set to true after sending welcome email
        lastLoginAt: new Date(),
      });

      // save the new user
      const result = await newUser.save();

      // Send welcome email to new user
      try {
        const emailResult = await sendWelcomeEmail(newUser.email, newUser.name);
        if (emailResult.success) {
          // Mark welcome email as sent
          newUser.welcomeEmailSent = true;
          await newUser.save();
          console.log('Welcome email sent successfully to new user:', newUser.email);
        } else {
          console.log('Failed to send welcome email to new user:', newUser.email, emailResult.error);
        }
      } catch (emailError) {
        console.error('Error sending welcome email to new user:', emailError);
        // Don't fail the registration if email fails
      }

      // return success if the new user is added to the database successfully
      response.status(201).send({
        message: "User Created Successfully",
        result,
      });
    } catch (error) {
      console.error('Registration error:', error);
      response.status(500).send({
        message: "Error creating user",
        error: error.message,
      });
    }
  });
  
  // login endpoint
  app.post("/login", async (request, response) => {
    try {
      // check if email exists
      const user = await User.findOne({ email: request.body.email });
      
      if (!user) {
        return response.status(404).send({
          message: "Email not found",
        });
      }

      // compare the password entered and the hashed password found
      const passwordCheck = await bcrypt.compare(request.body.password, user.password);
      
      // check if password matches
      if (!passwordCheck) {
        return response.status(400).send({
          message: "Passwords does not match",
        });
      }

      // Update last login time
      user.lastLoginAt = new Date();
      await user.save();

      // Send welcome email if it hasn't been sent before
      if (!user.welcomeEmailSent) {
        try {
          const emailResult = await sendWelcomeEmail(user.email, user.name);
          if (emailResult.success) {
            // Mark welcome email as sent
            user.welcomeEmailSent = true;
            await user.save();
            console.log('Welcome email sent successfully to:', user.email);
          } else {
            console.log('Failed to send welcome email to:', user.email, emailResult.error);
          }
        } catch (emailError) {
          console.error('Error sending welcome email:', emailError);
          // Don't fail the login if email fails
        }
      }

      // create JWT token
      const token = jwt.sign(
        {
          userId: user._id,
          userEmail: user.email,
        },
        "RANDOM-TOKEN",
        { expiresIn: "24h" }
      );

      // return success response
      response.status(200).send({
        message: "Login Successful",
        email: user.email,
        token,
        name: user.name,
        picture: user.picture,
        phone: user.phonenumber,
      });
    } catch (error) {
      console.error('Login error:', error);
      response.status(500).send({
        message: "Internal server error",
        error: error.message,
      });
    }
  });

// Forgot Password Route
app.post("/auth/forgot-password", async (request, response) => {
  try {
    const { email } = request.body;

    if (!email) {
      return response.status(400).json({
        message: "Email is required"
      });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return response.status(404).json({
        message: "User not found with this email"
      });
    }

    // Generate 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    
    // Set OTP expiry (5 minutes from now)
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    // Save OTP and expiry to database
    user.resetOtp = otp;
    user.resetOtpExpiry = otpExpiry;
    await user.save();

    // Check if SMTP configuration is available
    if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASS) {
      console.log('SMTP configuration missing. For development, returning OTP in response.');
      return response.status(200).json({
        message: "OTP generated successfully (SMTP not configured)",
        email: email,
        otp: otp, // Only for development/testing
        note: "In production, this OTP would be sent via email"
      });
    }

    // Send OTP email
    const emailResult = await sendOtpEmail(email, otp);
    
    if (!emailResult.success) {
      // Check if it's development mode (SMTP not configured)
      if (emailResult.developmentMode) {
        return response.status(200).json({
          message: "OTP generated successfully (Development mode - SMTP not configured)",
          email: email,
          otp: emailResult.otp,
          note: "In production, this OTP would be sent via email"
        });
      }
      
      return response.status(500).json({
        message: "Failed to send OTP email",
        error: emailResult.error
      });
    }

    response.status(200).json({
      message: "OTP sent successfully to your email",
      email: email
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    response.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
});

// Verify OTP Route
app.post("/auth/verify-otp", async (request, response) => {
  try {
    const { email, otp } = request.body;

    if (!email || !otp) {
      return response.status(400).json({
        message: "Email and OTP are required"
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return response.status(404).json({
        message: "User not found"
      });
    }

    // Check if OTP exists and is not expired
    if (!user.resetOtp || !user.resetOtpExpiry) {
      return response.status(400).json({
        message: "No OTP found or OTP has expired"
      });
    }

    // Check if OTP is expired
    if (new Date() > user.resetOtpExpiry) {
      // Clear expired OTP
      user.resetOtp = null;
      user.resetOtpExpiry = null;
      await user.save();
      
      return response.status(400).json({
        message: "OTP has expired. Please request a new one"
      });
    }

    // Verify OTP
    if (user.resetOtp !== otp) {
      return response.status(400).json({
        message: "Invalid OTP"
      });
    }

    response.status(200).json({
      message: "OTP verified successfully",
      email: email
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    response.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
});

// Reset Password Route
app.post("/auth/reset-password", async (request, response) => {
  try {
    const { email, otp, newPassword } = request.body;

    if (!email || !otp || !newPassword) {
      return response.status(400).json({
        message: "Email, OTP, and new password are required"
      });
    }

    // Validate password strength
    if (newPassword.length < 6) {
      return response.status(400).json({
        message: "Password must be at least 6 characters long"
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return response.status(404).json({
        message: "User not found"
      });
    }

    // Check if OTP exists and is not expired
    if (!user.resetOtp || !user.resetOtpExpiry) {
      return response.status(400).json({
        message: "No OTP found or OTP has expired"
      });
    }

    // Check if OTP is expired
    if (new Date() > user.resetOtpExpiry) {
      // Clear expired OTP
      user.resetOtp = null;
      user.resetOtpExpiry = null;
      await user.save();
      
      return response.status(400).json({
        message: "OTP has expired. Please request a new one"
      });
    }

    // Verify OTP
    if (user.resetOtp !== otp) {
      return response.status(400).json({
        message: "Invalid OTP"
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear OTP fields
    user.password = hashedPassword;
    user.resetOtp = null;
    user.resetOtpExpiry = null;
    await user.save();

    response.status(200).json({
      message: "Password reset successfully"
    });

  } catch (error) {
    console.error('Reset password error:', error);
    response.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
});

module.exports = app;
