import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { ErrorResponse } from '../middlewares/error.js';

// Generate JWT token for user authorization sessions
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  const expire = process.env.JWT_EXPIRE || '30d';
  
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is missing');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: expire
  });
};

/**
 * Register user service
 * @param {Object} userData - { name, email, password }
 */
export const registerUser = async (userData) => {
  const { name, email, password } = userData;

  // Check if email already registered
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ErrorResponse('Email address is already in use', 400);
  }

  try {
    // Create database entry (Password is hashed by UserSchema pre-save hook)
    const user = await User.create({
      name,
      email,
      password
    });
    const token = generateToken(user._id);
    // Return sanitised user object (exclude password)
    const userObj = user.toObject();
    delete userObj.password;
    return { user: userObj, token };
  } catch (err) {
    // Handle duplicate email error explicitly
    if (err.code === 11000) {
      throw new ErrorResponse('Email address is already in use', 400);
    }
    // Pass through any other validation errors
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors).map(val => val.message).join(', ');
      throw new ErrorResponse(message, 400);
    }
    // Fallback generic error
    throw err;
  }
};

/**
 * Login user service
 * @param {Object} credentials - { email, password }
 */
export const loginUser = async (credentials) => {
  const { email, password } = credentials;

  // Explicitly select password to run password validation check
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ErrorResponse('Invalid credentials', 401);
  }

  // Match password hashes
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new ErrorResponse('Invalid credentials', 401);
  }

  const token = generateToken(user._id);

  // Return sanitised user object
  const userObj = user.toObject();
  delete userObj.password;

  return { user: userObj, token };
};

/**
 * Fetch authenticated user detail
 * @param {string} userId
 */
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ErrorResponse('User account not found', 404);
  }
  return user;
};
