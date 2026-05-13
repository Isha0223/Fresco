import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Globe, CheckCircle, Leaf } from "lucide-react";

// 1. IMPORT LOCAL ASSETS
import homeImg1 from "../assets/images/homepage1.jpg";
import homeImg2 from "../assets/images/homepage2.jpg";

// Swiper imports
import { Swiper, SwiperSlide } from 'swiper/react';
// Navigation and Pagination included; Autoplay removed for manual control
import { Navigation, EffectFade, Pagination } from 'swiper/modules';

// Swiper CSS
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import 'swiper/css/navigation'; 

// Bootstrap & CSS
import 'bootstrap/dist/css/bootstrap.min.css';
import "./HomePage.css"; 

const HomePage = () => {
  // Refs for smooth scrolling
  const startRef = useRef(null);
  const findFoodRef = useRef(null);
  const aboutRef = useRef(null);
  const contactRef = useRef(null);

  // Generic scroll handler
  const scrollToSection = (e, ref) => {
    e.preventDefault();
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const fallbackImage = "https://placehold.co/1920x1080/28a745/ffffff?text=FrescoAI+Food+Redistribution";

  // 2. UPDATED IMAGE ARRAY (First two local images only)
  const carouselImages = [homeImg1, homeImg2];

  return (
    <div className="homepage-container container-fluid p-0">
      {/* --- NAVBAR --- */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white sticky-top shadow-sm px-4">
        <div className="container">
          <Link to="/" className="navbar-brand d-flex align-items-center">
            <Leaf className="text-success me-2" size={28} />
            <h1 className="m-0 h4 fw-bold text-dark">Fresco<span className="text-success">AI</span></h1>
          </Link>

          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center">
              <li className="nav-item"><Link to="/" className="nav-link px-3 text-dark">Home</Link></li>
              <li className="nav-item"><a href="#start" onClick={(e) => scrollToSection(e, startRef)} className="nav-link px-3 text-dark">Start</a></li>
              <li className="nav-item"><a href="#find" onClick={(e) => scrollToSection(e, findFoodRef)} className="nav-link px-3 text-dark">Find Food</a></li>
              <li className="nav-item"><a href="#about" onClick={(e) => scrollToSection(e, aboutRef)} className="nav-link px-3 text-dark">About</a></li>
              <li className="nav-item"><a href="#contact" onClick={(e) => scrollToSection(e, contactRef)} className="nav-link px-3 text-dark">Contact</a></li>
              <li className="nav-item ms-lg-3">
                <Link to="/login" className="btn btn-outline-success rounded-pill px-4 me-2">Login</Link>
              </li>
              <li className="nav-item">
                <Link to="/login" state={{ initialState: "signup" }} className="btn btn-success rounded-pill px-4">Get Started</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* --- HERO CAROUSEL (Associated with "Start") --- */}
      <section id="start" ref={startRef} className="hero-carousel-wrapper position-relative" style={{ height: '85vh', overflow: 'hidden' }}>
        <Swiper
          modules={[Navigation, EffectFade, Pagination]}
          effect={'fade'}
          navigation={true} 
          pagination={{ clickable: true }}
          loop={true}
          className="hero-swiper h-100"
          style={{
            "--swiper-navigation-color": "#fff",
            "--swiper-pagination-color": "#28a745",
          }}
        >
          {carouselImages.map((img, index) => (
            <SwiperSlide key={index} className="h-100">
              <div className="position-relative h-100 w-100">
                <img 
                  src={img} 
                  alt={`Slide ${index}`} 
                  className="w-100 h-100" 
                  style={{ 
                    objectFit: 'cover', 
                    display: 'block',
                    filter: 'blur(3px) brightness(0.6)' 
                  }} 
                  onError={(e) => { 
                    e.target.onerror = null; 
                    e.target.src = fallbackImage; 
                  }}
                />
                
                <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center" style={{ background: 'rgba(0,0,0,0.2)' }}>
                  <div className="container text-white px-4" style={{ zIndex: 10 }}>
                    <div className="badge bg-success mb-3 p-2 px-3 rounded-pill">New: AI Real-time tracking live</div>
                    <h1 className="display-3 fw-bold mb-3" style={{ textShadow: '2px 2px 10px rgba(0,0,0,0.5)' }}>
                      Redefining <span className="text-success">Surplus</span> <br /> for a Greener Tomorrow
                    </h1>
                    <p className="lead mb-4 col-lg-7 fw-normal">FrescoAI bridges the gap between excess catering and food insecurity. Our intelligent logistics platform automates redistribution, ensuring safety and efficiency.</p>
                    <div className="d-flex gap-3">
                      <Link to="/login" state={{ initialState: "signup" }} className="btn btn-success btn-lg px-5 rounded-pill">Get Started <ArrowRight className="ms-2" size={18} /></Link>
                      <Link to="/login" className="btn btn-light btn-lg px-5 rounded-pill">Dashboard</Link>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section className="about-section py-5 bg-light" id="about" ref={aboutRef}>
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <span className="text-success fw-bold text-uppercase small">About FrescoAI</span>
              <h2 className="display-5 fw-bold my-3">Intelligence Meets Compassion</h2>
              <p className="text-muted fs-5">Born from a vision to eliminate waste, FrescoAI is a full-stack ecosystem designed for <strong>hotels and corporate cafeterias</strong>.</p>
              <ul className="list-unstyled mt-4">
                <li className="mb-3 d-flex align-items-center"><CheckCircle className="text-success me-3" size={24} /> <span><strong>AI Dispatch:</strong> Optimal route mapping.</span></li>
                <li className="mb-3 d-flex align-items-center"><CheckCircle className="text-success me-3" size={24} /> <span><strong>Safety First:</strong> Temperature logs for every donation.</span></li>
              </ul>
            </div>
            <div className="col-lg-6">
              <div className="row g-4">
                <div className="col-md-6"><div className="card border-0 shadow-sm p-4 h-100 bg-white"><Globe className="text-primary mb-3" size={40} /><h4 className="fw-bold">Global</h4><p className="text-muted small">Scaling solutions for zero-waste cities.</p></div></div>
                <div className="col-md-6"><div className="card border-0 shadow-sm p-4 h-100 bg-white"><Heart className="text-danger mb-3" size={40} /><h4 className="fw-bold">Impact</h4><p className="text-muted small">Connecting local kitchens to neighbors in need.</p></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FIND FOOD SECTION (Placeholder for scrolling) --- */}
      <section id="find" ref={findFoodRef} className="py-5 bg-white text-center">
        <div className="container py-5">
          <h2 className="fw-bold">Find Food Near You</h2>
          <p className="text-muted">Locate surplus food donations in real-time using our AI-driven map.</p>
          <Link to="/find" className="btn btn-success rounded-pill px-4">Open Map</Link>
        </div>
      </section>

      {/* --- FOOTER (Associated with "Contact") --- */}
      <footer id="contact" ref={contactRef} className="footer bg-dark text-white py-5">
        <div className="container">
          <div className="row gy-4">
            <div className="col-lg-5">
              <div className="d-flex align-items-center mb-3">
                <Leaf className="text-success me-2" size={24} />
                <h3 className="m-0 h4 fw-bold">Fresco<span className="text-success">AI</span></h3>
              </div>
              <p className="text-secondary small">Automating logistics to ensure no meal goes to waste.</p>
              <p className="text-secondary small">Contact us: info@frescoai.com</p>
            </div>
            <div className="col-6 col-lg-3">
              <h5 className="fw-bold mb-3 small">Platform</h5>
              <ul className="list-unstyled">
                <li><Link to="/donate" className="text-secondary text-decoration-none small py-1 d-block">Donate</Link></li>
                <li><Link to="/find" className="text-secondary text-decoration-none small py-1 d-block">Find Food</Link></li>
              </ul>
            </div>
            <div className="col-6 col-lg-3">
              <h5 className="fw-bold mb-3 small">Legal</h5>
              <ul className="list-unstyled">
                <li><Link to="/privacy" className="text-secondary text-decoration-none small py-1 d-block">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
          <hr className="my-4 border-secondary" />
          <div className="text-center text-secondary small">© 2026 Fresco AI Project.</div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;