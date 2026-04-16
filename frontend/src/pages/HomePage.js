import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, Heart, Truck, ShieldCheck, 
  Globe, CheckCircle, Leaf 
} from "lucide-react";
import "./HomePage.css"; 

const HomePage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const aboutRef = useRef(null);

  const scrollToAbout = (e) => {
    e.preventDefault();
    setIsMenuOpen(false);
    if (aboutRef.current) {
      aboutRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="homepage-container">
      {/* --- NAVBAR --- */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <Link to="/" className="logo-link">
              <Leaf className="logo-icon" size={28} />
              <h1 className="logo-text">Fresco<span className="ai-tag">AI</span></h1>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="nav-menu">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/donate" className="nav-link">Start</Link>
            <Link to="/find" className="nav-link">Find Food</Link>
            <a href="#about" onClick={scrollToAbout} className="nav-link">About</a> 
            <Link to="/contact" className="nav-link">Contact</Link>
          </div>

          {/* Auth Section */}
          <div className="nav-auth">
            <div className="auth-desktop">
              <Link to="/login" className="login-link">Login</Link>
              
              {/* --- CRITICAL UPDATE: Pass state to target page --- */}
              <Link 
                to="/login" 
                state={{ initialState: "signup" }} 
                className="btn-signup"
              >
                Get Started
              </Link>
            </div>
            
            <button 
              className="nav-toggle" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle navigation"
            >
              <div className={`hamburger ${isMenuOpen ? 'open' : ''}`}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
          <div className="mobile-menu">
            <Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <Link to="/donate" onClick={() => setIsMenuOpen(false)}>Start</Link>
            <a href="#about" onClick={scrollToAbout}>About</a>
            <button to="/login" onClick={() => setIsMenuOpen(false)}>Login</button>
            
            {/* --- CRITICAL UPDATE: Mobile Sign Up state --- */}
            <Link 
              to="/login" 
              state={{ initialState: "signup" }} 
              className="mobile-signup" 
              onClick={() => setIsMenuOpen(false)}
            >
              Sign Up
            </Link>
          </div>
        )}
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="announcement-badge">
              <span className="badge-new">New</span>
              <span className="badge-msg">AI Real-time tracking now live</span>
            </div>
            <h1 className="hero-title">
              Redefining <span className="highlight">Surplus</span> <br />
              for a Greener Tomorrow
            </h1>
            <p className="hero-description">
              FrescoAI bridges the gap between excess catering and food insecurity. Our intelligent logistics 
              platform automates redistribution, ensuring safety and efficiency at every step.
            </p>
            
            <div className="hero-btns">
              {/* --- CRITICAL UPDATE: Hero Primary Button state --- */}
              <Link 
                to="/login" 
                state={{ initialState: "signup" }} 
                className="btn-primary"
              >
                Get Started <ArrowRight size={18} />
              </Link>
              <button onClick={scrollToAbout} className="btn-text-link">
                Learn how it works
              </button>
            </div>

            <div className="trust-badges">
              <p>Trusted by leading organizations</p>
              <div className="badge-icons">
                <ShieldCheck size={20} /> Verified NGOs 
                <span className="separator">|</span>
                <CheckCircle size={20} /> Food Safety Certified
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-wrapper">
              <img 
                src="https://img.freepik.com/free-vector/logistics-innovative-technology-abstract-concept-vector-illustration-smart-logistics-delivery-optimization-autonomous-vehicle-supply-chain-iot-warehouse-management-abstract-metaphor_335657-2895.jpg" 
                alt="Tech Logistics Illustration" 
                className="main-hero-img"
              />
              <div className="floating-stats-overlay">
                <Truck size={20} className="pulse-icon" />
                <span>3.2 Tons redistributed today</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section className="about-section" id="about" ref={aboutRef}>
        <div className="section-container">
          <div className="about-layout">
            <div className="about-text-content">
              <span className="section-subtitle">About FrescoAI</span>
              <h2 className="section-heading">Intelligence Meets Compassion</h2>
              <p className="about-paragraph">
                Born from a vision to eliminate preventable waste, FrescoAI is a full-stack 
                ecosystem designed for <strong>hotels, event managers, and corporate cafeterias</strong>. 
                When events end, our AI instantly calculates surplus volume and matches it with 
                local NGOs based on capacity and dietary requirements.
              </p>
              <ul className="feature-list">
                <li><CheckCircle size={18} className="text-accent" /> <strong>AI Dispatch:</strong> Optimal route mapping for perishable items.</li>
                <li><CheckCircle size={18} className="text-accent" /> <strong>Safety First:</strong> Temperature and handling logs for every donation.</li>
                <li><CheckCircle size={18} className="text-accent" /> <strong>Impact Tracking:</strong> Real-time CO2 and meal-count dashboards.</li>
              </ul>
            </div>
            <div className="about-stats-grid">
              <div className="about-card blue">
                <Globe size={32} />
                <h3>Global Vision</h3>
                <p>Scaling solutions for a circular food economy and zero-waste cities.</p>
              </div>
              <div className="about-card green">
                <Heart size={32} />
                <h3>Community</h3>
                <p>Connecting 2,000+ local kitchens to neighbors in need every day.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="nav-logo">
                <Leaf className="logo-icon" size={24} />
                <h1 className="logo-text">Fresco<span className="ai-tag">AI</span></h1>
              </div>
              <p>Scaling social impact through technology and automated logistics.</p>
            </div>
            <div className="footer-links">
              <div className="footer-col">
                <h4>Platform</h4>
                <Link to="/donate">Donate</Link>
                <Link to="/find">Find Food</Link>
                <Link to="/impact">Impact</Link>
              </div>
              <div className="footer-col">
                <h4>Support</h4>
                <a href="#about" onClick={scrollToAbout}>About Us</a>
                <Link to="/contact">Contact</Link>
                <Link to="/privacy">Privacy</Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <div className="footer-divider"></div>
            <p>© 2026 Fresco AI Project. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;