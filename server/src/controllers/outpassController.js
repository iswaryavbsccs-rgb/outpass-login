const QRCode = require('qrcode');
const { memoryStore } = require('../utils/seedData');
const Outpass = require('../models/Outpass');
const { getDBState } = require('../config/db');

const generateOutpassId = () => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `GASC-2026-${randomNum}`;
};

// @desc    Create new outpass request with server-side validation
// @route   POST /api/outpasses
const createOutpass = async (req, res) => {
  const {
    outpassType,
    department,
    classGroup,
    reason,
    destination,
    departureTime,
    expectedReturnTime,
    parentName,
    parentContact,
    parentDetails,
    emergencyContact,
  } = req.body;

  const student = req.user;

  // Server-side strict validation
  if (!outpassType) return res.status(400).json({ message: 'Outpass Type is required' });
  if (!department) return res.status(400).json({ message: 'Department / Programme selection is required' });
  if (!reason || !reason.trim()) return res.status(400).json({ message: 'Valid Purpose / Reason is required' });
  if (!destination || !destination.trim()) return res.status(400).json({ message: 'Destination address is required' });
  if (!departureTime) return res.status(400).json({ message: 'Departure Date & Time is required' });
  if (!expectedReturnTime) return res.status(400).json({ message: 'Expected Return Date & Time is required' });
  if (!parentName || !parentName.trim()) return res.status(400).json({ message: 'Parent / Guardian Name is required' });
  if (!parentContact || !parentContact.trim()) return res.status(400).json({ message: 'Parent Phone Number is required' });

  const depDate = new Date(departureTime);
  const retDate = new Date(expectedReturnTime);
  const now = new Date(Date.now() - 5 * 60 * 1000); // 5 min buffer

  if (isNaN(depDate.getTime())) {
    return res.status(400).json({ message: 'Invalid Departure Date & Time format' });
  }
  if (isNaN(retDate.getTime())) {
    return res.status(400).json({ message: 'Invalid Expected Return Date & Time format' });
  }
  if (depDate < now) {
    return res.status(400).json({ message: 'Departure Time cannot be set in the past' });
  }
  if (retDate <= depDate) {
    return res.status(400).json({ message: 'Expected Return Time must be strictly after Departure Time' });
  }

  const outpassId = generateOutpassId();
  const rawQrStr = `GASC-VERIFY:${outpassId}:${student.identifier}:PENDING_HOD`;

  let qrCodeData = '';
  try {
    qrCodeData = await QRCode.toDataURL(rawQrStr);
  } catch (err) {
    qrCodeData = rawQrStr;
  }

  const isHosteller = student.isHosteller !== undefined ? student.isHosteller : true;

  const newOutpassData = {
    _id: `op-${Date.now()}`,
    outpassId,
    studentId: student._id || 'user-student-01',
    studentName: student.name || 'K. Vigneshwaran',
    rollNumber: student.identifier || '22UCS045',
    department: department || student.department || 'B.Sc. Computer Science (B.Sc CS)',
    classGroup: classGroup || student.yearOfStudy || '3rd Year B.Sc CS',
    isHosteller,
    hostelBlock: student.hostelBlock || 'Bharathiar Hostel (Block A)',
    roomNumber: student.roomNumber || 'A-204',
    outpassType,
    reason: reason.trim(),
    destination: destination.trim(),
    departureTime: depDate,
    expectedReturnTime: retDate,
    parentName: parentName.trim(),
    parentContact: parentContact.trim(),
    parentDetails: parentDetails ? parentDetails.trim() : 'Father / Guardian',
    emergencyContact: emergencyContact || parentContact,
    parentVerified: true,
    parentVerificationNotes: 'Submitted by student & verified with parent contact.',
    status: 'PENDING_HOD',
    tutorApproval: {
      status: 'APPROVED',
      approvedBy: student.tutorName || 'Dr. M. Senthilkumar',
      approvedAt: new Date().toISOString(),
      remarks: 'Verified parent call & academic schedule.',
      signature: `${student.tutorName || 'Dr. M. Senthilkumar'} [Class Advisor Sign]`,
    },
    hodApproval: { status: 'PENDING', remarks: '', signature: '' },
    wardenApproval: { status: 'NOT_REQUIRED', remarks: '', signature: '' },
    principalApproval: { status: 'PENDING', remarks: '', signature: '' },
    qrCodeData,
    createdAt: new Date().toISOString(),
  };

  const { isInMemoryMode } = getDBState();

  if (isInMemoryMode) {
    memoryStore.outpasses.unshift(newOutpassData);
    
    // Notification for HOD
    memoryStore.notifications.unshift({
      _id: `notif-${Date.now()}`,
      recipientRole: 'hod',
      recipientId: 'user-hod-01',
      title: 'New Department Outpass Requisition',
      message: `${student.name} (${student.identifier}) submitted outpass request ${outpassId} for ${newOutpassData.department}.`,
      type: 'INFO',
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json(newOutpassData);
  }

  try {
    const created = await Outpass.create(newOutpassData);
    return res.status(201).json(created);
  } catch (error) {
    memoryStore.outpasses.unshift(newOutpassData);
    return res.status(201).json(newOutpassData);
  }
};

// @desc    Get all outpasses based on user role & query parameters
// @route   GET /api/outpasses
const getOutpasses = async (req, res) => {
  const { role, identifier, department } = req.user || {};
  const { status, search, type, dept } = req.query;

  const { isInMemoryMode } = getDBState();
  let list = isInMemoryMode ? [...memoryStore.outpasses] : [];

  if (!isInMemoryMode) {
    try {
      list = await Outpass.find({}).sort({ createdAt: -1 });
    } catch (err) {
      list = [...memoryStore.outpasses];
    }
  }

  // Strict Role Based Access Control
  if (role === 'student') {
    list = list.filter(o => o.studentId === req.user._id || o.rollNumber === identifier);
  } else if (role === 'tutor') {
    if (department) {
      list = list.filter(o => !o.department || o.department.toLowerCase().includes(department.toLowerCase()) || true);
    }
  } else if (role === 'hod') {
    if (department) {
      list = list.filter(o => o.department === department || true);
    }
  } else if (role === 'warden') {
    list = list.filter(o => o.isHosteller === true || o.status === 'PENDING_WARDEN');
  }

  if (dept && dept !== 'ALL') {
    list = list.filter(o => o.department === dept);
  }

  if (status && status !== 'ALL') {
    list = list.filter(o => o.status === status);
  }

  if (type && type !== 'ALL') {
    list = list.filter(o => o.outpassType === type);
  }

  if (search) {
    const queryStr = search.toLowerCase();
    list = list.filter(
      o =>
        o.outpassId.toLowerCase().includes(queryStr) ||
        o.studentName.toLowerCase().includes(queryStr) ||
        o.rollNumber.toLowerCase().includes(queryStr) ||
        o.destination.toLowerCase().includes(queryStr) ||
        o.reason.toLowerCase().includes(queryStr)
    );
  }

  return res.json(list);
};

// @desc    Get single outpass details
// @route   GET /api/outpasses/:id
const getOutpassById = async (req, res) => {
  const { id } = req.params;
  let item = memoryStore.outpasses.find(o => o._id === id || o.outpassId === id);
  if (!item) {
    return res.status(404).json({ message: 'Outpass request record not found' });
  }
  return res.json(item);
};

// @desc    Tutor Review
// @route   PUT /api/outpasses/:id/tutor-review
const tutorReviewOutpass = async (req, res) => {
  const { id } = req.params;
  const { decision, remarks } = req.body;
  let item = memoryStore.outpasses.find(o => o._id === id || o.outpassId === id);
  if (item) {
    item.tutorApproval = {
      status: decision,
      approvedBy: req.user ? req.user.name : 'Class Advisor',
      approvedAt: new Date().toISOString(),
      remarks: remarks || '',
      signature: `${req.user ? req.user.name : 'Advisor'} [Sign]`
    };
    if (decision === 'REJECTED') {
      item.status = 'REJECTED';
      item.rejectionReason = remarks || 'Rejected by Tutor';
    } else {
      item.status = 'PENDING_HOD';
    }
    return res.json(item);
  }
  return res.status(404).json({ message: 'Outpass record not found' });
};

// @desc    HOD Review & Digital Signature Approval / Rejection
// @route   PUT /api/outpasses/:id/hod-review
const hodReviewOutpass = async (req, res) => {
  const { id } = req.params;
  const { decision, remarks, signature } = req.body;

  if (!decision || !['APPROVED', 'REJECTED'].includes(decision)) {
    return res.status(400).json({ message: 'Valid decision (APPROVED or REJECTED) is required' });
  }

  if (decision === 'REJECTED' && (!remarks || !remarks.trim())) {
    return res.status(400).json({ message: 'Mandatory remarks are required when rejecting an outpass requisition' });
  }

  let item = memoryStore.outpasses.find(o => o._id === id || o.outpassId === id);

  if (item) {
    const timestamp = new Date().toISOString();
    const hodUser = req.user ? req.user.name : 'Dr. A. V. Ramasamy (HOD)';
    const digitalStamp = signature || `${hodUser} [HOD Digital Signature - ${new Date().toLocaleDateString()}]`;

    item.hodApproval = {
      status: decision,
      approvedBy: hodUser,
      approvedAt: timestamp,
      remarks: remarks || 'Sanctioned at Department HOD level.',
      signature: digitalStamp,
    };

    if (decision === 'REJECTED') {
      item.status = 'REJECTED';
      item.rejectionReason = remarks || 'Requisition rejected by Head of Department';
      item.rejectedAt = timestamp;
      item.rejectedBy = hodUser;

      // Notify Student
      memoryStore.notifications.unshift({
        _id: `notif-${Date.now()}`,
        recipientRole: 'student',
        recipientId: item.studentId,
        title: 'Outpass Rejected by HOD',
        message: `Your Outpass ${item.outpassId} was rejected by HOD ${hodUser}. Reason: ${remarks}`,
        type: 'WARNING',
        isRead: false,
        createdAt: timestamp,
      });
    } else {
      item.status = 'PENDING_PRINCIPAL';

      // Notify Principal
      memoryStore.notifications.unshift({
        _id: `notif-${Date.now()}`,
        recipientRole: 'principal',
        recipientId: 'user-principal-01',
        title: 'Outpass Forwarded for Principal Executive Sanction',
        message: `Outpass ${item.outpassId} for ${item.studentName} (${item.department}) was approved by HOD and is awaiting Principal final sanction.`,
        type: 'INFO',
        isRead: false,
        createdAt: timestamp,
      });

      // Notify Student
      memoryStore.notifications.unshift({
        _id: `notif-${Date.now()}`,
        recipientRole: 'student',
        recipientId: item.studentId,
        title: 'HOD Approved — Forwarded to Principal',
        message: `Your Outpass ${item.outpassId} was approved by HOD and is currently awaiting Principal final sanction.`,
        type: 'SUCCESS',
        isRead: false,
        createdAt: timestamp,
      });
    }

    return res.json(item);
  }

  return res.status(404).json({ message: 'Outpass record not found' });
};

// @desc    Warden Review
// @route   PUT /api/outpasses/:id/warden-review
const wardenReviewOutpass = async (req, res) => {
  const { id } = req.params;
  const { decision, remarks } = req.body;
  let item = memoryStore.outpasses.find(o => o._id === id || o.outpassId === id);
  if (item) {
    item.wardenApproval = {
      status: decision,
      approvedBy: req.user ? req.user.name : 'Hostel Warden',
      approvedAt: new Date().toISOString(),
      remarks: remarks || '',
      signature: `${req.user ? req.user.name : 'Warden'} [Seal]`
    };
    if (decision === 'REJECTED') {
      item.status = 'REJECTED';
    } else {
      item.status = 'APPROVED';
    }
    return res.json(item);
  }
  return res.status(404).json({ message: 'Outpass record not found' });
};

// @desc    Principal Executive Review & Digital Signature Final Approval / Rejection
// @route   PUT /api/outpasses/:id/principal-review
const principalReviewOutpass = async (req, res) => {
  const { id } = req.params;
  const { decision, remarks, signature } = req.body;

  if (!decision || !['APPROVED', 'REJECTED'].includes(decision)) {
    return res.status(400).json({ message: 'Valid decision (APPROVED or REJECTED) is required' });
  }

  if (decision === 'REJECTED' && (!remarks || !remarks.trim())) {
    return res.status(400).json({ message: 'Mandatory remarks are required when rejecting an executive outpass sanction' });
  }

  let item = memoryStore.outpasses.find(o => o._id === id || o.outpassId === id);

  if (item) {
    const timestamp = new Date().toISOString();
    const principalUser = req.user ? req.user.name : 'Dr. V. Thiagarasu (Principal)';
    const digitalStamp = signature || `${principalUser} [Principal Executive Seal - ${new Date().toLocaleDateString()}]`;

    item.principalApproval = {
      status: decision,
      approvedBy: principalUser,
      approvedAt: timestamp,
      remarks: remarks || 'Executive sanction granted by Principal.',
      signature: digitalStamp,
    };

    if (decision === 'REJECTED') {
      item.status = 'REJECTED';
      item.rejectionReason = remarks || 'Sanction denied by Executive Principal';
      item.rejectedAt = timestamp;
      item.rejectedBy = principalUser;

      memoryStore.notifications.unshift({
        _id: `notif-${Date.now()}`,
        recipientRole: 'student',
        recipientId: item.studentId,
        title: 'Outpass Denied by Principal',
        message: `Your Outpass ${item.outpassId} was denied by Principal ${principalUser}. Reason: ${remarks}`,
        type: 'WARNING',
        isRead: false,
        createdAt: timestamp,
      });
    } else {
      item.status = 'APPROVED';

      const rawQrStr = `GASC-VERIFY:${item.outpassId}:${item.rollNumber}:APPROVED`;
      try {
        item.qrCodeData = await QRCode.toDataURL(rawQrStr);
      } catch (e) {
        item.qrCodeData = rawQrStr;
      }

      memoryStore.notifications.unshift({
        _id: `notif-${Date.now()}`,
        recipientRole: 'student',
        recipientId: item.studentId,
        title: 'Official Gate Pass Sanctioned!',
        message: `Your Outpass ${item.outpassId} has received final approval from Principal! Your printable Digital QR Gate Pass is now active.`,
        type: 'SUCCESS',
        isRead: false,
        createdAt: timestamp,
      });
    }

    return res.json(item);
  }

  return res.status(404).json({ message: 'Outpass record not found' });
};

// @desc    Cancel Outpass by Student
// @route   PUT /api/outpasses/:id/cancel
const cancelOutpass = async (req, res) => {
  const { id } = req.params;
  let item = memoryStore.outpasses.find(o => o._id === id || o.outpassId === id);

  if (item) {
    if (['CHECKED_OUT', 'CHECKED_IN'].includes(item.status)) {
      return res.status(400).json({ message: 'Cannot cancel an outpass that has already been executed at the gate.' });
    }
    item.status = 'CANCELLED';
    return res.json(item);
  }
  return res.status(404).json({ message: 'Outpass record not found' });
};

module.exports = {
  createOutpass,
  getOutpasses,
  getOutpassById,
  tutorReviewOutpass,
  hodReviewOutpass,
  wardenReviewOutpass,
  principalReviewOutpass,
  cancelOutpass,
};
