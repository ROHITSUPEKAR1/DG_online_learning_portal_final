const express = require('express');
const { protect, authorize } = require('../../middleware/auth');
const { assignCourseToStudent } = require('./enrollment.controller');

const router = express.Router();

router.post('/', protect, authorize('admin'), assignCourseToStudent);

module.exports = router;
