import express from 'express';
import { getReviews, addReview } from '../controllers/review.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.get('/college/:collegeId', getReviews);
router.post('/college/:collegeId', protect, addReview);

export default router;
