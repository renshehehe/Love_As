# LOVE-AS Testing Guide

Complete testing guide for all new features: Route Optimization, Chat, and Notifications.

## Prerequisites

1. **Backend Running**
   ```bash
   cd backend
   npm install
   npm start
   # Running on http://localhost:5000
   ```

2. **Frontend Running**
   ```bash
   cd frontend
   npm install
   npm start
   # Running on http://localhost:3000
   ```

3. **Test Accounts**
   - Create 2 accounts: 1 buyer, 1 supplier

---

## Test Suite 1: Route Optimization

### Scenario 1.1: Single Supplier Route
**Objective:** Verify route calculation for single supplier

**Steps:**
```
1. Login as buyer
2. View suppliers list
3. Select 1 supplier
4. Click "Show Route Optimizer"
5. Click "Generate Route"
```

**Expected Results:**
- ✅ Route displays supplier information
- ✅ Distance calculated (should be reasonable)
- ✅ Estimated delivery time shown
- ✅ Algorithm shown: "nearest-neighbor-2opt"

**Verify:**
```javascript
Response should contain:
{
  "route": [{ supplier info }],
  "totalDistance": < 10,  // km
  "estimatedDeliveryMinutes": 30-60,
  "algorithm": "nearest-neighbor-2opt"
}
```

---

### Scenario 1.2: Multiple Suppliers Route (3-5)
**Objective:** Verify nearest neighbor with 2-opt optimization

**Steps:**
```
1. Login as buyer
2. Select 3-5 different suppliers
3. Click "Show Route Optimizer"
4. Click "Generate Route"
5. Note the sequence
```

**Expected Results:**
- ✅ Route optimized with sequence numbers
- ✅ Total distance less than sum of individual distances
- ✅ Suppliers listed in efficient order
- ✅ Delivery time reasonable for all stops

**Verify:**
```javascript
// Should show better efficiency
Supplier 1 = 2.5 km
Supplier 2 = 3.2 km
Supplier 3 = 1.8 km
// Optimal order should minimize backtracking
```

---

### Scenario 1.3: Route Analysis
**Objective:** Verify route quality metrics

**Steps:**
```
1. Select 3-4 suppliers
2. Click "Show Route Optimizer"
3. Click "Analyze" button instead of "Generate Route"
```

**Expected Results:**
- ✅ Analysis grid shows all metrics
- ✅ Improvement percentage shown
- ✅ Optimized distance < Nearest Neighbor distance
- ✅ Time efficiency metric displayed

**Verify Numbers:**
```javascript
Analysis should show:
- Total Suppliers: 3-4
- Average Distance: 2-5 km
- NN Distance: X km
- Optimized Distance: < X km
- Improvement: 5-20%
- Time Efficiency: >80%
```

---

### Scenario 1.4: Large Scale Route (10+ Suppliers)
**Objective:** Verify clustering algorithm works

**Steps:**
```
1. Mock test: Modify code to test with many suppliers
2. Or select maximum suppliers available
3. Generate route
```

**Expected Results:**
- ✅ Algorithm switches to "clustered-nearest-neighbor"
- ✅ Still completes in reasonable time
- ✅ Suppliers grouped logically

---

### Scenario 1.5: Shortest Path Endpoint
**Objective:** Test direct route feature

**Use Postman/curl:**
```bash
POST http://localhost:5000/api/routing/shortest-path
Body:
{
  "startLocation": { "lat": 14.5995, "lng": 120.9842 },
  "endLocation": { "lat": 14.6021, "lng": 120.9885 }
}
```

**Verify Response:**
```json
{
  "distance": 2.5,
  "estimatedDeliveryMinutes": 7
}
```

---

## Test Suite 2: Chat System

### Scenario 2.1: Send Message (Buyer to Supplier)
**Objective:** Test message sending functionality

**Steps:**
```
1. Login as buyer
2. Go to BuyerDashboard
3. Locate Chat component
4. Select a supplier from dropdown
5. Type message: "Hello, when is delivery?"
6. Click "Send"
```

**Expected Results:**
- ✅ Message appears in chat
- ✅ Sender shown as buyer name
- ✅ Timestamp displayed
- ✅ No errors in console

**Verify:**
```javascript
Message in chat should show:
- Sender name (buyer)
- Message content
- Timestamp
- Read status
```

---

### Scenario 2.2: View Message History
**Objective:** Test message retrieval

**Steps:**
```
1. After sending message in 2.1
2. Keep chat component open
3. Wait 2-3 seconds
4. Message should appear
5. Refresh page
6. Messages should persist
```

**Expected Results:**
- ✅ Previous messages visible
- ✅ Conversation history maintained
- ✅ Latest messages at bottom

---

### Scenario 2.3: Receive Message (Supplier Response)
**Objective:** Test receiving messages

