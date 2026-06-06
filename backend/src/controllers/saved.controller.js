import * as savedService from '../services/saved.service.js';
import Joi from 'joi';
import { ErrorResponse } from '../middlewares/error.js';

// Validation Schema for saving comparisons
const saveComparisonSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'Comparison name cannot be blank',
    'string.min': 'Comparison name must be at least 2 characters long',
    'any.required': 'Comparison name is a required field'
  }),
  colleges: Joi.array().items(Joi.string().regex(/^[0-9a-fA-F]{24}$/)).min(1).max(3).required().messages({
    'array.min': 'Select at least 1 college to compare',
    'array.max': 'You can save a maximum of 3 colleges in a comparison list',
    'string.pattern.base': 'Invalid college ID format provided in list',
    'any.required': 'Colleges array is a required field'
  })
});

/**
 * @desc    Bookmark a college
 * @route   POST /api/saved/bookmarks/:collegeId
 * @access  Private
 */
export const addBookmark = async (req, res, next) => {
  try {
    const { collegeId } = req.params;

    if (!collegeId.match(/^[0-9a-fA-F]{24}$/)) {
      return next(new ErrorResponse('Invalid college ID format', 400));
    }

    const bookmarks = await savedService.addBookmark(req.user._id, collegeId);

    res.status(200).json({
      success: true,
      message: 'College bookmarked successfully',
      data: bookmarks
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Remove college from bookmarks
 * @route   DELETE /api/saved/bookmarks/:collegeId
 * @access  Private
 */
export const removeBookmark = async (req, res, next) => {
  try {
    const { collegeId } = req.params;

    if (!collegeId.match(/^[0-9a-fA-F]{24}$/)) {
      return next(new ErrorResponse('Invalid college ID format', 400));
    }

    const bookmarks = await savedService.removeBookmark(req.user._id, collegeId);

    res.status(200).json({
      success: true,
      message: 'College removed from bookmarked list',
      data: bookmarks
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Save a comparison setup
 * @route   POST /api/saved/comparisons
 * @access  Private
 */
export const saveComparison = async (req, res, next) => {
  try {
    const { error } = saveComparisonSchema.validate(req.body);
    if (error) {
      return next(new ErrorResponse(error.details[0].message, 400));
    }

    const comparisons = await savedService.saveComparison(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Comparison setup saved successfully',
      data: comparisons
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a saved comparison list
 * @route   DELETE /api/saved/comparisons/:comparisonId
 * @access  Private
 */
export const deleteComparison = async (req, res, next) => {
  try {
    const { comparisonId } = req.params;

    if (!comparisonId.match(/^[0-9a-fA-F]{24}$/)) {
      return next(new ErrorResponse('Invalid comparison ID format', 400));
    }

    const comparisons = await savedService.deleteComparison(req.user._id, comparisonId);

    res.status(200).json({
      success: true,
      message: 'Comparison list deleted successfully',
      data: comparisons
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Retrieve user's bookmarks and comparisons
 * @route   GET /api/saved
 * @access  Private
 */
export const getSavedData = async (req, res, next) => {
  try {
    const savedData = await savedService.getSavedData(req.user._id);

    res.status(200).json({
      success: true,
      data: savedData
    });
  } catch (err) {
    next(err);
  }
};
