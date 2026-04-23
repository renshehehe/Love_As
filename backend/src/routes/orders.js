const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { generateUniqueId, createNotification } = require('../utils/helpers');

// Get all orders for authenticated user
router.get('/', authMiddleware, (req, res) => {
  const userOrders = global.mockData.orders.filter(
    o => o.buyerId === req.user.id || o.supplierId === req.user.id
  );
  res.json(userOrders);
});

// Get order by ID
router.get('/:id', authMiddleware, (req, res) => {
  const order = global.mockData.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

// Create new order
router.post('/', authMiddleware, (req, res) => {
  const { supplierId, items } = req.body;

  if (!supplierId || !items || items.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const supplier = global.mockData.suppliers.find(s => s.id === supplierId);
  if (!supplier) {
    return res.status(404).json({ error: 'Supplier not found' });
  }

  // Calculate total price
  const totalPrice = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const reservationAmount = Math.ceil(totalPrice / 2);

  const newOrder = {
    id: generateUniqueId('ORD'),
    buyerId: req.user.id,
    buyerName: req.body.buyerName,
    buyerPhone: req.body.buyerPhone,
    buyerLocation: req.body.buyerLocation,
    deliveryAddress: req.body.deliveryAddress,
    supplierId,
    supplierName: supplier.name,
    items,
    status: 'pending', // pending, confirmed, shipped, delivered, completed
    totalPrice,
    reservationAmount,
    paidAmount: 0,
    createdAt: new Date(),
    estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours from now
  };

  global.mockData.orders.push(newOrder);

  // Notify supplier about new order
  createNotification(
    newOrder.supplierId,
    'order',
    'New Order Received',
    `New order ${newOrder.id} from ${newOrder.buyerName}`,
    newOrder.id
  );

  // Notify buyer about order creation
  createNotification(
    req.user.id,
    'order',
    'Order Placed Successfully',
    `Your order ${newOrder.id} has been placed. Reservation amount: ₱${newOrder.reservationAmount}`,
    newOrder.id
  );

  res.status(201).json({
    message: 'Order created successfully',
    order: newOrder
  });
});

// Update order status
router.patch('/:id/status', authMiddleware, (req, res) => {
  const { status } = req.body;
  const order = global.mockData.orders.find(o => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  order.status = status;

  // Notify both buyer and supplier of status change
  const statusMessages = {
    'confirmed': 'Order Confirmed',
    'shipped': 'Order Shipped',
    'delivered': 'Order Delivered',
    'completed': 'Order Completed',
    'cancelled': 'Order Cancelled'
  };

  const statusDescription = {
    'confirmed': 'Your order has been confirmed by the supplier',
    'shipped': 'Your order is on the way',
    'delivered': 'Your order has been delivered',
    'completed': 'Your order is now completed',
    'cancelled': 'Your order has been cancelled'
  };

  const title = statusMessages[status] || 'Order Status Updated';
  const message = statusDescription[status] || `Order status changed to ${status}`;

  // Notify buyer
  createNotification(
    order.buyerId,
    'order',
    title,
    message,
    order.id
  );

  // Notify supplier
  createNotification(
    order.supplierId,
    'order',
    `${title} (Order ${order.id})`,
    message,
    order.id
  );

  res.json({ message: 'Order status updated', order });
});

// Cancel order
router.post('/:id/cancel', authMiddleware, (req, res) => {
  const order = global.mockData.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.status !== 'pending' && order.status !== 'confirmed') {
    return res.status(400).json({ error: 'Cannot cancel order in current status' });
  }

  order.status = 'cancelled';

  // Notify both parties about cancellation
  createNotification(
    order.buyerId,
    'order',
    'Order Cancelled',
    `Your order ${order.id} has been cancelled`,
    order.id
  );

  createNotification(
    order.supplierId,
    'order',
    'Order Cancelled',
    `Order ${order.id} from ${order.buyerName} has been cancelled`,
    order.id
  );

  res.json({ message: 'Order cancelled', order });
});

module.exports = router;