**Steps:**
```
1. Open second browser/tab with supplier logged in
2. Go to SupplierDashboard
3. Open Chat component
4. Select same buyer from dropdown
5. Type response: "Delivery at 3 PM"
6. Send message
```

**Expected Results:**
- ✅ Buyer sees new message in chat
- ✅ Message appears after polling interval (2 sec)
- ✅ Supplier name shown as sender

---

### Scenario 2.4: Chat Notifications
**Objective:** Test chat triggers notifications

**Steps:**
```
1. Buyer sends message to supplier
2. Supplier is on different page (not in chat)
3. Check notification bell
```

**Expected Results:**
- ✅ Unread count increments
- ✅ Notification shows "New message from [Buyer]"
- ✅ Clicking goes to chat

---

### Scenario 2.5: Multiple Conversations
**Objective:** Test multiple supplier conversations

**Steps:**
```
1. Send message to Supplier A
2. Send message to Supplier B
3. Switch between suppliers in dropdown
4. Verify each has separate messages
```

**Expected Results:**
- ✅ Messages separated by supplier
- ✅ History maintained for each
- ✅ Dropdown shows all conversations

---

## Test Suite 3: Notification System

### Scenario 3.1: Order Created Notification
**Objective:** Test order creation triggers notification

**Steps:**
```
1. Login as buyer
2. Select supplier and items
3. Enter delivery address
4. Click "Place Order (50% Reservation)"
5. Check notification bell
```

**Expected Results:**
- ✅ Bell icon shows badge with count
- ✅ Click to see "Order Created" notification
- ✅ Shows order ID in message
- ✅ Unread status shown

**Check Notification:**
```
Type: order_created
Title: Order Created
Message: Your order has been placed
```

---

### Scenario 3.2: Payment Notification
**Objective:** Test payment processing notification

**Steps:**
```
1. After order placed (from 3.1)
2. View order in dashboard
3. Click "Pay ₱[amount]" button
4. Select payment method
5. Enter mobile number
6. Confirm payment
7. Check notification
```

**Expected Results:**
- ✅ "Payment Received" notification appears
- ✅ Shows amount processed
- ✅ Shows payment method
- ✅ Transaction ID included
- ✅ Unread indicator

---

### Scenario 3.3: Stock Alert Notification
**Objective:** Test inventory notification

**Steps:**
```
1. Login as supplier
2. Update inventory item quantity to very low (< 5)
3. Check notification bell
```

**Expected Results:**
- ✅ "Stock Low" notification appears
- ✅ Shows item name
- ✅ Shows current quantity
- ✅ Notification marked as important type

---

### Scenario 3.4: Notification Bell UI
**Objective:** Test notification display component

**Steps:**
```
1. Generate 3-5 notifications (orders, payments)
2. Look at notification bell
3. Click bell icon
```

**Expected Results:**
- ✅ Badge shows correct unread count
- ✅ Dropdown lists all notifications
- ✅ Each shows type icon, title, message
- ✅ Timestamps relative (e.g., "2m ago")
- ✅ Can see "read" vs "unread" status

---

### Scenario 3.5: Mark as Read
**Objective:** Test marking notification as read

**Steps:**
```
1. Click on unread notification
2. Notification marked as read (visual change)
3. or click checkmark icon
```

**Expected Results:**
- ✅ Unread count decreases
- ✅ Notification styling changes
- ✅ No error messages

---

### Scenario 3.6: Delete Notification
**Objective:** Test notification deletion

**Steps:**
```
1. Hover over notification
2. Click delete/trash icon if available
3. Or confirm in dialog
```

**Expected Results:**
- ✅ Notification removed from list
- ✅ Count updated
- ✅ No errors

---

### Scenario 3.7: Notification Types Coverage
**Objective:** Verify all notification types work

**Steps:**
```
Create notifications for each type:
- ✅ order_created (from placing order)
- ✅ order_confirmed (supplier confirms)
- ✅ order_shipped (supplier updates status)
- ✅ payment_received (process payment)
- ✅ payment_pending (create order)
- ✅ message_received (send message)
- ✅ stock_low (update inventory low)
- ✅ stock_available (update inventory high)
```

---

## Integration Tests

### Test 1: Complete Order Workflow with All Features

**Buyer Side:**
```
1. Register as buyer
   ✅ Notification: Welcome message

2. Browse suppliers
   ✅ Route optimizer shows total distance

3. Optimize route for 3 suppliers
   ✅ See optimized sequence
   ✅ See improvement %

4. Place order
   ✅ Notification: Order created

5. Chat with supplier
   ✅ Message sent
   ✅ Notification: For supplier
   ✅ Supplier responds
   ✅ Notification: Chat message received

6. Process payment
   ✅ Notification: Payment received
   ✅ Order status updates
   ✅ Notification: Order confirmed (from supplier)

7. Track delivery
   ✅ Multiple status notifications
   ✅ Delivery time updates
   ✅ Final "Delivered" notification
```

