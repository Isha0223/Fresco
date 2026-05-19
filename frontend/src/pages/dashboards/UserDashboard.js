import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Star, LogOut } from 'lucide-react'; 
import './UserDashboard.css';

// Import Veg Images
import BainganBhartaImg from '../../assets/veg/Baingan Bharta.jfif';
import CholeKulcheImg from '../../assets/veg/chole kulche.jfif';
import DalMakhaniImg from '../../assets/veg/dal makhani.jfif';
import DumAlooImg from '../../assets/veg/dum aloo.jfif';
import IdliImg from '../../assets/veg/idli.jfif';
import MaharajaThaliImg from '../../assets/veg/maharaja thali.jfif';
import MalaiKoftaImg from '../../assets/veg/malai kofta.jfif';
import MushroomMasalaImg from '../../assets/veg/mushroom masala.jfif';
import PalakPaneerImg from '../../assets/veg/palak paneer.jfif';
import PaneerTikkaImg from '../../assets/veg/paneer tikka.jfif';
import VegHyderabadiBiryaniImg from '../../assets/veg/veg hyderabadi biryani.jfif';
import VegKormaImg from '../../assets/veg/veg korma.jfif';
import GobiManchurianImg from '../../assets/veg/gobi manchurain.jfif';
import PaneerManchurianImg from '../../assets/veg/paneer manchurian.jfif';
import SaagImg from '../../assets/veg/saag.jfif';

// Import Non-Veg Images
import ButterChickenImg from '../../assets/non-veg/butter ckicken.jfif';
import Chicken65Img from '../../assets/non-veg/Chicken 65.jfif';
import ChickenKormaImg from '../../assets/non-veg/Chicken Korma.jfif';
import ChickenTikkaImg from '../../assets/non-veg/chicken tikka.jfif';
import EggCurryImg from '../../assets/non-veg/Egg Curry.jfif';
import FishCurryImg from '../../assets/non-veg/fish curry and steam rice.jfif';
import GoanFishFryImg from '../../assets/non-veg/Goan Fish Fry.jfif';
import MuttonBiryaniImg from '../../assets/non-veg/hyderabadi mutton biryani.jfif';
import MuttonKeemaImg from '../../assets/non-veg/Mutton Keema Matar.jfif';
import MuttonRoganJoshImg from '../../assets/non-veg/Mutton Rogan Josh.jfif';
import PrawnsMasalaImg from '../../assets/non-veg/Prawns Masala.jfif';
import TandooriChickenImg from '../../assets/non-veg/tandoori chicken.jfif';
import BotiKababImg from '../../assets/non-veg/boti kabab.jfif';
import DhakaiBiryaniImg from '../../assets/non-veg/Dhakai Kachi Biryani.jfif';
import MuttonKebabImg from '../../assets/non-veg/Mutton Kebab.jfif';

// Import Dessert Images
import BarfiImg from '../../assets/deserts/barfi.jfif';
import ChocolateBrownieImg from '../../assets/deserts/Chocolate Brownie.jfif';
import FruitCustardImg from '../../assets/deserts/Fruit Custard.jfif';
import GajarHalwaImg from '../../assets/deserts/Gajar Ka Halwa.jfif';
import GhevarImg from '../../assets/deserts/ghevar.jfif';
import GulabJamunImg from '../../assets/deserts/gulab jamun.jfif';
import HalwaImg from '../../assets/deserts/halwa.jfif';
import JalebiImg from '../../assets/deserts/jalebi.jfif';
import KheerImg from '../../assets/deserts/kheer.jfif';
import KulfiFaloodaImg from '../../assets/deserts/Kulfi Falooda.jfif';
import MalPuaImg from '../../assets/deserts/mal pua.jfif';
import MangoSorbetImg from '../../assets/deserts/mango sorbet.jfif';
import MoongDalHalwaImg from '../../assets/deserts/mong dal halwa.jfif';
import RasgullaImg from '../../assets/deserts/rasgulla.jfif';
import RasmalaiImg from '../../assets/deserts/Rasmalai.jfif';

// Constants for pricing logic
const TAX_RATE = 0.05;
const SERVICE_CHARGE_RATE = 0.10;



const CATERERS_LIBRARY = [
  { id: 'cat1', name: 'Royal Flavors Catering', rating: 4.8, specialty: 'North Indian' },
  { id: 'cat2', name: 'Green Leaf Organics', rating: 4.5, specialty: 'Pure Veg/Organic' },
  { id: 'cat3', name: 'Spice Route Masters', rating: 4.7, specialty: 'South Indian & Fusion' },
  { id: 'cat4', name: 'Elite Banquet Services', rating: 4.9, specialty: 'Premium Buffet' },
  { id: 'cat5', name: 'Urban Feast Co.', rating: 4.6, specialty: 'Continental & Italian' }
];

