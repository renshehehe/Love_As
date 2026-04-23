# LOVE-AS Chat & Notification System

## Overview

The LOVE-AS platform now includes a comprehensive **Real-Time Chat System** and **Notification System** for seamless communication between buyers and suppliers, along with system-wide notifications for all key events.

## Features

### 1. Real-Time Chat System

**Location:** `src/components/Chat.js`

#### Capabilities:
- Direct messaging between buyers and suppliers
- Real-time message delivery (with polling)
- Message history persistence
- User identification in messages
- Typing indicators support
- Message timestamps

#### API Endpoints:

##### GET `/api/chat/messages`
Retrieve chat messages (filtered by sender/recipient)

**Query Parameters:**
- `senderId`: (Optional) Filter by sender
- `recipientId`: (Optional) Filter by recipient
- `conversationId`: (Optional) Filter by conversation

**Response:**
```json
{
  "messages": [
    {
      "id": "MSG001",
      "senderId": "USR123",
      "senderName": "John Buyer",
      "recipientId": "SUP456",
      "recipientName": "Fresh Fish Co",
      "content": "How's the delivery?",
      "timestamp": "2026-04-18T14:30:00Z",
      "read": true
    }
  ]
}
```

##### POST `/api/chat/send`
Send a new message

**Request Body:**
```json
{
  "recipientId": "SUP456",
  "content": "When will the order arrive?",
  "recipientType": "supplier"
}
```

**Response:**
```json
{
  "id": "MSG001",
  "message": "Message sent successfully",
  "timestamp": "2026-04-18T14:30:00Z"
}
```

##### GET `/api/chat/conversations`
Get all active conversations for current user

**Response:**
```json
{
  "conversations": [
    {
      "id": "CONV001",
      "participantId": "SUP456",
      "participantName": "Fresh Fish Co",
      "lastMessage": "Order confirmed",
      "lastMessageTime": "2026-04-18T14:30:00Z",
      "unreadCount": 3
    }
  ]
}
```

### 2. Notification System

**Location:** 
- Backend: `backend/src/routes/notifications.js`
- Frontend: `src/context/NotificationContext.js`
- Display: `src/components/NotificationDisplay.js`

#### Notification Types:

| Type | Trigger | Example |
|------|---------|---------|
| `order_created` | New order placed | "Order #ORD001 created successfully" |
| `order_confirmed` | Supplier confirms order | "Supplier confirmed your order" |
| `order_shipped` | Order on delivery | "Your order is on the way!" |
| `order_delivered` | Order delivered | "Order delivered to your address" |
| `payment_received` | Payment processed | "Payment of ₱500 received" |
| `payment_pending` | Payment awaiting | "Payment pending: ₱2500 remaining" |
| `stock_low` | Low inventory alert | "Stock running low for item X" |
| `stock_available` | New stock available | "Item X is back in stock!" |
| `message_received` | New message | "New message from Fresh Fish Co" |
| `delivery_update` | Route/delivery update | "Your order will arrive in 30min" |
| `promo` | Promotional offer | "Special discount on fresh fish!" |

#### API Endpoints:

##### GET `/api/notifications`
Get all notifications for current user

**Query Parameters:**
- `limit`: (Optional, default: 20) Number of notifications to fetch
- `status`: (Optional) Filter by 'read' or 'unread'
- `type`: (Optional) Filter by notification type

**Response:**
```json
{
  "notifications": [
    {
      "id": "NOT001",
      "userId": "USR123",
      "type": "order_created",
      "title": "Order Created",
      "message": "Your order #ORD001 has been created",
      "relatedId": "ORD001",
      "read": false,
      "createdAt": "2026-04-18T14:30:00Z"
    }
  ],
  "unreadCount": 5
}
```

##### POST `/api/notifications/mark-read`
Mark notification as read

**Request Body:**
```json
{
  "notificationIds": ["NOT001", "NOT002"]
}
```

##### DELETE `/api/notifications/:id`
Delete a notification

##### GET `/api/notifications/unread-count`
Get count of unread notifications

