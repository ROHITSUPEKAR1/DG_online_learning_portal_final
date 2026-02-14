const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const { 
  getStudentDashboard, 
  getAdminDashboard 
} = require('./dashboard.controller');

// Protected routes
router.get('/student', protect, authorize('student'), getStudentDashboard);
router.get('/admin', protect, authorize('admin'), getAdminDashboard);

module.exports = router;
