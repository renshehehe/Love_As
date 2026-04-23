import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import '../styles/DeliveryTracker.css';

const DeliveryTracker = () => {
  const { user } = useContext(AuthContext);
  const [deliveries, setDeliveries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [formData, setFormData] = useState({
    buyerName: '',
    buyerPhone: '',
    deliveryAddress: '',
    latitude: '',
    longitude: '',
    status: 'pending',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState(null);

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const res = await api.get('/deliveries');
      setDeliveries(res.data || []);
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.buyerName || !formData.latitude || !formData.longitude) {
      alert('Please fill in all required fields with valid coordinates');
      return;
    }

    setLoading(true);
    try {
      if (isEditing) {
        // Update delivery
        await api.patch(`/deliveries/${isEditing}`, formData);
        setDeliveries(deliveries.map(d => 
          d.id === isEditing ? { ...d, ...formData } : d
        ));
        alert('Delivery updated successfully');
      } else {
        // Create new delivery
        const res = await api.post('/deliveries', formData);
        setDeliveries([...deliveries, res.data]);
        alert('Delivery created successfully');
      }
      
      // Reset form
      setFormData({
        buyerName: '',
        buyerPhone: '',
        deliveryAddress: '',
        latitude: '',
        longitude: '',
        status: 'pending',
        notes: ''
      });
      setShowForm(false);
      setIsEditing(null);
    } catch (err) {
      console.error('Error saving delivery:', err);
      alert('Error saving delivery: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (delivery) => {
    setFormData(delivery);
    setIsEditing(delivery.id);
    setShowForm(true);
  };

  const handleDelete = async (deliveryId) => {
    if (!window.confirm('Are you sure you want to delete this delivery?')) return;

    try {
      await api.delete(`/deliveries/${deliveryId}`);
      setDeliveries(deliveries.filter(d => d.id !== deliveryId));
      alert('Delivery deleted');
    } catch (err) {
      console.error('Error deleting delivery:', err);
      alert('Error deleting delivery');
    }
  };

  const handleOptimizeRoute = async () => {
    if (deliveries.length === 0) {
      alert('No deliveries to optimize');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/deliveries/optimize-route', {
        deliveries: deliveries
      });
      setOptimizedRoute(res.data);
    } catch (err) {
      console.error('Error optimizing route:', err);
      alert('Error optimizing route: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (deliveryId, newStatus) => {
    try {
      await api.patch(`/deliveries/${deliveryId}`, { status: newStatus });
      setDeliveries(deliveries.map(d =>
        d.id === deliveryId ? { ...d, status: newStatus } : d
      ));
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#FFC107',
      in_transit: '#2196F3',
      delivered: '#4CAF50',
      failed: '#F44336'
    };
    return colors[status] || '#999';
  };

  return (
    <div className="delivery-tracker">
      <h2>📦 Delivery Tracker</h2>

      <div className="tracker-controls">
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            setIsEditing(null);
            setFormData({
              buyerName: '',
              buyerPhone: '',
              deliveryAddress: '',
              latitude: '',
              longitude: '',
              status: 'pending',
              notes: ''
            });
          }}
        >
          {showForm ? '✕ Cancel' : '+ Add Delivery'}
        </button>
        {deliveries.length > 0 && (
          <button
            className="btn btn-secondary"
            onClick={handleOptimizeRoute}
            disabled={loading}
          >
            {loading ? '🔄 Optimizing...' : '🗺️ Optimize Route'}
          </button>
        )}
      </div>

      {showForm && (
        <div className="delivery-form">
          <h3>{isEditing ? 'Edit Delivery' : 'Add New Delivery'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Buyer Name *</label>
                <input
                  type="text"
                  name="buyerName"
                  value={formData.buyerName}
                  onChange={handleInputChange}
                  placeholder="Enter buyer name"
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="buyerPhone"
                  value={formData.buyerPhone}
                  onChange={handleInputChange}
                  placeholder="09XX XXX XXXX"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Delivery Address</label>
              <textarea
                name="deliveryAddress"
                value={formData.deliveryAddress}
                onChange={handleInputChange}
                placeholder="Enter delivery address"
                rows="2"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Latitude *</label>
                <input
                  type="number"
                  name="latitude"
                  step="any"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  placeholder="14.5995"
                  required
                />
              </div>
              <div className="form-group">
                <label>Longitude *</label>
                <input
                  type="number"
                  name="longitude"
                  step="any"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  placeholder="120.9842"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="pending">Pending</option>
                  <option value="in_transit">In Transit</option>
                  <option value="delivered">Delivered</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input
                  type="text"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Add any notes"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : isEditing ? 'Update Delivery' : 'Add Delivery'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setIsEditing(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {optimizedRoute && (
        <div className="optimized-route-result">
          <h4>📍 Optimized Route</h4>
          <p><strong>Total Distance:</strong> {optimizedRoute.totalDistance} km</p>
          <p><strong>Est. Time:</strong> {optimizedRoute.estimatedTime} minutes</p>
          <div className="route-sequence">
            <strong>Delivery Order:</strong>
            <ol>
              {optimizedRoute.route.map((delivery, idx) => (
                <li key={idx}>
                  {delivery.buyerName} - {delivery.deliveryAddress}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {deliveries.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#999', marginTop: '20px' }}>
          No deliveries yet. Add one to get started!
        </p>
      ) : (
        <div className="deliveries-list">
          <h3>Active Deliveries ({deliveries.length})</h3>
          <div className="deliveries-grid">
            {deliveries.map(delivery => (
              <div key={delivery.id} className="delivery-card">
                <div className="delivery-status">
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(delivery.status) }}
                  >
                    {delivery.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <h4>{delivery.buyerName}</h4>
                {delivery.buyerPhone && <p>📱 {delivery.buyerPhone}</p>}
                {delivery.deliveryAddress && <p>📍 {delivery.deliveryAddress}</p>}
                <p style={{ fontSize: '12px', color: '#666' }}>
                  Coords: {delivery.latitude.toFixed(4)}, {delivery.longitude.toFixed(4)}
                </p>
                {delivery.notes && <p style={{ fontSize: '12px', fontStyle: 'italic' }}>📝 {delivery.notes}</p>}

                <div className="delivery-actions">
                  <select
                    value={delivery.status}
                    onChange={(e) => handleStatusChange(delivery.id, e.target.value)}
                    className="status-select"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_transit">In Transit</option>
                    <option value="delivered">Delivered</option>
                    <option value="failed">Failed</option>
                  </select>

                  <button
                    className="btn btn-small"
                    onClick={() => handleEdit(delivery)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => handleDelete(delivery.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryTracker;
