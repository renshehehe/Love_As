const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');

// Get all notifications for authenticated user
router.get('/', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const limit = req.query.limit || 50;

  const userNotifications = global.mockData.notifications
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);

  res.json(userNotifications);
});

// Get unread notifications count
router.get('/unread/count', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const unreadCount = global.mockData.notifications.filter(
    n => n.userId === userId && !n.read
  ).length;

  res.json({ unreadCount });
});

// Mark notification as read
router.patch('/:notificationId/read', authMiddleware, (req, res) => {
  const notification = global.mockData.notifications.find(
    n => n.id === req.params.notificationId
  );

  if (!notification) {
    return res.status(404).json({ error: 'Notification not found' });
  }

  if (notification.userId !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  notification.read = true;
  res.json({ message: 'Notification marked as read', notification });
});

// Mark all notifications as read
router.patch('/read/all', authMiddleware, (req, res) => {
  const userId = req.user.id;
  let markedCount = 0;

  global.mockData.notifications.forEach(n => {
    if (n.userId === userId && !n.read) {
      n.read = true;
      markedCount++;
    }
  });

  res.json({ 
    message: 'All notifications marked as read',
    markedCount 
  });
});

// Delete notification
router.delete('/:notificationId', authMiddleware, (req, res) => {
  const index = global.mockData.notifications.findIndex(
    n => n.id === req.params.notificationId
  );

  if (index === -1) {
    return res.status(404).json({ error: 'Notification not found' });
  }

  const notification = global.mockData.notifications[index];
  if (notification.userId !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  global.mockData.notifications.splice(index, 1);
  res.json({ message: 'Notification deleted successfully' });
});

// Clear all notifications
router.delete('/', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const initialLength = global.mockData.notifications.length;

  global.mockData.notifications = global.mockData.notifications.filter(
    n => n.userId !== userId
  );

  const deletedCount = initialLength - global.mockData.notifications.length;
  res.json({ 
    message: 'All notifications cleared',
    deletedCount 
  });
});

module.exports = router;
