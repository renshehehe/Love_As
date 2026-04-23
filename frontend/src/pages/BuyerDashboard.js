import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import Chat from '../components/Chat';
import '../styles/BuyerDashboard.css';

const BuyerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [suppliers, setSuppliers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState({ lat: 14.5995, lng: 120.9842 }); // Default Manila
  const [showPayment, setShowPayment] = useState(null); // orderId for payment
  const [paymentMethod, setPaymentMethod] = useState('gcash');
  const [mobileNumber, setMobileNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'payments'
  const pollIntervalRef = useRef(null);

  const fetchSuppliers = useCallback(async (location) => {
    try {
      setLoading(true);
      const res = await api.get('/suppliers', {
        params: { latitude: location.lat, longitude: location.lng }
      });
      setSuppliers(res.data);
    } catch (err) {
      console.error('Error fetching suppliers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch suppliers when location changes
  useEffect(() => {
    fetchSuppliers(userLocation);
  }, [userLocation, fetchSuppliers]);

  // Fetch orders and payment records
  const fetchOrdersAndPayments = useCallback(() => {
    Promise.all([
      api.get('/orders'),
      api.get('/payments/history')
    ])
      .then(([ordersRes, paymentsRes]) => {
        setOrders(ordersRes.data);
        setPaymentRecords(paymentsRes.data || []);
      })
      .catch(err => console.error('Error fetching orders/payments:', err));
  }, []);

  // Get user geolocation and fetch orders on mount
  useEffect(() => {
    fetchOrdersAndPayments();

    // Get geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          console.log('Using default location');
        }
      );
    }

    // Set up auto-refresh polling every 5 seconds
    pollIntervalRef.current = setInterval(() => {
      fetchOrdersAndPayments();
    }, 5000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [fetchOrdersAndPayments]);

  const [selectedQuantities, setSelectedQuantities] = useState({}); // Track selected quantities by item ID

  const addToCart = (item) => {
    // Get the selected quantity for this item, default to 1
    const selectedQty = parseFloat(selectedQuantities[item.id] || 1);
    
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c =>
        c.id === item.id ? { ...c, quantity: c.quantity + selectedQty } : c
      ));
    } else {
      setCart([...cart, { ...item, quantity: selectedQty }]);
    }
    
    // Reset the selected quantity for this item
    setSelectedQuantities(prev => ({ ...prev, [item.id]: 1 }));
  };

  const placeOrder = async () => {
    if (!selectedSupplier || cart.length === 0) return;

    try {
      const items = cart.map(item => ({
        fishId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      }));

      const res = await api.post('/orders', {
        supplierId: selectedSupplier.id,
        items,
        buyerName: user.name,
        buyerPhone: user.phone,
        buyerLocation: userLocation,
        deliveryAddress: deliveryAddress
      });

      alert('Order placed successfully! Order ID: ' + res.data.order.id);
      setCart([]);
      setSelectedSupplier(null);
      setDeliveryAddress('');
      // Immediately update local state with new order
      setOrders([...orders, res.data.order]);
    } catch (err) {
      alert('Error placing order: ' + err.response?.data?.error);
    }
  };

  const processPayment = async (orderId, order) => {
    if (!mobileNumber) {
      alert('Please enter mobile number');
      return;
    }

    try {
      setPaymentLoading(true);
      const res = await api.post('/payments/process', {
        orderId,
        amount: order.reservationAmount,
        paymentMethod,
        mobileNumber,
        transactionId: 'TXN' + Date.now()
      });

      const updatedOrder = res.data.order;
      const payment = res.data.payment;

      // Immediately update local order state
      setOrders(orders.map(o => o.id === orderId ? updatedOrder : o));
      // Add payment to payment records
      setPaymentRecords([...paymentRecords, payment]);

      alert(`Payment of ₱${order.reservationAmount} processed successfully!\nPayment Method: ${paymentMethod.toUpperCase()}\nMobile: ${mobileNumber}\nTransaction ID: ${payment.transactionId}`);
      setShowPayment(null);
      setMobileNumber('');
      setPaymentMethod('gcash');
    } catch (err) {
      alert('Payment failed: ' + err.response?.data?.error);
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>LOVE-AS Buyer</h1>
          <div className="user-info">
            <span>{user?.name}</span>
            <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <Chat />
        <div className="container">
          <div className="grid">
            <section className="suppliers-section">
              <h2>Available Suppliers</h2>
              {loading ? (
                <p>Loading suppliers...</p>
              ) : suppliers.length === 0 ? (
                <p>No suppliers available</p>
              ) : (
                <div className="suppliers-grid">
                  {suppliers.map(supplier => (
                    <div
                      key={supplier.id}
                      className={`supplier-card ${selectedSupplier?.id === supplier.id ? 'selected' : ''}`}
                      onClick={() => setSelectedSupplier(supplier)}
                    >
                      <h3>{supplier.name}</h3>
                      <div className="supplier-info">
                        <p>📍 Distance: {supplier.distance?.toFixed(1) || 'N/A'} km</p>
                        <p>⭐ Rating: {supplier.rating}/5</p>
                        <p>📦 Orders: {supplier.totalOrders}</p>
                      </div>
                      <p className="address">{supplier.address}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {selectedSupplier && (
              <section className="inventory-section">
                <h2>{selectedSupplier.name} - Inventory</h2>
                <div className="inventory-list">
                  {selectedSupplier.inventory && selectedSupplier.inventory.map(item => (
                    <div key={item.id} className="inventory-item">
                      <div>
                        <h4>{item.name}</h4>
                        <p>₱{item.price} per {item.unit}</p>
                        <p className="stock">Stock: {item.quantity} {item.unit}</p>
                      </div>
                      <div className="add-to-cart-group">
                        <select
                          value={selectedQuantities[item.id] || 1}
                          onChange={(e) => setSelectedQuantities(prev => ({ ...prev, [item.id]: parseFloat(e.target.value) }))}
                          className="quantity-select"
                        >
                          {item.quantityOptions && item.quantityOptions.length > 0 ? (
                            item.quantityOptions.map(qty => (
                              <option key={qty} value={qty}>{qty} {item.unit}</option>
                            ))
                          ) : (
                            <>
                              <option value="0.25">1/4 {item.unit}</option>
                              <option value="0.333">1/3 {item.unit}</option>
                              <option value="0.5">1/2 {item.unit}</option>
                              <option value="1">1 {item.unit}</option>
                              <option value="2">2 {item.unit}</option>
                              <option value="5">5 {item.unit}</option>
                            </>
                          )}
                        </select>
                        <button
                          className="btn btn-primary"
                          onClick={() => addToCart(item)}
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {cart.length > 0 && (
            <section className="cart-section">
              <h2>Cart</h2>
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <span>{item.name}</span>
                    <span>x{item.quantity} @ ₱{item.price}</span>
                    <span>₱{item.quantity * item.price}</span>
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label>Delivery Address</label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your delivery address"
                />
              </div>
              <div className="cart-total">
                <strong>Total: ₱{cart.reduce((sum, item) => sum + item.quantity * item.price, 0)}</strong>
                <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>📍 Your Location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}</p>
              </div>
              <button className="btn btn-primary" onClick={placeOrder}>
                Place Order (50% Reservation)
              </button>
            </section>
          )}



          <section className="orders-section">
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
              <button
                className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('orders')}
              >
                My Orders ({orders.length})
              </button>
              <button
                className={`btn ${activeTab === 'payments' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('payments')}
              >
                Payment History ({paymentRecords.length})
              </button>
            </div>

            {activeTab === 'orders' && (
              <div>
                <h2 style={{ marginBottom: '16px' }}>My Orders</h2>
                {orders.length === 0 ? (
                  <p>No orders yet</p>
                ) : (
                  <div className="orders-list">
                    {orders.map(order => {
                      const orderPayments = paymentRecords.filter(p => p.orderId === order.id);
                      const remainingBalance = order.totalPrice - order.paidAmount;
                      const paymentStatus = order.paidAmount >= order.reservationAmount ? '✓ Reservation Paid' : '⏳ Awaiting Payment';
                      return (
                        <div key={order.id} className="order-card">
                          <div className="order-header">
                            <h4>Order {order.id}</h4>
                            <span className={`status status-${order.status}`}>{order.status.toUpperCase()}</span>
                          </div>
                          {order.supplierName && <p><strong>Supplier:</strong> {order.supplierName}</p>}
                          <p><strong>Items:</strong> {order.items.map(i => i.name).join(', ')}</p>
                          <p><strong>Total Price:</strong> ₱{order.totalPrice}</p>
                          <p><strong>Paid:</strong> ₱{order.paidAmount} <span style={{ color: order.paidAmount >= order.reservationAmount ? '#27ae60' : '#e74c3c' }}>({paymentStatus})</span></p>
                          <p><strong>Remaining:</strong> ₱{remainingBalance}</p>
                          {order.deliveryAddress && <p>📍 <strong>Delivery:</strong> {order.deliveryAddress}</p>}
                          {orderPayments.length > 0 && (
                            <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                              💳 Payments: {orderPayments.map(p => `${p.paymentMethod.toUpperCase()} (${new Date(p.createdAt).toLocaleDateString()})`).join(', ')}
                            </p>
                          )}
                          {remainingBalance > 0 && (
                            <button
                              className="btn btn-small"
                              onClick={() => setShowPayment(order.id)}
                              style={{ marginTop: '8px' }}
                            >
                              Pay ₱{remainingBalance}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'payments' && (
              <div>
                <h2 style={{ marginBottom: '16px' }}>Payment History</h2>
                {paymentRecords.length === 0 ? (
                  <p>No payments yet</p>
                ) : (
                  <div style={{
                    overflowX: 'auto',
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)'
                  }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f0f8f9', borderBottom: '2px solid #17a2b8' }}>
                          <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#0c5460' }}>Transaction ID</th>
                          <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#0c5460' }}>Order ID</th>
                          <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#0c5460' }}>Amount</th>
                          <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#0c5460' }}>Method</th>
                          <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#0c5460' }}>Date & Time</th>
                          <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#0c5460' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentRecords.map(payment => (
                          <tr key={payment.id} style={{ borderBottom: '1px solid #ddd' }}>
                            <td style={{ padding: '12px', fontSize: '12px' }}>
                              <code style={{ backgroundColor: '#f0f8f9', padding: '4px 8px', borderRadius: '4px' }}>
                                {payment.transactionId}
                              </code>
                            </td>
                            <td style={{ padding: '12px', fontSize: '12px' }}>{payment.orderId}</td>
                            <td style={{ padding: '12px', fontSize: '14px', fontWeight: '500', color: '#27ae60' }}>
                              ₱{payment.amount}
                            </td>
                            <td style={{ padding: '12px', textTransform: 'uppercase', fontSize: '12px', fontWeight: '500' }}>
                              {payment.paymentMethod}
                            </td>
                            <td style={{ padding: '12px', fontSize: '12px', color: '#666' }}>
                              {new Date(payment.createdAt).toLocaleString()}
                            </td>
                            <td style={{ padding: '12px' }}>
                              <span style={{
                                backgroundColor: '#d1ecf1',
                                color: '#0c5460',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '11px',
                                fontWeight: '600',
                                textTransform: 'uppercase'
                              }}>
                                {payment.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>

          {showPayment && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000
            }}>
              <div style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '8px',
                maxWidth: '400px',
                width: '90%',
                boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
              }}>
                <h3>Payment Demo</h3>
                <p style={{ marginBottom: '16px', color: '#666' }}>
                  Reservation Amount: <strong>₱{orders.find(o => o.id === showPayment)?.reservationAmount}</strong>
                </p>

                <div className="form-group">
                  <label>Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="gcash">GCash (Mobile Money)</option>
                    <option value="paypal">PayPal</option>
                    <option value="paymaya">PayMaya</option>
                    <option value="eload">E-Load</option>
                    <option value="credit-card">Credit Card</option>
                    <option value="debit-card">Debit Card</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Mobile Number</label>
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+63 9XX XXX XXXX"
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => processPayment(showPayment, orders.find(o => o.id === showPayment))}
                    disabled={paymentLoading}
                    style={{ flex: 1 }}
                  >
                    {paymentLoading ? 'Processing...' : 'Confirm Payment'}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowPayment(null);
                      setMobileNumber('');
                    }}
                    disabled={paymentLoading}
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default BuyerDashboard;
