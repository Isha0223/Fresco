import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Star } from 'lucide-react'; 
import './UserDashboard.css';

// Constants for pricing logic
const TAX_RATE = 0.05;
const SERVICE_CHARGE_RATE = 0.10;

const EVENT_TYPES = [
  'Wedding', 'Corporate Event', 'Birthday Party', 'Anniversary', 'Social Gathering', 'Other'
];

const CATERERS_LIBRARY = [
  { id: 'cat1', name: 'Royal Flavors Catering', rating: 4.8, specialty: 'North Indian' },
  { id: 'cat2', name: 'Green Leaf Organics', rating: 4.5, specialty: 'Pure Veg/Organic' },
  { id: 'cat3', name: 'Spice Route Masters', rating: 4.7, specialty: 'South Indian & Fusion' },
  { id: 'cat4', name: 'Elite Banquet Services', rating: 4.9, specialty: 'Premium Buffet' }
];

const DISH_LIBRARY = [
  { id: 'd1', name: 'Paneer Butter Masala', price: 180, category: 'Main' },
  { id: 'd2', name: 'Veg Biryani', price: 250, category: 'Main' },
  { id: 'd3', name: 'Dal Tadka', price: 120, category: 'Main' },
  { id: 'd4', name: 'Butter Roti', price: 25, category: 'Bread' },
  { id: 'd5', name: 'Garlic Naan', price: 50, category: 'Bread' },
  { id: 'd6', name: 'Gulab Jamun', price: 80, category: 'Dessert' },
  { id: 'd7', name: 'Vanilla Ice Cream', price: 60, category: 'Dessert' },
  { id: 'd8', name: 'Jeera Rice', price: 100, category: 'Main' },
  { id: 'd9', name: 'Mix Veg Curry', price: 150, category: 'Main' },
  { id: 'd10', name: 'Shahi Paneer', price: 200, category: 'Main' },
  { id: 'd11', name: 'Malai Kofta', price: 190, category: 'Main' },
];

const AI_MENUS = [
  { id: 'ai-1', name: 'Classic Veg Feast', price: 450, dishes: DISH_LIBRARY.filter(d => ['d1', 'd3', 'd4', 'd6', 'd8'].includes(d.id)) },
  { id: 'ai-2', name: 'Premium Wedding Buffet', price: 750, dishes: DISH_LIBRARY.filter(d => ['d1', 'd2', 'd5', 'd7', 'd9'].includes(d.id)) },
  { id: 'ai-3', name: 'Budget Meal', price: 250, dishes: DISH_LIBRARY.filter(d => ['d3', 'd8', 'd9'].includes(d.id)) },
  { id: 'ai-4', name: 'Elite Royal Thali', price: 950, dishes: DISH_LIBRARY.filter(d => ['d10', 'd11', 'd5', 'd2', 'd6'].includes(d.id)) }
];

