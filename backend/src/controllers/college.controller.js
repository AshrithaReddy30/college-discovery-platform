import * as collegeService from '../services/college.service.js';
import { ErrorResponse } from '../middlewares/error.js';

/**
 * @desc    Get all colleges with search, filters, sorting & pagination
 * @route   GET /api/colleges
 * @access  Public
 */
export const getColleges = async (req, res, next) => {
  try {
    const data = await collegeService.queryColleges(req.query);
    res.status(200).json({
      success: true,
      data
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get details of a single college by ID or Slug
 * @route   GET /api/colleges/:identifier
 * @access  Public
 */
export const getCollege = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    let college;

    // Check if path identifier is a 24-character Mongoose ObjectId; fallback to slug
    if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
      college = await collegeService.getCollegeById(identifier);
    } else {
      college = await collegeService.getCollegeBySlug(identifier);
    }

    if (!college) {
      return next(new ErrorResponse(`No college found with identifier: ${identifier}`, 404));
    }

    res.status(200).json({
      success: true,
      data: college
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Batch retrieve multiple colleges for comparison lists
 * @route   GET /api/colleges/compare/batch
 * @access  Public
 */
export const getCollegesForComparison = async (req, res, next) => {
  try {
    const { ids } = req.query;

    if (!ids) {
      return next(new ErrorResponse('Please specify college IDs to compare (e.g. ?ids=id1,id2)', 400));
    }

    const idArray = ids.split(',');
    
    // Check that each supplied string matches Mongoose ObjectId guidelines
    const invalidIds = idArray.filter(id => !id.match(/^[0-9a-fA-F]{24}$/));
    if (invalidIds.length > 0) {
      return next(new ErrorResponse(`Invalid ID formats provided: ${invalidIds.join(', ')}`, 400));
    }

    const colleges = await collegeService.getCollegesBatch(idArray);

    res.status(200).json({
      success: true,
      count: colleges.length,
      data: colleges
    });
  } catch (err) {
    next(err);
  }
};
