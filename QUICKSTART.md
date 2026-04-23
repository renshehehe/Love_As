# LOVE-As Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Start Backend Server
```bash
npm run dev
```
Expected output: `LOVE-As Backend running on http://localhost:5000`

### Step 3: Install Frontend Dependencies (in a new terminal)
```bash
cd frontend
npm install
```

### Step 4: Start Frontend App
```bash
npm start
```
Expected: Browser opens to `http://localhost:3000`

### Step 5: Login with Demo Accounts

**Buyer Demo:**
- Email: `buyer@demo.com`
- Password: `password`

**Supplier Demo:**
- Email: `supplier@demo.com`  
- Password: `password`

---

## 📱 What You Can Do

### As a Buyer
1. ✅ Browse suppliers near you (sorted by distance)
2. ✅ View fish inventory and prices
3. ✅ Add items to cart
4. ✅ Place orders (50% payment required)
5. ✅ Track order status
6. ✅ View order history

### As a Supplier
1. ✅ View your store info and ratings
2. ✅ Update product prices and stock
3. ✅ See incoming orders
4. ✅ Change order status (pending → confirmed → shipped → delivered → completed)
5. ✅ Monitor payment status

---

## 🔧 Troubleshooting

**Port 5000 in use?**
```bash
# Windows
taskkill /F /IM node.exe

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

**Port 3000 in use?**
```bash
# Windows
taskkill /F /IM node.exe

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

**CORS error?**
- Make sure backend is running first
- Check that frontend `.env` has `REACT_APP_API_URL=http://localhost:5000/api`

**Blank page on frontend?**
- Open DevTools (F12)
- Check Console tab for errors
- Refresh the page (Ctrl+R)

---

## 📚 Full Documentation

Read the main `README.md` for:
- Complete API documentation
- Environment variables setup
- Technology stack details
- Future roadmap

---

## 🎯 Test Scenarios

### Scenario 1: Place an Order (Buyer)
1. Login as buyer
2. Click on a supplier (e.g., "Fresh Fish Co")
3. Click "Add to Cart" on some fish
4. Click "Place Order"
5. Go to "My Orders" to see your order

### Scenario 2: Update Inventory (Supplier)  
1. Login as supplier
2. In Inventory section, click "Edit" on a product
3. Change the price or stock quantity
4. Click "Save"
5. Verify it updated

### Scenario 3: Process an Order (Supplier)
1. Login as supplier
2. Scroll to "Incoming Orders"
3. Click the status dropdown
4. Change status: pending → confirmed → shipped → delivered → completed
5. See payment progress

---

## 💡 Pro Tips

- Use right-click → Reload on frontend if you make changes to frontend code
- Open Chrome DevTools (F12) → Network tab to see API calls
- Check browser Console for error messages
- Default location is Manila (14.5995, 120.9842) - suppliers show distance from there
- Passwords are stored hashed (bcrypt) - never stored in plaintext

---

**Enjoy the LOVE-As platform! 🎉**
