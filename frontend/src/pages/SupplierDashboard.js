import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import Chat from '../components/Chat';
import RouteOptimizer from '../components/RouteOptimizer';
import '../styles/SupplierDashboard.css';

const SupplierDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [supplier, setSupplier] = useState(null);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [showRouteOptimizer, setShowRouteOptimizer] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState(null);

  useEffect(() => {
    fetchSupplierData();
    fetchOrders();
  }, []);

  const fetchSupplierData = async () => {
    try {
      // Get current supplier for authenticated user
      const res = await api.get('/suppliers/me/profile');
      setSupplier(res.data);
      setInventory(res.data.inventory || []);
    } catch (err) {
      console.error('Error fetching supplier data:', err);
      // Fallback to first supplier if endpoint fails
      try {
        const res = await api.get('/suppliers');
        if (res.data.length > 0) {
          setSupplier(res.data[0]);
          setInventory(res.data[0].inventory || []);
        }
      } catch (innerErr) {
        console.error('Fallback supplier fetch failed:', innerErr);
      }
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const updateInventoryItem = async (item) => {
    try {
      await api.patch(`/inventory/supplier/${supplier.id}/item/${item.id}`, {
        quantity: item.quantity,
        price: item.price
      });
      setInventory(inventory.map(i => i.id === item.id ? item : i));
      setEditingItem(null);
      alert('Inventory updated!');
    } catch (err) {
      alert('Error updating inventory: ' + err.response?.data?.error);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(orders.map(o => o.id === orderId ? res.data.order : o));
      alert('Order status updated!');
    } catch (err) {
      alert('Error updating order: ' + err.response?.data?.error);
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
          <h1>LOVE-AS Supplier</h1>
          {supplier && <h2>{supplier.name}</h2>}
          <div className="user-info">
            <span>{user?.name}</span>
            <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <Chat />
        <div className="container">
          {supplier && (
            <section className="supplier-info">
              <h3>Your Information</h3>
              <div className="info-grid">
                <div>
                  <p><strong>Rating:</strong> {supplier.rating}/5 ⭐</p>
                  <p><strong>Total Orders:</strong> {supplier.totalOrders}</p>
                </div>
                <div>
                  <p><strong>Address:</strong> {supplier.address}</p>
                </div>
              </div>
            </section>
          )}

          <section className="inventory-section">
            <h2>Manage Inventory</h2>
            {inventory.length === 0 ? (
              <p>No inventory items</p>
            ) : (
              <div className="inventory-table">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Unit</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map(item => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>
                          {editingItem?.id === item.id ? (
                            <input
                              type="number"
                              value={editingItem.price}
                              onChange={e => setEditingItem({
                                ...editingItem,
                                price: parseFloat(e.target.value)
                              })}
                            />
                          ) : (
                            `₱${item.price}`
                          )}
                        </td>
                        <td>
                          {editingItem?.id === item.id ? (
                            <input
                              type="number"
                              value={editingItem.quantity}
                              onChange={e => setEditingItem({
                                ...editingItem,
                                quantity: parseInt(e.target.value)
                              })}
                            />
                          ) : (
                            item.quantity
                          )}
                        </td>
                        <td>{item.unit}</td>
                        <td>
                          {editingItem?.id === item.id ? (
                            <>
                              <button
                                className="btn btn-small"
                                onClick={() => updateInventoryItem(editingItem)}
                              >
                                Save
                              </button>
                              <button
                                className="btn btn-small"
                                onClick={() => setEditingItem(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn btn-small"
                              onClick={() => setEditingItem(item)}
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="orders-section">
            <h2>Incoming Orders</h2>
            {orders.length === 0 ? (
              <p>No orders</p>
            ) : (
              <div className="orders-list">
                {orders.map(order => (
                  <div key={order.id} className="order-card">
                    <div className="order-header">
                      <h4>Order {order.id}</h4>
                      <span className={`status status-${order.status}`}>{order.status.toUpperCase()}</span>
                    </div>
                    <p><strong>Items:</strong> {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
                    <p><strong>Total:</strong> ₱{order.totalPrice}</p>
                    <p><strong>Reservation Paid:</strong> ₱{order.paidAmount} / ₱{order.reservationAmount}</p>
                    
                    {order.buyerName && (
                      <div style={{ 
                        backgroundColor: '#f0f8f9', 
                        padding: '12px', 
                        borderRadius: '6px',
                        marginTop: '12px',
                        borderLeft: '4px solid #17a2b8'
                      }}>
                        <p style={{ margin: '4px 0' }}><strong>👤 Buyer:</strong> {order.buyerName}</p>
                        <p style={{ margin: '4px 0' }}><strong>📱 Phone:</strong> {order.buyerPhone}</p>
                        {order.buyerLocation && (
                          <p style={{ margin: '4px 0' }}><strong>📍 Location:</strong> {order.buyerLocation.lat.toFixed(4)}, {order.buyerLocation.lng.toFixed(4)}</p>
                        )}
                        {order.deliveryAddress && (
                          <p style={{ margin: '4px 0' }}><strong>🏠 Address:</strong> {order.deliveryAddress}</p>
                        )}
                      </div>
                    )}
                    
                    <div className="order-actions">
                      <select
                        value={order.status}
                        onChange={e => updateOrderStatus(order.id, e.target.value)}
                        className="select-status"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Route Optimizer Section */}
          {supplier && (
            <section style={{ marginTop: '20px' }}>
              <button
                className="btn btn-secondary"
                onClick={() => setShowRouteOptimizer(!showRouteOptimizer)}
                style={{ marginBottom: '12px' }}
              >
                {showRouteOptimizer ? '🗺️ Hide Route Optimizer' : '🗺️ Show Route Optimizer'}
              </button>

              {showRouteOptimizer && orders.length > 0 && (
                <RouteOptimizer
                  orders={orders.filter(o => o.supplierId === supplier.id)}
                  supplierLocation={supplier.coordinates || supplier.location || { lat: 14.5995, lng: 120.9842 }}
                  onRouteOptimized={(route) => setOptimizedRoute(route)}
                />
              )}

              {optimizedRoute && (
                <div style={{
                  background: '#f8f9fa',
                  padding: '16px',
                  borderRadius: '6px',
                  marginTop: '12px',
                  borderLeft: '4px solid #17a2b8'
                }}>
                  <h4 style={{ color: '#0c5460', marginBottom: '12px' }}>📍 Your Optimized Delivery Route</h4>
                  <p><strong>Total Distance:</strong> {optimizedRoute.totalDistance} km</p>
                  <p><strong>Est. Time:</strong> {optimizedRoute.estimatedDeliveryMinutes} minutes</p>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default SupplierDashboard;
