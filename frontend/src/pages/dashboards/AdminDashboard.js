import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler, RadialLinearScale
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, Title, Tooltip, Legend, Filler, RadialLinearScale
);

// --- LOGIN PAGE ---
const LoginSignupPage = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('Admin');

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <h2>Fresco<span>AI</span></h2>
        <h3>{isLogin ? `${role} Login` : "Create Account"}</h3>

        <select value={role} onChange={(e) => setRole(e.target.value)} className="role-selector">
          <option value="Admin">Admin</option>
          <option value="Caterer">Caterer (Food Provider)</option>
        </select>

        <form onSubmit={(e) => { e.preventDefault(); onLoginSuccess(role); }}>
          <input type="email" placeholder="Email Address" required />
          <input type="password" placeholder="Password" required />
          {!isLogin && <input type="password" placeholder="Confirm Password" required />}
          <button type="submit">{isLogin ? "Sign In" : "Register"}</button>
        </form>

        <p>
          {isLogin ? "New to FrescoAI?" : "Already have an account?"}
          <span onClick={() => setIsLogin(!isLogin)} style={{ cursor: 'pointer', color: 'blue' }}>
            {isLogin ? " Sign Up" : " Log In"}
          </span>
        </p>
      </div>
    </div>
  );
};

// --- MAIN SYSTEM ---
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [userRole, setUserRole] = useState('Admin'); 
  const [activeTab, setActiveTab] = useState('dashboard');

  const [siteSettings, setSiteSettings] = useState({
    siteTitle: localStorage.getItem("siteTitle") || "FrescoAI",
    bannerText: localStorage.getItem("bannerText") || "Welcome to FrescoAI"
  });

  const [notifications, setNotifications] = useState([
    { id: 1, msg: "New inventory alert: Low Stock", targetTab: 'inventory' },
    { id: 2, msg: "Payment gateway updated", targetTab: 'settings' }
  ]);

  const [bookings, setBookings] = useState([]);
  const [availableNGOs] = useState(["Feeding India", "Robin Hood Army", "Roti Bank", "City Care NGO"]);
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const savedBookings = JSON.parse(localStorage.getItem("active_bookings")) || [
        { id: 1, client: "City NGO", caterer: "Priya Caterers", item: "Rice & Curry", status: "Confirmed", payment: "Paid", location: "Hubballi", assignedNGO: "", deliveryStatus: "Pending" }
    ];
    setBookings(savedBookings);

    const savedComplaints = JSON.parse(localStorage.getItem("all_complaints")) || [
        { id: 1, issue: "Delivery delay at Vidyanagar", status: "Open", user: "NGO Beta", type: "Complaint" }
    ];
    setComplaints(savedComplaints);
  }, [activeTab]);

  const [donationList, setDonationList] = useState([
    { 
      id: 1, 
      foodName: "Pasta", 
      status: "Logged", 
      provider: "Main Kitchen", 
      freshness: "95%", 
      prepTime: "12:00 PM",
      preparedDate: "2024-01-15",
      freshnessHours: "4",
      location: "Vidyanagar, Hubballi",
      image: null
    }
  ]);

  const [inventory, setInventory] = useState([{ id: 1, item: "Rice", stock: 120 }]);
  const [manualItem, setManualItem] = useState({ item: '', stock: '' });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);

  const [newDonation, setNewDonation] = useState({ 
    foodName: '', 
    quantity: '', 
    prepTime: '', 
    preparedDate: '',
    freshnessHours: '',
    description: '', 
    freshnessScore: null,
    donorName: '', 
    location: '' 
  });
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAssignNGO = (bookingId, ngoName) => {
    const updated = bookings.map(b => b.id === bookingId ? { ...b, assignedNGO: ngoName, status: "NGO Assigned" } : b);
    setBookings(updated);
    localStorage.setItem("active_bookings", JSON.stringify(updated));
    alert(`Assigned to ${ngoName}`);
  };

  const handleMarkPickedUp = (bookingId) => {
    const updated = bookings.map(b => b.id === bookingId ? { ...b, deliveryStatus: "Picked Up", status: "In Transit" } : b);
    setBookings(updated);
    localStorage.setItem("active_bookings", JSON.stringify(updated));
  };

  const handleUpdateDelivery = (bookingId, newStatus) => {
    const updated = bookings.map(b => b.id === bookingId ? { ...b, deliveryStatus: newStatus } : b);
    setBookings(updated);
    localStorage.setItem("active_bookings", JSON.stringify(updated));
  };

  const handleLoginSuccess = (role) => {
    setUserRole(role);
    setIsLoggedIn(true);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    if (window.confirm("Confirm logout?")) {
      setIsLoggedIn(false);
      navigate('/');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result);
      setImageBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const simulateAIAnalysis = () => {
    if (!selectedImage) {
      alert("Please upload a food picture first!");
      return;
    }
    setIsAnalyzing(true);
    setTimeout(() => {
      const score = Math.floor(Math.random() * (100 - 85 + 1)) + 85;
      setNewDonation({
        ...newDonation,
        foodName: "Mixed Vegetable Curry",
        quantity: "10kg",
        prepTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        description: `AI Visual Scan: Freshness verified.`,
        freshnessScore: `${score}%`,
        donorName: "Priya Caterers", 
        location: "Unkal Lake Rd, Hubballi" 
      });
      setIsAnalyzing(false);
    }, 1500);
  };

  const handleFoodSubmit = (e) => {
    e.preventDefault();
    const newFood = {
      id: Date.now(),
      name: newDonation.foodName,
      qty: newDonation.quantity,
      type: "Meal",
      freshness: parseInt(newDonation.freshnessScore) || 80,
      prepTime: newDonation.prepTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      preparedDate: newDonation.preparedDate || new Date().toISOString().split('T')[0],
      freshnessHours: newDonation.freshnessHours || "4",
      image: imageBase64,
      distance: Math.floor(Math.random() * 5) + 1,
      donorName: newDonation.donorName || "General Admin", 
      location: newDonation.location || "Main Office",    
      status: "Available"
    };

    const existing = JSON.parse(localStorage.getItem("food_list")) || [];
    localStorage.setItem("food_list", JSON.stringify([newFood, ...existing]));

    const donation = {
      id: newFood.id,
      foodName: newFood.name,
      quantity: newFood.qty,
      freshness: newFood.freshness + "%",
      prepTime: newFood.prepTime,
      preparedDate: newFood.preparedDate,
      freshnessHours: newFood.freshnessHours,
      image: newFood.image,
      donorName: newFood.donorName,
      location: newFood.location
    };

    setDonationList([donation, ...donationList]);
    setNewDonation({ foodName: '', quantity: '', prepTime: '', preparedDate: '', freshnessHours: '', description: '', freshnessScore: null, donorName: '', location: '' });
    setSelectedImage(null);
    setImageBase64(null);
    alert("✅ Food uploaded! Details including Donor & Location are now visible to NGOs.");
  };

  const clearNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const updateSetting = (key, val) => {
    const updated = { ...siteSettings, [key]: val };
    setSiteSettings(updated);
    localStorage.setItem(key, val);
  };

  const handleManualInventoryAdd = (e) => {
    e.preventDefault();
    if (!manualItem.item || !manualItem.stock) return;
    const newItem = {
      id: Date.now(),
      item: manualItem.item,
      stock: parseInt(manualItem.stock)
    };
    setInventory([...inventory, newItem]);
    setManualItem({ item: '', stock: '' });
  };

  const removeInventoryItem = (id) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  const cancelBooking = (id) => {
    const updated = bookings.filter(b => b.id !== id);
    setBookings(updated);
    localStorage.setItem("active_bookings", JSON.stringify(updated));
  };

  const resolveComplaint = (id) => {
    const updated = complaints.filter(c => c.id !== id);
    setComplaints(updated);
    localStorage.setItem("all_complaints", JSON.stringify(updated));
  };

  if (!isLoggedIn) {
    return <LoginSignupPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="admin-container" style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f1f5f9' }}>
      <aside style={{ width: '250px', background: '#0f172a', padding: '20px', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ color: '#38bdf8' }}>{siteSettings.siteTitle}</h2>
        <p className="role-badge" style={{ color: '#94a3b8', background: '#1e293b', padding: '4px 10px', borderRadius: '20px', display: 'inline-block', fontSize: '12px', marginBottom: '20px' }}>{userRole} Panel</p>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button style={{ textAlign: 'left', padding: '12px', cursor: 'pointer', background: activeTab === 'dashboard' ? '#334155' : 'transparent', color: activeTab === 'dashboard' ? '#38bdf8' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: activeTab === 'dashboard' ? 'bold' : 'normal' }} onClick={() => setActiveTab('dashboard')}>📊 Dashboard</button>
            <button style={{ textAlign: 'left', padding: '12px', cursor: 'pointer', background: activeTab === 'upload-food' ? '#334155' : 'transparent', color: activeTab === 'upload-food' ? '#38bdf8' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: activeTab === 'upload-food' ? 'bold' : 'normal' }} onClick={() => setActiveTab('upload-food')}>➕ Add Leftover Food</button>
            
            {userRole === 'Admin' && (
            <>
                <button style={{ textAlign: 'left', padding: '12px', cursor: 'pointer', background: activeTab === 'inventory' ? '#334155' : 'transparent', color: activeTab === 'inventory' ? '#38bdf8' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: activeTab === 'inventory' ? 'bold' : 'normal' }} onClick={() => setActiveTab('inventory')}>📦 Stock/Inventory</button>
                <button style={{ textAlign: 'left', padding: '12px', cursor: 'pointer', background: activeTab === 'bookings' ? '#334155' : 'transparent', color: activeTab === 'bookings' ? '#38bdf8' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: activeTab === 'bookings' ? 'bold' : 'normal' }} onClick={() => setActiveTab('bookings')}>📅 Bookings</button>
                <button style={{ textAlign: 'left', padding: '12px', cursor: 'pointer', background: activeTab === 'complaints' ? '#334155' : 'transparent', color: activeTab === 'complaints' ? '#38bdf8' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: activeTab === 'complaints' ? 'bold' : 'normal' }} onClick={() => setActiveTab('complaints')}>⚠️ Complaints & Feedback</button>
                <button style={{ textAlign: 'left', padding: '12px', cursor: 'pointer', background: activeTab === 'settings' ? '#334155' : 'transparent', color: activeTab === 'settings' ? '#38bdf8' : '#94a3b8', border: 'none', borderRadius: '8px', fontWeight: activeTab === 'settings' ? 'bold' : 'normal' }} onClick={() => setActiveTab('settings')}>⚙️ Settings</button>
            </>
            )}
            <button className="logout-btn" onClick={handleLogout} style={{ marginTop: 'auto', color: '#fff', background: '#ef4444', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Logout</button>
        </nav>
      </aside>

      <main style={{ flex: 1, padding: '40px', backgroundColor: '#f1f5f9', overflowY: 'auto' }}>
        <header className="main-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>{activeTab.replace('-', ' ').toUpperCase()}</h1>
          <div className="notif-bar" style={{ display: 'flex', gap: '10px' }}>
            {notifications.map(n => (
              <div key={n.id} className="notif-toast" onClick={() => clearNotification(n.id)} style={{ cursor: 'pointer', background: '#fff', padding: '8px 15px', borderRadius: '20px', borderLeft: '4px solid #38bdf8', fontSize: '13px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                🔔 {n.msg}
              </div>
            ))}
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="dashboard-view">
            <div className="chart-container" style={{ maxWidth: '800px', background: '#ffffff', padding: '25px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <h3 style={{ color: '#1e293b', marginBottom: '20px' }}>Food Recovery & Booking Insights</h3>
              <Bar 
                data={{
                  labels: ['Jan', 'Feb', 'Mar', 'Apr'],
                  datasets: [
                    { 
                      label: 'Food Sent to NGOs (kg)', 
                      data: [450, 620, 810, 580], 
                      backgroundColor: '#2a9d8f',
                      borderRadius: 6
                    },
                    { 
                      label: 'Caterer Bookings (Count)', 
                      data: [120, 190, 250, 180], 
                      backgroundColor: '#e76f51',
                      borderRadius: 6
                    }
                  ]
                }} 
                options={{
                  responsive: true,
                  plugins: {
                    legend: { position: 'top' },
                  },
                  scales: {
                    y: { beginAtZero: true }
                  }
                }}
              />
            </div>
            
            <div className="recent-logs" style={{ marginTop: '40px' }}>
              <h3 style={{ color: '#1e293b' }}>Recent Food Donations</h3>
              <div className="ngo-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                {donationList.map(d => (
                  <div key={d.id} className="food-card" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                    {d.image ? (
                      <img src={d.image} alt="food" style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                    ) : <div style={{ height: '160px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>No Image Available</div>}
                    <div className="card-content" style={{ padding: '20px' }}>
                      <h4 style={{ margin: '0 0 10px 0', color: '#0f172a' }}>{d.foodName}</h4>
                      <p style={{ fontSize: '14px', margin: '5px 0', color: '#64748b' }}><strong>Qty:</strong> {d.quantity} | <strong>Freshness:</strong> {d.freshness}</p>
                      <p style={{ fontSize: '13px', margin: '8px 0', color: '#475569', background: '#f0fdf4', padding: '8px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                        <strong>🕐 Prepared:</strong> {d.preparedDate} at {d.prepTime}
                      </p>
                      <p style={{ fontSize: '13px', margin: '8px 0', color: '#92400e', background: '#fffbeb', padding: '8px', borderRadius: '6px', border: '1px solid #fcd34d' }}>
                        <strong>⏱️ Fresh For:</strong> {d.freshnessHours} hours
                      </p>
                      <p style={{ fontSize: '13px', margin: '5px 0', color: '#94a3b8' }}>📍 {d.location || 'Unknown'}</p>
                      <div style={{ marginTop: '15px', paddingTop: '10px', borderTop: '1px solid #f1f5f9', color: '#2a9d8f', fontWeight: '600', fontSize: '13px' }}>
                        By: {d.donorName || 'Admin'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'upload-food' && (
          <div className="upload-section" style={{ maxWidth: '600px', background: '#fff', padding: '30px', borderRadius: '15px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0, color: '#1e293b' }}>{isAnalyzing ? "🔄 AI is analyzing food quality..." : "🥘 Log New Leftover Food"}</h3>
              <form onSubmit={handleFoodSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                
                <div style={{ border: '2px dashed #cbd5e1', padding: '20px', textAlign: 'center', borderRadius: '12px', background: '#f8fafc' }}>
                  <input type="file" accept="image/*" onChange={handleImageChange} style={{ marginBottom: '10px' }} />
                  {selectedImage && <img src={selectedImage} alt="Preview" style={{ width: '180px', borderRadius: '8px', display: 'block', margin: '10px auto', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} />}
                  <button type="button" onClick={simulateAIAnalysis} disabled={isAnalyzing} style={{ padding: '10px 20px', cursor: 'pointer', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600' }}>
                      {isAnalyzing ? "Analyzing..." : "📸 Scan Food with AI"}
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <input type="text" placeholder="Food Name" value={newDonation.foodName} onChange={e => setNewDonation({...newDonation, foodName: e.target.value})} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  <input type="text" placeholder="Quantity (e.g. 10kg)" value={newDonation.quantity} onChange={e => setNewDonation({...newDonation, quantity: e.target.value})} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '5px', display: 'block' }}>Prepared Date</label>
                    <input type="date" value={newDonation.preparedDate} onChange={e => setNewDonation({...newDonation, preparedDate: e.target.value})} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '5px', display: 'block' }}>Prepared Time</label>
                    <input type="time" value={newDonation.prepTime} onChange={e => setNewDonation({...newDonation, prepTime: e.target.value})} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%' }} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '5px', display: 'block' }}>Fresh Duration (Hours)</label>
                  <input type="number" placeholder="e.g. 4 hours" min="1" max="24" value={newDonation.freshnessHours} onChange={e => setNewDonation({...newDonation, freshnessHours: e.target.value})} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%' }} />
                </div>

                <input type="text" placeholder="Donor Name (Caterer/Hotel)" value={newDonation.donorName} onChange={e => setNewDonation({...newDonation, donorName: e.target.value})} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                <input type="text" placeholder="Pickup Address / Location" value={newDonation.location} onChange={e => setNewDonation({...newDonation, location: e.target.value})} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />

                <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '8px', fontSize: '14px', border: '1px solid #bbf7d0', color: '#166534' }}>
                  <strong>AI Freshness Score:</strong> {newDonation.freshnessScore || 'Waiting for scan...'}
                </div>

                <button type="submit" style={{ padding: '15px', background: '#2a9d8f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
                  Submit & Notify Nearby NGOs
                </button>
              </form>
          </div>
        )}

        {activeTab === 'inventory' && (
            <div className="inventory-view" style={{ background: '#fff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ color: '#1e293b' }}>Current Stock & Inventory</h3>
                
                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '30px' }}>
                  <h4 style={{ marginTop: 0, color: '#1e293b' }}>Add New Item Manually</h4>
                  <form onSubmit={handleManualInventoryAdd} style={{ display: 'flex', gap: '15px' }}>
                    <input 
                      type="text" 
                      placeholder="Item Name (e.g. Rice)" 
                      value={manualItem.item}
                      onChange={(e) => setManualItem({...manualItem, item: e.target.value})}
                      required 
                      style={{ flex: 2, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} 
                    />
                    <input 
                      type="number" 
                      placeholder="Qty" 
                      value={manualItem.stock}
                      onChange={(e) => setManualItem({...manualItem, stock: e.target.value})}
                      required 
                      style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} 
                    />
                    <button type="submit" style={{ padding: '12px 25px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
                      Add to Stock
                    </button>
                  </form>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #f1f5f9', color: '#64748b' }}>
                      <th style={{ padding: '15px' }}>Item Name</th>
                      <th style={{ padding: '15px' }}>Current Stock</th>
                      <th style={{ padding: '15px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map(item => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '15px', color: '#1e293b', fontWeight: '500' }}>{item.item}</td>
                        <td style={{ padding: '15px' }}>{item.stock} units</td>
                        <td style={{ padding: '15px' }}>
                          <button onClick={() => removeInventoryItem(item.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '600' }}>Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {inventory.length === 0 && <p style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>Inventory is empty.</p>}
            </div>
        )}

        {activeTab === 'bookings' && (
            <div className="bookings-view">
                <h3 style={{ color: '#1e293b', marginBottom: '20px' }}>Live Event Bookings & Logistics</h3>
                <div className="bookings-grid" style={{ display: 'grid', gap: '20px' }}>
                {bookings.length > 0 ? bookings.map(b => (
                    <div key={b.id} style={{ border: '1px solid #e2e8f0', padding: '25px', borderRadius: '12px', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h4 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '18px' }}>{b.client} Booked {b.caterer}</h4>
                            <div style={{ fontSize: '14px', color: '#64748b' }}>
                              <p style={{ margin: '6px 0' }}><strong>Food Item:</strong> {b.item}</p>
                              <p style={{ margin: '6px 0' }}><strong>Location:</strong> {b.location}</p>
                              <p style={{ margin: '6px 0' }}><strong>Status:</strong> <span style={{ color: '#2a9d8f', fontWeight: 'bold' }}>{b.status}</span></p>
                              <p style={{ margin: '6px 0' }}><strong>Assigned NGO:</strong> {b.assignedNGO || <span style={{color: '#ef4444'}}>Not Assigned Yet</span>}</p>
                              <p style={{ margin: '6px 0' }}><strong>Delivery:</strong> <span style={{background: '#0ea5e9', color: '#fff', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600'}}>{b.deliveryStatus}</span></p>
                            </div>
                          </div>
                          <button onClick={() => cancelBooking(b.id)} style={{ padding: '8px 15px', borderRadius: '8px', border: '1px solid #ef4444', color: '#ef4444', background: 'transparent', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Cancel Booking</button>
                        </div>

                        <div style={{ display: 'flex', gap: '15px', borderTop: '1px solid #f1f5f9', paddingTop: '20px', flexWrap: 'wrap' }}>
                            <select 
                              onChange={(e) => handleAssignNGO(b.id, e.target.value)}
                              value={b.assignedNGO}
                              style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}
                            >
                              <option value="">Assign to NGO...</option>
                              {availableNGOs.map(ngo => <option key={ngo} value={ngo}>{ngo}</option>)}
                            </select>

                            <button 
                              onClick={() => handleMarkPickedUp(b.id)}
                              disabled={!b.assignedNGO || b.deliveryStatus === "Picked Up"}
                              style={{ padding: '10px 20px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', cursor: b.assignedNGO ? 'pointer' : 'not-allowed', opacity: b.assignedNGO ? 1 : 0.5, fontWeight: '600' }}
                            >
                              🚚 Mark Picked Up
                            </button>

                            <select 
                              onChange={(e) => handleUpdateDelivery(b.id, e.target.value)}
                              value={b.deliveryStatus}
                              style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}
                            >
                              <option value="Pending">Set Status...</option>
                              <option value="Out for Delivery">Out for Delivery</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Delayed">Delayed</option>
                            </select>
                        </div>
                    </div>
                )) : <p style={{ color: '#94a3b8', textAlign: 'center' }}>No active bookings found.</p>}
                </div>
            </div>
        )}

        {activeTab === 'complaints' && (
            <div className="complaints-view" style={{ background: '#fff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ color: '#1e293b' }}>Community Complaints & Feedback</h3>
                <p style={{fontSize: '14px', color: '#64748b', marginBottom: '25px'}}>Unified inbox for all NGO and User communications.</p>
                {complaints.length > 0 ? complaints.map(c => (
                    <div key={c.id} style={{ background: c.type === 'Feedback' ? '#f0fdf4' : '#fef2f2', padding: '20px', borderRadius: '12px', border: c.type === 'Feedback' ? '1px solid #bbf7d0' : '1px solid #fecaca', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <p style={{ margin: 0, fontWeight: '600', color: '#1e293b' }}>From: {c.user || 'Anonymous'}</p>
                        <p style={{ margin: '8px 0', color: '#475569' }}><strong>{c.type}:</strong> {c.issue || c.message}</p>
                        <div style={{display: 'flex', gap: '12px', alignItems: 'center'}}>
                            <span style={{ fontSize: '10px', background: c.type === 'Feedback' ? '#166534' : '#991b1b', color: '#fff', padding: '3px 8px', borderRadius: '6px', textTransform: 'uppercase', fontWeight: 'bold' }}>{c.type}</span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>Status: {c.status}</span>
                        </div>
                      </div>
                      <button onClick={() => resolveComplaint(c.id)} style={{ padding: '10px 20px', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Resolve</button>
                    </div>
                )) : <p style={{ color: '#94a3b8' }}>Great! No active complaints or feedbacks.</p>}
            </div>
        )}

        {activeTab === 'settings' && (
            <div className="settings-view" style={{ maxWidth: '500px', background: '#fff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ color: '#1e293b', marginBottom: '20px' }}>Site Configuration</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Site Title: </label>
                    <input value={siteSettings.siteTitle} onChange={(e) => updateSetting('siteTitle', e.target.value)} style={{ padding: '12px', width: '100%', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  </div>
                  <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <strong style={{ color: '#1e293b' }}>Banner Message Preview:</strong>
                    <p style={{ color: '#64748b', marginTop: '10px' }}>{siteSettings.bannerText}</p>
                  </div>
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;