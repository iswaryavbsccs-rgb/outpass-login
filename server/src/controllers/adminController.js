const { memoryStore, allDepartmentsList } = require('../utils/seedData');

// @desc    Get dashboard statistics for Admin
// @route   GET /api/admin/stats
const getAdminStats = async (req, res) => {
  const totalStudents = memoryStore.users.filter(u => u.role === 'student').length;
  const totalOutpasses = memoryStore.outpasses.length;
  const approvedOutpasses = memoryStore.outpasses.filter(o => ['APPROVED', 'CHECKED_OUT', 'CHECKED_IN'].includes(o.status)).length;
  const pendingOutpasses = memoryStore.outpasses.filter(o => o.status.startsWith('PENDING')).length;
  const rejectedOutpasses = memoryStore.outpasses.filter(o => o.status === 'REJECTED').length;
  const currentlyOut = memoryStore.outpasses.filter(o => o.status === 'CHECKED_OUT').length;

  // Build department breakdown dynamically
  const departmentBreakdown = allDepartmentsList.map((deptName) => {
    const activeCount = memoryStore.outpasses.filter(
      (o) => o.department === deptName && ['PENDING_TUTOR', 'PENDING_WARDEN', 'APPROVED', 'CHECKED_OUT'].includes(o.status)
    ).length;
    return {
      name: deptName,
      activeOutpasses: activeCount,
    };
  });

  return res.json({
    totalStudents,
    totalOutpasses,
    approvedOutpasses,
    pendingOutpasses,
    rejectedOutpasses,
    currentlyOut,
    departmentBreakdown,
    departmentsCount: allDepartmentsList.length,
  });
};

// @desc    Get all users list for admin management
// @route   GET /api/admin/users
const getUsersList = async (req, res) => {
  return res.json(memoryStore.users);
};

// @desc    Create new user
// @route   POST /api/admin/users
const createUser = async (req, res) => {
  const { name, identifier, email, role, department, phone } = req.body;

  if (!name || !identifier || !email || !role) {
    return res.status(400).json({ message: 'Name, Roll No / Staff ID, Email and Role are required' });
  }

  const newUser = {
    _id: `user-${Date.now()}`,
    name,
    identifier,
    email,
    password: 'password123',
    role,
    department: department || 'B.Sc. Computer Science (B.Sc CS)',
    phone: phone || '+91 90000 00000',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
  };

  memoryStore.users.push(newUser);
  return res.status(201).json(newUser);
};

module.exports = {
  getAdminStats,
  getUsersList,
  createUser,
};
