const express = require('express');
const router = express.Router();
const {
  login,
  getMe,
  logout
} = require('./auth.controller');
const { protect } = require('../../middleware/auth');

router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
