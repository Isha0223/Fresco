import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, LogOut } from 'lucide-react'; // Removed UserPlus to fix ESLint warning
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Logo Section */}
        <div className="nav-logo-wrapper">
          <Link to="/" className="nav-logo" onClick={() => setMobileMenuOpen(false)}>
            Fresco<span className="ai-brand">AI</span>
          </Link>
        </div>

        {/* Mobile Toggle Button */}
        <button 
          className="nav-toggle" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`bar ${mobileMenuOpen ? 'active' : ''}`}></span>
          <span className={`bar ${mobileMenuOpen ? 'active' : ''}`}></span>
          <span className={`bar ${mobileMenuOpen ? 'active' : ''}`}></span>
        </button>

        {/* Menu Items */}
        <ul className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <li className="nav-item">
            <Link to="/" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Home</Link>
          </li>
          <li className="nav-item">
            <Link to="/start" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Start</Link>
          </li>
          <li className="nav-item">
            <Link to="/find-food" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Find Food</Link>
          </li>
          <li className="nav-item">
            <Link to="/about" className="nav-link" onClick={() => setMobileMenuOpen(false)}>About</Link>
          </li>
          <li className="nav-item">
            <Link to="/contact" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
          </li>
          
          {!isAuthenticated && (
            <div className="nav-auth-group">
              <li className="nav-item">
                <Link 
                  to="/login" 
                  state={{ initialState: "login" }}
                  className="auth-button login-button" 
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <LogIn size={18} /> Login
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  to="/login" 
                  state={{ initialState: "signup" }}
                  className="auth-button signup-button" 
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Get Started
                </Link>
              </li>
            </div>
          )}

          {isAuthenticated && (
            <li className="nav-item">
              <button 
                onClick={handleLogout}
                className="auth-button logout-button" 
              >
                <LogOut size={18} /> Logout
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;