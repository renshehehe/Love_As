const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//data storage
global.mockData = {
  users: [],
  suppliers: [],
  orders: [],
  inventory: [],
  notifications: [],
  payments: [],
  messages: [],
  deliveries: []
};

// Routes
const authRoutes = require('./routes/auth');
const oauthRoutes = require('./routes/oauth');
const supplierRoutes = require('./routes/suppliers');
const orderRoutes = require('./routes/orders');
const inventoryRoutes = require('./routes/inventory');
const paymentRoutes = require('./routes/payments');
const routingRoutes = require('./routes/routing');
const chatRoutes = require('./routes/chat');
const notificationRoutes = require('./routes/notifications');
const deliveryRoutes = require('./routes/deliveries');

app.use('/api/auth', authRoutes);
app.use('/api/auth', oauthRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/routing', routingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/deliveries', deliveryRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// Initialize mock data on startup
app.listen(PORT, async () => {
  console.log(`LOVE-As Backend running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  await initializeMockData();
});

async function initializeMockData() {
  const { hashPassword } = require('./utils/helpers');
  
  // Sample users for testing
  const hashedPassword = await hashPassword('password123');
  global.mockData.users = [
    {
      id: 'USR001',
      email: 'buyer@test.com',
      password: hashedPassword,
      name: 'John Buyer',
      role: 'buyer',
      phone: '09123456789',
      createdAt: new Date(),
      location: null
    },
    {
      id: 'USR002',
      email: 'supplier@test.com',
      password: hashedPassword,
      name: 'Jane Supplier',
      role: 'supplier',
      phone: '09987654321',
      createdAt: new Date(),
      location: null
    }
  ];

  // Sample suppliers
  global.mockData.suppliers = [
    {
      id: 'SUP001',
      name: 'Barotac Nuevo Fish Market(Pala-pala)',
      email: 'supplier@freshfish.com',
      location: { lat: 14.5995, lng: 120.9842 },
      address: 'Barotac Nuevo Fish Market(Pala-pala)',
      rating: 4.8,
      totalOrders: 234,
      inventory: [
        { id: 'FISH001', name: 'Milkfish (Bangrus)', price: 220, quantity: 100, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH002', name: 'Tilapia', price: 140, quantity: 80, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH003', name: 'Galunggong', price: 200, quantity: 30, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH004', name: 'Squid (Pusit)', price: 350, quantity: 30, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH005', name: 'Alimasag (Kasag)', price: 350, quantity: 30, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH009', name: 'Pasayan', price: 180, quantity: 50, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH010', name: 'Tuna', price: 280, quantity: 60, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH011', name: 'Lukos', price: 160, quantity: 45, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH012', name: 'Lapu-lapu', price: 320, quantity: 35, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH013', name: 'Sapsap', price: 150, quantity: 55, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH014', name: 'Tuloy', price: 170, quantity: 40, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH015', name: 'Aloy', price: 190, quantity: 38, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH016', name: 'Salmonite', price: 450, quantity: 25, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] }
      ]
    },
    {
      id: 'SUP002',
      name: 'Barotac Nuevo Public Market',
      email: 'oceanic@delights.com',
      location: { lat: 14.6091, lng: 121.0245 },
      address: 'Barotac Nuevo Public Market',
      rating: 4.6,
      totalOrders: 156,
      inventory: [
        { id: 'FISH006', name: 'Dried Salted Fish', price: 250, quantity: 45, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH007', name: 'Kinilaw-ready fish(marinated)', price: 300, quantity: 60, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] },
        { id: 'FISH008', name: 'Boneless bangus fillet', price: 320, quantity: 25, unit: 'kg', quantityOptions: ['1/4', '1/3', '1/2', '1', '2', '5'] }
      ]
    }
  ];

  // Sample orders
  global.mockData.orders = [
    {
      id: 'ORD001',
      buyerId: 'USR001',
      buyerName: 'John Buyer',
      buyerPhone: '09123456789',
      buyerLocation: { lat: 14.5800, lng: 120.9700 },
      deliveryAddress: '123 Main St, Manila',
      supplierId: 'SUP001',
      supplierName: 'Barotac Nuevo Fish Market(Pala-pala)',
      items: [{ fishId: 'FISH001', name: 'Bangus', quantity: 5, price: 150 }],
      status: 'completed',
      totalPrice: 750,
      reservationAmount: 375,
      paidAmount: 375,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    }
  ];

  // Sample messages for testing
  global.mockData.messages = [
    {
      id: 'MSG001',
      senderId: 'USR001',
      senderName: 'John Buyer',
      receiverId: 'SUP_0',
      receiverName: 'Barotac Nuevo Fish Market(Pala-pala)',
      content: 'Hello, do you have fresh milkfish available?',
      read: true,
      createdAt: new Date(Date.now() - 60 * 60 * 1000) // 1 hour ago
    },
    {
      id: 'MSG002',
      senderId: 'SUP_0',
      senderName: 'Barotac Nuevo Fish Market(Pala-pala)',
      receiverId: 'USR001',
      receiverName: 'John Buyer',
      content: 'Yes, we have fresh milkfish. How much do you need?',
      read: false,
      createdAt: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
    },
    {
      id: 'MSG003',
      senderId: 'USR001',
      senderName: 'John Buyer',
      receiverId: 'SUP_0',
      receiverName: 'Barotac Nuevo Fish Market(Pala-pala)',
      content: 'I need 5kg please. What\'s the best price?',
      read: true,
      createdAt: new Date(Date.now() - 20 * 60 * 1000) // 20 minutes ago
    }
  ];

  console.log('Mock data initialized successfully');
}
