import College from '../models/College.js';

/**
 * Search and filter colleges with pagination & sorting parameters
 * @param {Object} queryParams - Request queries
 */
export const queryColleges = async (queryParams) => {
  const {
    search,
    city,
    state,
    feesMin,
    feesMax,
    rating,
    course,
    sortBy,
    page = 1,
    limit = 10
  } = queryParams;

  // Construct MongoDB filter object
  const query = {};

  // 1. Text Search (Weighted on College Name, City, State, Description)
  if (search) {
    query.$text = { $search: search };
  }

  // 2. City Filter (Case-insensitive regex matching)
  if (city) {
    query['location.city'] = { $regex: new RegExp(city, 'i') };
  }

  // 3. State Filter (Case-insensitive regex matching)
  if (state) {
    query['location.state'] = { $regex: new RegExp(state, 'i') };
  }

  // 4. Annual Fees Range Filter (Checks if at least one course falls in range)
  if (feesMin || feesMax) {
    query['courses.annualFees'] = {};
    if (feesMin) {
      query['courses.annualFees'].$gte = Number(feesMin);
    }
    if (feesMax) {
      query['courses.annualFees'].$lte = Number(feesMax);
    }
  }

  // 5. Aggregated Rating Filter (Greater than or equal to)
  if (rating) {
    query.rating = { $gte: Number(rating) };
  }

  // 6. Course Name Filter (Case-insensitive regex matching)
  if (course) {
    query['courses.name'] = { $regex: new RegExp(course, 'i') };
  }

  // Construct Sorting Configuration
  let sortOption = {};
  if (sortBy) {
    if (sortBy === 'feesAsc' || sortBy === 'fees-low') {
      // Sorts ascending by lowest course fee in array
      sortOption = { 'courses.annualFees': 1 };
    } else if (sortBy === 'feesDesc' || sortBy === 'fees-high') {
      sortOption = { 'courses.annualFees': -1 };
    } else if (sortBy === 'ratingDesc' || sortBy === 'rating-high') {
      sortOption = { rating: -1 };
    } else if (sortBy === 'placementDesc' || sortBy === 'placement-high') {
      // Sort by average package placement offered in LPA
      sortOption = { 'placements.averagePackage': -1 };
    } else if (sortBy === 'nameAsc') {
      sortOption = { name: 1 };
    } else if (search) {
      // Default for text search: sort by meta textScore weight
      sortOption = { score: { $meta: 'textScore' } };
    }
  } else if (search) {
    sortOption = { score: { $meta: 'textScore' } };
  } else {
    // Default fallback order (latest entries first)
    sortOption = { createdAt: -1 };
  }

  // Pagination parameters
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));
  const skip = (pageNum - 1) * limitNum;

  // Build database query
  let dbQuery = College.find(query);

  // If text search, append score project sorting metadata
  if (search) {
    dbQuery = dbQuery.select({ score: { $meta: 'textScore' } });
  }

  // Execute database lookup
  const colleges = await dbQuery
    .sort(sortOption)
    .skip(skip)
    .limit(limitNum);

  const total = await College.countDocuments(query);
  const pages = Math.ceil(total / limitNum);

  return {
    colleges,
    total,
    page: pageNum,
    pages
  };
};

/**
 * Retrieve a college document by database ObjectId
 * @param {string} id
 */
export const getCollegeById = async (id) => {
  return await College.findById(id);
};

/**
 * Retrieve a college document by unique Slug parameter
 * @param {string} slug
 */
export const getCollegeBySlug = async (slug) => {
  return await College.findOne({ slug });
};

/**
 * Batch retrieve multiple colleges for comparison page lists
 * @param {Array<string>} ids
 */
export const getCollegesBatch = async (ids) => {
  return await College.find({ _id: { $in: ids } });
};
