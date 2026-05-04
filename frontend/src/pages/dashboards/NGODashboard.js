import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Footer from "../../components/Footer";
import NgoBgImg from "../../assets/images/ngo.jpg";

// Fix for default marker icons in Leaflet + React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// --- CONFIGURATION ---
const CITY_COORDS = {
  "Hubballi": { lat: 15.3647, lng: 75.1240 },
  "Bangalore": { lat: 12.9716, lng: 77.5946 },
  "Chennai": { lat: 13.0827, lng: 80.2707 },
  "Mumbai": { lat: 19.0760, lng: 72.8777 },
  "Delhi": { lat: 28.6139, lng: 77.2090 }
};

// --- FoodCard component for per-card AI scan ---
function FoodCard({ item, setMapLocation, setInspectingItem }) {
  const [scanResult, setScanResult] = React.useState(null);
  const [scanning, setScanning] = React.useState(false);

  const handleScan = () => {
    setScanning(true);
    setScanResult(null);
    setTimeout(() => {
      let status = item.aiStatus || "Fresh";
      let confidence = item.freshness || "90%";
      let confNum = parseInt(confidence);
      if (isNaN(confNum)) confNum = 90;
      let hours = item.freshnessHours || "4";
      setScanResult({ status, confidence: confNum, freshnessHours: hours });
      setScanning(false);
    }, 900);
  };

  return (
    <div style={{ background: "#fff", borderRadius: "12px", padding: "15px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
      <img src={item.foodImage} alt={item.name} style={{ width: "100%", height: "180px", objectFit: "cover", borderRadius: "8px", background: "#eee" }} />
      <h3 style={{ margin: "10px 0" }}>{item.name}</h3>
      <p style={{ margin: "5px 0" }}>📦 Qty: <strong>{item.qty}</strong></p>
      <p style={{ margin: "5px 0", fontSize: "13px", color: "#666" }}>👨‍🍳 From: <strong>{item.donorName}</strong></p>
      <p style={{ margin: "8px 0", fontSize: "13px", color: "#475569", background: "#f0fdf4", padding: "6px", borderRadius: "5px", border: "1px solid #bbf7d0" }}>
        <strong>🕐 Prepared:</strong> {item.preparedDate} at {item.prepTime}
      </p>
      <p style={{ margin: "8px 0", fontSize: "13px", color: "#92400e", background: "#fffbeb", padding: "6px", borderRadius: "5px", border: "1px solid #fcd34d" }}>
        <strong>⏱️ Fresh For:</strong> {item.freshnessHours} hours
      </p>
      <p style={{ margin: "5px 0" }}>📍 {item.locationName}</p>
      <button onClick={() => setMapLocation(item)} style={{ color: "#2a9d8f", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", padding: "5px 0", fontSize: "14px" }}>🛰️ View Route & Directions</button>
      <button onClick={() => setInspectingItem(item)} style={{ width: "100%", padding: "12px", marginTop: "10px", background: "#264653", color: "#fff", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "bold" }}>Inspect & Claim</button>
      <div style={{ marginTop: 10 }}>
        <button onClick={handleScan} disabled={scanning} style={{ padding: "8px 18px", background: "#0f172a", color: "#fff", border: "none", borderRadius: "6px", fontWeight: 600, cursor: scanning ? "not-allowed" : "pointer" }}>
          {scanning ? "Scanning..." : "AI Scan"}
        </button>
        {scanResult && (
          <div style={{ marginTop: 8, background: scanResult.status === "Fresh" ? "#e8f5e9" : "#ffebee", color: scanResult.status === "Fresh" ? "#166534" : "#dc2626", borderRadius: 6, padding: 8, fontWeight: 600 }}>
            <div>AI Result: {scanResult.status} ({scanResult.confidence}%)</div>
            <div style={{ fontSize: "12px", marginTop: "4px" }}>Freshness Window: {scanResult.freshnessHours} hours</div>
          </div>
        )}
      </div>
    </div>
  );
}

const NgoDashboard = () => {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [pickups, setPickups] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [foodListings, setFoodListings] = useState([]);
  const [inspectingItem, setInspectingItem] = useState(null);
  const [mapLocation, setMapLocation] = useState(null);
  const [locationFilter, setLocationFilter] = useState('');
  const [radiusFilter, setRadiusFilter] = useState(20); // Default 20km
  const [capacityFilter, setCapacityFilter] = useState(0);

  const [verificationInputs, setVerificationInputs] = useState({});

  // --- Feedback State ---
  const [complaint, setComplaint] = useState("");
  const [feedbackType, setFeedbackType] = useState("Feedback");

  // --- NGO Profile State ---
  const [ngoProfile, setNgoProfile] = useState(() => {
    const saved = localStorage.getItem('ngo_profile');
    return saved ? JSON.parse(saved) : {
      name: "Helping Hands Hubli",
      address: "123 Main Street, Hubballi, Karnataka - 580020",
      contactPerson: "Ramesh Sharma",
      contactPhone: "9876543210",
      serviceAreas: "Hubballi, Dharwad, Belgaum",
      peopleCount: 250,
      needLevel: 5,
      historyScore: 95,
    };
  });

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    name: ngoProfile.name,
    address: ngoProfile.address,
    contactPerson: ngoProfile.contactPerson,
    contactPhone: ngoProfile.contactPhone,
    serviceAreas: ngoProfile.serviceAreas,
    peopleCount: ngoProfile.peopleCount,
    city: ngoProfile.city || "Hubballi"
  });

  const [ngoCoords, setNgoCoords] = useState(CITY_COORDS[ngoProfile.city || "Hubballi"] || CITY_COORDS["Hubballi"]);

  // Save NGO profile to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('ngo_profile', JSON.stringify(ngoProfile));
  }, [ngoProfile]);

  const handleSaveProfile = () => {
    setNgoProfile({
      ...ngoProfile,
      name: editForm.name,
      address: editForm.address,
      contactPerson: editForm.contactPerson,
      contactPhone: editForm.contactPhone,
      serviceAreas: editForm.serviceAreas,
      peopleCount: parseInt(editForm.peopleCount) || 0,
      city: editForm.city
    });
    setNgoCoords(CITY_COORDS[editForm.city] || ngoCoords);
    setIsEditingProfile(false);
  };

  const handleCancelEdit = () => {
    setEditForm({
      name: ngoProfile.name,
      address: ngoProfile.address,
      contactPerson: ngoProfile.contactPerson,
      contactPhone: ngoProfile.contactPhone,
      serviceAreas: ngoProfile.serviceAreas,
      peopleCount: ngoProfile.peopleCount,
      city: ngoProfile.city || "Hubballi"
    });
    setIsEditingProfile(false);
  };

  const mockVolunteers = [
    { id: 1, name: "Ravi", status: "Available", phone: "98765-43210" },
    { id: 2, name: "Anjali", status: "Busy", phone: "98765-12345" },
    { id: 3, name: "Rahul Kumar", status: "Available", phone: "99887-76655" },
    { id: 4, name: "Priya Singh", status: "Available", phone: "91234-56789" },
    { id: 5, name: "Vikram Rathore", status: "Available", phone: "98123-44556" },
    { id: 6, name: "Sana Khan", status: "Busy", phone: "90000-11111" },
    { id: 7, name: "Amit Verma", status: "Available", phone: "92233-44556" }
  ];

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  useEffect(() => {
    const syncAndFilterData = () => {
      const storedFood = JSON.parse(localStorage.getItem("food_list")) || [];
      const storedPickups = JSON.parse(localStorage.getItem("ngo_pickups")) || [];
      const storedHistory = JSON.parse(localStorage.getItem("ngo_history")) || [];
      const now = new Date();

      const normalizedAndFiltered = storedFood
        .map((item) => {
          // Ensure image data is preserved
          const preservedItem = {
            ...item,
            id: item.id || Math.random(),
            name: item.name || item.food || "Unknown Meal",
            qty: item.qty || item.quantity || "N/A",
            expiryTime: item.expiryTime || new Date(Date.now() + 3600000).toISOString(),
            lat: item.lat || 15.37,
            lng: item.lng || 75.13,
            locationName: item.location || item.locationName || "Hubballi Area",
            preparedDate: item.preparedDate || "N/A",
            prepTime: item.prepTime || "N/A",
            freshnessHours: item.freshnessHours || "4",
            donorName: item.donorName || "Unknown",
            foodImage: item.image || item.foodImage || "https://via.placeholder.com/300x200?text=No+Image+Provided"
          };
          
          // Validate that image data exists and is not corrupted
          if (preservedItem.foodImage && preservedItem.foodImage.startsWith('data:image') && preservedItem.foodImage.length > 100) {
            // Image data looks valid
          } else if (preservedItem.foodImage === "https://via.placeholder.com/300x200?text=No+Image+Provided") {
            // Placeholder is fine
          } else {
            // Image data might be corrupted, reset to placeholder
            preservedItem.foodImage = "https://via.placeholder.com/300x200?text=No+Image+Provided";
          }
          
          return preservedItem;
        })
        .filter(item => {
          const isNotExpired = new Date(item.expiryTime) > now;
          return isNotExpired && item.status !== "Claimed" && item.status !== "Accepted";
        });

      setFoodListings(normalizedAndFiltered);
      setPickups(storedPickups);
      setHistory(storedHistory);

      // Check for new nearby food and notify
      const lastCheckedCount = parseInt(localStorage.getItem("last_notified_food_count") || "0");
      if (normalizedAndFiltered.length > lastCheckedCount) {
        const newItems = normalizedAndFiltered.slice(0, normalizedAndFiltered.length - lastCheckedCount);
        const nearbyItems = newItems.filter(item => {
          const dist = getDistance(ngoCoords.lat, ngoCoords.lng, item.lat, item.lng);
          return dist <= 10; // Notify if within 10km
        });

        if (nearbyItems.length > 0) {
          alert(`🚀 NEW NEARBY FOOD! ${nearbyItems.length} items found within 10km of your location.`);
        }
        localStorage.setItem("last_notified_food_count", normalizedAndFiltered.length.toString());
      }
    };

    syncAndFilterData();
    window.addEventListener("storage", syncAndFilterData);
    return () => window.removeEventListener("storage", syncAndFilterData);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ngoCoords.lat, ngoCoords.lng]);

  const handleClaim = () => {
    if (!selectedVolunteer) {
      alert("Please select a volunteer first!");
      return;
    }

    if (inspectingItem.aiStatus === "Bad" || inspectingItem.aiStatus === "Damaged" || inspectingItem.aiStatus === "Rotten") {
      alert("This food is marked as Bad by AI and cannot be claimed.");
      return;
    }

    const token = Math.random().toString(36).substring(7).toUpperCase();
    const newPickup = {
      ...inspectingItem,
      status: "In Transit",
      assignedVolunteer: selectedVolunteer.name,
      pickupToken: token,
      claimedAt: new Date().toLocaleString(),
      ngoName: ngoProfile.name
    };

    const updatedPickups = [newPickup, ...pickups];
    setPickups(updatedPickups);
    localStorage.setItem("ngo_pickups", JSON.stringify(updatedPickups));

    const globalFood = JSON.parse(localStorage.getItem("food_list")) || [];
    localStorage.setItem("food_list", JSON.stringify(
      globalFood.map(f => f.id === inspectingItem.id ? { 
        ...f, 
        status: "Claimed",
        // Explicitly preserve image data
        image: f.image || inspectingItem.foodImage
      } : f)
    ));

    const existingNotifs = JSON.parse(localStorage.getItem("admin_notifications")) || [];
    localStorage.setItem("admin_notifications", JSON.stringify([
      { id: Date.now(), msg: `NGO ${ngoProfile.name} ordered ${inspectingItem.name}`, targetTab: 'dashboard' },
      ...existingNotifs
    ]));

    const adminOrders = JSON.parse(localStorage.getItem("admin_orders")) || [];
    localStorage.setItem("admin_orders", JSON.stringify([newPickup, ...adminOrders]));

    setInspectingItem(null);
    setActiveTab("pickup");
    alert("Food claimed successfully! Order sent to Admin.");
  };

  const handleVerifyToken = (pickupId, correctToken) => {
    const userInput = verificationInputs[pickupId]?.toUpperCase();
    if (userInput === correctToken) {
      const updatedPickups = pickups.map(p =>
        p.id === pickupId ? { ...p, status: "Verified", verifiedAt: new Date().toLocaleString() } : p
      );
      setPickups(updatedPickups);
      localStorage.setItem("ngo_pickups", JSON.stringify(updatedPickups));
      alert("✅ Token Verified. You can now Accept the food.");
    } else {
      alert("❌ Invalid Token.");
    }
  };

  const handleAcceptFood = (item) => {
    const acceptedItem = {
      ...item,
      status: "Accepted",
      acceptedBy: ngoProfile.name,
      acceptedAt: new Date().toLocaleString()
    };

    const newHistory = [acceptedItem, ...history];
    setHistory(newHistory);
    localStorage.setItem("ngo_history", JSON.stringify(newHistory));

    const newPickups = pickups.filter(p => p.id !== item.id);
    setPickups(newPickups);
    localStorage.setItem("ngo_pickups", JSON.stringify(newPickups));

    const adminAccepted = JSON.parse(localStorage.getItem("admin_accepted_food")) || [];
    localStorage.setItem("admin_accepted_food", JSON.stringify([acceptedItem, ...adminAccepted]));

    const adminOrders = JSON.parse(localStorage.getItem("admin_orders")) || [];
    const updatedAdminOrders = adminOrders.map(o => o.id === item.id ? { ...o, status: "Delivered & Accepted" } : o);
    localStorage.setItem("admin_orders", JSON.stringify(updatedAdminOrders));

    alert(`✅ Food accepted. Details synced with Admin.`);
    setActiveTab("history");
  };

  // --- FIXED FEEDBACK LOGIC ---
  const submitFeedback = () => {
    if (!complaint.trim()) return alert(`Please enter your ${feedbackType.toLowerCase()}`);

    const newComplaint = {
      id: Date.now(),
      from: ngoProfile.name,
      issue: complaint,
      type: feedbackType, // Using dynamic type
      role: "NGO",        // Added role
      status: "Open",
      date: new Date().toLocaleString()
    };

    const existingComplaints = JSON.parse(localStorage.getItem("all_complaints")) || [];
    const updatedComplaints = [newComplaint, ...existingComplaints];

    localStorage.setItem("all_complaints", JSON.stringify(updatedComplaints));

    setComplaint("");
    alert("Feedback submitted to Admin successfully.");
  };

  const deleteFromHistory = (id) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem("ngo_history", JSON.stringify(updatedHistory));
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div style={{ minHeight: "100vh", fontFamily: "sans-serif", position: "relative", overflow: "hidden" }}>
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage: `url(${NgoBgImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          filter: "blur(10px)",
          transform: "scale(1.08)",
          zIndex: 0
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(255, 255, 255, 0.72)",
          zIndex: 1
        }}
      />
      <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 2 }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "28px" }}>🏢 NGO Dashboard</h2>
            <p style={{ color: "#666", fontSize: "16px" }}>{ngoProfile.name} | <span style={{ color: "red" }}>Priority Level {ngoProfile.needLevel}</span></p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "16px" }}>Trust Score: <strong style={{ color: "#2a9d8f", fontSize: "18px" }}>{ngoProfile.historyScore}%</strong></p>
            <button
              onClick={handleLogout}
              style={{
                marginTop: "10px",
                padding: "10px 18px",
                background: "#e63946",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "15px"
              }}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "10px", margin: "25px 0", flexWrap: "wrap" }}>
          {["dashboard", "volunteer", "food", "pickup", "history", "feedback"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: "12px 24px", borderRadius: "20px", border: "none", cursor: "pointer",
              background: activeTab === tab ? "#2a9d8f" : "#fff",
              color: activeTab === tab ? "#fff" : "#333", fontWeight: "bold", boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
              fontSize: "16px"
            }}>{tab.toUpperCase()}</button>
          ))}
        </div>

        {/* Dashboard Stats */}
        {activeTab === "dashboard" && (
          <div style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h3 style={{ fontSize: '28px', margin: 0 }}>NGO Information</h3>
              {!isEditingProfile ? (
                <button 
                  onClick={() => setIsEditingProfile(true)}
                  style={{ 
                    padding: '12px 24px', 
                    background: '#2a9d8f', 
                    color: '#fff', 
                    border: 'none', 
                    borderRadius: '8px', 
                    cursor: 'pointer', 
                    fontWeight: 'bold',
                    fontSize: '16px'
                  }}
                >
                  ✏️ Edit Information
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={handleSaveProfile}
                    style={{ 
                      padding: '12px 24px', 
                      background: '#28a745', 
                      color: '#fff', 
                      border: 'none', 
                      borderRadius: '8px', 
                      cursor: 'pointer', 
                      fontWeight: 'bold',
                      fontSize: '16px'
                    }}
                  >
                    💾 Save
                  </button>
                  <button 
                    onClick={handleCancelEdit}
                    style={{ 
                      padding: '12px 24px', 
                      background: '#6c757d', 
                      color: '#fff', 
                      border: 'none', 
                      borderRadius: '8px', 
                      cursor: 'pointer', 
                      fontWeight: 'bold',
                      fontSize: '16px'
                    }}
                  >
                    ❌ Cancel
                  </button>
                </div>
              )}
            </div>

            {isEditingProfile ? (
              <div style={{ padding: '30px', background: '#f8f9fa', borderRadius: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#2a9d8f' }}>
                      🏢 NGO Name:
                    </label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        fontSize: '16px',
                        fontFamily: 'inherit'
                      }}
                      placeholder="Enter NGO name"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#475569' }}>
                      📍 Address:
                    </label>
                    <input
                      type="text"
                      value={editForm.address}
                      onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        fontSize: '16px',
                        fontFamily: 'inherit'
                      }}
                      placeholder="Enter full address"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#2563eb' }}>
                      👤 Contact Person:
                    </label>
                    <input
                      type="text"
                      value={editForm.contactPerson}
                      onChange={(e) => setEditForm({...editForm, contactPerson: e.target.value})}
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        fontSize: '16px',
                        fontFamily: 'inherit'
                      }}
                      placeholder="Enter contact person name"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#059669' }}>
                      📞 Contact Phone:
                    </label>
                    <input
                      type="tel"
                      value={editForm.contactPhone}
                      onChange={(e) => setEditForm({...editForm, contactPhone: e.target.value})}
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        fontSize: '16px',
                        fontFamily: 'inherit'
                      }}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#dc2626' }}>
                      🌐 Service Areas:
                    </label>
                    <input
                      type="text"
                      value={editForm.serviceAreas}
                      onChange={(e) => setEditForm({...editForm, serviceAreas: e.target.value})}
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        fontSize: '16px',
                        fontFamily: 'inherit'
                      }}
                      placeholder="Enter service areas (comma separated)"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#f59e0b' }}>
                      🏙️ Primary City (Auto-sets Coordinates):
                    </label>
                    <select
                      value={editForm.city}
                      onChange={(e) => setEditForm({...editForm, city: e.target.value})}
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        fontSize: '16px',
                        fontFamily: 'inherit'
                      }}
                    >
                      {Object.keys(CITY_COORDS).map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#7c3aed' }}>
                      👥 Number of People:
                    </label>
                    <input
                      type="number"
                      value={editForm.peopleCount}
                      onChange={(e) => setEditForm({...editForm, peopleCount: e.target.value})}
                      style={{ 
                        width: '100%', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        border: '2px solid #ddd', 
                        fontSize: '16px',
                        fontFamily: 'inherit'
                      }}
                      placeholder="Enter number of people"
                      min="0"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '30px', background: '#f8f9fa', borderRadius: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '24px' }}>🏢</span>
                    <div>
                      <strong style={{ fontSize: '20px', color: '#2a9d8f' }}>NGO Name:</strong>
                      <p style={{ margin: '8px 0', fontSize: '18px', color: '#333', fontWeight: '500' }}>{ngoProfile.name}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '24px' }}>📍</span>
                    <div>
                      <strong style={{ fontSize: '20px', color: '#475569' }}>Address:</strong>
                      <p style={{ margin: '8px 0', fontSize: '18px', color: '#333', fontWeight: '500' }}>{ngoProfile.address}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '24px' }}>�</span>
                    <div>
                      <strong style={{ fontSize: '20px', color: '#2563eb' }}>Contact Person:</strong>
                      <p style={{ margin: '8px 0', fontSize: '18px', color: '#333', fontWeight: '500' }}>{ngoProfile.contactPerson}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '24px' }}>📞</span>
                    <div>
                      <strong style={{ fontSize: '20px', color: '#059669' }}>Contact Phone:</strong>
                      <p style={{ margin: '8px 0', fontSize: '18px', color: '#333', fontWeight: '500' }}>{ngoProfile.contactPhone}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '24px' }}>🌐</span>
                    <div>
                      <strong style={{ fontSize: '20px', color: '#dc2626' }}>Service Areas:</strong>
                      <p style={{ margin: '8px 0', fontSize: '18px', color: '#333', fontWeight: '500' }}>{ngoProfile.serviceAreas}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '24px' }}>�👥</span>
                    <div>
                      <strong style={{ fontSize: '20px', color: '#7c3aed' }}>Number of People:</strong>
                      <p style={{ margin: '8px 0', fontSize: '18px', color: '#333', fontWeight: '500' }}>{ngoProfile.peopleCount}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '24px' }}>🏙️</span>
                    <div>
                      <strong style={{ fontSize: '20px', color: '#f59e0b' }}>Base City:</strong>
                      <p style={{ margin: '8px 0', fontSize: '18px', color: '#333', fontWeight: '500' }}>{ngoProfile.city || "Hubballi"}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Food List */}
        {activeTab === "food" && (() => {
          const filteredFood = foodListings.filter(item => {
            const distance = getDistance(ngoCoords.lat, ngoCoords.lng, item.lat, item.lng);
            
            // Filter by Distance
            if (distance > radiusFilter) return false;

            // Filter by Capacity (if NGO has a capacity preference)
            const itemQty = parseInt(item.qty) || 0;
            if (capacityFilter > 0 && itemQty > capacityFilter) return false;

            // Filter by Location Search Text
            if (locationFilter.trim()) {
              return item.locationName && item.locationName.toLowerCase().includes(locationFilter.trim().toLowerCase());
            }

            return true;
          });

          return (
            <div>
              <div style={{ marginBottom: "25px", display: "flex", flexWrap: "wrap", gap: "15px", alignItems: "center", background: "#fff", padding: "20px", borderRadius: "15px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0" }}>
                <div style={{ flex: 1, minWidth: "200px" }}>
                  <label style={{ fontWeight: "bold", color: "#1e293b", display: "block", marginBottom: "8px", fontSize: "14px" }}>📍 Search Area / City:</label>
                  <input
                    type="text"
                    placeholder="e.g. Hubballi, Bangalore..."
                    value={locationFilter}
                    onChange={e => setLocationFilter(e.target.value)}
                    style={{ padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", width: "100%", fontSize: "14px", background: "#f8fafc" }}
                  />
                </div>

                <div style={{ width: "180px" }}>
                  <label style={{ fontWeight: "bold", color: "#1e293b", display: "block", marginBottom: "8px", fontSize: "14px" }}>📏 Distance Radius:</label>
                  <select 
                    value={radiusFilter} 
                    onChange={e => setRadiusFilter(parseInt(e.target.value))}
                    style={{ padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", width: "100%", fontSize: "14px", background: "#f8fafc" }}
                  >
                    <option value={5}>Within 5 km</option>
                    <option value={10}>Within 10 km</option>
                    <option value={20}>Within 20 km</option>
                    <option value={50}>Within 50 km</option>
                    <option value={5000}>All Regions</option>
                  </select>
                </div>

                <div style={{ width: "180px" }}>
                  <label style={{ fontWeight: "bold", color: "#1e293b", display: "block", marginBottom: "8px", fontSize: "14px" }}>🍱 Max Quantity:</label>
                  <select 
                    value={capacityFilter} 
                    onChange={e => setCapacityFilter(parseInt(e.target.value))}
                    style={{ padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", width: "100%", fontSize: "14px", background: "#f8fafc" }}
                  >
                    <option value={0}>Any Capacity</option>
                    <option value={10}>Up to 10kg</option>
                    <option value={50}>Up to 50kg</option>
                    <option value={100}>Up to 100kg</option>
                  </select>
                </div>

                <div style={{ display: "flex", gap: "10px", alignSelf: "flex-end" }}>
                  { (locationFilter || radiusFilter !== 20 || capacityFilter !== 0) && (
                    <button 
                      onClick={() => { setLocationFilter(''); setRadiusFilter(20); setCapacityFilter(0); }} 
                      style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
                {filteredFood.map((item, index) => (
                  <FoodCard
                    key={item.id ? `food-${item.id}` : `food-${index}-${item.name}-${item.locationName}-${item.preparedDate}`}
                    item={item}
                    setMapLocation={setMapLocation}
                    setInspectingItem={setInspectingItem}
                  />
                ))}
              </div>
              {filteredFood.length === 0 && <p style={{ textAlign: "center", padding: "30px", color: "#64748b", background: "#fff", borderRadius: "10px", marginTop: "20px" }}>No food available for the selected location filter.</p>}
            </div>
          );
        })()}

        {/* Volunteers */}
        {activeTab === "volunteer" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
            {mockVolunteers.map(v => (
              <div key={v.id} style={{ background: "#fff", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: selectedVolunteer?.id === v.id ? "2px solid #2a9d8f" : "1px solid #eee" }}>
                <h3>{v.name}</h3>
                <p>Status: <b style={{ color: v.status === "Available" ? "green" : "red" }}>{v.status}</b></p>
                <p style={{ fontSize: '13px', color: '#666' }}>📞 {v.phone}</p>
                <button
                  disabled={v.status !== "Available"}
                  onClick={() => setSelectedVolunteer(v)}
                  style={{ width: "100%", padding: "10px", marginTop: '10px', background: v.status === "Available" ? "#264653" : "#ccc", color: "#fff", border: "none", borderRadius: "5px", cursor: v.status === "Available" ? "pointer" : "default", fontWeight: 'bold' }}
                >
                  {selectedVolunteer?.id === v.id ? "Selected ✅" : "Select for Mission"}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Pickup */}
        {activeTab === "pickup" && (
          <div>
            <h3>🚚 Active Missions</h3>
            {pickups.length === 0 && <p>No active missions.</p>}
            {pickups.map(p => (
              <div key={`${p.pickupToken || p.id}-${p.name || 'pickup'}` } style={{ background: "#fff", padding: "20px", borderRadius: "10px", marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center", borderLeft: "5px solid #2a9d8f", flexWrap: "wrap", gap: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.05)" }}>
                <div>
                  <strong>{p.name}</strong>
                  <p style={{ margin: "5px 0", fontSize: "14px" }}>Driver: {p.assignedVolunteer} | Token: <b style={{ color: "#2a9d8f" }}>{p.pickupToken}</b></p>
                  {p.status === "Verified" && <span style={{ color: "green", fontSize: "12px", fontWeight: "bold" }}>Verified! Ready to Accept.</span>}
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  {p.status !== "Verified" ? (
                    <>
                      <input
                        placeholder="Enter Token"
                        onChange={(e) => setVerificationInputs({ ...verificationInputs, [p.id]: e.target.value })}
                        style={{ padding: "8px", borderRadius: "5px", border: "1px solid #ddd" }}
                      />
                      <button onClick={() => handleVerifyToken(p.id, p.pickupToken)} style={{ background: "#2a9d8f", color: "#fff", border: "none", padding: "8px 15px", borderRadius: "5px", cursor: "pointer" }}>Verify Token</button>
                    </>
                  ) : (
                    <button onClick={() => handleAcceptFood(p)} style={{ background: "#e63946", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}>ACCEPT FOOD</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Feedback Section */}
        {activeTab === "feedback" && (
          <div style={{ display: "grid", gap: "30px" }}>
            <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#1e293b", marginTop: 0 }}>📣 Submit Feedback or Complaints</h3>
              
              <div style={{ marginBottom: "20px", display: "flex", gap: "20px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontWeight: "bold" }}>
                  <input 
                    type="radio" 
                    name="fbType" 
                    value="Complaint" 
                    checked={feedbackType === "Complaint"} 
                    onChange={() => setFeedbackType("Complaint")} 
                  /> ⚠️ Complaint
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontWeight: "bold" }}>
                  <input 
                    type="radio" 
                    name="fbType" 
                    value="Feedback" 
                    checked={feedbackType === "Feedback"} 
                    onChange={() => setFeedbackType("Feedback")} 
                  /> ✨ Positive Feedback
                </label>
              </div>

              <textarea
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder={feedbackType === "Complaint" ? "Describe your issue (e.g., quality concerns, volunteer delay)..." : "Tell us what you liked about the service!"}
                style={{ width: "100%", height: "120px", padding: "15px", borderRadius: "8px", border: "1px solid #ccc", marginBottom: "15px", fontSize: "16px", fontFamily: 'inherit' }}
              />
              <button onClick={submitFeedback} style={{ background: feedbackType === "Complaint" ? "#e63946" : "#2a9d8f", color: "#fff", padding: "12px 30px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "16px" }}>
                Submit {feedbackType}
              </button>
            </div>

            <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
              <h3 style={{ color: "#1e293b", marginTop: 0 }}>📜 Your Previous Submissions</h3>
              <div style={{ display: "grid", gap: "15px" }}>
                {JSON.parse(localStorage.getItem("all_complaints") || "[]")
                  .filter(c => c.from === ngoProfile.name)
                  .map(c => (
                    <div key={c.id} style={{ padding: "15px", borderRadius: "10px", border: "1px solid #eee", background: "#f8fafc", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <span style={{ 
                          fontSize: "10px", 
                          fontWeight: "bold", 
                          padding: "2px 6px", 
                          borderRadius: "4px", 
                          background: c.type === "Feedback" ? "#dcfce7" : "#fee2e2",
                          color: c.type === "Feedback" ? "#166534" : "#991b1b",
                          marginRight: "10px"
                        }}>
                          {c.type?.toUpperCase()}
                        </span>
                        <strong style={{ fontSize: "14px" }}>{c.issue || c.comment}</strong>
                        <p style={{ margin: "5px 0 0 0", fontSize: "11px", color: "#64748b" }}>{c.date} • Status: <b>{c.status}</b></p>
                      </div>
                      <button 
                        onClick={() => {
                          const all = JSON.parse(localStorage.getItem("all_complaints") || "[]");
                          const filtered = all.filter(item => item.id !== c.id);
                          localStorage.setItem("all_complaints", JSON.stringify(filtered));
                          setComplaint(complaint + " "); // Trigger re-render
                          setTimeout(() => setComplaint(complaint), 10);
                        }}
                        style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontWeight: "bold" }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  ))}
                {JSON.parse(localStorage.getItem("all_complaints") || "[]").filter(c => c.from === ngoProfile.name).length === 0 && <p style={{ color: "#94a3b8", textAlign: "center" }}>No submissions yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* History */}
        {activeTab === "history" && (
          <div style={{ background: "#fff", borderRadius: "10px", padding: "20px", overflowX: "auto", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <h3>📜 Completed & Accepted Pickups</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead style={{ background: "#f8f9fa" }}>
                <tr>
                  <th style={{ padding: "12px", textAlign: "left" }}>Item</th>
                  <th style={{ padding: "12px", textAlign: "left" }}>Volunteer</th>
                  <th style={{ padding: "12px", textAlign: "left" }}>Accepted Date</th>
                  <th style={{ padding: "12px", textAlign: "left" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={`${h.id || 'history'}-${h.acceptedAt || h.completedAt || h.name || ''}`} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "12px" }}>{h.name}</td>
                    <td style={{ padding: "12px" }}>{h.assignedVolunteer}</td>
                    <td style={{ padding: "12px" }}>{h.acceptedAt || h.completedAt}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => deleteFromHistory(h.id)} style={{ color: "red", border: "none", background: "none", cursor: "pointer" }}>🗑️ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {history.length === 0 && <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>No history records yet.</p>}
          </div>
        )}

        {/* AI Audit Modal */}
        {inspectingItem && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 3000 }}>
            <div style={{ background: "#fff", width: "450px", borderRadius: "15px", padding: "25px", textAlign: "center", maxHeight: "90vh", overflowY: "auto" }}>
              <h2>AI Freshness Audit</h2>
              <img src={inspectingItem.foodImage} alt="audit" style={{ width: "100%", height: "200px", borderRadius: "10px", objectFit: "cover" }} />

              <div style={{ background: "#f8fafc", padding: "15px", borderRadius: "10px", margin: "15px 0", textAlign: "left" }}>
                <h4 style={{ margin: "0 0 10px 0", color: "#1e293b" }}>📋 Food Details</h4>
                <p style={{ margin: "6px 0", fontSize: "14px" }}><strong>Item:</strong> {inspectingItem.name}</p>
                <p style={{ margin: "6px 0", fontSize: "14px" }}><strong>Qty:</strong> {inspectingItem.qty}</p>
                <p style={{ margin: "6px 0", fontSize: "14px" }}><strong>From:</strong> {inspectingItem.donorName}</p>
                <p style={{ margin: "8px 0", fontSize: "13px", color: "#475569", background: "#f0fdf4", padding: "8px", borderRadius: "5px", border: "1px solid #bbf7d0" }}>
                  <strong>🕐 Prepared:</strong> {inspectingItem.preparedDate} at {inspectingItem.prepTime}
                </p>
                <p style={{ margin: "8px 0", fontSize: "13px", color: "#92400e", background: "#fffbeb", padding: "8px", borderRadius: "5px", border: "1px solid #fcd34d" }}>
                  <strong>⏱️ Fresh For:</strong> {inspectingItem.freshnessHours} hours
                </p>

              </div>

              <div style={{ margin: "20px 0", minHeight: "20px" }}>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setInspectingItem(null)} style={{ flex: 1, padding: "10px", border: "1px solid #ddd", borderRadius: "5px", cursor: "pointer" }}>Cancel</button>
                <button
                  onClick={handleClaim}
                  style={{ flex: 1, padding: "10px", background: "#264653", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}
                >Confirm Claim</button>
              </div>
            </div>
          </div>
        )}

        {/* Map Modal */}
        {mapLocation && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 3000 }}>
            <div style={{ background: "#fff", width: "90%", maxWidth: "900px", borderRadius: "15px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px", alignItems: "center" }}>
                <div>
                  <strong style={{ fontSize: "18px" }}>📍 Delivery Route</strong>
                  <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>From: {mapLocation.locationName} → To: {ngoProfile.name}</p>
                </div>
                <button onClick={() => setMapLocation(null)} style={{ background: "red", color: "#fff", border: "none", borderRadius: "5px", padding: "8px 15px", cursor: "pointer", fontWeight: "bold" }}>Close Map</button>
              </div>

              <div style={{ height: "500px", width: "100%", borderRadius: "10px", overflow: "hidden" }}>
                <MapContainer
                  center={[mapLocation.lat, mapLocation.lng]}
                  zoom={13}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <Marker position={[mapLocation.lat, mapLocation.lng]} icon={L.divIcon({ className: 'custom-div-icon', html: "<div style='background-color:#e63946;width:12px;height:12px;border-radius:50%;border:2px solid white;'></div>", iconSize: [12, 12], iconAnchor: [6, 6] })}>
                    <Popup>
                      <strong>Pickup Point</strong><br/>
                      {mapLocation.donorName}<br/>
                      {mapLocation.locationName}
                    </Popup>
                  </Marker>
                  <Marker position={[ngoCoords.lat, ngoCoords.lng]} icon={L.divIcon({ className: 'custom-div-icon', html: "<div style='background-color:#2a9d8f;width:12px;height:12px;border-radius:50%;border:2px solid white;'></div>", iconSize: [12, 12], iconAnchor: [6, 6] })}>
                    <Popup>
                      <strong>NGO Destination</strong><br/>
                      {ngoProfile.name}
                    </Popup>
                  </Marker>
                  
                  {/* The Route Path */}
                  <Polyline
                    positions={[
                      [mapLocation.lat, mapLocation.lng],
                      [ngoCoords.lat, ngoCoords.lng]
                    ]}
                    pathOptions={{
                      color: "#2563eb",
                      weight: 5,
                      opacity: 0.6,
                      dashArray: "10, 10"
                    }}
                  />

                  {/* Animated Tracking Dot (Simulated) */}
                  <Marker 
                    position={[
                      mapLocation.lat + (ngoCoords.lat - mapLocation.lat) * 0.5, 
                      mapLocation.lng + (ngoCoords.lng - mapLocation.lng) * 0.5
                    ]}
                    icon={L.divIcon({ 
                      className: 'tracking-icon', 
                      html: "<div style='background:#f59e0b; padding:4px; border-radius:4px; font-size:10px; color:white; font-weight:bold; box-shadow:0 2px 4px rgba(0,0,0,0.2)'>🚛 TRUCK IN TRANSIT</div>", 
                      iconSize: [100, 20],
                      iconAnchor: [50, 10]
                    })}
                  />
                </MapContainer>
              </div>
            </div>
          </div>
        )}

      </div>
      <Footer />
    </div>
  );
};

export default NgoDashboard;
