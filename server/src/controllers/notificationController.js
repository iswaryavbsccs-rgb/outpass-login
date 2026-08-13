const { memoryStore } = require('../utils/seedData');

// @desc    Get user or role notifications
// @route   GET /api/notifications
const getNotifications = async (req, res) => {
  const role = req.user ? req.user.role : 'student';
  const userId = req.user ? req.user._id : 'user-student-01';

  const userNotifs = memoryStore.notifications.filter(
    n => n.recipientRole === 'ALL' || n.recipientRole === role || n.recipientId === userId
  );

  return res.json(userNotifs);
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
const markAsRead = async (req, res) => {
  const { id } = req.params;
  const notif = memoryStore.notifications.find(n => n._id === id);

  if (notif) {
    notif.isRead = true;
    return res.json(notif);
  }

  return res.status(404).json({ message: 'Notification not found' });
};

module.exports = {
  getNotifications,
  markAsRead,
};
