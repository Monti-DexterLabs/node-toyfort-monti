const model = require('../models/auth.model');
const bcrypt = require('bcrypt');
const e = require('cors');
const jwt = require('jsonwebtoken');
const nodemailer = require('../util/nodemail.util');
const { getUserProductWishlistCount } = require('../config/deafult.config')

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d"
  });
};

// Match user entered password to hashed password in database
async function matchPassword(dbPassword, enteredPassword) {
  const fixedHash = dbPassword.replace(/^\$2y\$/, '$2b$');
  return await bcrypt.compare(enteredPassword, fixedHash);
};

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
exports.registerUser = async (req, res) => {
  try {
    const { fName, lName, email, password, confirmPassword } = req.body;
    let { phone } = req.body;

    // Check if required fields are provided
    const errors = {};

    // Validate name
    if (!fName || fName.trim() === '' || !lName || lName.trim() === '') {
      errors.name = 'fName and lName is required';
    }
    // Validate phone
    const phoneRegex = /^[6-9]\d{9}$/;
    phone = String(phone);
    if (!phone || phone.trim() === '') {
      errors.phone = 'Phone number is required';
    } else if (phone.length > 10) {
      errors.phone = 'Phone number must be at most 10 characters';
    } else if (!phoneRegex.test(phone)) {
      errors.phone = 'Phone number must be a valid Indian number';
    }
    // Validate email
    if (!email || email.trim() === '') {
      errors.email = 'Email address is required';
    } else if (email.length > 255) {
      errors.email = 'Email must be at most 255 characters';
    }

    // Validate password
    if (!password || password.trim() === '') {
      errors.password = 'Password is required';
    } else if (password.length < 4) {
      errors.password = 'Password must be at least 4 characters';
    } else if (password.length > 255) {
      errors.password = 'Password must be at most 255 characters';
    }

    // Validate confirm_password
    if (!confirmPassword || confirmPassword.trim() === '') {
      errors.confirmPassword = 'Password confirmation is required';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match';
    }

    // Check if any errors
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        errors
      });
    }

    // Check if user already exists
    const userExists = await model.findUser(email);
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Create user
    const user = await model.createUser({
      fName,
      lName,
      email,
      hashedPassword,
      phone
    });

    const token = generateToken(user._id);
    user.jwtToken = token;
    // user.save();

    if (user) {
      res.status(201).json({
        success: true,
        data: {
          _id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          token
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Invalid user data"
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide an email and password"
      });
    }

    // Check for user
    const user = await model.findUser(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    // Check password
    const isMatch = await matchPassword(user.password, password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = generateToken(user.id);
    
    const wishlistCount = await getUserProductWishlistCount(user.id);

    req.session.user = {
      mds_ses_id: user.id,
      mds_ses_name: user.username,
      mds_ses_eamil: user.email,
      mds_ses_role_id: user.role_id,
      mds_wishlist: wishlistCount[0].wishlist_count
    };

    res.json({
      success: true,
      message: "Login successful",
      data: {
        _id: user.id,
        name: user.username,
        email: user.email,
        role: user.role_id,
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, oldPassword, newPassword, confirmPassword } = req.body;

    const errors = {};

    if (!email?.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Invalid email format';
    }

    if (!oldPassword?.trim()) {
      errors.oldPassword = 'Old password is required';
    }

    if (!newPassword?.trim()) {
      errors.newPassword = 'New password is required';
    } else if (newPassword.length < 8) {
      errors.newPassword = 'Password must be at least 8 characters long';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      errors.newPassword = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }

    if (!confirmPassword?.trim()) {
      errors.confirmPassword = 'Password confirmation is required';
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (newPassword === oldPassword) {
      errors.newPassword = 'New password must be different from old password';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        errors
      });
    }

    const user = await model.findUser(email.trim());
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isMatch = await matchPassword(user.password, oldPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid old password'
      });
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await model.updatePassword(user.id, hashedNewPassword);

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });

  } catch (error) {
    console.error('Password reset error:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while resetting password',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide an email"
      });
    }

    // Check for user
    const user = await model.findUser(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      })
    }
    // generate 6-digit otp
    const otp = Math.floor(100000 + Math.random() * 900000);
    const subject = "Password Reset Request";
    const message = `Dear ${user.username},\n\nYou have requested to reset your password. Please use the following OTP to complete the process:\n\nOTP: ${otp}\n\nIf you did not request this password reset, please ignore this email.\n\nBest regards,\nThe Team`;
    await nodemailer.sendOtpEmail(user.email, subject, user.username, message);

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
}
