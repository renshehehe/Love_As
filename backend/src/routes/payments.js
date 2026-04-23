const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { generateUniqueId, createNotification } = require('../utils/helpers');

// Process payment (mock)
router.post('/process', authMiddleware, (req, res) => {
  const { orderId, amount, paymentMethod, transactionId } = req.body;

  if (!orderId || !amount || !paymentMethod) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const order = global.mockData.orders.find(o => o.id === orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  // Mock payment processing
  const payment = {
    id: generateUniqueId('PAY'),
    orderId,
    amount,
    paymentMethod, // 'gcash', 'paypal', 'paymaya', 'eload', 'credit-card', 'debit-card'
    status: 'completed',
    transactionId: transactionId || generateUniqueId('TXN'),
    createdAt: new Date(),
    mobileNumber: req.body.mobileNumber
  };

  global.mockData.payments.push(payment);
  order.paidAmount += amount;

  if (order.paidAmount >= order.reservationAmount) {
    order.status = 'confirmed';
    // Notify supplier about payment confirmation
    createNotification(
      order.supplierId,
      'payment',
      'Payment Confirmed',
      `Payment of ₱${amount} confirmed for order ${orderId}`
    );
  }

  // Notify buyer about payment
  createNotification(
    req.user.id,
    'payment',
    'Payment Processed',
    `Your payment of ₱${amount} has been processed successfully`
  );

  res.status(201).json({
    message: 'Payment processed successfully',
    payment,
    order
  });
});

// Get payment history
router.get('/history', authMiddleware, (req, res) => {
  const userPayments = global.mockData.payments.filter(p => {
    const order = global.mockData.orders.find(o => o.id === p.orderId);
    return order && (order.buyerId === req.user.id || order.supplierId === req.user.id);
  });
  res.json(userPayments);
});

// Mock payment gateway options
router.get('/methods', (req, res) => {
  res.json({
    methods: [
      { id: 'gcash', name: 'GCash', description: 'Mobile Money Wallet' },
      { id: 'paypal', name: 'PayPal', description: 'International payments' },
      { id: 'paymaya', name: 'PayMaya', description: 'Digital Wallet' },
      { id: 'eload', name: 'E-Load', description: 'Phone credits' },
      { id: 'credit-card', name: 'Credit Card', description: 'Visa, Mastercard, AmEx' },
      { id: 'debit-card', name: 'Debit Card', description: 'Bank debit card' }
    ]
  });
});

module.exports = router;
