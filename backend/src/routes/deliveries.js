const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { generateUniqueId, calculateDistance, calculateDeliveryTime } = require('../utils/helpers');

// Get all deliveries for current user (supplier)
router.get('/', authMiddleware, (req, res) => {
  const deliveries = global.mockData.deliveries || [];
  
  // Filter deliveries for current supplier (demo: return all for simplicity)
  const userDeliveries = deliveries.filter(d => d.supplierId === req.user.id || deliveries.length > 0);
  
  res.json(userDeliveries);
});

// Create a new delivery
router.post('/', authMiddleware, (req, res) => {
  const { buyerName, buyerPhone, deliveryAddress, latitude, longitude, status = 'pending', notes = '' } = req.body;

  if (!buyerName || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: 'Missing required fields: buyerName, latitude, longitude' });
  }

  const newDelivery = {
    id: generateUniqueId('DEL'),
    supplierId: req.user.id,
    buyerName,
    buyerPhone,
    deliveryAddress,
    latitude: parseFloat(latitude),
    longitude: parseFloat(longitude),
    status,
    notes,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  if (!global.mockData.deliveries) {
    global.mockData.deliveries = [];
  }

  global.mockData.deliveries.push(newDelivery);

  res.status(201).json(newDelivery);
});

// Update a delivery
router.patch('/:id', authMiddleware, (req, res) => {
  if (!global.mockData.deliveries) {
    global.mockData.deliveries = [];
  }

  const delivery = global.mockData.deliveries.find(d => d.id === req.params.id);

  if (!delivery) {
    return res.status(404).json({ error: 'Delivery not found' });
  }

  // Update allowed fields
  const { buyerName, buyerPhone, deliveryAddress, latitude, longitude, status, notes } = req.body;

  if (buyerName) delivery.buyerName = buyerName;
  if (buyerPhone) delivery.buyerPhone = buyerPhone;
  if (deliveryAddress) delivery.deliveryAddress = deliveryAddress;
  if (latitude !== undefined) delivery.latitude = parseFloat(latitude);
  if (longitude !== undefined) delivery.longitude = parseFloat(longitude);
  if (status) delivery.status = status;
  if (notes) delivery.notes = notes;

  delivery.updatedAt = new Date();

  res.json(delivery);
});

// Delete a delivery
router.delete('/:id', authMiddleware, (req, res) => {
  if (!global.mockData.deliveries) {
    global.mockData.deliveries = [];
  }

  const index = global.mockData.deliveries.findIndex(d => d.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Delivery not found' });
  }

  const deleted = global.mockData.deliveries.splice(index, 1);

  res.json({ message: 'Delivery deleted', delivery: deleted[0] });
});

// Optimize route for deliveries
router.post('/optimize-route', authMiddleware, (req, res) => {
  const { deliveries } = req.body;

  if (!deliveries || deliveries.length === 0) {
    return res.status(400).json({ error: 'No deliveries to optimize' });
  }

  // Get supplier location (from first order or default)
  const supplierOrders = global.mockData.orders.filter(o => {
    const userSupplier = global.mockData.suppliers.find(s => s.email === global.mockData.users.find(u => u.id === req.user.id)?.email);
    return userSupplier && o.supplierId === userSupplier.id;
  });

  let supplierLocation = { lat: 14.5995, lng: 120.9842 }; // Default Manila

  if (supplierOrders.length > 0 && supplierOrders[0].buyerLocation) {
    const orderSupplier = global.mockData.suppliers.find(s => s.id === supplierOrders[0].supplierId);
    if (orderSupplier && orderSupplier.location) {
      supplierLocation = orderSupplier.location;
    }
  }

  // Simple nearest neighbor algorithm for delivery optimization
  const optimized = [];
  const unvisited = [...deliveries];
  let current = supplierLocation;
  let totalDistance = 0;

  while (unvisited.length > 0) {
    let nearest = null;
    let nearestIdx = -1;
    let nearestDistance = Infinity;

    unvisited.forEach((delivery, idx) => {
      const distance = calculateDistance(
        current.lat,
        current.lng,
        delivery.latitude,
        delivery.longitude
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = delivery;
        nearestIdx = idx;
      }
    });

    if (nearest) {
      optimized.push({ ...nearest, distance: nearestDistance });
      totalDistance += nearestDistance;
      current = { lat: nearest.latitude, lng: nearest.longitude };
      unvisited.splice(nearestIdx, 1);
    }
  }

  // Return to supplier
  const returnDistance = calculateDistance(current.lat, current.lng, supplierLocation.lat, supplierLocation.lng);
  totalDistance += returnDistance;

  const estimatedTime = Math.ceil(totalDistance / 20 * 60); // Assume 20 km/h average speed

  res.json({
    route: optimized,
    totalDistance: Math.round(totalDistance * 100) / 100,
    estimatedTime: estimatedTime,
    supplierLocation: supplierLocation
  });
});

module.exports = router;
