import React, { useState } from 'react';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import './LiveMapPage.css';

const LiveMapPage = () => {
  const { user } = useAuth(); // Now used in the header below
  const [filterType, setFilterType] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState(null);

  const locations = [
    {
      id: 1,
      type: 'food',
      name: 'Downtown Restaurant',
      food: 'Cooked Rice & Curry',
      quantity: '50 kg',
      distance: '2.5 km',
      lat: 40.7128,
      lng: -74.006,
      expiry: '2 hours',
    },
    {
      id: 2,
      type: 'food',
      name: 'Fresh Bakery',
      food: 'Fresh Bread',
      quantity: '100 pieces',
      distance: '5 km',
      lat: 40.758,
      lng: -73.9855,
      expiry: '4 hours',
    },
    {
      id: 3,
      type: 'ngo',
      name: 'Community Food Bank',
      address: '123 Green St',
      distance: '1.2 km',
      lat: 40.7505,
      lng: -73.9972,
      capacity: '500 kg',
    },
    {
      id: 4,
      type: 'ngo',
      name: 'Shelter Home',
      address: '456 Oak Ave',
      distance: '3.5 km',
      lat: 40.7489,
      lng: -73.9680,
      capacity: '300 kg',
    },
  ];

  const filteredLocations =
    filterType === 'all'
      ? locations
      : locations.filter((loc) => loc.type === filterType);

  return (
    <div className="map-page">
      <div className="map-container-page">
        <div className="map-header">
          <h1>🗺️ Live Food Availability Map</h1>
          {/* Resolved 'user' warning by displaying the name if it exists */}
          <p>
            {user?.name ? `Hello ${user.name}, view ` : 'View '} 
            real-time food availability and NGO locations.
          </p>
        </div>

        <div className="map-content">
          {/* Map Section */}
          <div className="map-section">
            <div className="map-placeholder">
              🗺️ Google Maps / Live Map Integration<br />
              <small>Interactive map showing food locations and NGO pickups</small>
            </div>

            {/* Map Controls */}
            <div className="map-controls">
              <button className="map-control-btn" title="Zoom In">
                🔍+
              </button>
              <button className="map-control-btn" title="Zoom Out">
                🔍-
              </button>
              <button className="map-control-btn" title="Current Location">
                📍
              </button>
              <button className="map-control-btn" title="Refresh">
                🔄
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="map-sidebar">
            <div className="sidebar-header">
              <h2>Locations</h2>
              <div className="filter-buttons">
                <button
                  className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterType('all')}
                >
                  All
                </button>
                <button
                  className={`filter-btn ${filterType === 'food' ? 'active' : ''}`}
                  onClick={() => setFilterType('food')}
                >
                  🍽️ Food
                </button>
                <button
                  className={`filter-btn ${filterType === 'ngo' ? 'active' : ''}`}
                  onClick={() => setFilterType('ngo')}
                >
                  🏢 NGO
                </button>
              </div>
            </div>

            <div className="locations-list">
              {filteredLocations.map((location) => (
                <div
                  key={location.id}
                  className={`location-item ${
                    selectedLocation?.id === location.id ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedLocation(location)}
                >
                  <div className="location-marker">
                    {location.type === 'food' ? '🍽️' : '🏢'}
                  </div>
                  <div className="location-info">
                    <h3>{location.name}</h3>
                    {location.type === 'food' ? (
                      <>
                        <p>{location.food}</p>
                        <p>
                          <small>
                            📦 {location.quantity} • ⏱️ {location.expiry}
                          </small>
                        </p>
                        <p>
                          <small>📍 {location.distance}</small>
                        </p>
                      </>
                    ) : (
                      <>
                        <p>{location.address}</p>
                        <p>
                          <small>🎯 Capacity: {location.capacity}</small>
                        </p>
                        <p>
                          <small>📍 {location.distance}</small>
                        </p>
                      </>
                    )}
                  </div>
                  {location.type === 'food' && (
                    <button className="location-action">Request</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Details Panel */}
        {selectedLocation && (
          <div className="location-details">
            <button
              className="close-details"
              onClick={() => setSelectedLocation(null)}
            >
              ✕
            </button>
            <h2>
              {selectedLocation.type === 'food' ? '🍽️' : '🏢'}{' '}
              {selectedLocation.name}
            </h2>

            {selectedLocation.type === 'food' ? (
              <>
                <div className="detail-section">
                  <h3>Food Details</h3>
                  <p>
                    <strong>Food Type:</strong> {selectedLocation.food}
                  </p>
                  <p>
                    <strong>Quantity:</strong> {selectedLocation.quantity}
                  </p>
                  <p>
                    <strong>Expires In:</strong> {selectedLocation.expiry}
                  </p>
                </div>
                <div className="detail-section">
                  <h3>Location</h3>
                  <p>
                    <strong>Distance:</strong> {selectedLocation.distance}
                  </p>
                  <p>
                    <strong>Coordinates:</strong> {selectedLocation.lat.toFixed(4)},
                    {selectedLocation.lng.toFixed(4)}
                  </p>
                </div>
                <button className="button button-primary button-block">
                  📞 Contact Donor
                </button>
                <button className="button button-secondary button-block">
                  🚗 Get Directions
                </button>
              </>
            ) : (
              <>
                <div className="detail-section">
                  <h3>NGO Details</h3>
                  <p>
                    <strong>Name:</strong> {selectedLocation.name}
                  </p>
                  <p>
                    <strong>Address:</strong> {selectedLocation.address}
                  </p>
                  <p>
                    <strong>Capacity:</strong> {selectedLocation.capacity}
                  </p>
                </div>
                <div className="detail-section">
                  <h3>Location</h3>
                  <p>
                    <strong>Distance:</strong> {selectedLocation.distance}
                  </p>
                  <p>
                    <strong>Coordinates:</strong> {selectedLocation.lat.toFixed(4)},
                    {selectedLocation.lng.toFixed(4)}
                  </p>
                </div>
                <button className="button button-primary button-block">
                  📞 Contact NGO
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default LiveMapPage;