const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { createNotification, generateUniqueId } = require('../utils/helpers');

// Get all inventory items for a supplier
router.get('/supplier/:supplierId', (req, res) => {
  const supplier = global.mockData.suppliers.find(s => s.id === req.params.supplierId);
  if (!supplier) {
    return res.status(404).json({ error: 'Supplier not found' });
  }
  res.json(supplier.inventory);
});

// Update inventory item
router.patch('/supplier/:supplierId/item/:itemId', authMiddleware, (req, res) => {
  const supplier = global.mockData.suppliers.find(s => s.id === req.params.supplierId);
  if (!supplier) {
    return res.status(404).json({ error: 'Supplier not found' });
  }

  const item = supplier.inventory.find(i => i.id === req.params.itemId);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const { quantity, price } = req.body;
  if (quantity !== undefined) {
    const quantityChange = quantity - item.quantity;
    item.quantity = quantity;

    // Notify supplier about inventory update
    createNotification(
      req.params.supplierId,
      'inventory',
      'Inventory Updated',
      `${item.name}: ${quantityChange > 0 ? 'Added' : 'Removed'} ${Math.abs(quantityChange)} units (New stock: ${quantity})`
    );

    // Alert if stock is low
    if (quantity < 10) {
      createNotification(
        req.params.supplierId,
        'inventory',
        'Low Stock Alert',
        `${item.name} is running low! Only ${quantity} units left.`
      );
    }
  }
  if (price !== undefined) item.price = price;

  res.json({ message: 'Inventory updated', item });
});

// Get stock availability notifications
router.get('/notifications/stock', authMiddleware, (req, res) => {
  const notifications = global.mockData.notifications.filter(n => n.type === 'stock');
  res.json(notifications);
});

module.exports = router;
