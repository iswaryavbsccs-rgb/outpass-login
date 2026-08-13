const express = require('express');
const router = express.Router();
const { loginUser, getUserProfile, getDemoUsers } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.get('/demo-users', getDemoUsers);

module.exports = router;
