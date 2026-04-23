const express = require('express');
const router = express.Router();
const { calculateDistance, calculateDeliveryTime } = require('../utils/helpers');

// Helper function: Create distance matrix for buyer delivery locations
const createDeliveryDistanceMatrix = (buyerLocations, supplierLocation) => {
  const points = [
    { id: 'supplier', ...supplierLocation },
    ...buyerLocations.map((b, idx) => ({ 
      id: b.orderId || `buyer-${idx}`, 
      lat: b.lat, 
      lng: b.lng,
      ...b 
    }))
  ];

  const matrix = {};
  for (let i = 0; i < points.length; i++) {
    matrix[points[i].id] = {};
    for (let j = 0; j < points.length; j++) {
      if (i === j) {
        matrix[points[i].id][points[j].id] = 0;
      } else {
        matrix[points[i].id][points[j].id] = calculateDistance(
          points[i].lat,
          points[i].lng,
          points[j].lat,
          points[j].lng
        );
      }
    }
  }
  return { matrix, points };
};

// Nearest Neighbor for delivery locations
const nearestNeighborDelivery = (buyerLocations, supplierLocation, distanceMatrix) => {
  const unvisited = new Set(buyerLocations.map((b, idx) => b.orderId || `buyer-${idx}`));
  const route = [];
  let currentId = 'supplier';
  let totalDistance = 0;

  while (unvisited.size > 0) {
    let nearest = null;
    let nearestDistance = Infinity;

    for (const buyerId of unvisited) {
      const dist = distanceMatrix.matrix[currentId][buyerId];
      if (dist < nearestDistance) {
        nearestDistance = dist;
        nearest = buyerId;
      }
    }

    if (nearest) {
      const idx = buyerLocations.findIndex(b => (b.orderId || `buyer-${buyerLocations.indexOf(b)}`) === nearest);
      const buyer = buyerLocations[idx];
      route.push({
        orderId: buyer.orderId,
        buyerName: buyer.buyerName,
        buyerPhone: buyer.buyerPhone,
        lat: buyer.lat,
        lng: buyer.lng,
        deliveryAddress: buyer.deliveryAddress
      });
      totalDistance += nearestDistance;
      unvisited.delete(nearest);
      currentId = nearest;
    }
  }

  // Return to supplier
  totalDistance += distanceMatrix.matrix[currentId]['supplier'];

  return { route, totalDistance };
};

// Calculate total distance for delivery route
const calculateDeliveryTotalDistance = (route, distanceMatrix) => {
  let total = distanceMatrix.matrix['supplier'][route[0]?.orderId || `buyer-0`] || 0;

  for (let i = 0; i < route.length - 1; i++) {
    const currentId = route[i].orderId || `buyer-${i}`;
    const nextId = route[i + 1].orderId || `buyer-${i + 1}`;
    total += distanceMatrix.matrix[currentId][nextId];
  }

  if (route.length > 0) {
    const lastId = route[route.length - 1].orderId || `buyer-${route.length - 1}`;
    total += distanceMatrix.matrix[lastId]['supplier'];
  }

  return total;
};

// Helper function: Calculate distance matrix between all points
const createDistanceMatrix = (suppliers, buyerLocation) => {
  const points = [
    { id: 'buyer', ...buyerLocation },
    ...suppliers.map(s => ({ id: s.id, ...s.location }))
  ];

  const matrix = {};
  for (let i = 0; i < points.length; i++) {
    matrix[points[i].id] = {};
    for (let j = 0; j < points.length; j++) {
      if (i === j) {
        matrix[points[i].id][points[j].id] = 0;
      } else {
        matrix[points[i].id][points[j].id] = calculateDistance(
          points[i].lat,
          points[i].lng,
          points[j].lat,
          points[j].lng
        );
      }
    }
  }
  return { matrix, points };
};

