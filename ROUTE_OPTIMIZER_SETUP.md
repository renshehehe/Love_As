# Route Optimizer Setup Guide

## What Was Fixed

### 1. ✅ Chat Issue - Buyer Conversations Now Work
- Fixed the conversation matching logic in the backend for buyers
- Buyers can now see all suppliers as conversation options
- Chat works seamlessly for both buyers and suppliers

**Backend File Updated:** `backend/src/routes/chat.js`

### 2. ✅ Route Optimizer Now Uses Google Maps
- Replaced Leaflet with @react-google-maps/api for better real-world location support
- Interactive map with markers and route visualization
- Support for Barotac Nuevo, Iloilo and other specific locations
- Real-time route display with distance and delivery time calculations

**Frontend Files Updated:**
- `frontend/src/components/RouteOptimizer.js` - Complete rewrite with Google Maps
- `frontend/package.json` - Added @react-google-maps/api dependency
- `frontend/.env` - Added Google Maps API key placeholder

---

## Setup Instructions

### Step 1: Get Your Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable these APIs:
   - **Maps JavaScript API**
   - **Directions API** (optional, for route optimization)
   - **Places API** (optional, for location search)

4. Create an API Key:
   - Go to Credentials → Create Credentials → API Key
   - Restrict it to your frontend domain for security

### Step 2: Add the API Key to Your Frontend

Update your `.env` file in the frontend directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=1090568056973-jhe8tbed6ea9o51gind3erde7k3b4t6q.apps.googleusercontent.com
REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_ACTUAL_API_KEY_HERE
```

Replace `YOUR_ACTUAL_API_KEY_HERE` with your actual Google Maps API key.

### Step 3: Restart Your Frontend

```bash
cd frontend
npm start
```

---

## Features

### Route Optimizer Features:
✅ **Interactive Google Map** - View real-time route on map
✅ **Supplier Location** - Dark teal marker showing warehouse
✅ **Delivery Stops** - Purple numbered markers for each delivery
✅ **Route Visualization** - Purple dashed line showing optimized path
✅ **Clickable Markers** - Click on any marker to see details
✅ **Route Statistics** - Distance, delivery time, and algorithm info
✅ **Delivery Sequence List** - Ordered list of all stops
✅ **Distance Calculations** - Real distance between delivery points

### Chat Features:
✅ **Buyer-Supplier Conversations** - Buyers can chat with all suppliers
✅ **Supplier-Buyer Conversations** - Suppliers can chat with order buyers
✅ **Unread Message Badges** - See unread count
✅ **Real-time Message Updates** - Messages sync every 5 seconds
✅ **Message Timestamps** - See when each message was sent

---

## How to Use Route Optimizer

### As a Supplier:

1. Log in to Supplier Dashboard
2. Click "🗺️ Show Route Optimizer"
3. Select optimization algorithm:
   - **Nearest Neighbor + 2-Opt** - Better optimization
   - **Quick Analysis** - Fast analysis
4. Click "Generate Delivery Route"
5. View the interactive map with:
   - Your warehouse location
   - All delivery stops
   - Optimized route path
   - Distance and time estimates

### As a Buyer:

1. Log in to Buyer Dashboard
2. Click on "💬" chat button
3. Select a supplier to start conversation
4. Send messages to discuss orders

---

## Troubleshooting

### "Google Maps API key not configured"
- Make sure you added `REACT_APP_GOOGLE_MAPS_API_KEY` to your `.env` file
- The key must start with `AIza...`
- Restart your frontend with `npm start`

### Map not showing
- Check if Google Maps API is enabled in Google Cloud Console
- Verify your API key is valid
- Check browser console for error messages

### Route not optimizing
- Make sure you have orders with buyer locations
- Check that supplier location is set
- Verify backend is running on port 5000

### Chat conversations not showing
- Refresh the page (messages update every 5 seconds)
- Ensure you're logged in with the correct role
- Check that orders exist for supplier-buyer matching

---

## API Endpoints

The Route Optimizer uses these backend endpoints:

- `POST /api/routing/optimize` - Generate optimized delivery route
- `POST /api/routing/analyze-route` - Quick route analysis
- `GET /api/chat/conversations` - Get all conversations
- `GET /api/chat/messages/:conversationUserId` - Get messages
- `POST /api/chat/send` - Send a message

---

## Environment Variables

```env
# Frontend (.env)
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# Backend (.env)
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret
API_BASE_URL=http://localhost:5000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

---

## Testing

### Test Data (Already in Mock Data):

**Supplier:**
- Email: supplier@test.com
- Password: password123
- Location: Barotac Nuevo Fish Market (14.5995, 120.9842)

**Buyer:**
- Email: buyer@test.com
- Password: password123
- Multiple sample orders with different locations

---

## Support

For issues or questions:
1. Check the browser console for error messages
2. Verify all environment variables are set
3. Ensure both frontend and backend are running
4. Check network tab in browser DevTools for API calls

