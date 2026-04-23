const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { generateUniqueId } = require('../utils/helpers');

// Get all conversations for authenticated user
router.get('/conversations', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const currentUser = global.mockData.users.find(u => u.id === userId);
  
  // Get all unique conversations involving this user
  const conversations = {};
  
  // Add conversations from messages
  global.mockData.messages.forEach(msg => {
    if (msg.senderId === userId || msg.receiverId === userId) {
      const otherUserId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      
      if (!conversations[otherUserId]) {
        const otherUser = global.mockData.users.find(u => u.id === otherUserId);
        conversations[otherUserId] = {
          userId: otherUserId,
          userName: otherUser?.name || 'Unknown',
          userRole: otherUser?.role || 'unknown',
          lastMessage: msg,
          unreadCount: msg.receiverId === userId && !msg.read ? 1 : 0
        };
      } else if (msg.receiverId === userId && !msg.read) {
        conversations[otherUserId].unreadCount += 1;
      }
      
      // Update lastMessage if this is more recent
      if (new Date(msg.createdAt) > new Date(conversations[otherUserId].lastMessage.createdAt)) {
        conversations[otherUserId].lastMessage = msg;
      }
    }
  });
  
  // If user is a buyer, add all suppliers as potential conversations
  if (currentUser?.role === 'buyer') {
    global.mockData.suppliers.forEach((supplier, index) => {
      // For demo purposes, create a conversation with each supplier
      // Use a deterministic ID based on supplier index
      const supplierId = 'SUP_' + index;
      if (!conversations[supplierId]) {
        conversations[supplierId] = {
          userId: supplierId,
          userName: supplier.name,
          userRole: 'supplier',
          supplierId: supplier.id,
          lastMessage: { content: 'Start a conversation', createdAt: new Date() },
          unreadCount: 0
        };
      }
    });
  }
  
  // If user is a supplier, add all order buyers as potential conversations
  if (currentUser?.role === 'supplier') {
    // Find this user's supplier entity
    const userSupplier = global.mockData.suppliers.find(s => 
      s.email === currentUser.email || s.name.toLowerCase().includes(currentUser.name.toLowerCase())
    ) || global.mockData.suppliers[0]; // Fallback for demo
    
    if (userSupplier) {
      const buyerIds = new Set();
      global.mockData.orders.forEach(order => {
        if (order.supplierId === userSupplier.id) {
          buyerIds.add(order.buyerId);
        }
      });
      
      buyerIds.forEach(buyerId => {
        const buyer = global.mockData.users.find(u => u.id === buyerId);
        if (buyer && !conversations[buyerId]) {
          conversations[buyerId] = {
            userId: buyerId,
            userName: buyer.name,
            userRole: 'buyer',
            lastMessage: { content: 'Start a conversation', createdAt: new Date() },
            unreadCount: 0
          };
        }
      });
    }
  }

  const conversationList = Object.values(conversations).sort((a, b) => 
    new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
  );

  res.json(conversationList);
});

// Get messages between two users
router.get('/messages/:conversationUserId', authMiddleware, (req, res) => {
  const userId = req.user.id;
  let conversationUserId = req.params.conversationUserId;

  // Handle both numeric and string IDs (for suppliers)
  const numericId = parseInt(conversationUserId, 10);
  if (!isNaN(numericId)) {
    conversationUserId = numericId;
  }

  const messages = global.mockData.messages.filter(msg => 
    (msg.senderId === userId && msg.receiverId === conversationUserId) ||
    (msg.senderId === conversationUserId && msg.receiverId === userId)
  ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  // Mark messages as read
  messages.forEach(msg => {
    if (msg.receiverId === userId && !msg.read) {
      msg.read = true;
    }
  });

  res.json(messages);
});

// Send a message
router.post('/send', authMiddleware, (req, res) => {
  let { receiverId, content } = req.body;

  if (!receiverId || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Handle supplier IDs (format: SUP_0, SUP_1, etc.)
  let receiver = null;
  if (typeof receiverId === 'string' && receiverId.startsWith('SUP_')) {
    const supplierIndex = parseInt(receiverId.split('_')[1], 10);
    const supplier = global.mockData.suppliers[supplierIndex];
    if (supplier) {
      receiver = {
        id: receiverId,
        name: supplier.name,
        email: supplier.email
      };
    }
  } else {
    const numericId = parseInt(receiverId, 10);
    if (!isNaN(numericId)) {
      receiverId = numericId;
    }
    receiver = global.mockData.users.find(u => u.id === receiverId);
  }

  if (!receiver) {
    return res.status(404).json({ error: 'Receiver not found' });
  }

  const newMessage = {
    id: generateUniqueId('MSG'),
    senderId: req.user.id,
    senderName: req.user.name,
    receiverId,
    receiverName: receiver.name,
    content,
    read: false,
    createdAt: new Date()
  };

  global.mockData.messages.push(newMessage);

  res.status(201).json({
    message: 'Message sent successfully',
    data: newMessage
  });
});

// Mark messages as read
router.patch('/messages/:conversationUserId/read', authMiddleware, (req, res) => {
  const userId = req.user.id;
  let conversationUserId = req.params.conversationUserId;

  // Handle both numeric and string IDs (for suppliers)
  const numericId = parseInt(conversationUserId, 10);
  if (!isNaN(numericId)) {
    conversationUserId = numericId;
  }

  let markedCount = 0;
  global.mockData.messages.forEach(msg => {
    if (msg.receiverId === userId && msg.senderId === conversationUserId && !msg.read) {
      msg.read = true;
      markedCount++;
    }
  });

  res.json({ 
    message: 'Messages marked as read',
    markedCount 
  });
});

// Delete a message
router.delete('/messages/:messageId', authMiddleware, (req, res) => {
  const messageIndex = global.mockData.messages.findIndex(m => m.id === req.params.messageId);

  if (messageIndex === -1) {
    return res.status(404).json({ error: 'Message not found' });
  }

  const message = global.mockData.messages[messageIndex];
  if (message.senderId !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  global.mockData.messages.splice(messageIndex, 1);
  res.json({ message: 'Message deleted successfully' });
});

module.exports = router;
