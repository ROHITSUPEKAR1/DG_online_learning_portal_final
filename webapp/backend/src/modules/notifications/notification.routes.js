const express = require('express');
const { protect } = require('../../middleware/auth');
const { getMyNotifications, markNotificationRead } = require('./notification.controller');

const router = express.Router();

router.get('/', protect, getMyNotifications);
router.patch('/:id/read', protect, markNotificationRead);

module.exports = router;