**Response:**
```json
{
  "unreadCount": 5
}
```

### 3. Frontend Components

#### Chat Component

**File:** `src/components/Chat.js`

**Features:**
- Message display with sender information
- Message input field
- Auto-refresh messages every 2 seconds
- Recipient selection
- Send confirmation

**Usage:**
```jsx
<Chat />
```

**Props:** None (uses AuthContext for user info)

**State:**
```javascript
- messages: Array of message objects
- recipients: Array of potential recipients
- selectedRecipient: Currently selected recipient
- messageContent: Current message being typed
- loading: Loading state
```

#### Notification Display Component

**File:** `src/components/NotificationDisplay.js`

**Features:**
- Bell icon with unread count badge
- Dropdown notification list
- Mark as read functionality
- Delete notification option
- Auto-refresh every 5 seconds
- Click notification to navigate to related item

**Usage:**
```jsx
<NotificationDisplay />
```

**Display Format:**
```
🔔 [5]
├─ 🛒 Order Created - "Order #ORD001 placed"
├─ ✅ Order Confirmed - "Supplier confirmed"
├─ 💳 Payment Received - "₱500 processed"
├─ 📦 Order Shipped - "Your order is on the way!"
└─ 💬 Message - "New message from Fresh Fish Co"
```

#### Notification Context

**File:** `src/context/NotificationContext.js`

**Provides:**
- `notifications`: Array of current notifications
- `unreadCount`: Number of unread notifications
- `addNotification(notification)`: Add new notification
- `markAsRead(notificationId)`: Mark as read
- `deleteNotification(notificationId)`: Delete notification

**Usage:**
```jsx
const { notifications, unreadCount, addNotification } = useContext(NotificationContext);
```

## Notification Flow

### Order Creation Flow:
```
User places order
  ↓
createOrder() in orders.js
  ↓
createNotification() helper called
  ↓
Notification saved to mockData.notifications
  ↓
Frontend polls GET /api/notifications
  ↓
NotificationContext updated
  ↓
NotificationDisplay re-renders
  ↓
User sees new notification
```

### Chat Message Flow:
```
User types message
  ↓
handleSendMessage() called
  ↓
POST /api/chat/send
  ↓
Message saved to mockData.messages
  ↓
Notification created for recipient
  ↓
Frontend polls GET /api/chat/messages
  ↓
Chat component re-renders
  ↓
Chat history updated
```

## Implementation Locations

### Backend

**Main Files:**
- `backend/src/routes/notifications.js` - Notification endpoints
- `backend/src/routes/chat.js` - Chat endpoints
- `backend/src/utils/helpers.js` - `createNotification()` helper
- `backend/src/routes/*.js` - Notification triggers

**Current Notification Triggers:**
- Auth: User registration, login
- Orders: Order creation, status updates, cancellation
- Inventory: Stock updates, low stock alerts
- Payments: Payment processing, completion
- Messages: New messages received

### Frontend

**Components:**
- `src/components/Chat.js` - Chat UI
- `src/components/NotificationDisplay.js` - Notification bell & list
- `src/context/NotificationContext.js` - State management
- `src/pages/BuyerDashboard.js` - Integration
- `src/pages/SupplierDashboard.js` - Integration

**Context Usage:**
- `AuthContext` - For user identification
- `NotificationContext` - For notification state
- `ChatContext` - For chat state (if implemented)

## Notification Examples

### Order System:
```javascript
// When order is placed
createNotification(
  buyerId, 
  'order_created', 
  'Order Created', 
  'Your order has been placed', 
  orderId
);

// When supplier confirms
createNotification(
  buyerId,
  'order_confirmed',
  'Order Confirmed',
  'Supplier confirmed your order',
  orderId
);

// When order is delivered
createNotification(
  buyerId,
  'order_delivered',
  'Order Delivered',
  'Your order has been delivered',
  orderId
);
```

### Payment System:
```javascript
createNotification(
  buyerId,
  'payment_received',
  'Payment Received',
  `Payment of ₱${amount} processed`,
  paymentId
);
```

