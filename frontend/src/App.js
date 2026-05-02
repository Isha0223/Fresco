import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { NotificationProvider } from './context/NotificationContext'; 

import HomePage from './pages/HomePage';
import LoginSignupPage from './pages/LoginSignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import UserDashboard from './pages/dashboards/UserDashboard';
import NGODashboard from './pages/dashboards/NGODashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import LiveMapPage from './pages/LiveMapPage';
import AnalyticsPage from './pages/AnalyticsPage';
import NotificationToast from './components/NotificationToast';

// ---------------- PROTECTED ROUTE ----------------
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="loading-container">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// ---------------- ROUTES ----------------
function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginSignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* PROTECTED PAGES - Only for Authenticated Users */}
      <Route
        path="/about"
        element={
          <ProtectedRoute>
            <AboutPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contact"
        element={
          <ProtectedRoute>
            <ContactPage />
          </ProtectedRoute>
        }
      />

      {/* DASHBOARDS */}
      <Route
        path="/dashboard/caterer"
        element={
          <ProtectedRoute>
            <UserDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard/ngo"
        element={
          <ProtectedRoute>
            <NGODashboard />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/dashboard/admin"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* OTHER PAGES */}
      <Route
        path="/map"
        element={
          <ProtectedRoute>
            <LiveMapPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        }
      />

      {/* DEFAULT REDIRECT */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ---------------- MAIN APP ----------------
function App() {
  return (
    <AuthProvider>
      <NotificationProvider> 
        <BookingProvider>
          <NotificationToast />
          <AppContent />
        </BookingProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;