const DISH_LIBRARY = [
  // --- VEG (12) ---
  { id: 'v1', category: 'Veg', name: 'Paneer Tikka', price: 350, description: 'Succulent paneer cubes marinated in spices and grilled to perfection.', image: PaneerTikkaImg },
  { id: 'v2', category: 'Veg', name: 'Maharaja Thali', price: 450, description: 'A royal spread featuring 3 curries, dal, rice, naan, and sweets.', image: MaharajaThaliImg },
  { id: 'v3', category: 'Veg', name: 'Idli', price: 280, description: 'Authentic steamed rice cakes served with sambar and chutney.', image: IdliImg },
  { id: 'v4', category: 'Veg', name: 'Dal Makhani', price: 180, description: 'Creamy black lentils slow-cooked overnight, served with Jeera Rice.', image: DalMakhaniImg },
  { id: 'v5', category: 'Veg', name: 'Malai Kofta', price: 320, description: 'Soft cottage cheese balls in a rich, creamy cashew-based gravy.', image: MalaiKoftaImg },
  { id: 'v6', category: 'Veg', name: 'Dum Aloo', price: 260, description: 'Potatoes stuffed with dry fruits and paneer in a tangy gravy.', image: DumAlooImg },
  { id: 'v7', category: 'Veg', name: 'Mushroom Masala', price: 300, description: 'Fresh button mushrooms tossed with bell peppers in a spicy kadhai gravy.', image: MushroomMasalaImg },
  { id: 'v8', category: 'Veg', name: 'Veg Hyderabadi Biryani', price: 350, description: 'Fragrant long-grain basmati rice cooked with seasonal vegetables and herbs.', image: VegHyderabadiBiryaniImg },
  { id: 'v9', category: 'Veg', name: 'Chole Kulche', price: 200, description: 'Amritsari style spicy chickpeas served with fluffy, buttered kulchas.', image: CholeKulcheImg },
  { id: 'v10', category: 'Veg', name: 'Baingan Bharta', price: 180, description: 'Smoky roasted eggplant mashed with onions, tomatoes, and spices.', image: BainganBhartaImg },
  { id: 'v11', category: 'Veg', name: 'Palak Paneer', price: 290, description: 'Fresh spinach puree with paneer cubes, served with buttered roti.', image: PalakPaneerImg },
  { id: 'v12', category: 'Veg', name: 'Veg Korma', price: 240, description: 'A mild and creamy vegetable curry prepared with coconut and cashews.', image: VegKormaImg },
  { id: 'v13', category: 'Veg', name: 'Gobi Manchurian', price: 170, description: 'Crispy cauliflower florets tossed in a spicy, tangy Indo-Chinese sauce.', image: GobiManchurianImg },
  { id: 'v14', category: 'Veg', name: 'Paneer Manchurian', price: 240, description: 'Fresh paneer cubes tossed with bell peppers in a savory Manchurian gravy.', image: PaneerManchurianImg },
  { id: 'v15', category: 'Veg', name: 'Saag', price: 280, description: 'Nutritious leafy greens slow-cooked with aromatic spices and a touch of butter.', image: SaagImg },

  // --- NON-VEG (15) ---
  { id: 'n1', category: 'Non-Veg', name: 'Butter Chicken', price: 380, description: 'A world-famous creamy tomato-based curry with tender tandoori chicken pieces, enriched with butter and fresh cream. Best paired with Garlic Naan.', image: ButterChickenImg },
  { id: 'n2', category: 'Non-Veg', name: 'Hyderabadi Mutton Biryani', price: 450, description: 'Traditional "Kacchi" style biryani where marinated mutton and aromatic basmati rice are slow-cooked in a sealed pot with saffron and mint.', image: MuttonBiryaniImg },
  { id: 'n3', category: 'Non-Veg', name: 'Chicken Tikka', price: 260, description: 'Boneless chicken chunks marinated in a spicy yogurt mixture and roasted in a traditional clay oven (tandoor) for a smoky, charred finish.', image: ChickenTikkaImg },
  { id: 'n4', category: 'Non-Veg', name: 'Fish Curry and Steam Rice', price: 340, description: 'A coastal specialty featuring fresh fish fillets simmered in a tangy coconut and tamarind gravy, served with fluffy steamed basmati rice.', image: FishCurryImg },
  { id: 'n5', category: 'Non-Veg', name: 'Mutton Rogan Josh', price: 420, description: 'A signature Kashmiri dish of tender lamb cooked with a gravy based on browned onions, yogurt, garlic, ginger, and aromatic spices like cloves and cardamom.', image: MuttonRoganJoshImg },
  { id: 'n6', category: 'Non-Veg', name: 'Chicken Korma', price: 310, description: 'A rich and mildly spiced Mughlai delicacy made by braising chicken with yogurt, cream, and a paste of nuts like cashews and almonds.', image: ChickenKormaImg },
  { id: 'n7', category: 'Non-Veg', name: 'Prawns Masala', price: 440, description: 'Juicy prawns tossed in a thick, spicy masala made from sun-dried chilies, garlic, and coastal spices. Perfect for seafood lovers.', image: PrawnsMasalaImg },
  { id: 'n8', category: 'Non-Veg', name: 'Egg Curry', price: 220, description: 'Hard-boiled eggs simmered in a flavorful, home-style onion and tomato gravy with a touch of garam masala and fresh coriander.', image: EggCurryImg },
  { id: 'n9', category: 'Non-Veg', name: 'Chicken 65', price: 250, description: 'A spicy, deep-fried chicken appetizer originating from South India, seasoned with ginger, garlic, and plenty of red chilies and curry leaves.', image: Chicken65Img },
  { id: 'n10', category: 'Non-Veg', name: 'Goan Fish Fry', price: 330, description: 'Fresh fish fillets marinated in authentic Recheado masala, coated with semolina (rava), and shallow-fried until golden and crispy.', image: GoanFishFryImg },
  { id: 'n11', category: 'Non-Veg', name: 'Tandoori Chicken', price: 395, description: 'The king of Indian kebabs – a full spring chicken marinated in yogurt and a special blend of spices, roasted to perfection in a clay oven.', image: TandooriChickenImg },
  { id: 'n12', category: 'Non-Veg', name: 'Mutton Keema Matar', price: 370, description: 'Flavorful minced mutton cooked with green peas, toasted spices, and a dash of lemon, making it a hearty and savory treat.', image: MuttonKeemaImg },
  { id: 'n13', category: 'Non-Veg', name: 'Boti Kabab', price: 280, description: 'Succulent cubes of mutton marinated in an overnight blend of raw papaya, yogurt, and spices, then char-grilled for a melt-in-the-mouth texture.', image: BotiKababImg },
  { id: 'n14', category: 'Non-Veg', name: 'Dhakai Kachi Biryani', price: 430, description: 'An authentic Bangladeshi specialty where raw mutton is slow-cooked with basmati rice, potatoes, and special shahi spices in a heavy-bottomed pot.', image: DhakaiBiryaniImg },
  { id: 'n15', category: 'Non-Veg', name: 'Mutton Kebab', price: 270, description: 'Expertly spiced minced mutton skewers, flavored with fresh herbs and hand-ground spices, grilled until juicy and tender.', image: MuttonKebabImg },

  // --- DESSERT (15) ---
  { id: 'd1', category: 'Dessert', name: 'Barfi', price: 90, description: 'Traditional milk-based fudge topped with silver leaf and nuts.', image: BarfiImg },
  { id: 'd2', category: 'Dessert', name: 'Chocolate Brownie', price: 160, description: 'Dense, fudgy chocolate brownie topped with walnuts.', image: ChocolateBrownieImg },
  { id: 'd3', category: 'Dessert', name: 'Fruit Custard', price: 70, description: 'Creamy vanilla custard with a mix of fresh seasonal fruits.', image: FruitCustardImg },
  { id: 'd4', category: 'Dessert', name: 'Gajar Ka Halwa', price: 140, description: 'Grated carrots slow-cooked with milk, khoya, and dry fruits.', image: GajarHalwaImg },
  { id: 'd5', category: 'Dessert', name: 'Ghevar', price: 150, description: 'Traditional Rajasthani honeycomb dessert soaked in sugar syrup.', image: GhevarImg },
  { id: 'd6', category: 'Dessert', name: 'Gulab Jamun', price: 80, description: 'Deep-fried milk dumplings soaked in rose-flavored sugar syrup.', image: GulabJamunImg },
  { id: 'd7', category: 'Dessert', name: 'Halwa', price: 120, description: 'Rich and aromatic semolina dessert cooked with ghee and saffron.', image: HalwaImg },
  { id: 'd8', category: 'Dessert', name: 'Jalebi', price: 100, description: 'Crispy, pretzel-shaped dessert soaked in cardamom sugar syrup.', image: JalebiImg },
  { id: 'd9', category: 'Dessert', name: 'Kheer', price: 110, description: 'Creamy rice pudding flavored with cardamom and dry fruits.', image: KheerImg },
  { id: 'd10', category: 'Dessert', name: 'Kulfi Falooda', price: 110, description: 'Traditional Indian ice cream served with vermicelli and rose syrup.', image: KulfiFaloodaImg },
  { id: 'd11', category: 'Dessert', name: 'Mal Pua', price: 99, description: 'Traditional Indian pancakes soaked in sugar syrup and topped with rabri.', image: MalPuaImg },
  { id: 'd12', category: 'Dessert', name: 'Mango Sorbet', price: 90, description: 'Refreshing dairy-free frozen treat made with real mangoes.', image: MangoSorbetImg },
  { id: 'd13', category: 'Dessert', name: 'Moong Dal Halwa', price: 130, description: 'Rich dessert made from yellow lentils, ghee, and sugar.', image: MoongDalHalwaImg },
  { id: 'd14', category: 'Dessert', name: 'Rasgulla', price: 80, description: 'Soft and spongy milk balls soaked in light sugar syrup.', image: RasgullaImg },
  { id: 'd15', category: 'Dessert', name: 'Rasmalai', price: 120, description: 'Soft paneer balls in thickened, saffron-infused milk.', image: RasmalaiImg },
];