### Inventory System:
```javascript
createNotification(
  supplierId,
  'stock_low',
  'Low Stock Alert',
  `${itemName} stock is low (${quantity} remaining)`,
  itemId
);
```

### Chat System:
```javascript
createNotification(
  recipientId,
  'message_received',
  'New Message',
  `Message from ${senderName}`,
  messageId
);
```

## Polling vs WebSocket

**Current Implementation:** Polling (Every 2-5 seconds)

**Why Polling:**
- Simpler to implement with mock data
- No additional dependencies
- Works with current mock storage
- Suitable for development/testing

**Future Enhancement:** WebSocket
```javascript
// Socket.io implementation for real-time updates
io.on('connection', (socket) => {
  socket.on('send_message', (message) => {
    // Broadcast to recipient
    io.to(message.recipientId).emit('receive_message', message);
  });
});
```

## Configuration

### Notification Settings (In frontend):
```javascript
const NOTIFICATION_POLL_INTERVAL = 5000; // 5 seconds
const MESSAGE_POLL_INTERVAL = 2000; // 2 seconds
const MAX_NOTIFICATIONS_DISPLAY = 10;
```

### Notification Retention:
- Keep in memory during session
- Optional: Save to localStorage
- Future: Database persistence

## Usage Examples

### Sending a Message:
```jsx
const sendMessage = async () => {
  try {
    await api.post('/chat/send', {
      recipientId: selectedRecipient.id,
      content: messageText,
      recipientType: 'supplier'
    });
    setMessageText('');
    // Refresh messages
    fetchMessages();
  } catch (err) {
    console.error('Error sending message:', err);
  }
};
```

### Checking Notifications:
```jsx
const { notifications, unreadCount } = useContext(NotificationContext);

useEffect(() => {
  if (unreadCount > 0) {
    console.log(`You have ${unreadCount} unread notifications`);
  }
}, [unreadCount]);
```

### Marking as Read:
```jsx
const handleNotificationClick = (notification) => {
  markAsRead(notification.id);
  navigateTo(`/order/${notification.relatedId}`);
};
```

## Analytics & Tracking

### Notification Metrics:
- Total notifications per user
- Read rate percentage
- Average time to read
- Click-through rate
- Notification type distribution

### Chat Metrics:
- Message count per conversation
- Average response time
- Most active time windows
- Supplier response rates

## Best Practices

1. **Notification Frequency**
   - Batch notifications where possible
   - Avoid notification spam
   - Implement quiet hours (optional)

2. **Message Content**
   - Keep messages concise
   - Include actionable information
   - Use clear, user-friendly language

3. **Performance**
   - Limit polling requests
   - Implement notification limits
   - Cache previous messages
   - Lazy load message history

4. **User Experience**
   - Toast-style notifications
   - Sound/vibration alerts (optional)
   - Mark as read on view
   - Quick actions in notifications

## Troubleshooting

**Issue**: Notifications not appearing
- Check NotificationContext is providing data
- Verify `/api/notifications` endpoint is working
- Check browser console for errors

**Issue**: Messages not sending
- Verify auth token is present
- Check `/api/chat/send` endpoint
- Ensure recipient ID is valid

**Issue**: Polling delays
- Check network latency
- Reduce poll interval if needed
- Consider WebSocket for real-time needs

## Future Enhancements

1. **Email Notifications**: Send important updates via email
2. **SMS Notifications**: Critical alerts via SMS
3. **Push Notifications**: Browser push notifications
4. **WebSocket Integration**: Real-time messaging
5. **Notification Preferences**: User-configurable settings
6. **Notification Center**: Centralized notification management
7. **Scheduled Notifications**: Send at specific times
8. **Notification Templates**: Consistent formatting

## Support

For issues or improvements, please check:
1. Backend routes: `backend/src/routes/chat.js`, `notifications.js`
2. Frontend components: `src/components/Chat.js`, `NotificationDisplay.js`
3. Context: `src/context/NotificationContext.js`
4. Helper functions: `backend/src/utils/helpers.js`
