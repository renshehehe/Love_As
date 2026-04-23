# LOVE-As Backend API

Express.js REST API for the LOVE-As fish selling platform.

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Server will run on `http://localhost:5000` with auto-reload enabled via nodemon.

### Production

```bash
npm start
```

## Project Structure

```
src/
├── server.js              # Main application file
├── routes/
│   ├── auth.js           # Authentication endpoints
│   ├── suppliers.js      # Supplier endpoints
│   ├── orders.js         # Order endpoints
│   ├── inventory.js      # Inventory endpoints
│   ├── payments.js       # Payment endpoints
│   └── routing.js        # Route optimization endpoints
├── middleware/
│   └── auth.js           # Authentication middleware
└── utils/
    └── helpers.js        # Utility functions
```

## API Overview

### Health Check
```
GET /api/health
```

### Authentication
- Registration: `POST /api/auth/register`
- Login: `POST /api/auth/login`
- Get Profile: `GET /api/auth/me`

### Suppliers
- List: `GET /api/suppliers?latitude=14.5995&longitude=120.9842`
- Get One: `GET /api/suppliers/:id`
- Get Inventory: `GET /api/suppliers/:id/inventory`
- Get Reviews: `GET /api/suppliers/:id/reviews`
- Update: `PUT /api/suppliers/:id`

### Orders
- List: `GET /api/orders`
- Get One: `GET /api/orders/:id`
- Create: `POST /api/orders`
- Update Status: `PATCH /api/orders/:id/status`
- Cancel: `POST /api/orders/:id/cancel`

### Inventory
- Get Items: `GET /api/inventory/supplier/:supplierId`
- Update Item: `PATCH /api/inventory/supplier/:supplierId/item/:itemId`

### Payments
- Process: `POST /api/payments/process`
- History: `GET /api/payments/history`
- Methods: `GET /api/payments/methods`

### Routing
- Optimize Route: `POST /api/routing/optimize`
- Estimate Delivery: `POST /api/routing/estimate-delivery`

## Authentication

Use JWT tokens for protected routes:

```bash
# Login to get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"buyer@demo.com","password":"password"}'

# Use token in header for protected routes
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/orders
```

## Environment Variables

```
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
API_BASE_URL=http://localhost:5000
```

## Mock Data

The server initializes with sample data:

### Suppliers
- Fresh Fish Co (Manila)
- Oceanic Delights (Navotas)

### Sample Inventory
- Bangus (150/kg)
- Tilapia (120/kg)
- Salmon (350/kg)
- Lapu-Lapu (280/kg)
- Dory (200/kg)
- Tuna (320/kg)

## Future Enhancements

- Database integration (MongoDB/PostgreSQL)
- Real payment gateway
- WebSocket for real-time updates
- Email/SMS notifications
- Advanced routing algorithm
- Caching layer
- API rate limiting
- Comprehensive logging

## Dependencies

- **express** - Web framework
- **cors** - CORS middleware
- **dotenv** - Environment variables
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **axios** - HTTP client (for external integrations)

## Development Dependencies

- **nodemon** - Auto-reload on file changes

## Scripts

- `npm start` - Run production server
- `npm run dev` - Run development server with auto-reload

## API Response Format

Success:
```json
{
  "message": "Success",
  "data": {}
}
```

Error:
```json
{
  "error": "Error message"
}
```

---

For full project documentation, see the main README.md
