# 🚀 FRESCO - How to Run

## Step-by-Step Instructions

### 1️⃣ Navigate to Project
```bash
cd Desktop/fresco/frontend
```

### 2️⃣ Install Dependencies
```bash
npm install
```
This will install all required packages:
- React 18.2
- React Router 6.11
- Axios
- React Scripts

### 3️⃣ Start Development Server
```bash
npm start
```

### 4️⃣ Open in Browser
- Automatically opens at `http://localhost:3000`
- Or manually navigate to that URL in Chrome

---

## 🎯 Testing the Application

### Home Page (No Login Required)
- URL: `http://localhost:3000/`
- Shows hero section, how it works, impact stats, testimonials
- AI chatbot available (💬 button)
- Get Started button directs to login

### Login/Signup Page
- Click "Get Started" from home page
- Toggle between Login and Signup tabs
- Test with any role (User, Caterer, NGO, Volunteer, Admin)
- After signup, redirects to dashboard

### Test Accounts (Any Credentials Work)
- Email: `test@example.com` | Password: `password123` | Role: Caterer
- Email: `user@test.com` | Password: `password123` | Role: User
- Email: `ngo@test.com` | Password: `password123` | Role: NGO
- Email: `volunteer@test.com` | Password: `password123` | Role: Volunteer
- Email: `admin@test.com` | Password: `password123` | Role: Admin

---

## 📊 Dashboard Features by Role

### After Login, Each Role Has:

#### 👨‍🍳 Caterer Dashboard
- Add food listings
- View active donations
- Waste analytics with AI predictions
- Statistics: active listings, pickups, food saved, CO2 reduced

#### 🙋‍♂️ User Dashboard
- Donate leftover food
- Request available food
- View donation history
- AI suggestions for reducing waste

#### 🏢 NGO Dashboard
- View nearby available food
- Accept/Reject food requests
- Manage pickup schedule
- Distribution logs

#### 🚚 Volunteer Dashboard
- View assigned tasks
- Live navigation feature
- Track completed tasks
- Earnings and rewards

#### ⚙️ Admin Dashboard
- Manage users
- Approve/Reject NGOs and Caterers
- Fraud detection monitoring
- Platform analytics and reports

---

## 🗺️ Map & Analytics Pages

### Live Map (`/map`)
- Real-time food availability
- NGO locations
- Filter by food or NGO
- Click locations for details

### Analytics (`/analytics`)
- Platform metrics and charts
- Food waste trends
- AI insights and predictions
- Environmental impact
- Export reports

---

## 🤖 AI Chatbot

Available on all pages (bottom right corner):
- Click 💬 button to open
- Ask about donating food
- Get NGO information
- Waste reduction tips
- Smart suggestions

---

## 🔄 Navigation Features

### Main Navbar (When Logged In)
- Dashboard link changes per role
- Map access
- Analytics access
- User info display
- Logout button

### Mobile Responsive
- Hamburger menu on small screens
- All features work on mobile
- Touch-friendly buttons

---

## 📝 Forms Tested

### Food Donation Form (Caterer)
- Add food type
- Enter quantity with units (kg, grams, pieces, liters)
- Set expiry time (1-24 hours)
- Pickup location

### Signup Form
- Name, email, phone
- Role selection
- Optional verification upload for NGO/Caterer
- Email validation
- Password requirements

---

## 🎨 UI Features

✅ Responsive design
✅ Dark/Light elements
✅ Smooth animations
✅ Loading states
✅ Error handling
✅ Form validation
✅ Hover effects
✅ Mobile menu
✅ Statistics cards
✅ Analytics charts (placeholder)
✅ Tables with data
✅ Maps (placeholder)

---

## 🔐 Authentication

- Client-side authentication using React Context
- localStorage persistence
- Protected routes redirect to login
- Form validation
- Error handling

**Remember**: This is demo mode with mock authentication. 
For production, connect to a backend API with real authentication.

---

## 🐛 Common Issues & Solutions

### Issue: "npm: command not found"
**Solution**: Install Node.js from nodejs.org

### Issue: Port 3000 already in use
**Solution**: 
```bash
npm start -- --port 3001
```

### Issue: Dependencies not installing
**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: Hot reload not working
**Solution**: Restart the dev server or clear browser cache

### Issue: Blank page
**Solution**: Check browser console (F12) for errors

---

## 📱 Testing on Mobile

1. Open DevTools (F12)
2. Click device icon (toggle device toolbar)
3. Select mobile device
4. Refresh page
5. Test all features

---

## ✨ Key Project URLs After Login

- Caterer Dashboard: `http://localhost:3000/dashboard/caterer`
- User Dashboard: `http://localhost:3000/dashboard/user`
- NGO Dashboard: `http://localhost:3000/dashboard/ngo`
- Volunteer Dashboard: `http://localhost:3000/dashboard/volunteer`
- Admin Dashboard: `http://localhost:3000/dashboard/admin`
- Live Map: `http://localhost:3000/map`
- Analytics: `http://localhost:3000/analytics`

---

## 🎯 What's Included

✅ Full React App with Routing
✅ 5 Role-Based Dashboards
✅ Home Page with Landing Design
✅ Login/Signup System
✅ Live Map Page
✅ Analytics Dashboard
✅ AI Chatbot
✅ Responsive CSS
✅ Form Validation
✅ Mock Data
✅ Protected Routes
✅ Context API State Management

---

## 🚀 Next Steps (Backend Integration)

1. Create Express/Node backend
2. Setup database (MongoDB/PostgreSQL)
3. Create API endpoints for:
   - User registration/login
   - Food listings
   - NGO approvals
   - Payment processing
4. Replace mock data with API calls
5. Implement real authentication
6. Deploy database

---

## 📞 Support Resources

- React Docs: https://react.dev
- React Router: https://reactrouter.com
- CSS Guide: https://developer.mozilla.org/en-US/docs/Web/CSS

---

**Happy Coding! 🎉**

Reduce food waste, support communities, and build a sustainable future! 🌍❤️