const UserDashboard = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('details');
  const [viewingReceipt, setViewingReceipt] = useState(null);
  const [viewingDishes, setViewingDishes] = useState(null);

  // Selection & Customization State
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [customSelectedDishes, setCustomSelectedDishes] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('UPI / GPay');

  // Feedback State
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0); 

  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: "Namaste! I'm your Catering Assistant. Tell me your event details for a quick estimate!" }
  ]);
  const chatEndRef = useRef(null);

  // Booking Data State
  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('user_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [bookingForm, setBookingForm] = useState({
    customer: user?.name || 'Priya Bingeker',
    eventName: '',
    catererName: '',
    date: '2026-04-29',
    guests: 10,
    eventType: EVENT_TYPES[2],
    venue: '',
    contact: ''
  });

  const [pricing, setPricing] = useState({ base: 0, tax: 0, service: 0, total: 0 });

  // Effects
  useEffect(() => {
    localStorage.setItem('user_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const updatePricing = useCallback(() => {
    if (selectedMenu) {
      const base = selectedMenu.price * (Number(bookingForm.guests) || 0);
      const tax = base * TAX_RATE;
      const service = base * SERVICE_CHARGE_RATE;
      setPricing({ base, tax, service, total: base + tax + service });
    }
  }, [selectedMenu, bookingForm.guests]);

  useEffect(() => { updatePricing(); }, [updatePricing]);

  // Handlers
  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = chatInput.toLowerCase();
    setChatMessages(prev => [...prev, { role: 'user', text: chatInput }]);
    setChatInput('');

    setTimeout(() => {
      let aiResponse = "I'm not sure. Try asking for a 'Birthday veg menu'.";
      if (userMsg.includes('birthday') || userMsg.includes('veg')) {
        const guestsMatch = userMsg.match(/\d+/);
        const guestCount = guestsMatch ? parseInt(guestsMatch[0]) : 10;
        const total = (450 * guestCount) * 1.15;
        aiResponse = `For ${guestCount} guests, I suggest "Classic Veg Feast" (₹450/plate). Total estimate: ₹${total.toLocaleString()} (incl. taxes).`;
      }
      setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    }, 600);
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    
    // Simple validation - only essential fields
    if (!bookingForm.catererName || bookingForm.catererName === '') {
      addNotification("Please select a caterer", "warning");
      return;
    }
    
    if (!bookingForm.customer || bookingForm.customer === '') {
      addNotification("Please enter customer name", "warning");
      return;
    }
    
    if (!bookingForm.eventName || bookingForm.eventName === '') {
      addNotification("Please enter event name", "warning");
      return;
    }
    
    if (!bookingForm.contact || bookingForm.contact === '' || String(bookingForm.contact).length < 10) {
      addNotification("Please enter a valid 10-digit mobile number", "warning");
      return;
    }
    
    if (!bookingForm.venue || bookingForm.venue === '') {
      addNotification("Please provide a venue address", "warning");
      return;
    }

    // All validations passed, switch to menu tab
    setActiveTab('menu');
    window.scrollTo(0, 0);
  };

  const toggleCustomization = () => {
    setIsCustomizing(!isCustomizing);
    setCustomSelectedDishes([]);
    setSelectedMenu(null);
  };

  const handleDishToggle = (dish) => {
    setCustomSelectedDishes(prev =>
      prev.find(d => d.id === dish.id)
        ? prev.filter(d => d.id !== dish.id)
        : [...prev, dish]
    );
  };

  const finalizeCustom = () => {
    if (customSelectedDishes.length === 0) return addNotification("Pick items first", "error");
    const price = customSelectedDishes.reduce((acc, d) => acc + d.price, 0);
    setSelectedMenu({
      id: `custom-${Date.now()}`,
      name: 'Custom Menu',
      price,
      dishes: customSelectedDishes
    });
    setIsCustomizing(false);
    addNotification("Custom menu saved!", "success");
  };

  const processPayment = () => {
    if (!selectedMenu || !bookingForm.catererName) {
      addNotification("Incomplete selection. Please select caterer and menu.", "warning");
      return;
    }

    const finalBooking = {
      ...bookingForm,
      id: `BK-${Date.now()}`,
      menuName: selectedMenu.name,
      pricingDetails: { ...pricing },
      paymentMethod,
      status: 'Confirmed',
      timestamp: new Date().toLocaleString()
    };

    setBookings(prev => [finalBooking, ...prev]);
    setViewingReceipt(finalBooking);
    addNotification("Payment Successful!", "success");
  };

  const handleDeleteBooking = (id) => {
    const updatedBookings = bookings.filter(booking => booking.id !== id);
    setBookings(updatedBookings);
    addNotification("Booking removed from history", "info");
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return addNotification("Please write something before submitting", "warning");

    const newFeedback = {
      id: Date.now(),
      user: user?.name || 'Priya Bingeker',
      email: user?.email || 'priya@example.com',
      rating: feedbackRating,
      comment: feedbackText,
      date: new Date().toLocaleString()
    };

    const existingFeedback = JSON.parse(localStorage.getItem('user_feedbacks') || '[]');
    localStorage.setItem('user_feedbacks', JSON.stringify([newFeedback, ...existingFeedback]));

    setFeedbackText('');
    setFeedbackRating(5);
    addNotification("Thank you for your feedback!", "success");
    setActiveTab('history');
  };

  const closeReceiptAndRedirect = () => {
    setViewingReceipt(null);
    setActiveTab('history');
    setSelectedMenu(null);
    setBookingForm({
      customer: user?.name || 'Priya Bingeker',
      eventName: '',
      catererName: '',
      date: '2026-04-29',
      guests: 10,
      eventType: EVENT_TYPES[2],
      venue: '',
      contact: ''
    });
  };

  return (
    <div className="dashboard-page">
      {/* 🧾 MODAL: ENHANCED RECEIPT (INVOICE) */}
      {viewingReceipt && (
        <div className="bill-modal-overlay">
          <div className="bill-modal-content receipt-card">
            
            <button className="close-x-btn" onClick={() => setViewingReceipt(null)}>×</button>

            <div className="invoice-header">
              <h3>INVOICE</h3>
              <p className="invoice-status">PAID</p>
            </div>

            <div className="invoice-body">
              <p><strong>Order ID:</strong> {viewingReceipt.id}</p>
              <p><strong>Date:</strong> {viewingReceipt.timestamp}</p>
              <hr />

              <div className="invoice-details">
                <p><strong>Customer:</strong> {viewingReceipt.customer}</p>
                <p><strong>Caterer:</strong> {viewingReceipt.catererName}</p>
                <p><strong>Event:</strong> {viewingReceipt.eventName} ({viewingReceipt.eventType})</p>
                <p><strong>Address:</strong> {viewingReceipt.venue}</p>
                <p><strong>Guests:</strong> {viewingReceipt.guests}</p>
                <p><strong>Payment:</strong> {viewingReceipt.paymentMethod}</p>
              </div>

              <hr />

              <div className="invoice-pricing">
                <p>Menu: <span>{viewingReceipt.menuName}</span></p>
                <p>Base: ₹{viewingReceipt.pricingDetails?.base?.toFixed(2)}</p>
                <p>Tax: ₹{viewingReceipt.pricingDetails?.tax?.toFixed(2)}</p>
                <p>Service: ₹{viewingReceipt.pricingDetails?.service?.toFixed(2)}</p>

                <h4 className="total-row">
                  Total Paid: ₹{viewingReceipt.pricingDetails?.total?.toFixed(2)}
                </h4>
              </div>
            </div>

            <button className="continue-btn" onClick={closeReceiptAndRedirect}>
              View History
            </button>
          </div>
        </div>
      )}

      {/* MODAL: DISH ITEMS PREVIEW */}
      {viewingDishes && (
        <div className="bill-modal-overlay" onClick={() => setViewingDishes(null)}>
          <div className="bill-modal-content items-modal" onClick={e => e.stopPropagation()}>
            <button className="close-x-btn" onClick={() => setViewingDishes(null)}>×</button>
            <h3 className="modal-title">{viewingDishes.name}</h3>
            <ul className="dish-list-preview">
              {viewingDishes.dishes.map((d, i) => (
                <li key={i} className="dish-item-row">• {d.name} (₹{d.price})</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <main className="dashboard-container">
        <div className="dashboard-tabs">
          <button className={activeTab === 'details' ? 'active-tab' : ''} onClick={() => setActiveTab('details')}>1. Event Details</button>
          <button className={activeTab === 'menu' ? 'active-tab' : ''} onClick={() => setActiveTab('menu')}>2. Menu Selection</button>
          <button className={activeTab === 'payment' ? 'active-tab' : ''} disabled={!selectedMenu} onClick={() => setActiveTab('payment')}>3. Payment</button>
          <button className={activeTab === 'history' ? 'active-tab' : ''} onClick={() => setActiveTab('history')}>History ({bookings.length})</button>
          <button className={activeTab === 'feedback' ? 'active-tab' : ''} onClick={() => setActiveTab('feedback')}>Feedback</button>
        </div>

        <section className="tab-panel">
          {activeTab === 'details' && (
            <div className="booking-form-container">
              <h3>Step 1: Event Information</h3>
              <div className="caterer-grid">
                {CATERERS_LIBRARY.map(cat => (
                  <div key={cat.id} className={`caterer-mini-card ${bookingForm.catererName === cat.name ? 'selected' : ''}`} onClick={() => setBookingForm({...bookingForm, catererName: cat.name})}>
                    <h4>{cat.name}</h4>
                    <small>⭐ {cat.rating} • {cat.specialty}</small>
                  </div>
                ))}
              </div>
              
              <form onSubmit={handleDetailsSubmit} className="booking-form">
                <div className="form-row">
                  <div className="input-group">
                    <label>Customer Name</label>
                    <input value={bookingForm.customer} onChange={e => setBookingForm({...bookingForm, customer: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Event Name</label>
                    <input placeholder="e.g. Birthday Party" value={bookingForm.eventName} onChange={e => setBookingForm({...bookingForm, eventName: e.target.value})} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label>Event Type</label>
                    <select value={bookingForm.eventType} onChange={e => setBookingForm({...bookingForm, eventType: e.target.value})}>
                      {EVENT_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Number of Guests</label>
                    <input type="number" value={bookingForm.guests} onChange={e => setBookingForm({...bookingForm, guests: e.target.value})} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label>Mobile Number</label>
                    <input type="tel" placeholder="10-digit number" value={bookingForm.contact} onChange={e => setBookingForm({...bookingForm, contact: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Venue Address</label>
                    <input placeholder="Street, City, Landmark" value={bookingForm.venue} onChange={e => setBookingForm({...bookingForm, venue: e.target.value})} />
                  </div>
                </div>
                
                <button type="submit" className="continue-btn">
                  Continue to Menu Selection
                </button>
              </form>
            </div>
          )}

          {activeTab === 'menu' && (
            <div className="selection-area">
              <button className="toggle-custom-btn" onClick={toggleCustomization}>
                {isCustomizing ? "Back to Packages" : "Build Custom Menu"}
              </button>

              {isCustomizing ? (
                <div className="dish-selection-container">
                  <h3>Select Your Dishes</h3>
                  <div className="dish-list">
                    {DISH_LIBRARY.map(dish => (
                      <div key={dish.id} className={`dish-item ${customSelectedDishes.find(d => d.id === dish.id) ? 'selected' : ''}`} onClick={() => handleDishToggle(dish)}>
                        <span className="dish-name">{dish.name}</span>
                        <span className="dish-price">₹{dish.price}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={finalizeCustom} className="finalize-btn">Save Custom Menu</button>
                </div>
              ) : (
                <div className="menu-grid">
                  {AI_MENUS.map(m => (
                    <div key={m.id} className={`menu-card ${selectedMenu?.id === m.id ? 'selected-menu' : ''}`}>
                      <h4>{m.name}</h4>
                      <p className="menu-price">₹{m.price}/plate</p>
                      <div className="menu-card-actions" style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
                        <button className="items-btn" onClick={() => setViewingDishes(m)}>Items</button>
                        <button className="select-btn" onClick={() => setSelectedMenu(m)}>Select</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {selectedMenu && (
                <div className="sticky-summary-bar">
                  <span>Choice: <strong>{selectedMenu.name}</strong> | Total: ₹{pricing.total.toFixed(0)}</span>
                  <button onClick={() => setActiveTab('payment')} className="continue-payment-btn">Proceed to Payment</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payment' && (
            <div className="payment-section">
                <h3>Payment & Checkout</h3>
                <div className="payment-details-card">
                   <p>Selected Menu: <strong>{selectedMenu?.name}</strong></p>
                   <p>Base Cost: ₹{pricing.base.toFixed(2)}</p>
                   <p>Tax (5%): ₹{pricing.tax.toFixed(2)}</p>
                   <p>Total: <span className="menu-price" style={{fontSize: '1.5rem', fontWeight: 'bold'}}>₹{pricing.total.toFixed(2)}</span></p>
                   
                   <div className="input-group" style={{marginTop: '20px'}}>
                     <label>Select Payment Method</label>
                     <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                        <option value="UPI / GPay">UPI / GPay</option>
                        <option value="Debit/Credit Card">Debit/Credit Card</option>
                          <option value="Cash">Cash</option>
                     </select>
                   </div>
                   <button type="button" className="pay-now-btn" onClick={processPayment}>Confirm & Pay</button>
                </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="history-section">
              <h3>Your Bookings</h3>
              <div className="history-grid">
                {bookings.length === 0 ? <p>No bookings yet.</p> : bookings.map(b => (
                  <div key={b.id} className="booking-card">
                    <div className="booking-status-tag">{b.status}</div>
                    <h4>{b.eventName}</h4>
                    <p>{b.catererName} • ₹{b.pricingDetails?.total?.toFixed(2)}</p>
                    <small>{b.timestamp}</small>
                    <div style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
                      <button className="items-btn" onClick={() => setViewingReceipt(b)}>View Receipt</button>
                      <button className="delete-history-btn" onClick={() => handleDeleteBooking(b.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="feedback-container">
              <h3>Share Your Experience</h3>
              <form onSubmit={handleFeedbackSubmit} className="feedback-form">
                <div className="input-group">
                  <label>Overall Rating</label>
                  <div className="star-rating-wrapper">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={32}
                        className={`star-icon ${ (hoverRating || feedbackRating) >= star ? 'filled' : '' }`}
                        onClick={() => setFeedbackRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        fill={(hoverRating || feedbackRating) >= star ? "#ffc107" : "none"}
                      />
                    ))}
                    <span className="rating-label">
                      {feedbackRating === 5 && "(Excellent)"}
                      {feedbackRating === 4 && "(Good)"}
                      {feedbackRating === 3 && "(Average)"}
                      {feedbackRating === 2 && "(Poor)"}
                      {feedbackRating === 1 && "(Terrible)"}
                    </span>
                  </div>
                </div>

                <div className="input-group">
                  <label>Your Review</label>
                  <textarea 
                    rows="5" 
                    placeholder="Tell us what you liked or how we can improve..."
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                  ></textarea>
                </div>
                <button type="submit" className="continue-btn">Submit Feedback</button>
              </form>
            </div>
          )}
        </section>
      </main>

      {/* Chatbot Widget */}
      <div className={`chatbot-widget ${isChatOpen ? 'expanded' : 'collapsed'}`}>
        <div className="chat-header" onClick={() => setIsChatOpen(!isChatOpen)}>
          <span>💬 AI Assistant</span>
        </div>
        {isChatOpen && (
          <div className="chat-content">
            <div className="messages-container">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`chat-bubble ${msg.role}`}>{msg.text}</div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleChatSubmit} className="chat-form">
              <input placeholder="Ask me something..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} />
              <button type="submit">Send</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;