const express = require('express');
const router = express.Router();
const { getAdminStats, getUsersList, createUser } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/stats', protect, authorize('admin', 'hod'), getAdminStats);
router.get('/users', protect, authorize('admin'), getUsersList);
router.post('/users', protect, authorize('admin'), createUser);

module.exports = router;
