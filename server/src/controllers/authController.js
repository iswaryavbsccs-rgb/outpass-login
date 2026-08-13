const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { memoryStore } = require('../utils/seedData');
const User = require('../models/User');
const { getDBState } = require('../config/db');

const generateToken = (id, identifier, role) => {
  return jwt.sign(
    { id, identifier, role },
    process.env.JWT_SECRET || 'gasc_secret_key_1968_gobi_arts_science_college',
    { expiresIn: '7d' }
  );
};

// @desc    Authenticate user & check target portal permissions
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  const { identifier, password, targetPortal } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ message: 'Roll Number / Staff ID and Password are required' });
  }

  const { isInMemoryMode } = getDBState();
  let user;

  if (isInMemoryMode) {
    user = memoryStore.users.find(
      u => u.identifier.toLowerCase() === identifier.toLowerCase() || u.email.toLowerCase() === identifier.toLowerCase()
    );
  } else {
    try {
      user = await User.findOne({
        $or: [{ identifier: new RegExp(`^${identifier}$`, 'i') }, { email: new RegExp(`^${identifier}$`, 'i') }],
      });
    } catch (e) {
      user = memoryStore.users.find(
        u => u.identifier.toLowerCase() === identifier.toLowerCase()
      );
    }
  }

  if (!user) {
    return res.status(401).json({ message: 'Invalid Roll Number / Staff ID or Password' });
  }

  // Password verification
  let isMatch = false;
  if (user.matchPassword) {
    isMatch = await user.matchPassword(password);
  }
  // Fallback demo password check
  if (!isMatch && (password === 'password123' || password === 'student123' || password === 'hod123' || password === 'principal123' || user.password === password)) {
    isMatch = true;
  }

  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid Roll Number / Staff ID or Password' });
  }

  // Strict RBAC Portal Check
  if (targetPortal) {
    if (targetPortal === 'principal' && user.role !== 'principal' && user.role !== 'admin') {
      return res.status(403).json({
        message: `Access Denied: Your account role (${user.role.toUpperCase()}) cannot access the Executive Principal Portal.`,
      });
    }

    if (targetPortal === 'hod' && !['hod', 'principal', 'admin'].includes(user.role)) {
      return res.status(403).json({
        message: `Access Denied: Your account role (${user.role.toUpperCase()}) cannot access the HOD Portal.`,
      });
    }

    if (targetPortal === 'student' && user.role !== 'student' && user.role !== 'admin') {
      return res.status(403).json({
        message: `Access Denied: Staff accounts must log in through the Staff / HOD / Principal portal.`,
      });
    }
  }

  const token = generateToken(user._id, user.identifier, user.role);

  return res.json({
    _id: user._id,
    name: user.name,
    identifier: user.identifier,
    email: user.email,
    role: user.role,
    department: user.department,
    degreeProgram: user.degreeProgram,
    isHosteller: user.isHosteller,
    hostelBlock: user.hostelBlock,
    roomNumber: user.roomNumber,
    phone: user.phone,
    parentName: user.parentName,
    parentPhone: user.parentPhone,
    avatar: user.avatar,
    token,
  });
};

// @desc    Get current user profile from token
// @route   GET /api/auth/profile
const getUserProfile = async (req, res) => {
  if (req.user) {
    return res.json(req.user);
  }
  return res.status(404).json({ message: 'User profile not found' });
};

// @desc    Get all demo users for fast persona switching
// @route   GET /api/auth/demo-users
const getDemoUsers = async (req, res) => {
  return res.json(memoryStore.users);
};

module.exports = {
  loginUser,
  getUserProfile,
  getDemoUsers,
};
