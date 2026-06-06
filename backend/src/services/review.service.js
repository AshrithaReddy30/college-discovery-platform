import Review from '../models/Review.js';
import College from '../models/College.js';
import { ErrorResponse } from '../middlewares/error.js';

/**
 * Fetch all reviews belonging to a specific college
 * @param {string} collegeId
 */
export const getReviewsByCollegeId = async (collegeId) => {
  // Validate that college exists
  const collegeExists = await College.findById(collegeId);
  if (!collegeExists) {
    throw new ErrorResponse(`No college found with ID: ${collegeId}`, 404);
  }

  // Retrieve matching reviews list, populating the author's public name details
  return await Review.find({ college: collegeId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
};

/**
 * Persist new review in database
 * @param {Object} reviewData - { userId, collegeId, rating, title, content }
 */
export const createCollegeReview = async (reviewData) => {
  const { userId, collegeId, rating, title, content } = reviewData;

  // 1. Verify target college exists
  const collegeExists = await College.findById(collegeId);
  if (!collegeExists) {
    throw new ErrorResponse(`No college found with ID: ${collegeId}`, 404);
  }

  // 2. Prevent duplicate reviews by the same user on the same college
  const alreadyReviewed = await Review.findOne({
    college: collegeId,
    user: userId
  });
  
  if (alreadyReviewed) {
    throw new ErrorResponse('You have already submitted a review for this college', 400);
  }

  // 3. Create review (This will fire the Mongoose post-save hook to update college ratings/counts)
  const review = await Review.create({
    user: userId,
    college: collegeId,
    rating: Number(rating),
    title,
    content
  });

  return review;
};