**Supplier Side:**
```
1. Register as supplier
   ✅ Profile setup notification

2. Add inventory
   ✅ Can manage items and quantities

3. Receive order
   ✅ Notification: New order received
   ✅ View buyer details

4. Respond to chat
   ✅ Buyer previously sent message
   ✅ Can see message history
   ✅ Send response
   ✅ Notification sent to buyer

5. Process order
   ✅ Update status: preparing
   ✅ Notification sent to buyer
   ✅ Update status: shipped
   ✅ Notification: Order on the way
   ✅ Update status: delivered
   ✅ Notification: Order delivered

6. Inventory alerts
   ✅ See low stock notifications
   ✅ Update quantities
   ✅ Stock restored notifications
```

---

## Browser Console Testing

### Check for Errors
```javascript
// Open DevTools (F12) → Console tab
// Should have NO errors, only info logs
```

### Verify API Calls
```javascript
// Open DevTools → Network tab
// Should see:
GET /api/notifications
GET /api/chat/messages
POST /api/routing/optimize
POST /api/payments/process
etc.
// All with 200 status
```

### Check React Errors
```javascript
// Should see no React errors
// Check console for warnings about missing keys
```

---

## Performance Testing

### Notification Polling Performance
```javascript
// Should poll every 5 seconds
// CPU usage: Minimal
// Memory: Should not increase
```

### Chat Polling Performance
```javascript
// Should poll every 2 seconds
// Network: ~1KB per request
// Response time: <100ms
```

### Route Optimization Performance
```javascript
// 3-5 suppliers: <50ms
// 6-10 suppliers: <100ms
// 10+ suppliers: <500ms
```

---

## Edge Cases to Test

### 1. Empty Lists
```
- No suppliers selected
  ✅ Route optimizer shows error
  
- No notifications
  ✅ Bell shows "0" or empty state
  
- No messages
  ✅ Chat shows "No messages yet"
```

### 2. Invalid Data
```
- Supplier with no location
  ✅ Route optimizer handles gracefully
  
- Missing required fields
  ✅ Error message shown to user
  
- Malformed chat message
  ✅ Validation prevents sending
```

### 3. Network Issues
```
- API unreachable
  ✅ Graceful error messages
  
- Slow responses
  ✅ Loading states shown
  
- Lost connection
  ✅ Retry mechanism or offline message
```

### 4. Concurrent Operations
```
- Send multiple messages quickly
  ✅ All queued and sent
  
- Place order while paying
  ✅ Proper error handling
  
- Route while shopping
  ✅ No conflicts
```

---

## Regression Testing Checklist

After any changes, verify:
- [ ] Route optimization still calculates correctly
- [ ] Chat messages still send/receive
- [ ] Notifications still trigger
- [ ] No new console errors
- [ ] All buttons still clickable
- [ ] Styling looks correct
- [ ] Mobile responsive still works
- [ ] Performance acceptable

---

## Success Criteria

### Route Optimization ✅
- [ ] Routes calculate correctly
- [ ] 2-opt shows improvement
- [ ] Handles edge cases gracefully
- [ ] Performance acceptable
- [ ] UI responsive and clear

### Chat ✅
- [ ] Messages send/receive properly
- [ ] History persists
- [ ] Notifications trigger
- [ ] No duplicates shown
- [ ] Works across browsers

### Notifications ✅
- [ ] All types trigger correctly
- [ ] Bell shows accurate counts
- [ ] Mark as read works
- [ ] Auto-refreshes on schedule
- [ ] Related actions work (click to view)

---

## Reporting Issues

If you find bugs, document:
1. **Steps to reproduce**
2. **Expected behavior**
3. **Actual behavior**
4. **Browser/OS** used
5. **Console errors** (if any)
6. **Screenshot** (if helpful)

Example:
```
Title: Route optimization not calculating
Steps:
1. Select 3 suppliers
2. Click "Generate Route"

Expected: Route should show in 5 seconds
Actual: Shows "Loading..." indefinitely

Browser: Chrome 120
Error: "Cannot read property 'location' of undefined"
```

---

## Test Data

### Sample Buyer
```
Email: buyer@love-as.com
Password: buyer123
Role: Buyer
Phone: 09171234567
```

### Sample Supplier
```
Email: supplier@love-as.com
Password: supplier123
Role: Supplier
Phone: 09876543210
Location: 14.6021, 120.9885
```

### Sample Order
```
SupplierId: SUP001
Items: [
  { name: "Fresh Tuna", quantity: 2 },
  { name: "Bangus", quantity: 3 }
]
Total: ₱2500
Payment: ₱1250 (50%)
```

---

## Conclusion

This testing guide covers all scenarios for the three new features. When all tests pass, the platform is ready for production use.

**Happy Testing! 🧪**
