const express = require('express');
const router = express.Router();
const {
  createOutpass,
  getOutpasses,
  getOutpassById,
  tutorReviewOutpass,
  hodReviewOutpass,
  principalReviewOutpass,
  wardenReviewOutpass,
  cancelOutpass,
} = require('../controllers/outpassController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, createOutpass)
  .get(protect, getOutpasses);

router.get('/:id', protect, getOutpassById);

// Role Protected Review Endpoints
router.put('/:id/tutor-review', protect, authorize('tutor', 'hod', 'admin'), tutorReviewOutpass);
router.put('/:id/hod-review', protect, authorize('hod', 'principal', 'admin'), hodReviewOutpass);
router.put('/:id/principal-review', protect, authorize('principal', 'admin'), principalReviewOutpass);
router.put('/:id/warden-review', protect, authorize('warden', 'admin'), wardenReviewOutpass);
router.put('/:id/cancel', protect, cancelOutpass);

module.exports = router;
