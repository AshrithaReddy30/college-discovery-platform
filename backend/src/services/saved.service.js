import User from '../models/User.js';
import College from '../models/College.js';
import { ErrorResponse } from '../middlewares/error.js';

/**
 * Add college identifier to user bookmarked items
 * @param {string} userId
 * @param {string} collegeId
 */
export const addBookmark = async (userId, collegeId) => {
  // Verify college exists
  const college = await College.findById(collegeId);
  if (!college) {
    throw new ErrorResponse(`No college found with ID: ${collegeId}`, 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ErrorResponse('User account not found', 404);
  }

  // Check duplicate bookmarks
  if (user.bookmarks.includes(collegeId)) {
    throw new ErrorResponse('This college is already bookmarked', 400);
  }

  user.bookmarks.push(collegeId);
  await user.save();

  return user.bookmarks;
};

/**
 * Remove college identifier from user bookmarked items
 * @param {string} userId
 * @param {string} collegeId
 */
export const removeBookmark = async (userId, collegeId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ErrorResponse('User account not found', 404);
  }

  // Validate item exists in bookmarks array
  if (!user.bookmarks.includes(collegeId)) {
    throw new ErrorResponse('This college is not bookmarked', 400);
  }

  // Filter and update array
  user.bookmarks = user.bookmarks.filter(id => id.toString() !== collegeId);
  await user.save();

  return user.bookmarks;
};

/**
 * Save custom comparison list for future viewings
 * @param {string} userId
 * @param {Object} comparisonData - { name, colleges }
 */
export const saveComparison = async (userId, comparisonData) => {
  const { name, colleges } = comparisonData;

  // Validate college IDs array format
  if (!colleges || !Array.isArray(colleges) || colleges.length === 0) {
    throw new ErrorResponse('Please specify a valid array of college IDs to save', 400);
  }

  // Verify specified colleges exist in database
  const count = await College.countDocuments({ _id: { $in: colleges } });
  if (count !== colleges.length) {
    throw new ErrorResponse('One or more of the specified college IDs do not exist', 400);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ErrorResponse('User account not found', 404);
  }

  user.savedComparisons.push({ name, colleges });
  await user.save();

  return user.savedComparisons;
};

/**
 * Delete a custom comparison list by ID
 * @param {string} userId
 * @param {string} comparisonId
 */
export const deleteComparison = async (userId, comparisonId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ErrorResponse('User account not found', 404);
  }

  // Check target comparison list exists in collection
  const exists = user.savedComparisons.some(
    comp => comp._id.toString() === comparisonId
  );

  if (!exists) {
    throw new ErrorResponse(`No custom comparison list found with ID: ${comparisonId}`, 404);
  }

  // Filter comparison item out of array
  user.savedComparisons = user.savedComparisons.filter(
    comp => comp._id.toString() !== comparisonId
  );
  await user.save();

  return user.savedComparisons;
};

/**
 * Retrieve user profile bookmarks and saved comparison metadata
 * @param {string} userId
 */
export const getSavedData = async (userId) => {
  const user = await User.findById(userId)
    .populate('bookmarks')
    .populate('savedComparisons.colleges');

  if (!user) {
    throw new ErrorResponse('User account not found', 404);
  }

  return {
    bookmarks: user.bookmarks,
    savedComparisons: user.savedComparisons
  };
};