const getCombinedDishLibrary = () => {
  const customDishes = JSON.parse(localStorage.getItem('dish_library_custom') || '[]');
  return [...DISH_LIBRARY, ...customDishes];
};

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const { addNotification } = useNotification();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('details');
  const [viewingReceipt, setViewingReceipt] = useState(null);
  const [viewingDishes, setViewingDishes] = useState(null);

  // Selection & Customization State
  const [selectedMenus, setSelectedMenus] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('UPI / GPay');
  const [menuFilter, setMenuFilter] = useState('Veg');

  // Feedback State
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0); 
  const [feedbackType, setFeedbackType] = useState('Feedback');

  // Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('chat_history');
      return saved ? JSON.parse(saved) : [
        { role: 'ai', text: "Namaste! I'm your Catering Assistant. Tell me your event details (e.g., 'Birthday for 50 guests veg food') for a quick estimate!" }
      ];
    } catch (e) {
      return [{ role: 'ai', text: "Namaste! I'm your Catering Assistant. Tell me your event details for a quick estimate!" }];
    }
  });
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
    date: '2026-05-10',
    time: '12:00',
    guests: 10,
    venue: '',
    contact: ''
  });

  const [pricing, setPricing] = useState({ base: 0, tax: 0, service: 0, total: 0 });

  // Effects
  useEffect(() => {
    localStorage.setItem('user_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('chat_history', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const updatePricing = useCallback(() => {
    if (selectedMenus.length > 0) {
      const perPlateCost = selectedMenus.reduce((sum, item) => sum + item.price, 0);
      const base = perPlateCost * (Number(bookingForm.guests) || 0);
      const tax = base * TAX_RATE;
      const service = base * SERVICE_CHARGE_RATE;
      setPricing({ base, tax, service, total: base + tax + service });
    } else {
      setPricing({ base: 0, tax: 0, service: 0, total: 0 });
    }
  }, [selectedMenus, bookingForm.guests]);

  useEffect(() => { updatePricing(); }, [updatePricing]);

  // Handlers
  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = chatInput.toLowerCase();
    setChatMessages(prev => [...prev, { role: 'user', text: chatInput }]);
    setChatInput('');

    setTimeout(() => {
      let aiResponse = "";
      
      // Parse numbers from input
      const nums = userMsg.match(/\d+/g) ? userMsg.match(/\d+/g).map(Number) : [];
      
      // Attempt to identify guest count and budget
      // Usually, smaller number = guests, larger number = budget
      let guestCount = Number(bookingForm.guests) || 10;
      let budgetVal = null;
      let itemCount = 5; // Default to 5 items if budget/suggest is asked
      
      if (nums.length > 0) {
        const sortedNums = [...nums].sort((a,b) => b - a);
        if (sortedNums.length === 1) {
          if (sortedNums[0] > 1000) budgetVal = sortedNums[0];
          else if (userMsg.includes('item') || userMsg.includes('dish')) itemCount = sortedNums[0];
          else guestCount = sortedNums[0];
        } else if (sortedNums.length >= 2) {
          budgetVal = sortedNums[0]; // Largest is likely budget
          guestCount = sortedNums[1]; // Next is likely guests
          if (sortedNums.length >= 3) {
             itemCount = sortedNums[2]; // If 3 numbers, smallest might be items
          }
        }
      }

      // Check if user is asking for 5 items specifically
      if (userMsg.includes('5 item') || userMsg.includes('5 dish')) itemCount = 5;

      const isVeg = userMsg.includes('veg') && !userMsg.includes('non');
      const isNonVeg = userMsg.includes('non');
      const isBudget = userMsg.includes('budget') || budgetVal !== null;

      // Helper for calculation
      const calculateTotal = (price) => {
        const base = price * guestCount;
        return base + (base * TAX_RATE) + (base * SERVICE_CHARGE_RATE);
      };

      // 1. Specific Dish Search & Price Lookup
      const mentionedDishes = DISH_LIBRARY.filter(d => userMsg.includes(d.name.toLowerCase()));
      if (mentionedDishes.length > 0 && !isBudget) {
        aiResponse = `Here is the pricing for the requested items for **${guestCount} guests**:\n\n`;
        let grandTotal = 0;
        mentionedDishes.forEach(d => {
          const totalCost = calculateTotal(d.price);
          grandTotal += totalCost;
          aiResponse += `🍽️ **${d.name}**\n`;
          aiResponse += `   • Base Price: ₹${d.price} / plate\n`;
          aiResponse += `   • Total Cost (incl. 15% taxes): **₹${totalCost.toFixed(2)}**\n\n`;
        });
        if (mentionedDishes.length > 1) {
          aiResponse += `**Grand Total Bill:** ₹${grandTotal.toFixed(2)}`;
        }
        setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
        return;
      }

      // 2. Budget and Item Suggestion Logic
      if (isBudget && budgetVal) {
        const maxPerPlate = (budgetVal / guestCount) / (1 + TAX_RATE + SERVICE_CHARGE_RATE);
        
        // Find best combination of items within budget
        let availableDishes = [...DISH_LIBRARY];
        if (isVeg) availableDishes = availableDishes.filter(d => d.category === 'Veg' || d.category === 'Dessert');
        if (isNonVeg) availableDishes = availableDishes.filter(d => d.category === 'Non-Veg' || d.category === 'Dessert');
        
        // Sort from cheapest to most expensive to maximize items
        availableDishes.sort((a,b) => a.price - b.price);
        
        let suggestedMenu = [];
        let currentPerPlateSum = 0;
        
        // Try to pick exactly `itemCount` items
        for (let item of availableDishes) {
          if (suggestedMenu.length < itemCount && (currentPerPlateSum + item.price) <= maxPerPlate) {
            suggestedMenu.push(item);
            currentPerPlateSum += item.price;
          }
        }
        
        if (suggestedMenu.length === 0) {
          aiResponse = `⚠️ Your budget of ₹${budgetVal} for ${guestCount} guests is too low (approx. ₹${maxPerPlate.toFixed(0)}/plate available). Please increase your budget.`;
        } else {
          aiResponse = `✅ **Suggested Menu within Budget (₹${budgetVal} for ${guestCount} guests):**\n\n`;
          let totalBill = 0;
          
          suggestedMenu.forEach(item => {
            const itemTotal = calculateTotal(item.price);
            totalBill += itemTotal;
            aiResponse += `🍽️ **${item.name}**\n`;
            aiResponse += `   • ₹${item.price}/plate -> Total: ₹${itemTotal.toFixed(2)}\n\n`;
          });
          
          aiResponse += `🧾 **Total Estimated Bill:** ₹${totalBill.toFixed(2)}\n`;
          aiResponse += `*(Includes 5% Tax and 10% Service Charge)*`;
        }
        
        setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
        return;
      }

      // 3. Category Recommendations (No budget specified)
      if (isVeg || isNonVeg || userMsg.includes('suggest') || userMsg.includes('menu')) {
        const pref = isNonVeg ? 'Non-Veg' : isVeg ? 'Veg' : 'Mixed';
        let recommendations = [...DISH_LIBRARY];
        if (isVeg) recommendations = recommendations.filter(m => m.category === 'Veg');
        if (isNonVeg) recommendations = recommendations.filter(m => m.category === 'Non-Veg');
        
        // Pick top items
        recommendations = recommendations.slice(0, itemCount);
        
        aiResponse = `🌟 **Recommended ${pref} Menu for ${guestCount} Guests:**\n\n`;
        let totalBill = 0;
        
        recommendations.forEach(item => {
          const itemTotal = calculateTotal(item.price);
          totalBill += itemTotal;
          aiResponse += `🍽️ **${item.name}**\n`;
          aiResponse += `   • ₹${item.price}/plate -> Total: ₹${itemTotal.toFixed(2)}\n\n`;
        });
        
        aiResponse += `🧾 **Total Estimated Bill:** ₹${totalBill.toFixed(2)}\n`;
        aiResponse += `*(Includes 5% Tax and 10% Service Charge)*`;
        
        setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
        return;
      }
      
      if (userMsg.includes('clear')) {
        setChatMessages([{ role: 'ai', text: "Chat history cleared. How can I help you today?" }]);
        return;
      }

      // Fallback
      aiResponse = "I can help you plan your event! Try asking: \n\n" +
                   "• **'What is the price of Rasgulla?'**\n" +
                   "• **'Suggest 5 veg items for 50 guests in 20000 budget'**\n" +
                   "• **'Budget 15000 for 30 people'**\n" +
                   "• **'Menu for 100 guests'**";

      setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    }, 600);
  };

  const deleteChatMessage = (index) => {
    setChatMessages(prev => prev.filter((_, i) => i !== index));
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

  const handleDishToggle = (dish) => {
    setSelectedMenus(prev => {
      const isSelected = prev.find(item => item.id === dish.id);
      if (isSelected) {
        return prev.filter(item => item.id !== dish.id);
      } else {
        return [...prev, dish];
      }
    });
  };

  const processPayment = () => {
    if (selectedMenus.length === 0 || !bookingForm.catererName) {
      const missing = !bookingForm.catererName ? "caterer" : "at least one menu item";
      addNotification(`Incomplete selection. Please select ${missing} first.`);
      if (!bookingForm.catererName) setActiveTab('details');
      else setActiveTab('menu');
      return;
    }

    // Alert as requested by user
    alert("Paid");

    const finalBooking = {
      ...bookingForm,
      id: `BK-${Date.now()}`,
      items: selectedMenus.map(m => m.name).join(", "),
      pricingDetails: { ...pricing },
      paymentMethod,
      status: 'Confirmed',
      timestamp: `${bookingForm.date} at ${bookingForm.time}`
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
    if (!feedbackText.trim()) return addNotification(`Please write your ${feedbackType.toLowerCase()} first`, "warning");

    const newFeedback = {
      id: Date.now(),
      user: bookingForm.customer || user?.name || 'Priya Bingeker',
      email: user?.email || 'priya@example.com',
      rating: feedbackRating,
      comment: feedbackText,
      issue: feedbackText, // Consistent field for Admin
      type: feedbackType,
      role: "User",        // Added role
      status: "Open",
      date: new Date().toLocaleString()
    };

    // Unified Admin storage
    const allComplaints = JSON.parse(localStorage.getItem('all_complaints') || '[]');
    localStorage.setItem('all_complaints', JSON.stringify([newFeedback, ...allComplaints]));

    setFeedbackText("");
    setFeedbackRating(5);
    addNotification(`${feedbackType} submitted! Thank you.`, "success");
  };

  const closeReceiptAndRedirect = () => {
    setViewingReceipt(null);
    setActiveTab('history');
    setSelectedMenus([]);
    setBookingForm({
      customer: user?.name || 'Priya Bingeker',
      eventName: '',
      catererName: '',
      date: '2026-05-10',
      time: '12:00',
      guests: 10,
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
                <p><strong>Event:</strong> {viewingReceipt.eventName}</p>
                <p><strong>Address:</strong> {viewingReceipt.venue}</p>
                <p><strong>Guests:</strong> {viewingReceipt.guests}</p>
                <p><strong>Payment:</strong> {viewingReceipt.paymentMethod}</p>
              </div>

              <hr />

              <div className="invoice-pricing">
                <p>Items: <span style={{textAlign: 'right', maxWidth: '200px'}}>{viewingReceipt.items}</span></p>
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
            <img src={viewingDishes.image} alt={viewingDishes.name} style={{ width: '100%', borderRadius: '10px', marginBottom: '15px' }} />
            <p style={{ color: '#666', lineHeight: '1.6' }}>{viewingDishes.description}</p>
            <p style={{ marginTop: '15px', fontWeight: 'bold', color: '#2a9d8f' }}>Price: ₹{viewingDishes.price}/plate</p>
          </div>
        </div>
      )}

      <main className="dashboard-container">
        <header className="dashboard-header">
          <div className="welcome-text">
            <h2>Welcome, {user?.name || 'User'}! 👋</h2>
            <p>Ready to plan your next amazing event?</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </header>

        <div className="dashboard-tabs">
          <button className={activeTab === 'details' ? 'active-tab' : ''} onClick={() => setActiveTab('details')}>1. Event Details</button>
          <button className={activeTab === 'menu' ? 'active-tab' : ''} onClick={() => setActiveTab('menu')}>2. Menu Selection</button>
          <button className={activeTab === 'payment' ? 'active-tab' : ''} disabled={selectedMenus.length === 0} onClick={() => setActiveTab('payment')}>3. Payment</button>
          <button className={activeTab === 'history' ? 'active-tab' : ''} onClick={() => setActiveTab('history')}>History ({bookings.length})</button>
          <button className={activeTab === 'feedback' ? 'active-tab' : ''} onClick={() => setActiveTab('feedback')}>Feedback</button>
        </div>

        <section className="tab-panel">
          {activeTab === 'details' && (
            <div className="booking-form-container">
              <h3>Step 1: Event Information</h3>
              <h4 className="caterer-heading">Caterers</h4>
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
                    <label>Mobile Number</label>
                    <input type="tel" placeholder="10-digit number" value={bookingForm.contact} onChange={e => setBookingForm({...bookingForm, contact: e.target.value})} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label>Event Name</label>
                    <input placeholder="e.g. Birthday Party" value={bookingForm.eventName} onChange={e => setBookingForm({...bookingForm, eventName: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Number of Guests</label>
                    <input type="number" value={bookingForm.guests} onChange={e => setBookingForm({...bookingForm, guests: e.target.value})} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group">
                    <label>Event Date</label>
                    <input type="date" value={bookingForm.date} onChange={e => setBookingForm({...bookingForm, date: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Event Time</label>
                    <input type="time" value={bookingForm.time} onChange={e => setBookingForm({...bookingForm, time: e.target.value})} />
                  </div>
                </div>

                <div className="form-row" style={{ gridTemplateColumns: '1fr' }}>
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
              <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <div className="filter-group" style={{ 
                  display: 'flex', 
                  gap: '15px', 
                  background: '#fff', 
                  padding: '12px 30px', 
                  borderRadius: '50px', 
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  width: '100%',
                  maxWidth: '500px',
                  justifyContent: 'space-between'
                }}>
                  {['Veg', 'Non-Veg', 'Dessert'].map(f => (
                    <button 
                      key={f} 
                      onClick={() => setMenuFilter(f)}
                      style={{
                        padding: '10px 24px',
                        borderRadius: '30px',
                        border: 'none',
                        background: menuFilter === f ? '#2a9d8f' : 'transparent',
                        color: menuFilter === f ? '#fff' : '#475569',
                        cursor: 'pointer',
                        fontWeight: '700',
                        fontSize: '15px',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="menu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
                {getCombinedDishLibrary().filter(m => m.category === menuFilter).map(m => {
                  const isSelected = selectedMenus.some(item => item.id === m.id);
                  return (
                  <div key={m.id} className={`menu-card ${isSelected ? 'selected-menu' : ''}`} style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', transition: 'transform 0.3s ease', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', border: isSelected ? '2px solid #2a9d8f' : 'none' }}>
                    <div style={{ height: '200px', overflow: 'hidden' }}>
                      <img src={m.image} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ padding: '20px' }}>
                      <div className="category-tag" style={{
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        background: m.category === 'Veg' ? '#f0fdf4' : m.category === 'Non-Veg' ? '#fef2f2' : '#fefce8',
                        color: m.category === 'Veg' ? '#166534' : m.category === 'Non-Veg' ? '#991b1b' : '#854d0e',
                        padding: '4px 12px',
                        borderRadius: '6px',
                        display: 'inline-block',
                        marginBottom: '12px',
                        fontWeight: 'bold'
                      }}>{m.category}</div>
                      <h4 style={{ fontSize: '18px', margin: '0 0 10px 0', color: '#1e293b' }}>{m.name}</h4>
                      <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 15px 0', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.description}</p>
                      <p className="menu-price" style={{ fontSize: '20px', fontWeight: '800', color: '#2a9d8f' }}>₹{m.price}/plate</p>
                      <div className="menu-card-actions" style={{display: 'flex', gap: '12px', marginTop: '15px'}}>
                        <button className="items-btn" onClick={() => setViewingDishes(m)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569', fontWeight: 'bold', cursor: 'pointer' }}>View Info</button>
                        <button className="select-btn" onClick={() => handleDishToggle(m)} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: 'none', background: isSelected ? '#1e293b' : '#2a9d8f', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
                          {isSelected ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    </div>
                  </div>
                ); })}
              </div>
              
              {selectedMenus.length > 0 && (
                <div className="sticky-summary-bar">
                  <span>Selected: <strong>{selectedMenus.length} items</strong> | Total: ₹{pricing.total.toFixed(0)}</span>
                  <button onClick={() => setActiveTab('payment')} className="continue-payment-btn">Proceed to Payment</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payment' && (
            <div className="payment-section">
                <h3>Payment & Checkout</h3>
                <div className="payment-details-card">
                   <p>Selected Items: <strong>{selectedMenus.map(m => m.name).join(", ")}</strong></p>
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
              <div className="feedback-form-card" style={{ background: '#fff', padding: '30px', borderRadius: '15px', border: '1px solid #e2e8f0', marginBottom: '40px' }}>
                <h3>Share Your Experience</h3>
                <form onSubmit={handleFeedbackSubmit} className="feedback-form">
                  
                  <div className="input-group" style={{ marginBottom: '20px', display: 'flex', gap: '20px' }}>
                    <label style={{ cursor: 'pointer', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input type="radio" name="fbType" value="Feedback" checked={feedbackType === 'Feedback'} onChange={() => setFeedbackType('Feedback')} /> ✨ Positive Feedback
                    </label>
                    <label style={{ cursor: 'pointer', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input type="radio" name="fbType" value="Complaint" checked={feedbackType === 'Complaint'} onChange={() => setFeedbackType('Complaint')} /> ⚠️ Complaint
                    </label>
                  </div>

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
                    </div>
                  </div>

                  <div className="input-group">
                    <label>{feedbackType === 'Feedback' ? 'What did you like?' : 'Describe your issue'}</label>
                    <textarea 
                      rows="5" 
                      placeholder="Your message to the Admin team..."
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      style={{ padding: '15px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '15px' }}
                    ></textarea>
                  </div>
                  <button type="submit" className="continue-btn" style={{ background: feedbackType === 'Feedback' ? '#2a9d8f' : '#e63946' }}>
                    Submit {feedbackType}
                  </button>
                </form>
              </div>

              <div className="feedback-history" style={{ background: '#f8fafc', padding: '30px', borderRadius: '15px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ color: '#1e293b' }}>Your Feedback History</h3>
                <div style={{ display: 'grid', gap: '15px' }}>
                  {JSON.parse(localStorage.getItem('all_complaints') || '[]')
                    .filter(c => c.user === user?.name || c.email === user?.email)
                    .map(c => (
                      <div key={c.id} style={{ padding: '15px', background: '#fff', borderRadius: '10px', border: '1px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                            <span style={{ fontSize: '10px', fontWeight: '900', padding: '2px 8px', borderRadius: '4px', background: c.type === 'Feedback' ? '#dcfce7' : '#fee2e2', color: c.type === 'Feedback' ? '#166534' : '#991b1b' }}>
                              {c.type?.toUpperCase()}
                            </span>
                            <span style={{ fontSize: '12px', color: '#94a3b8' }}>{c.date}</span>
                          </div>
                          <p style={{ margin: 0, fontWeight: '500', color: '#334155' }}>{c.issue || c.comment}</p>
                        </div>
                        <button 
                          onClick={() => {
                            const all = JSON.parse(localStorage.getItem('all_complaints') || '[]');
                            const filtered = all.filter(item => item.id !== c.id);
                            localStorage.setItem('all_complaints', JSON.stringify(filtered));
                            setFeedbackText(feedbackText + ' '); // Toggle state to refresh
                            setTimeout(() => setFeedbackText(feedbackText), 10);
                            addNotification("Record deleted", "info");
                          }}
                          style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    ))}
                  {JSON.parse(localStorage.getItem('all_complaints') || '[]').filter(c => c.user === user?.name || c.email === user?.email).length === 0 && <p style={{ textAlign: 'center', color: '#94a3b8' }}>You haven't submitted any feedback yet.</p>}
                </div>
              </div>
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
                <div key={i} className={`chat-bubble ${msg.role}`} style={{position: 'relative', whiteSpace: 'pre-wrap'}}>
                  {msg.text}
                  <button 
                    onClick={() => deleteChatMessage(i)} 
                    style={{
                      position: 'absolute',
                      right: '-5px',
                      top: '-5px',
                      background: '#ff4d4d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '50%',
                      width: '18px',
                      height: '18px',
                      fontSize: '10px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                      zIndex: 1
                    }}
                  >
                    ×
                  </button>
                </div>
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