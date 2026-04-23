import React, { useState, useCallback, useRef, useEffect } from 'react';
import api from '../utils/api';
import '../styles/RouteOptimizer.css';
import { GoogleMap, LoadScript, Marker, Polyline, InfoWindow } from '@react-google-maps/api';

const RouteOptimizer = ({ orders = [], supplierLocation, onRouteOptimized }) => {
  const [loading, setLoading] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState(null);
  const [error, setError] = useState('');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('optimize');
  const [selectedMarker, setSelectedMarker] = useState(null);
  const mapRef = useRef(null);

  const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY_HERE';

  // Extract buyer locations from orders
  const buyerLocations = orders
    .filter(order => order.buyerLocation && order.buyerLocation.lat && order.buyerLocation.lng)
    .map(order => ({
      orderId: order.id,
      buyerName: order.buyerName,
      buyerPhone: order.buyerPhone,
      lat: order.buyerLocation.lat,
      lng: order.buyerLocation.lng,
      deliveryAddress: order.deliveryAddress
    }));

  const optimizeRoute = useCallback(async () => {
    if (!buyerLocations || buyerLocations.length === 0) {
      setError('No orders with buyer locations to deliver');
      return;
    }
    
    if (!supplierLocation || !supplierLocation.lat || !supplierLocation.lng) {
      setError('Supplier location is not set');
      return;
    }

    setLoading(true);
    setError('');
    
    console.log('Sending data:', { buyerLocations, supplierLocation, selectedAlgorithm });

    try {
      const response = await api.post(`/routing/${selectedAlgorithm}`, {
        buyerLocations: buyerLocations,
        supplierLocation: supplierLocation
      });

      setOptimizedRoute(response.data);
      if (onRouteOptimized) {
        onRouteOptimized(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to optimize delivery route');
    } finally {
      setLoading(false);
    }
  }, [buyerLocations, supplierLocation, selectedAlgorithm, onRouteOptimized]);

  const analyzeRoute = useCallback(async () => {
    if (!buyerLocations || buyerLocations.length === 0) {
      setError('No orders with buyer locations to analyze');
      return;
    }
    
    if (!supplierLocation || !supplierLocation.lat || !supplierLocation.lng) {
      setError('Supplier location is not set');
      return;
    }

    setLoading(true);
    setError('');
    
    console.log('Analyzing route:', { buyerLocations, supplierLocation });

    try {
      const response = await api.post('/routing/analyze-route', {
        buyerLocations: buyerLocations,
        supplierLocation: supplierLocation
      });

      setOptimizedRoute(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze delivery route');
    } finally {
      setLoading(false);
    }
  }, [buyerLocations, supplierLocation]);

  if (GOOGLE_MAPS_API_KEY === 'YOUR_API_KEY_HERE') {
    return (
      <div className="route-optimizer">
        <h3>📍 Route Optimizer</h3>
        <div className="error-message" style={{ marginTop: '16px' }}>
          ⚠️ Google Maps API key not configured. Please add REACT_APP_GOOGLE_MAPS_API_KEY to your .env file.
        </div>
      </div>
    );
  }

  return (
    <div className="route-optimizer">
      <h3>📍 Route Optimizer</h3>
      <p style={{ fontSize: '12px', color: '#666', marginBottom: '16px' }}>
        Optimized delivery route calculated using heuristic routing algorithm. Offline map support enabled.
      </p>

      <div className="optimizer-controls">
        <select 
          value={selectedAlgorithm} 
          onChange={(e) => setSelectedAlgorithm(e.target.value)}
          disabled={loading}
        >
          <option value="optimize">Nearest Neighbor + 2-Opt</option>
          <option value="analyze-route">Quick Analysis</option>
        </select>

        <button 
          onClick={optimizeRoute} 
          disabled={loading || !buyerLocations || buyerLocations.length === 0}
          className="btn-primary"
        >
          {loading ? 'Optimizing...' : 'Generate Delivery Route'}
        </button>

        <button 
          onClick={analyzeRoute} 
          disabled={loading || !buyerLocations || buyerLocations.length === 0}
          className="btn-secondary"
        >
          Analyze
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {optimizedRoute && (
        <div className="route-results">
          {/* Map Display */}
          <div className="route-map-container">
            <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
              <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                center={supplierLocation || { lat: 14.5995, lng: 120.9842 }}
                zoom={13}
                ref={mapRef}
              >
                {/* Supplier Location Marker */}
                {supplierLocation && (
                  <Marker
                    position={supplierLocation}
                    title="📍 Warehouse - Starting Point"
                    icon={{
                      url: 'http://maps.google.com/mapfiles/ms/icons/0c5460-ff.png',
                      scaledSize: new window.google.maps.Size(40, 40)
                    }}
                    onClick={() => setSelectedMarker({ type: 'supplier', data: null })}
                  >
                    {selectedMarker?.type === 'supplier' && (
                      <InfoWindow onCloseClick={() => setSelectedMarker(null)}>
                        <div style={{ fontSize: '12px', minWidth: '150px' }}>
                          <strong>🏪 Warehouse</strong>
                          <p>Starting point</p>
                        </div>
                      </InfoWindow>
                    )}
                  </Marker>
                )}

                {/* Delivery Stop Markers */}
                {optimizedRoute.route && optimizedRoute.route.map((delivery, index) => (
                  <Marker
                    key={delivery.orderId || index}
                    position={{ lat: delivery.lat, lng: delivery.lng }}
                    title={`Stop #${index + 1}: ${delivery.buyerName}`}
                    icon={{
                      url: 'http://maps.google.com/mapfiles/ms/icons/9c27b0-ff.png',
                      scaledSize: new window.google.maps.Size(40, 40)
                    }}
                    label={{
                      text: (index + 1).toString(),
                      color: 'white',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    onClick={() => setSelectedMarker({ type: 'delivery', index, data: delivery })}
                  >
                    {selectedMarker?.type === 'delivery' && selectedMarker?.index === index && (
                      <InfoWindow onCloseClick={() => setSelectedMarker(null)}>
                        <div style={{ fontSize: '12px', minWidth: '200px' }}>
                          <strong>Stop #{index + 1}</strong>
                          {delivery.buyerName && <p>👤 {delivery.buyerName}</p>}
                          {delivery.buyerPhone && <p>📱 {delivery.buyerPhone}</p>}
                          {delivery.deliveryAddress && <p>📮 {delivery.deliveryAddress}</p>}
                        </div>
                      </InfoWindow>
                    )}
                  </Marker>
                ))}

                {/* Route Polyline */}
                {optimizedRoute.route && optimizedRoute.route.length > 0 && (
                  <Polyline
                    path={[
                      supplierLocation,
                      ...optimizedRoute.route.map(d => ({ lat: d.lat, lng: d.lng })),
                      supplierLocation
                    ]}
                    options={{
                      strokeColor: '#9c27b0',
                      strokeOpacity: 0.8,
                      strokeWeight: 3,
                      geodesic: true,
                      icons: [
                        {
                          icon: {
                            path: window.google?.maps?.SymbolPath?.FORWARD_CLOSED_ARROW,
                            scale: 3,
                            strokeColor: '#9c27b0'
                          },
                          offset: '100%'
                        }
                      ]
                    }}
                  />
                )}
              </GoogleMap>
            </LoadScript>
          </div>

          {/* Route Statistics */}
          <div className="route-stats">
            <div className="stat-item">
              <label>Estimated delivery time:</label>
              <span className="stat-value">{optimizedRoute.estimatedDeliveryMinutes || optimizedRoute.estimatedTime} min</span>
            </div>
            <div className="stat-item">
              <label>Distance:</label>
              <span className="stat-value">{(optimizedRoute.totalDistance || optimizedRoute.distance)?.toFixed(2)} km</span>
            </div>
            <div className="stat-item">
              <label>Route:</label>
              <span className="stat-value">Shortest path via heuristic algorithm</span>
            </div>
          </div>

          {optimizedRoute.analysis && (
            <div className="route-analysis">
              <h4>📊 Delivery Route Analysis</h4>
              <div className="analysis-grid">
                <div className="stat">
                  <label>Total Deliveries:</label>
                  <span>{optimizedRoute.analysis.totalDeliveries || buyerLocations.length}</span>
                </div>
                <div className="stat">
                  <label>Avg Distance per Stop:</label>
                  <span>{optimizedRoute.analysis.averageDistancePerStop || 'N/A'} km</span>
                </div>
                <div className="stat">
                  <label>Quick Route Distance:</label>
                  <span>{optimizedRoute.analysis.quickRouteDistance || optimizedRoute.totalDistance} km</span>
                </div>
                <div className="stat">
                  <label>Optimized Distance:</label>
                  <span>{optimizedRoute.analysis.optimizedDistance || optimizedRoute.totalDistance} km</span>
                </div>
                {optimizedRoute.analysis.improvementPercentage && (
                  <div className="stat highlight">
                    <label>Route Improvement:</label>
                    <span>{optimizedRoute.analysis.improvementPercentage}%</span>
                  </div>
                )}
                {optimizedRoute.analysis.timeEfficiency && (
                  <div className="stat">
                    <label>Time Efficiency:</label>
                    <span>{optimizedRoute.analysis.timeEfficiency}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {optimizedRoute.route && (
            <div className="route-details">
              <h4>🚚 Optimized Delivery Sequence</h4>
              <div className="route-sequence">
                <ol>
                  {optimizedRoute.route.map((item, index) => (
                    <li key={item.orderId || item.id || index} style={{ marginBottom: '12px' }}>
                      <strong>Stop #{index + 1}</strong>
                      {item.buyerName && <p>👤 <span>{item.buyerName}</span></p>}
                      {item.buyerPhone && <p>📱 <span>{item.buyerPhone}</span></p>}
                      {item.deliveryAddress && <p>📮 <span>{item.deliveryAddress}</span></p>}
                      {item.distance && <p className="distance">↔️ {item.distance.toFixed(2)} km from previous stop</p>}
                      {item.orderId && <p style={{ fontSize: '11px', color: '#999' }}>Order: {item.orderId}</p>}
                    </li>
                  ))}
                </ol>
              </div>

              {optimizedRoute.routeCoordinates && (
                <div className="route-map-hint">
                  <p>✓ Route optimized for {optimizedRoute.routeCoordinates.length} delivery points</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RouteOptimizer;
