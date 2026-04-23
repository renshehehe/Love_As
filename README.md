# LOVE-As - Location-Optimized Vendor Engagement for Aquatic Suppliers

A full-stack fish selling platform with route optimization, reservation payments, and offline-first architecture. Built with React and Node.js/Express.

## Project Structure

```
love/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth & validation
│   │   └── utils/          # Helper functions
│   ├── package.json
│   └── .env
└── frontend/               # React web application
    ├── src/
    │   ├── pages/          # Page components
    │   ├── components/     # Reusable components
    │   ├── context/        # State management
    │   ├── styles/         # CSS files
    │   └── utils/          # Helper functions
    ├── package.json
    └── .env
```

## Features

### For Buyers
- Browse nearby suppliers with location-based sorting
- View supplier inventory and ratings
- Add items to cart and place orders
- Half-payment reservation system
- Track order status in real-time
- Multiple payment methods (GCash, PayPal, PayMaya, E-load)

### For Suppliers
- Manage inventory (stock and pricing)
- Receive and process incoming orders
- Track order status
- View order details and buyer information
- Update delivery status

### Platform Features
- User authentication (Register/Login)
- Route optimization for delivery
- Real-time delivery time estimation
- Distance calculation between buyer and supplier
- Mock payment gateway integration
- Responsive design

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Internet browser (Chrome, Firefox, Safari, Edge)

### Installation

#### 1. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs on: `http://localhost:5000`

#### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

## Usage

### Login Credentials (Demo Accounts)

|Role    |Email            |Password  |
|--------|-----------------|----------|
|Buyer   |buyer@demo.com   |password  |
|Supplier|supplier@demo.com|password  |

### Creating a New Account

1. Click "Sign up here" on the login page
2. Select your role (Buyer or Supplier)
3. Fill in your details
4. Click "Sign Up"

### For Buyers

1. **Browse Suppliers**: View all available suppliers sorted by distance
2. **View Inventory**: Click on a supplier to see their fish products
3. **Add to Cart**: Click "Add to Cart" to select items and quantities
4. **Place Order**: Click "Place Order" to create an order (requires 50% reservation payment)
5. **Track Orders**: View your active orders and their status
6. **Complete Payment**: Pay the remaining balance when ready

### For Suppliers

1. **Dashboard**: View your supplier information and ratings
2. **Manage Inventory**: Edit product prices and stock quantities
3. **Process Orders**: View incoming orders and update their status
4. **Monitor Sales**: Track all orders and their payment status

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Suppliers
- `GET /api/suppliers` - List all suppliers with distance
- `GET /api/suppliers/:id` - Get supplier details
- `GET /api/suppliers/:id/inventory` - Get supplier's inventory
- `GET /api/suppliers/:id/reviews` - Get supplier reviews and ratings

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id/status` - Update order status
- `POST /api/orders/:id/cancel` - Cancel order

### Inventory
- `GET /api/inventory/supplier/:supplierId` - Get supplier inventory
- `PATCH /api/inventory/supplier/:supplierId/item/:itemId` - Update item price/stock

### Payments
- `POST /api/payments/process` - Process payment
- `GET /api/payments/methods` - Get available payment methods
- `GET /api/payments/history` - Get payment history

### Routing
- `POST /api/routing/optimize` - Get optimized delivery route
- `POST /api/routing/estimate-delivery` - Get delivery time estimate

## Data Storage

Currently uses **mock in-memory data**. Data includes:
- 2 sample suppliers with inventory
- Sample orders for testing
- User authentication records

To persist data, integrate MongoDB or PostgreSQL (future enhancement).

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
API_BASE_URL=http://localhost:5000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Technologies Used

### Backend
- **Express.js** - Web framework
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin requests
- **Axios** - HTTP client

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Axios** - API calls
- **CSS3** - Styling

## Features Roadmap

- [ ] Integration with real databases (MongoDB/PostgreSQL)
- [ ] Real payment gateway integration
- [ ] Real-time notifications (WebSocket)
- [ ] Google Maps integration for actual routing
- [ ] SMS notifications via Twilio
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Analytics and reporting
- [ ] Mobile app (React Native)
- [ ] Offline map caching

## Troubleshooting

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Check REACT_APP_API_URL in frontend/.env
- Clear browser cache and restart frontend

### Port already in use
```bash
# Windows - Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

### npm install errors
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## License

MIT

## Support

For issues or questions, please create an issue on GitHub.

---

**Made with ❤️ for Aquatic Suppliers**
