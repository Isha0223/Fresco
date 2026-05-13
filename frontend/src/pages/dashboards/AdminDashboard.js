import React, { useState, useEffect, useRef } from 'react';
import './AdminDashboard.css';
import { Bar } from 'react-chartjs-2';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler, RadialLinearScale
} from 'chart.js';
import { useAuth } from '../../context/AuthContext';
import AdminBgImg from '../../assets/dashboard_bg.png';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, Title, Tooltip, Legend, Filler, RadialLinearScale
);

// Fix Leaflet marker icon paths in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Removed local LoginSignupPage to use global AuthContext

// --- MAIN SYSTEM ---
const AdminDashboard = () => {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [notifications, setNotifications] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminAcceptedFood, setAdminAcceptedFood] = useState([]);
  const [userOrders, setUserOrders] = useState([]);

  const [bookings, setBookings] = useState([]);

  const [complaints, setComplaints] = useState([]);
  const [allNGOs, setAllNGOs] = useState([]);
  const [selectedNgoHistory, setSelectedNgoHistory] = useState(null);

  const selectedNgoOrders = selectedNgoHistory ? adminOrders.filter(o => o.ngoName === selectedNgoHistory.name) : [];
  const selectedNgoAccepted = selectedNgoHistory ? adminAcceptedFood.filter(a => (a.acceptedBy || a.ngoName) === selectedNgoHistory.name) : [];

  // NEW: Menu Items for UserDashboard
  const [menuItems, setMenuItems] = useState(() => {
    try {
      const saved = localStorage.getItem('dish_library_custom');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  // NEW: Stock/Ingredients for Caterer
  const [stockCheck, setStockCheck] = useState(() => {
    try {
      const saved = localStorage.getItem('caterer_stock');
      return saved ? JSON.parse(saved) : [
        { id: 1, item: 'Basmati Rice', status: 'Present', qty: '50kg' },
        { id: 2, item: 'Cooking Oil', status: 'Needed', qty: '20L' }
      ];
    } catch (e) { return []; }
  });

  const [newMenuItem, setNewMenuItem] = useState({ name: '', price: '', category: 'Veg', description: '' });
  const [newStockItem, setNewStockItem] = useState({ item: '', status: 'Present', qty: '' });
  const [showNotifs, setShowNotifs] = useState(false);
  const analysisInFlightRef = useRef(false);
  const ngoStatsLoadedRef = useRef(false);

  // --- HELPER FUNCTIONS (MUST BE DEFINED BEFORE STATE THAT USES THEM) ---
  const CITY_COORDS = {
    "hubballi": { lat: 15.3647, lng: 75.1240 },
    "bangalore": { lat: 12.9716, lng: 77.5946 },
    "chennai": { lat: 13.0827, lng: 80.2707 },
    "mumbai": { lat: 19.0760, lng: 72.8777 },
    "delhi": { lat: 28.6139, lng: 77.2090 },
    "ballari": { lat: 15.1394, lng: 76.9214 },
    "bellary": { lat: 15.1394, lng: 76.9214 },
    "dharwad": { lat: 15.4589, lng: 75.0078 },
    "belgaum": { lat: 15.8497, lng: 74.4977 },
    "belagavi": { lat: 15.8497, lng: 74.4977 }
  };

  const getCoordsForLocation = (locationText) => {
    const normalizedLocation = (locationText || '').toLowerCase();
    const matchedCity = Object.keys(CITY_COORDS).find((city) => normalizedLocation.includes(city));
    return matchedCity ? CITY_COORDS[matchedCity] : null;
  };

  const getCityKeyForLocation = (locationText) => {
    const normalizedLocation = (locationText || '').toLowerCase();
    return Object.keys(CITY_COORDS).find((city) => normalizedLocation.includes(city)) || null;
  };

  const getCityLabel = (cityKey) => {
    if (!cityKey) return '';
    return cityKey.charAt(0).toUpperCase() + cityKey.slice(1);
  };

  useEffect(() => {
    const fetchNGOStats = async () => {
      try {
        const response = await fetch('/api/ngo/stats');
        if (response.ok) {
          const backendNGOs = await response.json();
          const transformed = backendNGOs.map(ngo => ({
            name: ngo.name,
            address: ngo.address || '123 NGO Street, City',
            contactPerson: ngo.contact_person || ngo.name,
            contactPhone: ngo.phone || 'N/A',
            serviceAreas: ngo.service_areas || 'Regional',
            peopleCount: ngo.people_served || 500,
            foodCollected: ngo.food_collected_count || 0,
            totalKgs: ngo.total_food_collected || 0,
            trustScore: ngo.trust_score || 95
          }));
          setAllNGOs(transformed);
        }
      } catch (error) {
        console.error("Failed to fetch NGO stats:", error);
      }
    };

    const loadData = () => {
      const savedBookings = JSON.parse(localStorage.getItem("active_bookings")) || [
        { id: 1, client: "City NGO", caterer: "Priya Caterers", item: "Rice & Curry", status: "Confirmed", payment: "Paid", location: "Hubballi", assignedNGO: "", deliveryStatus: "Pending" }
      ];
      setBookings(savedBookings);

      const savedComplaints = JSON.parse(localStorage.getItem("all_complaints")) || [
        { id: 1, issue: "Delivery delay at Vidyanagar", status: "Open", user: "NGO Beta", type: "Complaint" }
      ];
      setComplaints(savedComplaints);

      const savedNotifs = JSON.parse(localStorage.getItem("admin_notifications")) || [
        { id: 1, msg: "New inventory alert: Low Stock", targetTab: 'inventory' }
      ];
      setNotifications(savedNotifs);

      const orders = JSON.parse(localStorage.getItem("admin_orders")) || [];
      setAdminOrders(orders);

      const acceptedFood = JSON.parse(localStorage.getItem("admin_accepted_food")) || [];
      setAdminAcceptedFood(acceptedFood);

      const savedUserOrders = JSON.parse(localStorage.getItem("user_bookings")) || [];
      setUserOrders(savedUserOrders);

      // --- IMPROVED NOTIFICATION LOGIC ---
      const lastOrderCount = parseInt(localStorage.getItem("last_admin_order_count") || "0");
      const currentUserOrderCount = savedUserOrders.length;

      const lastNgoOrderCount = parseInt(localStorage.getItem("last_admin_ngo_order_count") || "0");
      const currentNgoOrderCount = orders.length;

      let newFound = [];
      if (currentUserOrderCount > lastOrderCount) {
        const newOrders = savedUserOrders.slice(0, currentUserOrderCount - lastOrderCount);
        newOrders.forEach(o => {
          newFound.push({
            id: Date.now() + Math.random(),
            role: 'User',
            msg: `New Order from ${o.customer || 'Customer'}!`,
            details: `${o.menuName || 'Catering Service'} - ₹${o.pricingDetails?.total?.toFixed(0) || '0'}`,
            date: new Date().toLocaleString()
          });
        });
        localStorage.setItem("last_admin_order_count", currentUserOrderCount.toString());
      }

      if (currentNgoOrderCount > lastNgoOrderCount) {
        const newNgoOrders = orders.slice(0, currentNgoOrderCount - lastNgoOrderCount);
        newNgoOrders.forEach(o => {
          newFound.push({
            id: Date.now() + Math.random(),
            role: 'NGO',
            msg: `${o.ngoName} requested food!`,
            details: `Items: ${o.foodItems || 'Food Surplus'}`,
            date: new Date().toLocaleString()
          });
        });
        localStorage.setItem("last_admin_ngo_order_count", currentNgoOrderCount.toString());
      }

      if (newFound.length > 0) {
        const updated = [...newFound, ...savedNotifs];
        setNotifications(updated);
        localStorage.setItem("admin_notifications", JSON.stringify(updated));
      }

      // Build NGO profiles from all activity stored in localStorage
      const savedOrders = JSON.parse(localStorage.getItem("admin_orders")) || [];
      const acceptedFoodAll = JSON.parse(localStorage.getItem("admin_accepted_food")) || [];
      const ngoProfile = JSON.parse(localStorage.getItem('ngo_profile')) || {};

      // Collect all unique NGO names from orders AND accepted food
      const allNgoNames = [...new Set([
        ...savedOrders.map(o => o.ngoName),
        ...acceptedFoodAll.map(a => a.acceptedBy || a.ngoName)
      ].filter(Boolean))];

      if (allNgoNames.length > 0) {
        const ngoProfiles = allNgoNames.map(ngoName => {
          const isThisNgo = ngoProfile.name === ngoName;
          const ordersForNgo = savedOrders.filter(o => o.ngoName === ngoName);
          const acceptedForNgo = acceptedFoodAll.filter(a => (a.acceptedBy || a.ngoName) === ngoName);
          // Total weight: sum up quantities, fallback 5kg per order
          const totalKgs = acceptedForNgo.reduce((sum, item) => {
            const qty = parseInt(item.qty) || 5;
            return sum + qty;
          }, 0) || ordersForNgo.length * 5;
          return {
            name: ngoName,
            address: isThisNgo ? (ngoProfile.address || 'Not provided') : 'Not provided',
            contactPerson: isThisNgo ? (ngoProfile.contactPerson || 'N/A') : 'N/A',
            contactPhone: isThisNgo ? (ngoProfile.contactPhone || 'N/A') : 'N/A',
            serviceAreas: isThisNgo ? (ngoProfile.serviceAreas || 'N/A') : 'N/A',
            city: isThisNgo ? (ngoProfile.city || 'N/A') : 'N/A',
            peopleCount: isThisNgo ? (ngoProfile.peopleCount || 0) : 0,
            foodCollected: ordersForNgo.length,
            totalAccepted: acceptedForNgo.length,
            totalKgs,
            lastActivity: acceptedForNgo[0]?.acceptedAt || ordersForNgo[0]?.claimedAt || null,
            trustScore: isThisNgo ? (ngoProfile.historyScore || 95) : 90
          };
        });
        setAllNGOs(ngoProfiles);
      }
    };

    localStorage.setItem('dish_library_custom', JSON.stringify(menuItems));
    localStorage.setItem('caterer_stock', JSON.stringify(stockCheck));

    if (!ngoStatsLoadedRef.current) {
      ngoStatsLoadedRef.current = true;
      fetchNGOStats();
    }
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, menuItems, stockCheck]);

  const [donationList, setDonationList] = useState(() => {
    const savedDonations = localStorage.getItem("admin_donation_list");
    return savedDonations ? JSON.parse(savedDonations) : [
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
    ];
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');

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

  const uploadLocationCityKey = getCityKeyForLocation(`${newDonation.location} ${newDonation.donorName}`);
  const uploadLocationCoords = getCoordsForLocation(`${newDonation.location} ${newDonation.donorName}`);
  const uploadLocationCityLabel = getCityLabel(uploadLocationCityKey);
  const matchedNgosInCity = allNGOs.filter(ngo => {
    const ngoCityKey = getCityKeyForLocation(`${ngo.city || ''} ${ngo.address || ''} ${ngo.name || ''}`);
    return ngoCityKey && uploadLocationCityKey && ngoCityKey === uploadLocationCityKey;
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [inspectingFood, setInspectingFood] = useState(null);

  // handleLoginSuccess removed as we use global auth

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const compressImageForStorage = (file, fallbackDataUrl) => new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const maxSize = 640;
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.68));
      URL.revokeObjectURL(image.src);
    };
    image.onerror = () => resolve(fallbackDataUrl);
    image.src = URL.createObjectURL(file);
  });

  const saveFoodForNgo = (newFood) => {
    const existing = JSON.parse(localStorage.getItem("food_list")) || [];
    const storedFood = { ...newFood, image: undefined, foodImage: newFood.foodImage || newFood.image };
    const limitedFoodList = [storedFood, ...existing.filter(food => food.id !== newFood.id)].slice(0, 25);
    try {
      localStorage.setItem("food_list", JSON.stringify(limitedFoodList));
      window.dispatchEvent(new Event("fresco-food-list-updated"));
    } catch (error) {
      try {
        const smallerFoodList = [storedFood, ...existing.filter(food => food.id !== newFood.id)].slice(0, 8);
        localStorage.setItem("food_list", JSON.stringify(smallerFoodList));
        window.dispatchEvent(new Event("fresco-food-list-updated"));
      } catch (storageError) {
        alert("Food details were not saved because browser storage is full. Delete older uploaded food items and try again.");
        throw storageError;
      }
    }
  };

  const saveAdminDonations = (donations) => {
    setDonationList(donations);
    const lightweightDonations = donations.map((donation) => ({
      ...donation,
      image: undefined,
      foodImage: undefined
    }));
    localStorage.setItem("admin_donation_list", JSON.stringify(lightweightDonations));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const supportedImageExtensions = [
      'jpg', 'jpeg', 'jfif', 'jifi', 'pjpeg', 'pjp', 'png', 'webp', 'gif', 'bmp',
      'dib', 'tif', 'tiff', 'avif', 'ico', 'heic', 'heif'
    ];
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const looksLikeImage = file.type.startsWith('image/') || supportedImageExtensions.includes(fileExtension);
    const fallbackMimeByExtension = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      jfif: 'image/jpeg',
      jifi: 'image/jpeg',
      pjpeg: 'image/jpeg',
      pjp: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
      bmp: 'image/bmp',
      dib: 'image/bmp',
      tif: 'image/tiff',
      tiff: 'image/tiff',
      avif: 'image/avif',
      ico: 'image/x-icon',
      heic: 'image/heic',
      heif: 'image/heif'
    };

    if (!looksLikeImage) {
      alert("Please select a valid image file!");
      return;
    }

    // Validate file size (limit to 5MB to avoid localStorage issues)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image file is too large! Please select an image smaller than 5MB.");
      return;
    }

    setUploadedFileName(file.name);
    setNewDonation(prev => ({
      ...prev,
      aiStatus: null,
      freshnessScore: null,
      badPercentage: null,
      description: '',
      freshnessHours: ''
    }));
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (reader.result && reader.result.length > 100) { // Ensure valid base64 data
        let imageDataUrl = reader.result;
        const fallbackMime = fallbackMimeByExtension[fileExtension] || 'image/jpeg';

        if (typeof imageDataUrl === 'string' && !imageDataUrl.startsWith('data:image')) {
          const commaIndex = imageDataUrl.indexOf(',');
          if (commaIndex !== -1) {
            imageDataUrl = `data:${fallbackMime};base64,${imageDataUrl.slice(commaIndex + 1)}`;
          }
        }

        const storageImage = await compressImageForStorage(file, imageDataUrl);
        setSelectedImage(storageImage);
        setImageBase64(storageImage);
      } else {
        alert("Failed to process image. Please try again.");
      }
    };
    reader.onerror = () => {
      alert("Error reading image file. Please try again.");
    };
    reader.readAsDataURL(file);
  };

  const simulateAIAnalysis = async (isRescan = false, foodItem = null) => {
    if (!selectedImage && !isRescan && !foodItem?.image) {
      alert("Please upload a food picture first!");
      return;
    }

    if (analysisInFlightRef.current) {
      return;
    }

    const foodNameToCheck = isRescan ? foodItem.foodName : newDonation.foodName;
    const imageToAnalyze = isRescan ? foodItem.image : imageBase64;

    analysisInFlightRef.current = true;
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/ai/analyze-food-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: imageToAnalyze,
          fileName: uploadedFileName,
          foodName: foodNameToCheck
        })
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API error ${response.status}: ${errorBody}`);
      }

      const data = await response.json();
      const isGoodFood = data.aiStatus === "Good" || data.aiStatus === "Fresh";
      const freshnessHours = isGoodFood ? "4-6" : "0";

      if (isRescan) {
        setInspectingFood({
          ...foodItem,
          aiStatus: data.aiStatus,
          freshnessScore: data.freshnessScore,
          freshnessHours: freshnessHours,
          description: data.description,
          badPercentage: data.badPercentage
        });
      } else {
        setNewDonation({
          ...newDonation,
          description: data.description,
          freshnessScore: data.freshnessScore,
          aiStatus: data.aiStatus,
          freshnessHours: freshnessHours,
          badPercentage: data.badPercentage
        });
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Failed to analyze image");
    } finally {
      analysisInFlightRef.current = false;
      setIsAnalyzing(false);
    }
  };

  const handleFoodSubmit = (e) => {
    e.preventDefault();

    // Validate that image is uploaded
    if (!imageBase64 || !imageBase64.includes(';base64,')) {
      alert("Please upload a valid food image first!");
      return;
    }

    if (!newDonation.aiStatus) {
      alert("Please scan the food image first!");
      return;
    }

    if (newDonation.aiStatus === "Bad") {
      alert("Rotten or bad food cannot be submitted for donation.");
      return;
    }

    const locationCoords = getCoordsForLocation(`${newDonation.location} ${newDonation.donorName}`);
    const pickupLocation = newDonation.location.trim();

    const newFood = {
      id: Date.now(),
      name: newDonation.foodName,
      foodName: newDonation.foodName,
      qty: newDonation.quantity,
      quantity: newDonation.quantity,
      type: "Meal",
      freshness: parseInt(newDonation.freshnessScore) || 80,
      prepTime: newDonation.prepTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      preparedDate: newDonation.preparedDate || new Date().toISOString().split('T')[0],
      freshnessHours: newDonation.freshnessHours || "4",
      image: imageBase64, // Ensure image data is stored
      foodImage: imageBase64,
      distance: Math.floor(Math.random() * 5) + 1,
      donorName: newDonation.donorName || "General Admin",
      location: pickupLocation || "Main Office",
      locationName: pickupLocation || "Main Office",
      pickupCity: uploadLocationCityLabel || 'Hubballi',
      lat: locationCoords?.lat || CITY_COORDS.hubballi.lat,
      lng: locationCoords?.lng || CITY_COORDS.hubballi.lng,
      status: "Available",
      aiStatus: newDonation.aiStatus || "Good",
      uploadedAt: new Date().toISOString()
    };

    saveFoodForNgo(newFood);

    const donation = {
      id: newFood.id,
      foodName: newFood.name,
      quantity: newFood.qty,
      freshness: newFood.freshness + "%",
      prepTime: newFood.prepTime,
      preparedDate: newFood.preparedDate,
      freshnessHours: newFood.freshnessHours,
      donorName: newFood.donorName,
      location: newFood.location,
      aiStatus: newFood.aiStatus || "Good"
    };

    saveAdminDonations([donation, ...donationList]);
    setNewDonation({ foodName: '', quantity: '', prepTime: '', preparedDate: '', freshnessHours: '', description: '', freshnessScore: null, donorName: '', location: '' });
    setSelectedImage(null);
    setImageBase64(null);
    alert("✅ Food uploaded! Details including Donor & Location are now visible to NGOs.");
  };

  const handleMenuSubmit = (e) => {
    e.preventDefault();
    if (!imageBase64) return alert("Please upload a dish image!");
    const newItem = {
      id: `custom-${Date.now()}`,
      ...newMenuItem,
      price: parseFloat(newMenuItem.price),
      image: imageBase64
    };
    setMenuItems([newItem, ...menuItems]);
    setNewMenuItem({ name: '', price: '', category: 'Veg', description: '' });
    setSelectedImage(null);
    setImageBase64(null);
    alert("✅ Menu item added! It will now appear in User Dashboard.");
  };

  const handleStockSubmit = (e) => {
    e.preventDefault();
    if (!newStockItem.item) return;
    const newItem = { id: Date.now(), ...newStockItem };
    setStockCheck([newItem, ...stockCheck]);
    setNewStockItem({ item: '', status: 'Present', qty: '' });
  };

  const toggleStockStatus = (id) => {
    setStockCheck(stockCheck.map(s => s.id === id ? { ...s, status: s.status === 'Present' ? 'Needed' : 'Present' } : s));
  };

  const clearNotification = (id) => {
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
    localStorage.setItem("admin_notifications", JSON.stringify(updated));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    localStorage.setItem("admin_notifications", JSON.stringify([]));
  };

  const resolveComplaint = (id) => {
    const updated = complaints.filter(c => c.id !== id);
    setComplaints(updated);
    localStorage.setItem("all_complaints", JSON.stringify(updated));
  };

  const deleteAcceptedFood = (idx) => {
    const updated = adminAcceptedFood.filter((_, i) => i !== idx);
    setAdminAcceptedFood(updated);
    localStorage.setItem("admin_accepted_food", JSON.stringify(updated));
  };

  const deleteAdminOrder = (id) => {
    const updated = adminOrders.filter(o => o.id !== id && o.pickupToken !== id);
    setAdminOrders(updated);
    localStorage.setItem("admin_orders", JSON.stringify(updated));
  };

  const deleteUserOrder = (id) => {
    const updated = userOrders.filter(o => o.id !== id);
    setUserOrders(updated);
    localStorage.setItem("user_bookings", JSON.stringify(updated));
  };

  // Redirect handled by ProtectedRoute in App.js

  return (
    <div className="admin-container" style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif', background: 'linear-gradient(to right, #172554 280px, #f1f5f9 280px)' }}>
      <aside style={{ width: '280px', background: 'linear-gradient(180deg, #1e3a8a 0%, #172554 100%)', padding: '0', display: 'flex', flexDirection: 'column', boxShadow: '4px 0 10px rgba(0,0,0,0.1)', height: '100vh', position: 'sticky', top: 0 }}>
        <div style={{ padding: '30px 20px' }}>
          <h2 style={{ color: '#fff', margin: 0, fontSize: '28px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase' }}>OWNER</h2>
          <p style={{ color: '#93c5fd', fontSize: '12px', marginTop: '5px', opacity: 0.8 }}>Administrative Control Center</p>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          {[
            { id: 'dashboard', icon: '📊', label: 'Dashboard' },
            { id: 'upload-food', icon: '🥘', label: 'Add Leftover Food' },
            { id: 'add-menu-item', icon: '🍽️', label: 'Add Menu Item' },
            { id: 'stock-check', icon: '📦', label: 'Stock Check' },
            { id: 'bookings', icon: '📅', label: 'Owner' },
            { id: 'ngo-overview', icon: '🏢', label: 'NGO Overview' },
            { id: 'feedback', icon: '✨', label: 'Feedback' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                textAlign: 'left',
                padding: '18px 25px',
                cursor: 'pointer',
                background: activeTab === item.id ? 'rgba(255,255,255,0.15)' : 'transparent',
                color: '#fff',
                border: 'none',
                borderLeft: activeTab === item.id ? '5px solid #60a5fa' : '5px solid transparent',
                fontSize: '15px',
                fontWeight: activeTab === item.id ? '800' : '500',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                width: '100%',
                marginBottom: '4px'
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              {item.label}
            </button>
          ))}

          <button
            className="logout-btn"
            onClick={handleLogout}
            style={{
              marginTop: 'auto',
              color: '#fff',
              background: 'rgba(239, 68, 68, 0.2)',
              border: 'none',
              padding: '20px',
              cursor: 'pointer',
              fontWeight: 'bold',
              textAlign: 'center',
              width: '100%',
              fontSize: '14px',
              borderTop: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            🚪 Logout System
          </button>
        </nav>
      </aside>

      <main style={{ flex: 1, padding: '40px', overflowY: 'auto', position: 'relative' }}>
        {/* Blurred Background Image */}
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: '280px',
          backgroundImage: `url(${AdminBgImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'blur(8px)',
          transform: 'scale(1.05)',
          zIndex: 0
        }}></div>
        {/* White overlay for readability */}
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: '280px',
          background: 'rgba(241, 245, 249, 0.82)',
          zIndex: 0
        }}></div>
        {/* Actual content */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <header className="main-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', position: 'relative' }}>
            <h1 style={{ margin: 0, fontSize: '24px', color: '#1e293b' }}>{activeTab.replace('-', ' ').toUpperCase()}</h1>

            <div className="admin-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div className="notif-wrapper" style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowNotifs(!showNotifs)}
                  style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', position: 'relative', padding: '10px' }}
                >
                  🔔
                  {notifications.length > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                      background: '#ef4444',
                      color: '#fff',
                      borderRadius: '50%',
                      padding: '2px 6px',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      border: '2px solid #fff'
                    }}>
                      {notifications.length}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    width: '350px',
                    background: '#fff',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    borderRadius: '12px',
                    zIndex: 1000,
                    border: '1px solid #e2e8f0',
                    marginTop: '10px',
                    overflow: 'hidden'
                  }}>
                    <div style={{ padding: '15px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ margin: 0, color: '#1e293b' }}>Notifications</h4>
                      <button onClick={clearAllNotifications} style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>Clear All</button>
                    </div>
                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                      {notifications.length > 0 ? (
                        notifications.map(n => (
                          <div
                            key={n.id}
                            onClick={() => {
                              if (n.targetTab) setActiveTab(n.targetTab);
                              setShowNotifs(false);
                            }}
                            style={{ padding: '15px', borderBottom: '1px solid #f8fafc', position: 'relative', transition: 'background 0.2s', cursor: 'pointer' }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                            onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                              <span style={{
                                fontSize: '10px',
                                fontWeight: '900',
                                background: n.role === 'NGO' ? '#3b82f6' : '#8b5cf6',
                                color: '#fff',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                textTransform: 'uppercase'
                              }}>
                                {n.role}
                              </span>
                              <span style={{ fontSize: '11px', color: '#94a3b8' }}>{n.date?.split(',')[1] || 'Just now'}</span>
                            </div>
                            <div style={{ fontWeight: '700', fontSize: '13px', color: '#1e293b', marginBottom: '2px' }}>{n.msg}</div>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>{n.details}</div>
                            <button
                              onClick={(e) => { e.stopPropagation(); clearNotification(n.id); }}
                              style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', fontSize: '14px' }}
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      ) : (
                        <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
                          <div style={{ fontSize: '30px', marginBottom: '10px' }}>📭</div>
                          No new notifications
                        </div>
                      )}
                    </div>
                    <div style={{ padding: '10px', textAlign: 'center', background: '#f8fafc' }}>
                      <button onClick={() => setShowNotifs(false)} style={{ background: '#1e3a8a', color: '#fff', border: 'none', padding: '5px 20px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Close</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="admin-profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fff', padding: '5px 15px', borderRadius: '30px', border: '1px solid #e2e8f0' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#3b82f6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' }}>A</div>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Admin Panel</span>
              </div>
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

              <div className="user-catering-orders">
                <h3 style={{ color: '#1e293b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  🛒 Active User Orders (Caterer Service)
                </h3>
                <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0' }}>
                  {userOrders.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b', textAlign: 'left' }}>
                          <th style={{ padding: '12px' }}>Order Details</th>
                          <th style={{ padding: '12px' }}>Customer</th>
                          <th style={{ padding: '12px' }}>Total Bill</th>
                          <th style={{ padding: '12px' }}>Date & Time</th>
                          <th style={{ padding: '12px' }}>Status</th>
                          <th style={{ padding: '12px' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {userOrders.map(order => (
                          <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '12px' }}>
                              <div style={{ fontWeight: '700', color: '#1e293b' }}>{order.menuName}</div>
                              <div style={{ fontSize: '11px', color: '#94a3b8' }}>Caterer: {order.catererName}</div>
                            </td>
                            <td style={{ padding: '12px', color: '#475569', fontWeight: '500' }}>{order.customer}</td>
                            <td style={{ padding: '12px', color: '#2a9d8f', fontWeight: '800' }}>₹{order.pricingDetails?.total?.toFixed(2)}</td>
                            <td style={{ padding: '12px', color: '#64748b', fontSize: '12px' }}>{order.timestamp}</td>
                            <td style={{ padding: '12px' }}>
                              <span style={{
                                background: order.status === 'Completed' ? '#dcfce7' : '#fff7ed',
                                color: order.status === 'Completed' ? '#166534' : '#9a3412',
                                padding: '5px 10px',
                                borderRadius: '8px',
                                fontSize: '11px',
                                fontWeight: '800'
                              }}>
                                {order.status === 'Completed' ? 'ORDER COMPLETED' : 'PENDING'}
                              </span>
                            </td>
                            <td style={{ padding: '12px' }}>
                              <button onClick={() => deleteUserOrder(order.id)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '20px', cursor: 'pointer', fontWeight: 'bold', lineHeight: 1 }} title="Delete order">×</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p style={{ color: '#94a3b8', textAlign: 'center' }}>No catering orders from users yet.</p>
                  )}
                </div>
              </div>

              <div className="ngo-orders-panel" style={{ marginTop: '40px' }}>
                <h3 style={{ color: '#1e293b' }}>NGO Logistics (NGO → Food Pickups)</h3>
                <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0' }}>
                  {adminOrders.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b', textAlign: 'left' }}>
                          <th style={{ padding: '12px' }}>Food Item</th>
                          <th style={{ padding: '12px' }}>Quantity</th>
                          <th style={{ padding: '12px' }}>NGO Name</th>
                          <th style={{ padding: '12px' }}>Volunteer</th>
                          <th style={{ padding: '12px' }}>Status</th>
                          <th style={{ padding: '12px' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminOrders.map(order => (
                          <tr key={`${order.pickupToken || order.id}-${order.claimedAt || order.name || ''}`} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '12px', fontWeight: '500', color: '#1e293b' }}>{order.name}</td>
                            <td style={{ padding: '12px', color: '#475569' }}>{order.qty}</td>
                            <td style={{ padding: '12px', color: '#475569' }}>{order.ngoName}</td>
                            <td style={{ padding: '12px', color: '#475569' }}>{order.assignedVolunteer}</td>
                            <td style={{ padding: '12px' }}><span style={{ background: '#dbeafe', color: '#1e40af', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>{order.status}</span></td>
                            <td style={{ padding: '12px' }}>
                              <button onClick={() => deleteAdminOrder(order.id || order.pickupToken)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '20px', cursor: 'pointer', fontWeight: 'bold', lineHeight: 1 }} title="Delete record">×</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p style={{ color: '#94a3b8', textAlign: 'center' }}>No NGO orders yet.</p>
                  )}
                </div>
              </div>

              <div className="accepted-food" style={{ marginTop: '40px' }}>
                <h3 style={{ color: '#1e293b' }}>Successfully Delivered & Accepted Food</h3>
                <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0' }}>
                  {adminAcceptedFood.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b', textAlign: 'left' }}>
                          <th style={{ padding: '12px' }}>Food Item</th>
                          <th style={{ padding: '12px' }}>Quantity</th>
                          <th style={{ padding: '12px' }}>NGO Name</th>
                          <th style={{ padding: '12px' }}>Volunteer</th>
                          <th style={{ padding: '12px' }}>Accepted At</th>
                          <th style={{ padding: '12px' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminAcceptedFood.map(food => (
                          <tr key={food.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '12px', fontWeight: '500', color: '#1e293b' }}>{food.name}</td>
                            <td style={{ padding: '12px', color: '#475569' }}>{food.qty}</td>
                            <td style={{ padding: '12px', color: '#475569' }}>{food.acceptedBy || food.ngoName}</td>
                            <td style={{ padding: '12px', color: '#475569' }}>{food.assignedVolunteer}</td>
                            <td style={{ padding: '12px', color: '#16a34a', fontWeight: 'bold' }}>{food.acceptedAt}</td>
                            <td style={{ padding: '12px' }}>
                              <button onClick={() => deleteAcceptedFood(adminAcceptedFood.indexOf(food))} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '20px', cursor: 'pointer', fontWeight: 'bold', lineHeight: 1 }} title="Delete record">×</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p style={{ color: '#94a3b8', textAlign: 'center' }}>No food has been finalized/accepted yet.</p>
                  )}
                </div>
              </div>

              {inspectingFood && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                  <div style={{ background: '#fff', width: '100%', maxWidth: '500px', borderRadius: '15px', overflow: 'hidden', position: 'relative', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                    <button onClick={() => setInspectingFood(null)} style={{ position: 'absolute', top: '15px', right: '15px', background: '#f1f5f9', border: 'none', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                    <div style={{ padding: '25px' }}>
                      <h3 style={{ margin: '0 0 20px 0', color: '#0f172a' }}>AI Quality Scan Result</h3>
                      {inspectingFood.image ? (
                        <img src={inspectingFood.image} alt="food" style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '10px', marginBottom: '20px' }} />
                      ) : <div style={{ height: '200px', background: '#f8fafc', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', marginBottom: '20px' }}>No Image</div>}

                      <div style={{
                        background: inspectingFood.aiStatus === 'Bad' ? '#ef4444' : '#22c55e',
                        color: '#ffffff',
                        padding: '20px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                        border: 'none'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                          <span style={{ fontSize: '18px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            {inspectingFood.aiStatus === 'Bad' ? '⚠️ BAD' : '✅ GOOD'}
                          </span>
                          <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' }}>
                            {inspectingFood.freshnessScore || inspectingFood.freshness}
                          </span>
                        </div>

                        <p style={{ margin: '5px 0', fontSize: '15px' }}><strong>Item:</strong> {inspectingFood.foodName}</p>

                        {inspectingFood.aiStatus === 'Bad' && (
                          <p style={{ margin: '10px 0', padding: '10px', background: 'rgba(0,0,0,0.1)', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold' }}>
                            🚨 WARNING: This food is rotten ({inspectingFood.badPercentage}% spoilage). Do not donate.
                          </p>
                        )}

                        {(inspectingFood.aiStatus === 'Good' || inspectingFood.aiStatus === 'Fresh') && (
                          <p style={{ margin: '10px 0', padding: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold' }}>
                            ✨ GOOD: This food looks safe for recovery.
                          </p>
                        )}

                        <p style={{ margin: '15px 0 0 0', fontSize: '13px', opacity: 0.9, fontStyle: 'italic', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '10px' }}>
                          "{inspectingFood.description}"
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '10px', marginTop: '25px' }}>
                        <button
                          onClick={() => simulateAIAnalysis(true, inspectingFood)}
                          disabled={isAnalyzing}
                          style={{ flex: 1, padding: '12px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          {isAnalyzing ? "Analyzing..." : "🔄 Rescan Image"}
                        </button>
                        <button
                          onClick={() => setInspectingFood(null)}
                          style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'upload-food' && (
            <div className="upload-section" style={{ maxWidth: '600px', background: '#fff', padding: '30px', borderRadius: '15px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0, color: '#1e293b' }}>{isAnalyzing ? "🔄 AI is analyzing food quality..." : "🥘 Log New Leftover Food"}</h3>
              <form onSubmit={handleFoodSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

                <div style={{ border: '2px dashed #cbd5e1', padding: '20px', textAlign: 'center', borderRadius: '12px', background: '#f8fafc' }}>
                  <input type="file" accept="image/*,.jpg,.jpeg,.jfif,.jifi,.pjpeg,.pjp,.png,.webp,.gif,.bmp,.dib,.tif,.tiff,.avif,.ico,.heic,.heif" onChange={handleImageChange} style={{ marginBottom: '10px' }} />
                  {selectedImage && <img src={selectedImage} alt="Preview" style={{ width: '180px', borderRadius: '8px', display: 'block', margin: '10px auto', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} />}
                  <button type="button" onClick={() => simulateAIAnalysis(false)} disabled={isAnalyzing} style={{ padding: '10px 20px', cursor: 'pointer', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600' }}>
                    {isAnalyzing ? "Analyzing..." : "📸 Scan Food with AI"}
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <input type="text" placeholder="Food Name" value={newDonation.foodName} onChange={e => setNewDonation({ ...newDonation, foodName: e.target.value })} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  <input type="text" placeholder="Quantity (e.g. 10kg)" value={newDonation.quantity} onChange={e => setNewDonation({ ...newDonation, quantity: e.target.value })} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '5px', display: 'block' }}>Prepared Date</label>
                    <input type="date" value={newDonation.preparedDate} onChange={e => setNewDonation({ ...newDonation, preparedDate: e.target.value })} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '5px', display: 'block' }}>Prepared Time</label>
                    <input type="time" value={newDonation.prepTime} onChange={e => setNewDonation({ ...newDonation, prepTime: e.target.value })} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%' }} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '5px', display: 'block' }}>Fresh Duration (Hours)</label>
                  <input type="text" placeholder="e.g. 4 hours" value={newDonation.freshnessHours} onChange={e => setNewDonation({ ...newDonation, freshnessHours: e.target.value })} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%' }} />
                </div>

                <input type="text" placeholder="Restaurant/Place Name" value={newDonation.donorName} onChange={e => setNewDonation({ ...newDonation, donorName: e.target.value })} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                <input type="text" placeholder="From where the food is present" value={newDonation.location} onChange={e => setNewDonation({ ...newDonation, location: e.target.value })} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />

                <div
                  style={{
                    background: newDonation.aiStatus === 'Bad' ? '#ef4444' : ((newDonation.aiStatus === 'Good' || newDonation.aiStatus === 'Fresh') ? '#22c55e' : '#f8fafc'),
                    padding: '20px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    color: (newDonation.aiStatus === 'Bad' || newDonation.aiStatus === 'Good' || newDonation.aiStatus === 'Fresh') ? '#ffffff' : '#64748b',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span>AI Quality Result:</span>
                    <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{newDonation.aiStatus === 'Fresh' ? 'Good' : (newDonation.aiStatus || 'Pending Scan')}</span>
                  </div>
                  {newDonation.aiStatus === 'Bad' ? (
                    <p style={{ margin: '10px 0 0 0', background: 'rgba(0,0,0,0.1)', padding: '10px', borderRadius: '8px' }}>
                      🚨 WARNING: Rotten Food Detected ({newDonation.badPercentage}%). Please discard.
                    </p>
                  ) : (newDonation.aiStatus === 'Good' || newDonation.aiStatus === 'Fresh') ? (
                    <p style={{ margin: '10px 0 0 0', background: 'rgba(255,255,255,0.1)', padding: '10px', borderRadius: '8px' }}>
                      ✨ SUCCESS: Food is good ({newDonation.freshnessScore}). Ready for donation.
                    </p>
                  ) : (
                    <p style={{ margin: '10px 0 0 0', fontStyle: 'italic', opacity: 0.7 }}>Please scan the image to verify quality.</p>
                  )}
                </div>

                <button type="submit" style={{ padding: '15px', background: '#2a9d8f', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
                  Submit & Notify Nearby NGOs
                </button>

                {uploadLocationCoords && (
                  <div style={{ marginTop: '25px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '18px', overflow: 'hidden' }}>
                    <div style={{ padding: '18px 22px', borderBottom: '1px solid #e2e8f0' }}>
                      <h4 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>Route Preview ({uploadLocationCityLabel || 'Detected City'})</h4>
                      <p style={{ margin: '8px 0 0 0', color: '#64748b', fontSize: '14px' }}>
                        Showing destination NGOs for {uploadLocationCityLabel || 'the selected location'} only.
                      </p>
                    </div>
                    <div style={{ height: '340px', position: 'relative' }}>
                      <MapContainer
                        center={[uploadLocationCoords.lat, uploadLocationCoords.lng]}
                        zoom={9}
                        style={{ width: '100%', height: '100%' }}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <Marker position={[uploadLocationCoords.lat, uploadLocationCoords.lng]}>
                          <Popup>
                            <strong>Pickup Location</strong><br />
                            {newDonation.donorName || 'Caterer Pickup'}<br />
                            {newDonation.location || 'Location'}
                          </Popup>
                        </Marker>
                        {matchedNgosInCity.map((ngo, index) => {
                          const ngoCoords = getCoordsForLocation(`${ngo.city || ngo.address || ngo.name}`);
                          if (!ngoCoords) return null;
                          return (
                            <React.Fragment key={index}>
                              <Marker position={[ngoCoords.lat, ngoCoords.lng]}>
                                <Popup>
                                  <strong>{ngo.name}</strong><br />
                                  {ngo.city || ngo.address || 'NGO Location'}
                                </Popup>
                              </Marker>
                              <Polyline
                                positions={[[uploadLocationCoords.lat, uploadLocationCoords.lng], [ngoCoords.lat, ngoCoords.lng]]}
                                pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.7, dashArray: '8, 8' }}
                              />
                            </React.Fragment>
                          );
                        })}
                      </MapContainer>
                    </div>
                    <div style={{ padding: '18px 22px', background: '#ffffff' }}>
                      {matchedNgosInCity.length > 0 ? (
                        <p style={{ margin: 0, color: '#0f172a', fontWeight: '600' }}>
                          Found {matchedNgosInCity.length} nearby {matchedNgosInCity.length === 1 ? 'NGO' : 'NGOs'} in {uploadLocationCityLabel}.
                        </p>
                      ) : (
                        <p style={{ margin: 0, color: '#7c3aed', fontWeight: '600' }}>
                          No registered NGOs found in {uploadLocationCityLabel || 'this city'}. Please update the location name to match a known city.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}

          {activeTab === 'add-menu-item' && (
            <div className="upload-section" style={{ maxWidth: '700px', background: '#fff', padding: '30px', borderRadius: '15px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
              <h3 style={{ marginTop: 0, color: '#1e3a8a', fontSize: '24px', fontWeight: '800' }}>🍽️ Add Premium Menu Item</h3>
              <p style={{ color: '#64748b', marginBottom: '25px' }}>These items will be visible to users in the User Dashboard for event booking.</p>

              <form onSubmit={handleMenuSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ border: '2px dashed #cbd5e1', padding: '30px', textAlign: 'center', borderRadius: '15px', background: '#f8fafc', transition: 'all 0.3s ease' }}>
                  <input type="file" accept="image/*,.jpg,.jpeg,.jfif,.jifi,.pjpeg,.pjp,.png,.webp,.gif,.bmp,.dib,.tif,.tiff,.avif,.ico,.heic,.heif" onChange={handleImageChange} style={{ marginBottom: '15px' }} />
                  {selectedImage && (
                    <div style={{ position: 'relative', width: '220px', margin: '0 auto' }}>
                      <img src={selectedImage} alt="Preview" style={{ width: '100%', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                      <button type="button" onClick={() => setSelectedImage(null)} style={{ position: 'absolute', top: '-10px', right: '-10px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '50%', width: '25px', height: '25px', cursor: 'pointer' }}>×</button>
                    </div>
                  )}
                  {!selectedImage && <p style={{ color: '#94a3b8', fontSize: '14px' }}>Upload a high-quality dish picture</p>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group">
                    <label style={{ fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '8px', display: 'block' }}>Dish Name</label>
                    <input type="text" placeholder="e.g. Butter Chicken" value={newMenuItem.name} onChange={e => setNewMenuItem({ ...newMenuItem, name: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1' }} />
                  </div>
                  <div className="form-group">
                    <label style={{ fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '8px', display: 'block' }}>Price per Plate (₹)</label>
                    <input type="number" placeholder="e.g. 350" value={newMenuItem.price} onChange={e => setNewMenuItem({ ...newMenuItem, price: e.target.value })} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '8px', display: 'block' }}>Category</label>
                  <select value={newMenuItem.category} onChange={e => setNewMenuItem({ ...newMenuItem, category: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff' }}>
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                    <option value="Dessert">Dessert</option>
                  </select>
                </div>

                <div className="form-group">
                  <label style={{ fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '8px', display: 'block' }}>Brief Description</label>
                  <textarea rows="3" placeholder="Describe the ingredients or flavor profile..." value={newMenuItem.description} onChange={e => setNewMenuItem({ ...newMenuItem, description: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', resize: 'none' }} />
                </div>

                <button type="submit" style={{ padding: '16px', background: '#1e3a8a', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '800', fontSize: '16px', boxShadow: '0 4px 6px -1px rgba(30,58,138,0.3)' }}>
                  🚀 Save to Menu Library
                </button>
              </form>
            </div>
          )}

          {activeTab === 'stock-check' && (
            <div className="stock-view" style={{ background: '#fff', padding: '30px', borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                  <h3 style={{ color: '#1e3a8a', fontSize: '26px', fontWeight: '800', margin: 0 }}>📦 Caterer Stock Check</h3>
                  <p style={{ color: '#64748b', margin: '5px 0 0 0' }}>Manage ingredients and inventory requirements</p>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                  <div style={{ background: '#f0fdf4', padding: '10px 15px', borderRadius: '10px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
                    <p style={{ margin: 0, fontSize: '10px', color: '#166534', fontWeight: '700' }}>PRESENT</p>
                    <p style={{ margin: 0, fontSize: '18px', color: '#16a34a', fontWeight: '800' }}>{stockCheck.filter(s => s.status === 'Present').length}</p>
                  </div>
                  <div style={{ background: '#fef2f2', padding: '10px 15px', borderRadius: '10px', border: '1px solid #fecaca', textAlign: 'center' }}>
                    <p style={{ margin: 0, fontSize: '10px', color: '#991b1b', fontWeight: '700' }}>NEEDED</p>
                    <p style={{ margin: 0, fontSize: '18px', color: '#ef4444', fontWeight: '800' }}>{stockCheck.filter(s => s.status === 'Needed').length}</p>
                  </div>
                </div>
              </div>

              <div style={{ background: '#f1f5f9', padding: '25px', borderRadius: '15px', marginBottom: '30px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ marginTop: 0, color: '#1e293b', fontSize: '16px', fontWeight: '700' }}>Add Item to Inventory</h4>
                <form onSubmit={handleStockSubmit} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                  <input type="text" placeholder="Ingredient Name" value={newStockItem.item} onChange={e => setNewStockItem({ ...newStockItem, item: e.target.value })} style={{ flex: 2, padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1' }} />
                  <input type="text" placeholder="Qty (kg/L)" value={newStockItem.qty} onChange={e => setNewStockItem({ ...newStockItem, qty: e.target.value })} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1' }} />
                  <select value={newStockItem.status} onChange={e => setNewStockItem({ ...newStockItem, status: e.target.value })} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff' }}>
                    <option value="Present">Present</option>
                    <option value="Needed">Needed</option>
                  </select>
                  <button type="submit" style={{ padding: '12px 25px', background: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>Add Item</button>
                </form>
              </div>

              <div className="stock-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
                {stockCheck.map(item => (
                  <div key={item.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '15px', padding: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div>
                      <h4 style={{ margin: 0, color: '#0f172a', fontSize: '16px' }}>{item.item}</h4>
                      <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>Qty: {item.qty || 'N/A'}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        onClick={() => toggleStockStatus(item.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          fontSize: '11px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          background: item.status === 'Present' ? '#dcfce7' : '#fecaca',
                          color: item.status === 'Present' ? '#166534' : '#991b1b'
                        }}
                      >
                        {item.status.toUpperCase()}
                      </button>
                      <button onClick={() => setStockCheck(stockCheck.filter(s => s.id !== item.id))} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>×</button>
                    </div>
                  </div>
                ))}
              </div>
              {stockCheck.length === 0 && <p style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No items in stock check.</p>}
            </div>
          )}

          {activeTab === 'ngo-overview' && (
            <div className="ngo-overview-container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
              <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <h3 style={{ color: '#0f172a', fontSize: '32px', marginBottom: '8px', fontWeight: '800', letterSpacing: '-0.5px' }}>🏢 NGO Network Analytics</h3>
                  <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>Comprehensive overview of registered NGOs and their contribution to food recovery.</p>
                </div>
                <div style={{ background: '#fff', padding: '10px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                  <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Active Partners: </span>
                  <span style={{ fontSize: '18px', color: '#0f172a', fontWeight: '800' }}>{allNGOs.length}</span>
                </div>
              </div>

              {/* ── LIVE ACTIVITY SECTION ── */}
              <div style={{ marginBottom: '50px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 4px rgba(34,197,94,0.2)', animation: 'pulse 2s infinite' }}></div>
                  <h4 style={{ margin: 0, color: '#0f172a', fontSize: '22px', fontWeight: '800', letterSpacing: '-0.3px' }}>Live Activity</h4>
                  <span style={{ fontSize: '13px', color: '#64748b', background: '#f1f5f9', padding: '4px 12px', borderRadius: '20px', fontWeight: '600' }}>Real-time</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

                  {/* Active Missions */}
                  <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', borderRadius: '20px', padding: '24px', color: '#fff', boxShadow: '0 10px 25px rgba(15,23,42,0.25)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', background: 'rgba(255,255,255,0.04)', borderRadius: '50%' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                      <span style={{ fontSize: '24px' }}>🚀</span>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>Active Missions</p>
                        <p style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#38bdf8', lineHeight: 1 }}>
                          {bookings.filter(b => b.deliveryStatus === 'Out for Delivery' || b.status === 'In Transit' || b.assignedNGO).length}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                      {bookings.filter(b => b.assignedNGO).length > 0 ? (
                        bookings.filter(b => b.assignedNGO).map((b, i) => (
                          <div key={i} style={{ background: 'rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backdropFilter: 'blur(4px)' }}>
                            <div>
                              <p style={{ margin: 0, fontWeight: '700', fontSize: '13px', color: '#f1f5f9' }}>{b.item || 'Food Delivery'}</p>
                              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>→ {b.assignedNGO}</p>
                            </div>
                            <span style={{ fontSize: '10px', padding: '4px 10px', borderRadius: '20px', fontWeight: '700', background: b.deliveryStatus === 'Delivered' ? 'rgba(34,197,94,0.2)' : b.deliveryStatus === 'Out for Delivery' ? 'rgba(56,189,248,0.2)' : 'rgba(251,191,36,0.2)', color: b.deliveryStatus === 'Delivered' ? '#4ade80' : b.deliveryStatus === 'Out for Delivery' ? '#38bdf8' : '#fbbf24' }}>{b.deliveryStatus || 'Assigned'}</span>
                          </div>
                        ))
                      ) : (
                        <p style={{ color: '#475569', fontSize: '13px', textAlign: 'center', padding: '20px 0' }}>No active missions right now.</p>
                      )}
                    </div>
                  </div>

                  {/* Recently Claimed Food Items */}
                  <div style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderRadius: '20px', padding: '24px', boxShadow: '0 10px 25px rgba(22,163,74,0.1)', border: '1px solid #bbf7d0', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', background: 'rgba(34,197,94,0.08)', borderRadius: '50%' }}></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                      <span style={{ fontSize: '24px' }}>✅</span>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#166534', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>Recently Claimed</p>
                        <p style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#16a34a', lineHeight: 1 }}>
                          {adminOrders.slice(0, 5).length}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                      {adminOrders.length > 0 ? (
                        adminOrders.slice(0, 5).map((order, i) => (
                          <div key={i} style={{ background: 'rgba(255,255,255,0.75)', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backdropFilter: 'blur(4px)', border: '1px solid #bbf7d0' }}>
                            <div>
                              <p style={{ margin: 0, fontWeight: '700', fontSize: '13px', color: '#166534' }}>{order.name}</p>
                              <p style={{ margin: 0, fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>by {order.ngoName || 'NGO'} · {order.qty}</p>
                            </div>
                            <span style={{ fontSize: '10px', padding: '4px 10px', borderRadius: '20px', fontWeight: '700', background: 'rgba(22,163,74,0.15)', color: '#166534', whiteSpace: 'nowrap' }}>{order.claimedAt ? order.claimedAt.slice(0, 10) : 'Recent'}</span>
                          </div>
                        ))
                      ) : (
                        <p style={{ color: '#16a34a', fontSize: '13px', textAlign: 'center', padding: '20px 0', opacity: 0.5 }}>No claims recorded yet.</p>
                      )}
                    </div>
                  </div>

                </div>
              </div>
              {/* ── END LIVE ACTIVITY ── */}

              {/* ── ACCEPTED FOOD RECORDS SECTION ── */}
              <div style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '28px' }}>✅</span>
                    <div>
                      <h4 style={{ margin: 0, color: '#0f172a', fontSize: '22px', fontWeight: '800' }}>Food Accepted by NGOs</h4>
                      <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>Complete record of all food deliveries accepted by NGO partners</p>
                    </div>
                  </div>
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px 20px', borderRadius: '12px' }}>
                    <span style={{ fontSize: '13px', color: '#166534', fontWeight: '700' }}>Total Accepted: </span>
                    <span style={{ fontSize: '20px', color: '#16a34a', fontWeight: '800' }}>{adminAcceptedFood.length}</span>
                  </div>
                </div>

                {adminAcceptedFood.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
                    {adminAcceptedFood.map((food, idx) => (
                      <div key={idx} style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '18px',
                        padding: '22px',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.04)',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                      }}>
                        {/* Green accent bar */}
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '5px', height: '100%', background: 'linear-gradient(180deg, #22c55e, #16a34a)', borderRadius: '18px 0 0 18px' }}></div>

                        {/* Header: food name + accepted badge */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', paddingLeft: '8px' }}>
                          <div>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '18px', fontWeight: '800', marginBottom: '4px' }}>{food.name}</h4>
                            <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', background: '#f0fdf4', padding: '2px 8px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>✓ Accepted</span>
                          </div>
                          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px' }}>
                            <button
                              onClick={() => deleteAcceptedFood(idx)}
                              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px', padding: '0 0 5px 5px' }}
                              title="Delete Record"
                            >
                              ×
                            </button>
                            <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '600' }}>QUANTITY</p>
                            <p style={{ margin: 0, fontSize: '20px', color: '#0f172a', fontWeight: '800' }}>{food.qty}</p>
                          </div>
                        </div>

                        {/* Detail rows */}
                        <div style={{ display: 'grid', gap: '10px', paddingLeft: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '10px 14px', borderRadius: '10px' }}>
                            <span style={{ fontSize: '18px' }}>🏢</span>
                            <div>
                              <p style={{ margin: 0, fontSize: '10px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Accepted By (NGO)</p>
                              <p style={{ margin: 0, fontSize: '14px', color: '#0f172a', fontWeight: '700' }}>{food.acceptedBy || food.ngoName || 'Unknown NGO'}</p>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '10px' }}>
                            <div style={{ flex: 1, background: '#f8fafc', padding: '10px 14px', borderRadius: '10px' }}>
                              <p style={{ margin: 0, fontSize: '10px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Volunteer</p>
                              <p style={{ margin: 0, fontSize: '13px', color: '#475569', fontWeight: '600' }}>{food.assignedVolunteer || 'N/A'}</p>
                            </div>
                            <div style={{ flex: 1, background: '#f8fafc', padding: '10px 14px', borderRadius: '10px' }}>
                              <p style={{ margin: 0, fontSize: '10px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Donor</p>
                              <p style={{ margin: 0, fontSize: '13px', color: '#475569', fontWeight: '600' }}>{food.donorName || 'N/A'}</p>
                            </div>
                          </div>

                          {food.locationName && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', padding: '10px 14px', borderRadius: '10px' }}>
                              <span style={{ fontSize: '16px' }}>📍</span>
                              <div>
                                <p style={{ margin: 0, fontSize: '10px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Pickup Location</p>
                                <p style={{ margin: 0, fontSize: '13px', color: '#475569', fontWeight: '600' }}>{food.locationName}</p>
                              </div>
                            </div>
                          )}

                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f0fdf4', padding: '10px 14px', borderRadius: '10px', border: '1px solid #dcfce7' }}>
                            <span style={{ fontSize: '16px' }}>🕐</span>
                            <div>
                              <p style={{ margin: 0, fontSize: '10px', color: '#16a34a', fontWeight: '700', textTransform: 'uppercase' }}>Accepted At</p>
                              <p style={{ margin: 0, fontSize: '13px', color: '#166534', fontWeight: '700' }}>{food.acceptedAt || 'N/A'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '60px 40px', background: '#fff', borderRadius: '20px', border: '2px dashed #e2e8f0' }}>
                    <div style={{ fontSize: '56px', marginBottom: '16px' }}>🍱</div>
                    <h3 style={{ fontSize: '22px', color: '#0f172a', fontWeight: '800', marginBottom: '8px' }}>No Food Accepted Yet</h3>
                    <p style={{ color: '#64748b', fontSize: '15px', maxWidth: '420px', margin: '0 auto', lineHeight: '1.7' }}>
                      This section will show food items that NGOs have <strong>claimed and accepted</strong> after delivery verification. Once an NGO completes the token verification and accepts food, it will appear here with full details.
                    </p>
                  </div>
                )}
              </div>

              {/* ── NGO PARTNER CARDS (if registered via backend) ── */}
              {allNGOs.length > 0 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                    <span style={{ fontSize: '28px' }}>🏢</span>
                    <div>
                      <h4 style={{ margin: 0, color: '#0f172a', fontSize: '22px', fontWeight: '800' }}>Registered NGO Partners</h4>
                      <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>NGOs registered on the platform with profile details</p>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '25px' }}>
                    {allNGOs.map((ngo, idx) => (
                      <div key={idx} className="ngo-premium-card" style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '20px',
                        padding: '25px',
                        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)',
                        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                        position: 'relative',
                        overflow: 'hidden'
                      }}>
                        <div style={{ position: 'absolute', top: 0, right: 0, width: '100px', height: '100px', background: 'linear-gradient(135deg, transparent 50%, #f1f5f9 50%)', opacity: 0.5 }}></div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px', position: 'relative', zIndex: 1 }}>
                          <div>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '22px', fontWeight: '800', marginBottom: '4px' }}>{ngo.name}</h4>
                            <span style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Verified Partner</span>
                          </div>
                          <div style={{
                            background: ngo.trustScore >= 90 ? 'linear-gradient(135deg, #2a9d8f, #264653)' : 'linear-gradient(135deg, #e76f51, #f4a261)',
                            color: '#fff',
                            padding: '8px 16px',
                            borderRadius: '12px',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                          }}>
                            Trust: {ngo.trustScore}%
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>
                          <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '15px', border: '1px solid #f1f5f9' }}>
                            <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '800', marginBottom: '8px' }}>FOOD COLLECTED</p>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                              <span style={{ fontSize: '28px', color: '#0f172a', fontWeight: '800' }}>{ngo.foodCollected}</span>
                              <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Orders</span>
                            </div>
                          </div>
                          <div style={{ background: '#f0fdf4', padding: '15px', borderRadius: '15px', border: '1px solid #dcfce7' }}>
                            <p style={{ margin: 0, fontSize: '11px', color: '#16a34a', fontWeight: '800', marginBottom: '8px' }}>TOTAL WEIGHT</p>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                              <span style={{ fontSize: '28px', color: '#166534', fontWeight: '800' }}>{ngo.totalKgs || (ngo.foodCollected * 5)}</span>
                              <span style={{ fontSize: '14px', color: '#166534', fontWeight: '600' }}>kg</span>
                            </div>
                          </div>
                        </div>

                        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px', display: 'grid', gap: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>📍</div>
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>PRIMARY ADDRESS</p>
                              <p style={{ margin: 0, fontSize: '14px', color: '#475569', fontWeight: '500' }}>{ngo.address}</p>
                            </div>
                          </div>

                          {ngo.city && ngo.city !== 'N/A' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🏙️</div>
                              <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>BASE CITY</p>
                                <p style={{ margin: 0, fontSize: '14px', color: '#475569', fontWeight: '500' }}>{ngo.city}</p>
                              </div>
                            </div>
                          )}

                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>👤</div>
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>CONTACT REPRESENTATIVE</p>
                              <p style={{ margin: 0, fontSize: '14px', color: '#475569', fontWeight: '500' }}>{ngo.contactPerson}</p>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>📞</div>
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>PHONE NUMBER</p>
                              <p style={{ margin: 0, fontSize: '14px', color: '#475569', fontWeight: '500' }}>{ngo.contactPhone}</p>
                            </div>
                          </div>

                          {ngo.lastActivity && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🕐</div>
                              <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontSize: '11px', color: '#16a34a', fontWeight: '700' }}>LAST ACTIVITY</p>
                                <p style={{ margin: 0, fontSize: '13px', color: '#166534', fontWeight: '500' }}>{ngo.lastActivity}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={{ marginTop: '25px', display: 'flex', gap: '10px' }}>
                          <button
                            onClick={() => setSelectedNgoHistory(ngo)}
                            style={{ flex: 1, padding: '12px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}
                          >
                            View History
                          </button>
                          <button style={{ padding: '12px', background: '#f1f5f9', color: '#0f172a', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}>Contact</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedNgoHistory && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px', zIndex: 4000 }}>
                  <div style={{ width: '100%', maxWidth: '750px', background: '#fff', borderRadius: '24px', boxShadow: '0 30px 80px rgba(15,23,42,0.2)', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 28px', borderBottom: '1px solid #e5e7eb' }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '24px', color: '#0f172a' }}>{selectedNgoHistory.name} - History</h3>
                        <p style={{ margin: '8px 0 0 0', color: '#475569', fontSize: '14px' }}>Track the order history and activity for this registered NGO.</p>
                      </div>
                      <button onClick={() => setSelectedNgoHistory(null)} style={{ border: 'none', background: 'transparent', fontSize: '26px', cursor: 'pointer', color: '#0f172a' }}>×</button>
                    </div>

                    <div style={{ padding: '22px 28px', display: 'grid', gap: '20px', maxHeight: '560px', overflowY: 'auto' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '20px' }}>
                          <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Orders Placed</p>
                          <p style={{ margin: '12px 0 0 0', fontSize: '32px', fontWeight: '800', color: '#0f172a' }}>{selectedNgoOrders.length}</p>
                        </div>
                        <div style={{ background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '18px', padding: '20px' }}>
                          <p style={{ margin: 0, fontSize: '11px', color: '#16a34a', fontWeight: '700', textTransform: 'uppercase' }}>Delivered/Eared</p>
                          <p style={{ margin: '12px 0 0 0', fontSize: '32px', fontWeight: '800', color: '#166534' }}>{selectedNgoAccepted.length}</p>
                        </div>
                      </div>

                      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '20px' }}>
                        <h4 style={{ margin: 0, color: '#0f172a', fontSize: '18px', fontWeight: '800' }}>Recent Order Records</h4>
                        {selectedNgoOrders.length === 0 ? (
                          <p style={{ margin: '18px 0 0 0', color: '#64748b', fontSize: '14px' }}>No order history is available for this NGO yet.</p>
                        ) : (
                          <div style={{ display: 'grid', gap: '14px', marginTop: '18px' }}>
                            {selectedNgoOrders.slice(0, 10).map(order => (
                              <div key={order.id || order.pickupToken} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '18px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                  <div>
                                    <p style={{ margin: 0, fontSize: '15px', color: '#0f172a', fontWeight: '700' }}>{order.name || order.foodItems || 'Food Pickup'}</p>
                                    <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#64748b' }}>Order ID: {order.id || order.pickupToken || 'N/A'}</p>
                                  </div>
                                  <span style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '700', color: { Accepted: '#166534', Verified: '#1d4ed8' }[order.status] || '#0f172a', background: order.status === 'Accepted' ? '#dcfce7' : '#eff6ff' }}>
                                    {order.status || 'Pending'}
                                  </span>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginTop: '14px' }}>
                                  <div>
                                    <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Volunteer</p>
                                    <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#475569' }}>{order.assignedVolunteer || 'Unassigned'}</p>
                                  </div>
                                  <div>
                                    <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Qty</p>
                                    <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#475569' }}>{order.qty || order.quantity || 'N/A'}</p>
                                  </div>
                                  <div>
                                    <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Claimed At</p>
                                    <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#475569' }}>{order.claimedAt || order.acceptedAt || 'N/A'}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="bookings-view" style={{ background: '#fff', padding: '30px', borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }}>
              <h3 style={{ color: '#1e3a8a', fontSize: '26px', fontWeight: '800', marginBottom: '25px' }}>👑 OWNER</h3>

              <div className="user-orders-list" style={{ display: 'grid', gap: '20px' }}>
                {userOrders.length > 0 ? userOrders.map(order => (
                  <div key={order.id} style={{
                    border: '1px solid #f1f5f9',
                    borderRadius: '15px',
                    padding: '25px',
                    background: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h4 style={{ margin: '0 0 5px 0', fontSize: '20px', color: '#0f172a' }}>{order.menuName}</h4>
                        <div style={{ fontSize: '14px', color: '#64748b', display: 'flex', gap: '15px' }}>
                          <span>👤 <strong>Customer:</strong> {order.customer}</span>
                          <span>🏢 <strong>Caterer:</strong> {order.catererName}</span>
                        </div>
                      </div>
                      <div style={{
                        background: order.status === 'Completed' ? '#dcfce7' : '#fff7ed',
                        color: order.status === 'Completed' ? '#166534' : '#9a3412',
                        padding: '6px 15px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '800'
                      }}>
                        {order.status?.toUpperCase() || 'PENDING'}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
                      <div>
                        <p style={{ margin: '0 0 5px 0', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>📅 Event Date</p>
                        <p style={{ margin: 0, fontSize: '15px', color: '#475569', fontWeight: '600' }}>{order.date || 'Not specified'}</p>
                      </div>
                      <div>
                        <p style={{ margin: '0 0 5px 0', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>🕒 Event Time</p>
                        <p style={{ margin: 0, fontSize: '15px', color: '#475569', fontWeight: '600' }}>{order.time || 'Not specified'}</p>
                      </div>
                      <div>
                        <p style={{ margin: '0 0 5px 0', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>📍 Pickup/Delivery Location</p>
                        <p style={{ margin: 0, fontSize: '15px', color: '#475569', fontWeight: '600' }}>{order.location || 'Not specified'}</p>
                      </div>
                      <div>
                        <p style={{ margin: '0 0 5px 0', fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>💰 Total Bill</p>
                        <p style={{ margin: 0, fontSize: '18px', color: '#2a9d8f', fontWeight: '800' }}>₹{order.pricingDetails?.total || 0}</p>
                      </div>
                    </div>

                    <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                      {order.status !== 'Completed' && (
                        <button
                          onClick={() => {
                            const updated = userOrders.map(o => o.id === order.id ? { ...o, status: 'Completed' } : o);
                            setUserOrders(updated);
                            localStorage.setItem("user_bookings", JSON.stringify(updated));
                          }}
                          style={{ padding: '10px 20px', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
                        >
                          Complete Order
                        </button>
                      )}
                      <button
                        onClick={() => {
                          const updated = userOrders.filter(o => o.id !== order.id);
                          setUserOrders(updated);
                          localStorage.setItem("user_bookings", JSON.stringify(updated));
                        }}
                        style={{ padding: '10px 20px', background: '#fee2e2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
                      >
                        Delete Record
                      </button>
                    </div>
                  </div>
                )) : (
                  <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                    <div style={{ fontSize: '48px', marginBottom: '10px' }}>🥡</div>
                    <p>No user orders found.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="complaints-view" style={{ background: '#fff', padding: '30px', borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)' }}>
              <h3 style={{ color: '#1e3a8a', fontSize: '26px', fontWeight: '800', marginBottom: '25px' }}>💬 FEEDBACK</h3>

              <div className="complaints-list" style={{ display: 'grid', gap: '20px' }}>
                {complaints.length > 0 ? complaints.map(c => {
                  const isPositive = c.type === 'Feedback' || (c.rating && c.rating >= 4);
                  const submittedBy = c.user || c.from || c.name || c.email || 'Anonymous';
                  return (
                    <div key={c.id} style={{
                      border: isPositive ? '2px solid #dcfce7' : '2px solid #fee2e2',
                      padding: '20px',
                      borderRadius: '15px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      background: isPositive ? '#f0fdf4' : '#fff',
                      position: 'relative',
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                          <span style={{
                            fontSize: '11px',
                            background: (c.role || 'USER').toUpperCase() === 'NGO' ? '#3b82f6' : '#8b5cf6',
                            color: '#fff',
                            padding: '5px 12px',
                            borderRadius: '8px',
                            fontWeight: '900',
                            textTransform: 'uppercase'
                          }}>
                            {(c.role || 'USER').toUpperCase()}
                          </span>

                          <span style={{ fontSize: '15px', fontWeight: '800', color: '#1e293b', marginLeft: '5px' }}>{submittedBy}</span>
                          <span style={{ fontSize: '12px', color: '#94a3b8' }}>{c.date || c.timestamp || 'Recently'}</span>
                        </div>
                        <p style={{ margin: 0, color: '#334155', fontSize: '16px', lineHeight: '1.6', fontWeight: '500' }}>{c.issue || c.comment || c.message}</p>
                        {c.rating && (
                          <div style={{ marginTop: '10px', color: '#fbbf24', fontSize: '18px' }}>
                            {'★'.repeat(c.rating)}{'☆'.repeat(5 - c.rating)}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end' }}>
                        <div style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '900', background: c.status === 'Solved' ? '#22c55e' : '#f59e0b', color: '#fff', textTransform: 'uppercase' }}>
                          {c.status || 'OPEN'}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {c.status !== 'Solved' && (
                            <button
                              onClick={() => {
                                const updated = complaints.map(comp => comp.id === c.id ? { ...comp, status: 'Solved' } : comp);
                                setComplaints(updated);
                                localStorage.setItem("all_complaints", JSON.stringify(updated));
                              }}
                              style={{ padding: '8px 15px', background: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '700' }}
                            >
                              Mark as Solved
                            </button>
                          )}
                          <button
                            onClick={() => resolveComplaint(c.id)}
                            style={{
                              padding: '8px 12px',
                              background: '#fee2e2',
                              color: '#ef4444',
                              border: '1px solid #fecaca',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: '800'
                            }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                }) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <span style={{ fontSize: '48px' }}>🍃</span>
                    <p style={{ color: '#94a3b8', marginTop: '15px' }}>No complaints or feedback found.</p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>{/* ← closes <div style={{ position: 'relative', zIndex: 1 }}> */}
      </main>
    </div>
  );
};

export default AdminDashboard;
