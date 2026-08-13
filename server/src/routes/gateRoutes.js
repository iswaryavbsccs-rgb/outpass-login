const express = require('express');
const router = express.Router();
const {
  verifyGatePass,
  recordGateAction,
  getGateLogs,
  getGateStats,
} = require('../controllers/gateController');
const { protect } = require('../middleware/authMiddleware');

router.post('/verify', protect, verifyGatePass);
router.post('/action', protect, recordGateAction);
router.get('/logs', protect, getGateLogs);
router.get('/stats', protect, getGateStats);

module.exports = router;
