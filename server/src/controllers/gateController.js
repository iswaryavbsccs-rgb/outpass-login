const { memoryStore } = require('../utils/seedData');

// @desc    Scan QR Code or Lookup Outpass by ID / Roll Number
// @route   POST /api/gate/verify
const verifyGatePass = async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ message: 'Barcode / Outpass ID / Roll number parameter is required' });
  }

  const queryStr = code.trim().toUpperCase();

  // Try to find outpass
  let outpass = memoryStore.outpasses.find(
    o =>
      o.outpassId.toUpperCase() === queryStr ||
      o.rollNumber.toUpperCase() === queryStr ||
      (o.qrCodeData && o.qrCodeData.includes(queryStr))
  );

  if (!outpass) {
    // Also check if code is raw string split by pipe
    if (code.includes('|')) {
      const parts = code.split('|');
      const targetId = parts[0];
      outpass = memoryStore.outpasses.find(o => o.outpassId.toUpperCase() === targetId.toUpperCase());
    }
  }

  if (!outpass) {
    return res.status(404).json({
      valid: false,
      message: `No active outpass found matching '${code}'`,
    });
  }

  // Check validity
  const now = new Date();
  const returnTime = new Date(outpass.expectedReturnTime);
  const isOverdue = now > returnTime && outpass.status === 'CHECKED_OUT';

  let statusFlag = 'NORMAL';
  if (isOverdue) statusFlag = 'LATE_RETURN';
  if (['REJECTED', 'CANCELLED'].includes(outpass.status)) statusFlag = 'EXPIRED_PASS';

  return res.json({
    valid: outpass.status === 'APPROVED' || outpass.status === 'CHECKED_OUT',
    outpass,
    isOverdue,
    statusFlag,
    message: outpass.status === 'APPROVED' ? 'Gate Pass Verified & Ready for Exit' : `Outpass Status: ${outpass.status}`,
  });
};

// @desc    Perform Security Check-Out or Check-In action
// @route   POST /api/gate/action
const recordGateAction = async (req, res) => {
  const { outpassId, action, remarks, gateLocation } = req.body;

  if (!outpassId || !action || !['CHECK_OUT', 'CHECK_IN'].includes(action)) {
    return res.status(400).json({ message: 'outpassId and valid action (CHECK_OUT or CHECK_IN) required' });
  }

  const outpass = memoryStore.outpasses.find(o => o.outpassId === outpassId || o._id === outpassId);

  if (!outpass) {
    return res.status(404).json({ message: 'Outpass record not found' });
  }

  const timestamp = new Date();

  let statusFlag = 'NORMAL';
  if (action === 'CHECK_IN') {
    const expected = new Date(outpass.expectedReturnTime);
    if (timestamp > expected) {
      statusFlag = 'LATE_RETURN';
    }
  }

  if (action === 'CHECK_OUT') {
    outpass.status = 'CHECKED_OUT';
    outpass.actualCheckOutTime = timestamp.toISOString();
  } else if (action === 'CHECK_IN') {
    outpass.status = 'CHECKED_IN';
    outpass.actualCheckInTime = timestamp.toISOString();
  }

  // Log to Gate Logs
  const newGateLog = {
    _id: `log-${Date.now()}`,
    outpassId: outpass.outpassId,
    studentRollNumber: outpass.rollNumber,
    studentName: outpass.studentName,
    action,
    timestamp: timestamp.toISOString(),
    securityOfficer: req.user ? req.user.name : 'S. Palanisamy (Gate 1 Guard)',
    gateLocation: gateLocation || 'Main North Gate',
    statusFlag,
    remarks: remarks || `Student ${action === 'CHECK_OUT' ? 'departed campus' : 'returned to campus'}.`,
  };

  memoryStore.gateLogs.unshift(newGateLog);

  // Send Notification
  memoryStore.notifications.unshift({
    _id: `notif-${Date.now()}`,
    recipientRole: 'student',
    recipientId: outpass.studentId,
    title: action === 'CHECK_OUT' ? 'Campus Exit Logged' : 'Campus Return Logged',
    message: `Security Gate recorded your ${action === 'CHECK_OUT' ? 'Check-Out' : 'Check-In'} at ${timestamp.toLocaleTimeString()}.`,
    type: 'INFO',
    isRead: false,
    createdAt: timestamp.toISOString(),
  });

  return res.json({
    message: `Successfully recorded ${action} for ${outpass.studentName} (${outpass.rollNumber})`,
    outpass,
    gateLog: newGateLog,
  });
};

// @desc    Get all gate transaction logs
// @route   GET /api/gate/logs
const getGateLogs = async (req, res) => {
  return res.json(memoryStore.gateLogs);
};

// @desc    Get live stats of campus gate movements
// @route   GET /api/gate/stats
const getGateStats = async (req, res) => {
  const totalCheckedOut = memoryStore.outpasses.filter(o => o.status === 'CHECKED_OUT').length;
  const approvedPendingExit = memoryStore.outpasses.filter(o => o.status === 'APPROVED').length;
  const totalCheckedInToday = memoryStore.gateLogs.filter(l => l.action === 'CHECK_IN').length;
  const lateReturns = memoryStore.gateLogs.filter(l => l.statusFlag === 'LATE_RETURN').length;

  return res.json({
    currentlyOutsideCampus: totalCheckedOut,
    approvedWaitingExit: approvedPendingExit,
    checkedInToday: totalCheckedInToday,
    lateReturnsCount: lateReturns,
  });
};

module.exports = {
  verifyGatePass,
  recordGateAction,
  getGateLogs,
  getGateStats,
};
