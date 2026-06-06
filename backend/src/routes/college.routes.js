import express from 'express';
import { getColleges, getCollegesForComparison, getCollege } from '../controllers/college.controller.js';

const router = express.Router();

router.get('/', getColleges);
router.get('/compare/batch', getCollegesForComparison);
router.get('/:identifier', getCollege);

export default router;
