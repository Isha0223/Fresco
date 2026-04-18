import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Footer from "../../components/Footer";

// Fix for default marker icons in Leaflet + React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// --- CONFIGURATION ---
const NGO_COORDS = { lat: 15.3647, lng: 75.1240 }; 
const MAX_RADIUS = 20; 

const NgoDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [pickups, setPickups] = useState([]);
  const [history, setHistory] = useState([]); 
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [foodListings, setFoodListings] = useState([]);
  const [inspectingItem, setInspectingItem] = useState(null);
  const [mapLocation, setMapLocation] = useState(null); 
  
  const [isScanning, setIsScanning] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [verificationInputs, setVerificationInputs] = useState({}); 

  // --- Feedback State ---
  const [complaint, setComplaint] = useState("");

  const ngoProfile = {
    name: "Helping Hands Hubli",
    needLevel: 5,
    historyScore: 95,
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
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  useEffect(() => {
    const syncAndFilterData = () => {
      const storedFood = JSON.parse(localStorage.getItem("food_list")) || [];
      const storedPickups = JSON.parse(localStorage.getItem("ngo_pickups")) || [];
      const storedHistory = JSON.parse(localStorage.getItem("ngo_history")) || [];
      const now = new Date();

      const normalizedAndFiltered = storedFood
        .map((item) => ({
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
        }))
        .filter(item => {
          const isNotExpired = new Date(item.expiryTime) > now;
          const dist = getDistance(NGO_COORDS.lat, NGO_COORDS.lng, item.lat, item.lng);
          return isNotExpired && item.status !== "Claimed" && item.status !== "Accepted" && dist <= MAX_RADIUS;
        });

      setFoodListings(normalizedAndFiltered);
      setPickups(storedPickups);
      setHistory(storedHistory);
    };

    syncAndFilterData();
    window.addEventListener("storage", syncAndFilterData);
    return () => window.removeEventListener("storage", syncAndFilterData);
  }, []);

  const runAiScan = () => {
    setIsScanning(true);
    setAiAnalysis(null);
    setTimeout(() => {
      const isFresh = Math.random() > 0.15;
      setAiAnalysis({
        status: isFresh ? "Fresh" : "Warning",
        confidence: (Math.random() * 10 + 85).toFixed(1)
      });
      setIsScanning(false);
    }, 1500);
  };

  const handleClaim = () => {
    if (!selectedVolunteer) {
      alert("Please select a volunteer first!");
      return;
    }
    const token = Math.random().toString(36).substring(7).toUpperCase();
    const newPickup = {
      ...inspectingItem,
      status: "In Transit",
      assignedVolunteer: selectedVolunteer.name,
      pickupToken: token,
      claimedAt: new Date().toLocaleString()
    };

    const updatedPickups = [newPickup, ...pickups];
    setPickups(updatedPickups);
    localStorage.setItem("ngo_pickups", JSON.stringify(updatedPickups));

    const globalFood = JSON.parse(localStorage.getItem("food_list")) || [];
    localStorage.setItem("food_list", JSON.stringify(
      globalFood.map(f => f.id === inspectingItem.id ? { ...f, status: "Claimed" } : f)
    ));

    setInspectingItem(null);
    setAiAnalysis(null);
    setActiveTab("pickup");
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

    alert(`✅ Food accepted. Details synced with Admin.`);
    setActiveTab("history");
  };

  // --- FIXED FEEDBACK LOGIC ---
  const submitFeedback = () => {
    if (!complaint.trim()) return alert("Please enter your complaint");
    
    // Admin Panel expects the array key to be "all_complaints"
    // and the object keys to be "from", "issue", "type", and "status"
    const newComplaint = {
      id: Date.now(),
      from: ngoProfile.name,      // Admin panel reads 'from'
      issue: complaint,           // Admin panel reads 'issue'
      type: "Complaint",          // Determines styling in Admin
      status: "Open",             // Allows Admin to 'Mark as Resolved'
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
    if (window.confirm("Are you sure you want to logout?")) {
      navigate("/login");
    }
  };

  return (
    <div style={{ background: "#f4f7f6", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
          <div>
            <h2 style={{ margin: 0 }}>🏢 NGO Dashboard</h2>
            <p style={{ color: "#666" }}>{ngoProfile.name} | <span style={{color: "red"}}>Priority Level {ngoProfile.needLevel}</span></p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p>Trust Score: <strong style={{color: "#2a9d8f"}}>{ngoProfile.historyScore}%</strong></p>
            <button 
              onClick={handleLogout} 
              style={{ 
                marginTop: "10px", 
                padding: "8px 15px", 
                background: "#e63946", 
                color: "#fff", 
                border: "none", 
                borderRadius: "5px", 
                cursor: "pointer", 
                fontWeight: "bold",
                fontSize: "13px"
              }}
            >
              🚪 Logout
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "10px", margin: "25px 0", flexWrap: "wrap" }}>
          {["dashboard", "food", "pickup", "volunteers", "history", "feedback"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: "10px 20px", borderRadius: "20px", border: "none", cursor: "pointer",
              background: activeTab === tab ? "#2a9d8f" : "#fff",
              color: activeTab === tab ? "#fff" : "#333", fontWeight: "bold", boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
            }}>{tab.toUpperCase()}</button>
          ))}
        </div>

        {/* Dashboard Stats */}
        {activeTab === "dashboard" && (
          <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <h3>Quick Overview</h3>
            <div style={{ display: 'flex', gap: '30px', marginTop: '20px' }}>
                <div style={{ flex: 1, padding: '20px', background: '#f0f9f8', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ margin: 0, color: '#2a9d8f' }}>Available Food</h4>
                  <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{foodListings.length}</p>
                </div>
                <div style={{ flex: 1, padding: '20px', background: '#fff5f5', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ margin: 0, color: '#e63946' }}>In Transit</h4>
                  <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{pickups.length}</p>
                </div>
                <div style={{ flex: 1, padding: '20px', background: '#f8f9fa', borderRadius: '10px', textAlign: 'center' }}>
                  <h4 style={{ margin: 0, color: '#264653' }}>Completed</h4>
                  <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{history.length}</p>
                </div>
            </div>
          </div>
        )}

        {/* Food List */}
        {activeTab === "food" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
            {foodListings.map(item => (
              <div key={item.id} style={{ background: "#fff", borderRadius: "12px", padding: "15px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
                <img src={item.foodImage} alt={item.name} style={{ width: "100%", height: "180px", objectFit: "cover", borderRadius: "8px", background: "#eee" }} />
                <h3 style={{margin: "10px 0"}}>{item.name}</h3>
                <p style={{margin: "5px 0"}}>📦 Qty: <strong>{item.qty}</strong></p>
                <p style={{margin: "5px 0", fontSize: "13px", color: "#666"}}>👨‍🍳 From: <strong>{item.donorName}</strong></p>
                <p style={{margin: "8px 0", fontSize: "13px", color: "#475569", background: "#f0fdf4", padding: "6px", borderRadius: "5px", border: "1px solid #bbf7d0"}}>
                  <strong>🕐 Prepared:</strong> {item.preparedDate} at {item.prepTime}
                </p>
                <p style={{margin: "8px 0", fontSize: "13px", color: "#92400e", background: "#fffbeb", padding: "6px", borderRadius: "5px", border: "1px solid #fcd34d"}}>
                  <strong>⏱️ Fresh For:</strong> {item.freshnessHours} hours
                </p>
                <p style={{margin: "5px 0"}}>📍 {item.locationName}</p>
                <button onClick={() => setMapLocation(item)} style={{ color: "#2a9d8f", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", padding: "5px 0", fontSize: "14px" }}>🛰️ View Route & Directions</button>
                <button onClick={() => setInspectingItem(item)} style={{ width: "100%", padding: "12px", marginTop: "10px", background: "#264653", color: "#fff", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "bold" }}>Inspect & Claim</button>
              </div>
            ))}
            {foodListings.length === 0 && <p>No food available within {MAX_RADIUS}km.</p>}
          </div>
        )}

        {/* Volunteers */}
        {activeTab === "volunteers" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
            {mockVolunteers.map(v => (
              <div key={v.id} style={{ background: "#fff", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: selectedVolunteer?.id === v.id ? "2px solid #2a9d8f" : "1px solid #eee" }}>
                <h3>{v.name}</h3>
                <p>Status: <b style={{color: v.status === "Available" ? "green" : "red"}}>{v.status}</b></p>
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
              <div key={p.id} style={{ background: "#fff", padding: "20px", borderRadius: "10px", marginBottom: "15px", display: "flex", justifyContent: "space-between", alignItems: "center", borderLeft: "5px solid #2a9d8f", flexWrap: "wrap", gap: "10px", boxShadow: "0 2px 5px rgba(0,0,0,0.05)" }}>
                <div>
                  <strong>{p.name}</strong>
                  <p style={{margin: "5px 0", fontSize: "14px"}}>Driver: {p.assignedVolunteer} | Token: <b style={{color: "#2a9d8f"}}>{p.pickupToken}</b></p>
                  {p.status === "Verified" && <span style={{color: "green", fontSize: "12px", fontWeight: "bold"}}>Verified! Ready to Accept.</span>}
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  {p.status !== "Verified" ? (
                    <>
                      <input 
                        placeholder="Enter Token" 
                        onChange={(e) => setVerificationInputs({...verificationInputs, [p.id]: e.target.value})} 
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
          <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <h3>📣 Submit Feedback or Complaints</h3>
            <textarea 
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="Describe your issue (e.g., quality concerns, volunteer delay, app bugs)..."
              style={{ width: "100%", height: "150px", padding: "15px", borderRadius: "8px", border: "1px solid #ccc", marginBottom: "15px", fontSize: "16px", fontFamily: 'inherit' }}
            />
            <button onClick={submitFeedback} style={{ background: "#264653", color: "#fff", padding: "12px 30px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>Send to Admin</button>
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
                  <tr key={h.id} style={{ borderBottom: "1px solid #eee" }}>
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
                <h4 style={{margin: "0 0 10px 0", color: "#1e293b"}}>📋 Food Details</h4>
                <p style={{margin: "6px 0", fontSize: "14px"}}><strong>Item:</strong> {inspectingItem.name}</p>
                <p style={{margin: "6px 0", fontSize: "14px"}}><strong>Qty:</strong> {inspectingItem.qty}</p>
                <p style={{margin: "6px 0", fontSize: "14px"}}><strong>From:</strong> {inspectingItem.donorName}</p>
                <p style={{margin: "8px 0", fontSize: "13px", color: "#475569", background: "#f0fdf4", padding: "8px", borderRadius: "5px", border: "1px solid #bbf7d0"}}>
                  <strong>🕐 Prepared:</strong> {inspectingItem.preparedDate} at {inspectingItem.prepTime}
                </p>
                <p style={{margin: "8px 0", fontSize: "13px", color: "#92400e", background: "#fffbeb", padding: "8px", borderRadius: "5px", border: "1px solid #fcd34d"}}>
                  <strong>⏱️ Fresh For:</strong> {inspectingItem.freshnessHours} hours
                </p>
              </div>
              
              <div style={{ margin: "20px 0", minHeight: "60px" }}>
                {!aiAnalysis && !isScanning && <button onClick={runAiScan} style={{ padding: "10px 20px", background: "#2a9d8f", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>Start AI Scan</button>}
                {isScanning && <p>Analyzing visual freshness markers...</p>}
                {aiAnalysis && (
                  <div style={{ background: aiAnalysis.status === "Fresh" ? "#e8f5e9" : "#ffebee", padding: "10px", borderRadius: "8px" }}>
                    <b>Result: {aiAnalysis.status} ({aiAnalysis.confidence}%)</b>
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setInspectingItem(null)} style={{ flex: 1, padding: "10px", border: "1px solid #ddd", borderRadius: "5px", cursor: "pointer" }}>Cancel</button>
                <button 
                  disabled={!aiAnalysis}
                  onClick={handleClaim} 
                  style={{ flex: 1, padding: "10px", background: aiAnalysis ? "#264653" : "#ccc", color: "#fff", border: "none", borderRadius: "5px", cursor: aiAnalysis ? "pointer" : "default" }}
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
                  <strong style={{fontSize: "18px"}}>📍 Delivery Route</strong>
                  <p style={{margin: 0, color: "#666", fontSize: "14px"}}>From: {mapLocation.locationName} → To: {ngoProfile.name}</p>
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
                    <Marker position={[mapLocation.lat, mapLocation.lng]}>
                      <Popup>Pickup Point: {mapLocation.name}</Popup>
                    </Marker>
                    <Marker position={[NGO_COORDS.lat, NGO_COORDS.lng]}>
                      <Popup>NGO Destination: {ngoProfile.name}</Popup>
                    </Marker>
                    <Polyline 
                      positions={[
                        [mapLocation.lat, mapLocation.lng],
                        [NGO_COORDS.lat, NGO_COORDS.lng]
                      ]} 
                      color="blue" 
                      dashArray="10, 10"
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