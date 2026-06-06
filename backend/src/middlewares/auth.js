import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ErrorResponse } from './error.js';

// Route protection middleware to authenticate users via JWT
export const protect = async (req, res, next) => {
  let token;

  // Read Bearer token from authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Ensure token exists
  if (!token) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  try {
    // Verify token validity
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch matching user from database
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new ErrorResponse('User account no longer exists', 401));
    }

    // Attach active user payload to req object
    req.user = user;
    next();
  } catch (err) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }
};
