# LOVE-As Frontend

React web application for the LOVE-As fish selling platform.

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm start
```

App will run on `http://localhost:3000` with hot-reload enabled.

### Production Build

```bash
npm run build
```

## Project Structure

```
src/
├── App.js                  # Main app component with routing
├── index.js               # Entry point
├── pages/
│   ├── LoginPage.js       # Login page
│   ├── RegisterPage.js    # Registration page
│   ├── BuyerDashboard.js  # Buyer dashboard
│   └── SupplierDashboard.js # Supplier dashboard
├── components/            # Reusable components (expandable)
├── context/
│   ├── AuthContext.js     # Authentication context
│   └── ProtectedRoute.js  # Route protection
├── utils/
│   └── api.js            # Axios instance
└── styles/
    ├── global.css        # Global styles
    ├── Auth.css          # Auth pages styles
    ├── BuyerDashboard.css   # Buyer dashboard styles
    └── SupplierDashboard.css # Supplier dashboard styles
```

## Pages

### Authentication
- **LoginPage** (`/login`) - Login with email/password
- **RegisterPage** (`/register`) - Register as buyer or supplier

### Protected Routes
- **BuyerDashboard** (`/buyer/dashboard`) - Browse suppliers, place orders
- **SupplierDashboard** (`/supplier/dashboard`) - Manage inventory and orders

## Key Features

### Buyer Features
- Browse nearby suppliers sorted by distance
- View supplier ratings and inventory
- Add items to cart
- Place orders with 50% reservation
- Track order status
- View payment history

### Supplier Features
- View supplier profile and ratings
- Manage product inventory (add, edit, delete)
- Track incoming orders
- Update order status
- Process order payments

## Environment Variables

Create `.env` file:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Authentication

The app uses JWT tokens stored in localStorage:
- Token is automatically included in all API requests
- Protected routes redirect to login if not authenticated
- Logout clears token and user data

## Styling

- Global styles in `global.css`
- Page-specific styles in separate CSS files
- Responsive design with CSS Grid and Flexbox
- Color scheme: Teal (#17a2b8) primary color

## API Integration

Uses Axios with interceptors:
- Automatic token injection in headers
- Centralized API configuration
- Error handling

## Demo Accounts

```
Buyer:
- Email: buyer@demo.com
- Password: password

Supplier:
- Email: supplier@demo.com
- Password: password
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Dependencies

- **react** - UI library
- **react-dom** - DOM rendering
- **react-router-dom** - Navigation
- **axios** - HTTP client
- **react-scripts** - Build tools

## Available Scripts

- `npm start` - Run development server
- `npm run build` - Create production build
- `npm test` - Run tests (not configured yet)
- `npm run eject` - Eject from create-react-app (irreversible)

## Future Enhancements

- Payment gateway UI components
- Real-time notifications
- Map integration with route visualization
- Image uploads for products
- Advanced filtering and search
- Rating and review system UI
- Wishlist feature
- Mobile responsive improvements
- Dark mode
- Multi-language support

## Troubleshooting

### Blank page after login
- Check browser console for errors
- Verify backend is running on port 5000
- Clear browser cache

### API calls failing
- Ensure REACT_APP_API_URL is correct in .env
- Check if backend server is running
- Look at Network tab in DevTools for error details

### Port 3000 already in use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

## Performance Tips

- Use React DevTools browser extension
- Check Network tab for unnecessary API calls
- Lazy load pages as app grows
- Implement caching for supplier data

---

For full project documentation, see the main README.md
