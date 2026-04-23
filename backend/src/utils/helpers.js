const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

const generateUniqueId = (prefix) => {
  return prefix + Date.now() + Math.random().toString(36).substr(2, 9);
};

const calculateDeliveryTime = (distance) => {
  // Simple estimation: 30 min base + 2 min per km
  return Math.ceil(30 + (distance * 2));
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const createNotification = (userId, type, title, message, relatedId = null) => {
  const notification = {
    id: generateUniqueId('NOT'),
    userId,
    type, // 'order', 'payment', 'message', 'delivery', 'inventory', 'system'
    title,
    message,
    relatedId,
    read: false,
    createdAt: new Date()
  };
  
  if (global.mockData && global.mockData.notifications) {
    global.mockData.notifications.push(notification);
  }
  
  return notification;
};

module.exports = {
  generateToken,
  hashPassword,
  comparePassword,
  generateUniqueId,
  calculateDeliveryTime,
  calculateDistance,
  createNotification
};
