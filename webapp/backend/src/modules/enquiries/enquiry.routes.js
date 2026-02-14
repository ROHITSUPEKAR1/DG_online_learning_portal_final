const express = require('express');
const { protect, authorize } = require('../../middleware/auth');
const {
  createEnquiry,
  getEnquiriesForAdmin,
  respondToEnquiry,
} = require('./enquiry.controller');

const router = express.Router();

router.post('/', protect, authorize('student'), createEnquiry);
router.get('/admin', protect, authorize('admin'), getEnquiriesForAdmin);
router.post('/admin/:id/respond', protect, authorize('admin'), respondToEnquiry);

module.exports = router;
