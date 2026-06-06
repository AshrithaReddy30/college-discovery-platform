import * as reviewService from '../services/review.service.js';
import Joi from 'joi';
import { ErrorResponse } from '../middlewares/error.js';

// Validation Schema for review submissions
const createReviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required().messages({
    'number.base': 'Rating rating must be a valid number',
    'number.min': 'Rating must be at least 1 star',
    'number.max': 'Rating cannot exceed 5 stars',
    'any.required': 'Rating is a required field'
  }),
  title: Joi.string().trim().max(100).required().messages({
    'string.empty': 'Review title cannot be blank',
    'string.max': 'Review title cannot exceed 100 characters',
    'any.required': 'Review title is a required field'
  }),
  content: Joi.string().trim().min(10).required().messages({
    'string.empty': 'Review details content cannot be blank',
    'string.min': 'Review detail content must be at least 10 characters long',
    'any.required': 'Review detail content is a required field'
  })
});

/**
 * @desc    Get reviews for a specific college
 * @route   GET /api/reviews/college/:collegeId
 * @access  Public
 */
export const getReviews = async (req, res, next) => {
  try {
    const { collegeId } = req.params;
    
    // Check if collegeId matches standard 24-character ObjectId guidelines
    if (!collegeId.match(/^[0-9a-fA-F]{24}$/)) {
      return next(new ErrorResponse('Invalid college ID format', 400));
    }

    const reviews = await reviewService.getReviewsByCollegeId(collegeId);

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Submit review for a college
 * @route   POST /api/reviews/college/:collegeId
 * @access  Private (JWT Protected)
 */
export const addReview = async (req, res, next) => {
  try {
    const { collegeId } = req.params;

    // Validate collegeId ObjectId structure
    if (!collegeId.match(/^[0-9a-fA-F]{24}$/)) {
      return next(new ErrorResponse('Invalid college ID format', 400));
    }

    // Run inputs check
    const { error } = createReviewSchema.validate(req.body);
    if (error) {
      return next(new ErrorResponse(error.details[0].message, 400));
    }

    // Call service to write review (Triggers rating calculations auto-updates)
    const review = await reviewService.createCollegeReview({
      userId: req.user._id,
      collegeId,
      rating: req.body.rating,
      title: req.body.title,
      content: req.body.content
    });

    res.status(201).json({
      success: true,
      message: 'Review published successfully',
      data: review
    });
  } catch (err) {
    next(err);
  }
};
