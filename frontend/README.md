# Fresco - AI-Powered Food Waste Reduction Platform

A comprehensive React-based web application that connects caterers, restaurants, households, and NGOs to reduce food waste and support communities in need.

## 🌟 Features

### User Roles
1. **👨‍🍳 Caterer/Restaurant**: Manage surplus food, AI waste predictions, analytics
2. **🙋‍♂️ Individual User**: Donate leftover food, request available food, track donations
3. **🏢 NGO/Charity**: Coordinate pickups, manage distribution, volunteer coordination
4. **🚚 Volunteer/Delivery**: Manage tasks, live navigation, earnings tracking
5. **⚙️ Admin**: User management, fraud detection, platform analytics

### Pages
- **Home Page**: Hero section, how it works, impact stats, testimonials
- **Login/Signup**: Role-based registration with verification
- **Role-Specific Dashboards**: Customized features for each role
- **Live Map**: Real-time food availability and NGO locations
- **Analytics**: Comprehensive platform metrics and insights
- **AI Chatbot**: Intelligent assistant for user support

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Navigate to the frontend folder**:
   ```bash
   cd fresco/frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Open in browser**:
   - The app will automatically open at `http://localhost:3000`
   - If not, manually navigate to this URL

## 📁 Project Structure

```
fresco/frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   ├── Navbar.css
│   │   ├── Footer.js
│   │   ├── Footer.css
│   │   ├── Chatbot.js
│   │   └── Chatbot.css
│   ├── context/
│   │   └── AuthContext.js
│   ├── pages/
│   │   ├── HomePage.js
│   │   ├── HomePage.css
│   │   ├── LoginSignupPage.js
│   │   ├── LoginSignupPage.css
│   │   ├── LiveMapPage.js
│   │   ├── LiveMapPage.css
│   │   ├── AnalyticsPage.js
│   │   ├── AnalyticsPage.css
│   │   └── dashboards/
│   │       ├── CatererDashboard.js
│   │       ├── NGODashboard.js
│   │       ├── UserDashboard.js
│   │       ├── VolunteerDashboard.js
│   │       ├── AdminDashboard.js
│   │       └── Dashboard.css
│   ├── styles/
│   │   └── globals.css
│   ├── App.js
│   └── index.js
├── package.json
├── .gitignore
└── README.md
```

## 🔐 Authentication

### Test Credentials

You can use any email and password (minimum 6 characters) to test the platform.

**Example logins:**
- Email: `caterer@test.com` | Password: `password` | Role: Caterer
- Email: `user@test.com` | Password: `password` | Role: User
- Email: `ngo@test.com` | Password: `password` | Role: NGO
- Email: `volunteer@test.com` | Password: `password` | Role: Volunteer
- Email: `admin@test.com` | Password: `password` | Role: Admin

**Note**: This is a demo with mock authentication. In production, integrate with a backend API.

## 🎯 User Flows

### Caterer Flow
1. Sign up as Caterer
2. Go to Dashboard → Add Food Listing
3. View Active Donations and Analytics
4. Use AI Waste Prediction features
5. Track food savings and CO2 impact

### Individual User Flow
1. Sign up as Individual User
2. Go to Dashboard → Donate Food
3. View available food requests nearby
4. Manage donation history
5. Get AI waste reduction suggestions

### NGO Flow
1. Sign up as NGO (requires verification)
2. View Nearby Food on map
3. Accept/Reject food requests
4. Schedule pickups
5. Track distribution and impact

### Volunteer Flow
1. Sign up as Volunteer
2. View Assigned Tasks
3. Use Live Navigation
4. Complete tasks and track earnings
5. View performance metrics

### Admin Flow
1. Sign in as Admin
2. Manage user approvals
3. Monitor fraud detection
4. View platform analytics
5. Generate reports

## 🤖 AI Features

### Smart Notifications
- Alerts when food is about to expire
- NGO notifications when nearby food available
- Personalized waste reduction suggestions

### Waste Prediction
- Analyze historical waste patterns
- Predict peak waste times and quantities
- Recommend portion optimization

### Route Optimization
- Efficient pickup routes for volunteers
- Multi-waypoint navigation
- Fuel and time optimization

### Analytics & Insights
- Waste trend analysis
- Geographic distribution patterns
- Financial impact metrics
- Environmental benefits

## 💬 Chatbot Features

The AI chatbot provides:
- Instant help on platform features
- Donation and request guidance
- NGO information
- Waste reduction tips
- Smart recommendations

## 🎨 Styling

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Color Theme**: Green primary, Blue secondary
- **Components**: Reusable, modular CSS
- **Icons**: Unicode emojis throughout

## 🔄 State Management

Uses React Context API for:
- Authentication state
- User session management
- Global app state

## 🌐 Responsive Breakpoints

- Desktop: > 1024px
- Tablet: 768px - 1024px
- Mobile: < 768px

## 📝 Important Notes

1. **Mock Data**: All current data is mock/placeholder
2. **Backend Integration**: Connect to backend API for persistence
3. **Authentication**: Implement real authentication (JWT, OAuth)
4. **Payments**: Integrate payment gateway if needed
5. **Maps**: Integrate Google Maps or similar service

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- Any Node.js hosting

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🐛 Troubleshooting

### Port 3000 already in use
```bash
npm start -- --port 3001
```

### Clear cache and reinstall
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

### Hot reload not working
Check if `watchman` is installed on macOS

## 📚 Documentation

- Component documentation in comments
- CSS variables in `globals.css`
- API endpoint examples in comments

## 🤝 Contributing

1. Create feature branches
2. Follow component structure
3. Add CSS alongside components
4. Test responsive design
5. Update documentation

## 📄 License

This project is open source and available under the MIT License.

## 📧 Support

For issues, questions, or feedback:
- Open an issue on GitHub
- Contact: support@fresco.com

## 🎉 Features to Add

- Real map integration
- Backend API
- Payment processing
- Email notifications
- SMS notifications
- Mobile app
- Advanced reporting
- Machine learning models
- Blockchain for verification

---

**Made with ❤️ to reduce food waste and support communities**
