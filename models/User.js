const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, "Please provide an Email!"],
    unique: [true, "Email Exist"],
  },
  password: {
    type: String,
    unique: false,
  },
  name: {
    type: String,
    unique: false,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  picture: {
    type: String,
  },
  phonenumber: {
    type: String,
  },
  resetOtp: {
    type: String,
    default: null,
  },
  resetOtpExpiry: {
    type: Date,
    default: null,
  },
  welcomeEmailSent: {
    type: Boolean,
    default: false,
  },
  lastLoginAt: {
    type: Date,
    default: null,
  },
});
const User = mongoose.model("User", UserSchema);

module.exports = User;
