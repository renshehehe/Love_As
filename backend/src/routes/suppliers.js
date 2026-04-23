const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');

// Get all suppliers
router.get('/', (req, res) => {
  const { latitude, longitude } = req.query;

  let suppliers = global.mockData.suppliers;

  if (latitude && longitude) {
    const { calculateDistance } = require('../utils/helpers');
    suppliers = suppliers.map(supplier => ({
      ...supplier,
      distance: Math.round(
        calculateDistance(
          parseFloat(latitude),
          parseFloat(longitude),
          supplier.location.lat,
          supplier.location.lng
        ) * 10
      ) / 10
    })).sort((a, b) => a.distance - b.distance);
  }

  res.json(suppliers);
});

// Get current supplier for authenticated user (must be before /:id route)
router.get('/me/profile', authMiddleware, (req, res) => {
  const currentUser = global.mockData.users.find(u => u.id === req.user.id);
  if (!currentUser || currentUser.role !== 'supplier') {
    return res.status(403).json({ error: 'Not a supplier' });
  }

  // Find supplier by email or name
  const supplier = global.mockData.suppliers.find(s => 
    s.email === currentUser.email || s.name.toLowerCase().includes(currentUser.name.toLowerCase())
  ) || global.mockData.suppliers[0]; // Fallback to first supplier for demo

  if (!supplier) {
    return res.status(404).json({ error: 'Supplier profile not found' });
  }

  res.json(supplier);
});

// Get supplier by ID
router.get('/:id', (req, res) => {
  const supplier = global.mockData.suppliers.find(s => s.id === req.params.id);
  if (!supplier) {
    return res.status(404).json({ error: 'Supplier not found' });
  }
  res.json(supplier);
});

// Get supplier ratings and reviews
router.get('/:id/reviews', (req, res) => {
  const reviews = global.mockData.orders
    .filter(o => o.supplierId === req.params.id)
    .map(o => ({
      orderId: o.id,
      rating: Math.floor(Math.random() * 2) + 4,
      comment: 'Great quality fish!',
      date: o.createdAt
    }));

  res.json({ rating: 4.7, reviewCount: reviews.length, reviews });
});

// Update supplier profile (authenticated)
router.put('/:id', authMiddleware, (req, res) => {
  const supplier = global.mockData.suppliers.find(s => s.id === req.params.id);
  if (!supplier) {
    return res.status(404).json({ error: 'Supplier not found' });
  }

  const { name, address, location } = req.body;
  if (name) supplier.name = name;
  if (address) supplier.address = address;
  if (location) supplier.location = location;

  res.json({ message: 'Supplier updated', supplier });
});

module.exports = router;
