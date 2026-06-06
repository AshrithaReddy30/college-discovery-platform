import express from 'express';
import {
  addBookmark,
  removeBookmark,
  saveComparison,
  deleteComparison,
  getSavedData
} from '../controllers/saved.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

// Apply JWT verification middleware to all endpoints in this router
router.use(protect);

router.get('/', getSavedData);
router.post('/bookmarks/:collegeId', addBookmark);
router.delete('/bookmarks/:collegeId', removeBookmark);
router.post('/comparisons', saveComparison);
router.delete('/comparisons/:comparisonId', deleteComparison);

export default router;