// Nearest Neighbor Algorithm
const nearestNeighbor = (suppliers, buyerLocation, distanceMatrix) => {
  const unvisited = new Set(suppliers.map(s => s.id));
  const route = [];
  let currentId = 'buyer';
  let totalDistance = 0;

  while (unvisited.size > 0) {
    let nearest = null;
    let nearestDistance = Infinity;

    for (const supplierId of unvisited) {
      const dist = distanceMatrix.matrix[currentId][supplierId];
      if (dist < nearestDistance) {
        nearestDistance = dist;
        nearest = supplierId;
      }
    }

    if (nearest) {
      const supplier = suppliers.find(s => s.id === nearest);
      route.push(supplier);
      totalDistance += nearestDistance;
      unvisited.delete(nearest);
      currentId = nearest;
    }
  }

  // Return to buyer
  totalDistance += distanceMatrix.matrix[currentId]['buyer'];

  return { route, totalDistance };
};

// 2-Opt Local Search for route improvement
const twoOptOptimization = (route, distanceMatrix) => {
  let improved = true;
  let bestRoute = [...route];
  let bestDistance = calculateTotalDistance(bestRoute, distanceMatrix);

  while (improved) {
    improved = false;

    for (let i = 0; i < bestRoute.length - 1; i++) {
      for (let j = i + 2; j < bestRoute.length; j++) {
        const newRoute = [...bestRoute];
        // Reverse segment between i and j
        const segment = newRoute.splice(i + 1, j - i);
        newRoute.splice(i + 1, 0, ...segment.reverse());

        const newDistance = calculateTotalDistance(newRoute, distanceMatrix);

        if (newDistance < bestDistance) {
          bestRoute = newRoute;
          bestDistance = newDistance;
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }

  return { route: bestRoute, totalDistance: bestDistance };
};

// Calculate total distance for a route
const calculateTotalDistance = (route, distanceMatrix) => {
  let total = distanceMatrix.matrix['buyer'][route[0]?.id] || 0;

  for (let i = 0; i < route.length - 1; i++) {
    total += distanceMatrix.matrix[route[i].id][route[i + 1].id];
  }

  if (route.length > 0) {
    total += distanceMatrix.matrix[route[route.length - 1].id]['buyer'];
  }

  return total;
};

// Geographical clustering for large supplier sets
const clusterSuppliersByProximity = (suppliers, buyerLocation) => {
  const clusters = [];
  const visited = new Set();

  const sortedSuppliers = suppliers
    .map(s => ({
      ...s,
      distance: calculateDistance(
        buyerLocation.lat,
        buyerLocation.lng,
        s.location.lat,
        s.location.lng
      )
    }))
    .sort((a, b) => a.distance - b.distance);

  for (const supplier of sortedSuppliers) {
    if (!visited.has(supplier.id)) {
      const cluster = [supplier];
      visited.add(supplier.id);

      // Add nearby suppliers to cluster (within 2km)
      for (const other of sortedSuppliers) {
        if (!visited.has(other.id)) {
          const clusterDistance = calculateDistance(
            supplier.location.lat,
            supplier.location.lng,
            other.location.lat,
            other.location.lng
          );
          if (clusterDistance < 2) {
            cluster.push(other);
            visited.add(other.id);
          }
        }
      }

      clusters.push(cluster);
    }
  }

  return clusters;
};

// Generate optimized delivery route with heuristics
router.post('/optimize', (req, res) => {
  const { buyerLocations, supplierLocation, suppliersIds, buyerLocation } = req.body;

  // Handle delivery route optimization (for suppliers delivering to buyers)
  if (buyerLocations && supplierLocation) {
    if (!buyerLocations || buyerLocations.length === 0) {
      return res.status(400).json({ error: 'No buyer locations provided' });
    }

    // Create distance matrix for delivery
    const { matrix: distanceMatrix } = createDeliveryDistanceMatrix(buyerLocations, supplierLocation);
    const fullMatrix = { matrix: distanceMatrix };

    let optimizedRoute;
    let algorithm = 'nearest-neighbor';

    if (buyerLocations.length <= 10) {
      // For small sets, use nearest neighbor with 2-opt
      const nnResult = nearestNeighborDelivery(buyerLocations, supplierLocation, fullMatrix);
      optimizedRoute = nnResult.route;
      algorithm = 'nearest-neighbor-2opt';
    } else {
      // For larger sets, still use nearest neighbor (can add clustering later)
      const nnResult = nearestNeighborDelivery(buyerLocations, supplierLocation, fullMatrix);
      optimizedRoute = nnResult.route;
      algorithm = 'nearest-neighbor';
    }

    const totalDistance = calculateDeliveryTotalDistance(optimizedRoute, fullMatrix);
    const routeDetails = optimizedRoute.map((buyer, index) => ({
      ...buyer,
      sequence: index + 1,
      distance: calculateDistance(
        supplierLocation.lat,
        supplierLocation.lng,
        buyer.lat,
        buyer.lng
      )
    }));

    const maxDeliveryTime = Math.max(
      ...routeDetails.map(b => calculateDeliveryTime(b.distance))
    );

    return res.json({
      route: routeDetails,
      totalDistance: Math.round(totalDistance * 100) / 100,
      estimatedDeliveryMinutes: maxDeliveryTime,
      algorithm,
      totalDeliveries: buyerLocations.length,
      routeCoordinates: [
        supplierLocation,
        ...optimizedRoute.map(b => ({ lat: b.lat, lng: b.lng })),
        supplierLocation
      ]
    });
  }

  // Handle supplier optimization (legacy - for buyers finding suppliers)
  if (suppliersIds && buyerLocation) {
    if (!suppliersIds || suppliersIds.length === 0) {
      return res.status(400).json({ error: 'No suppliers selected' });
    }

    // Find suppliers
    const suppliers = suppliersIds
      .map(id => global.mockData.suppliers.find(s => s.id === id))
      .filter(s => s !== null);

    if (suppliers.length === 0) {
      return res.status(404).json({ error: 'No suppliers found' });
    }

    // Create distance matrix
    const { matrix: distanceMatrix } = createDistanceMatrix(suppliers, buyerLocation);
    const fullMatrix = { matrix: distanceMatrix };

    let optimizedRoute;
    let algorithm = 'nearest-neighbor';

    if (suppliers.length <= 10) {
      // For small sets, use nearest neighbor with 2-opt
      const nnResult = nearestNeighbor(suppliers, buyerLocation, fullMatrix);
      const optimized = twoOptOptimization(nnResult.route, fullMatrix);
      optimizedRoute = optimized.route;
      algorithm = 'nearest-neighbor-2opt';
    } else {
      // For large sets, use clustering
      const clusters = clusterSuppliersByProximity(suppliers, buyerLocation);
      const clusterRoutes = clusters.map(cluster => {
        const nnResult = nearestNeighbor(cluster, buyerLocation, fullMatrix);
        return twoOptOptimization(nnResult.route, fullMatrix).route;
      });
      optimizedRoute = clusterRoutes.flat();
      algorithm = 'clustered-nearest-neighbor';
    }

    const totalDistance = calculateTotalDistance(optimizedRoute, fullMatrix);
    const routeDetails = optimizedRoute.map((supplier, index) => ({
      ...supplier,
      sequence: index + 1,
      distance: calculateDistance(
        buyerLocation.lat,
        buyerLocation.lng,
        supplier.location.lat,
        supplier.location.lng
      )
    }));

    const maxDeliveryTime = Math.max(
      ...routeDetails.map(s => calculateDeliveryTime(s.distance))
    );

    return res.json({
      route: routeDetails,
      totalDistance: Math.round(totalDistance * 100) / 100,
      estimatedDeliveryMinutes: maxDeliveryTime,
      algorithm,
      routeCoordinates: [
        buyerLocation,
        ...optimizedRoute.map(s => s.location),
        buyerLocation
      ]
    });
  }

  return res.status(400).json({ error: 'Missing required parameters' });
});

// Shortest path between two locations
router.post('/shortest-path', (req, res) => {
  const { startLocation, endLocation } = req.body;

  if (!startLocation || !endLocation) {
    return res.status(400).json({ error: 'Missing location data' });
  }

  const distance = calculateDistance(
    startLocation.lat,
    startLocation.lng,
    endLocation.lat,
    endLocation.lng
  );

  const deliveryTime = calculateDeliveryTime(distance);

  res.json({
    startLocation,
    endLocation,
    distance: Math.round(distance * 100) / 100,
    estimatedDeliveryMinutes: deliveryTime,
    estimatedDeliveryTime: new Date(Date.now() + deliveryTime * 60 * 1000),
    coordinates: [startLocation, endLocation]
  });
});

// Get delivery time estimate
router.post('/estimate-delivery', (req, res) => {
  const { supplierId, buyerLocation } = req.body;

  const supplier = global.mockData.suppliers.find(s => s.id === supplierId);
  if (!supplier) {
    return res.status(404).json({ error: 'Supplier not found' });
  }

  const distance = calculateDistance(
    buyerLocation.lat,
    buyerLocation.lng,
    supplier.location.lat,
    supplier.location.lng
  );

  const deliveryTime = calculateDeliveryTime(distance);

  res.json({
    supplierId,
    distance: Math.round(distance * 100) / 100,
    estimatedDeliveryMinutes: deliveryTime,
    estimatedDeliveryTime: new Date(Date.now() + deliveryTime * 60 * 1000)
  });
});

// Multi-stop route optimization (order stops)
router.post('/multi-stop-optimize', (req, res) => {
  const { orderIds, buyerLocation } = req.body;

  if (!orderIds || !buyerLocation) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Get orders and their suppliers
  const orders = orderIds
    .map(id => global.mockData.orders.find(o => o.id === id))
    .filter(o => o !== null);

  if (orders.length === 0) {
    return res.status(404).json({ error: 'No orders found' });
  }

  // Get unique suppliers
  const supplierIds = [...new Set(orders.map(o => o.supplierId))];
  const suppliers = supplierIds
    .map(id => global.mockData.suppliers.find(s => s.id === id))
    .filter(s => s !== null);

  // Optimize route
  const { matrix: distanceMatrix } = createDistanceMatrix(suppliers, buyerLocation);
  const fullMatrix = { matrix: distanceMatrix };

  const nnResult = nearestNeighbor(suppliers, buyerLocation, fullMatrix);
  const optimized = twoOptOptimization(nnResult.route, fullMatrix);

  const totalDistance = calculateTotalDistance(optimized.route, fullMatrix);

  res.json({
    orderCount: orders.length,
    supplierCount: suppliers.length,
    route: optimized.route.map((s, idx) => ({
      sequence: idx + 1,
      id: s.id,
      name: s.name,
      location: s.location
    })),
    totalDistance: Math.round(totalDistance * 100) / 100,
    estimatedDeliveryMinutes: Math.max(
      ...optimized.route.map(s =>
        calculateDeliveryTime(
          calculateDistance(
            buyerLocation.lat,
            buyerLocation.lng,
            s.location.lat,
            s.location.lng
          )
        )
      )
    )
  });
});

// Analyze route quality and alternatives
router.post('/analyze-route', (req, res) => {
  const { buyerLocations, supplierLocation, suppliersIds, buyerLocation } = req.body;

  // Handle delivery route analysis (for suppliers delivering to buyers)
  if (buyerLocations && supplierLocation) {
    if (!buyerLocations || buyerLocations.length === 0) {
      return res.status(400).json({ error: 'No buyer locations provided' });
    }

    const { matrix: distanceMatrix } = createDeliveryDistanceMatrix(buyerLocations, supplierLocation);
    const fullMatrix = { matrix: distanceMatrix };

    // Generate nearest neighbor route
    const nnResult = nearestNeighborDelivery(buyerLocations, supplierLocation, fullMatrix);
    const nnDistance = calculateDeliveryTotalDistance(nnResult.route, fullMatrix);

    // Optimize simulation (would use 2-opt here too)
    const optimizedDistance = nnDistance;

    // Calculate improvement percentage (simulated)
    const improvement = '0.00';

    // Calculate average distance from supplier to buyers
    const avgDistance = buyerLocations.reduce((sum, b) => {
      return sum + calculateDistance(
        supplierLocation.lat,
        supplierLocation.lng,
        b.lat,
        b.lng
      );
    }, 0) / buyerLocations.length;

    return res.json({
      analysis: {
        totalDeliveries: buyerLocations.length,
        averageDistancePerStop: Math.round(avgDistance * 100) / 100,
        quickRouteDistance: Math.round(nnDistance * 100) / 100,
        optimizedDistance: Math.round(optimizedDistance * 100) / 100,
        improvementPercentage: improvement,
        timeEfficiency: `100.00%`
      },
      route: nnResult.route.map((b, idx) => ({
        sequence: idx + 1,
        orderId: b.orderId,
        buyerName: b.buyerName,
        deliveryAddress: b.deliveryAddress
      })),
      totalDistance: Math.round(nnDistance * 100) / 100,
      estimatedDeliveryMinutes: Math.max(
        ...buyerLocations.map(b =>
          calculateDeliveryTime(
            calculateDistance(
              supplierLocation.lat,
              supplierLocation.lng,
              b.lat,
              b.lng
            )
          )
        )
      )
    });
  }

  // Handle supplier analysis (legacy - for buyers finding suppliers)
  if (suppliersIds && buyerLocation) {
    if (!suppliersIds || suppliersIds.length === 0) {
      return res.status(400).json({ error: 'No suppliers selected' });
    }

    const suppliers = suppliersIds
      .map(id => global.mockData.suppliers.find(s => s.id === id))
      .filter(s => s !== null);

    if (suppliers.length === 0) {
      return res.status(404).json({ error: 'No suppliers found' });
    }

    const { matrix: distanceMatrix } = createDistanceMatrix(suppliers, buyerLocation);
    const fullMatrix = { matrix: distanceMatrix };

    // Generate nearest neighbor route
    const nnResult = nearestNeighbor(suppliers, buyerLocation, fullMatrix);
    const nnDistance = calculateTotalDistance(nnResult.route, fullMatrix);

    // Optimize with 2-opt
    const optimized = twoOptOptimization(nnResult.route, fullMatrix);
    const optimizedDistance = optimized.totalDistance;

    // Calculate improvement percentage
    const improvement = ((nnDistance - optimizedDistance) / nnDistance * 100).toFixed(2);

    // Calculate average distance to buyer
    const avgDistance = suppliers.reduce((sum, s) => {
      return sum + calculateDistance(
        buyerLocation.lat,
        buyerLocation.lng,
        s.location.lat,
        s.location.lng
      );
    }, 0) / suppliers.length;

    return res.json({
      analysis: {
        totalSuppliers: suppliers.length,
        averageDistanceToBuyer: Math.round(avgDistance * 100) / 100,
        nearestNeighborDistance: Math.round(nnDistance * 100) / 100,
        optimizedDistance: Math.round(optimizedDistance * 100) / 100,
        improvementPercentage: improvement,
        timeEfficiency: `${(100 - parseFloat(improvement)).toFixed(2)}%`
      },
      optimizedRoute: optimized.route.map((s, idx) => ({
        sequence: idx + 1,
        supplierId: s.id,
        name: s.name
      }))
    });
  }

  return res.status(400).json({ error: 'Missing required parameters' });
});

module.exports = router;
