import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './AboutPage.css';

const AboutPage = () => {
  return (
    <div className="about-page">
      <Navbar />
      
      <div className="about-container">
        <div className="about-header">
          <h1>About FrescoAI</h1>
          <p>Reducing food waste, one meal at a time</p>
        </div>

        <section className="about-section">
          <h2>Our Mission</h2>
          <p>
            FrescoAI is dedicated to bridging the gap between surplus food from catering services 
            and food-insecure communities. Through intelligent logistics and real-time tracking, 
            we ensure that excess food reaches those who need it most, while maintaining the highest 
            standards of food safety.
          </p>
        </section>

        <section className="about-section">
          <h2>What We Do</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>🤖 AI-Powered Matching</h3>
              <p>
                Our intelligent system matches available food with nearby NGOs and individuals 
                in need, optimizing routes and reducing waste.
              </p>
            </div>
            <div className="feature-card">
              <h3>📍 Real-Time Tracking</h3>
              <p>
                Track food donations in real-time with GPS integration, ensuring transparency 
                and accountability throughout the distribution process.
              </p>
            </div>
            <div className="feature-card">
              <h3>✅ Food Safety</h3>
              <p>
                We prioritize food safety with rigorous health standards, temperature monitoring, 
                and proper storage protocols.
              </p>
            </div>
            <div className="feature-card">
              <h3>📊 Analytics & Impact</h3>
              <p>
                Track the impact of your contributions with detailed analytics showing tons of 
                food saved and lives helped.
              </p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>Our Values</h2>
          <ul className="values-list">
            <li><strong>Sustainability:</strong> Reducing food waste is an environmental imperative</li>
            <li><strong>Equity:</strong> Everyone deserves access to healthy food</li>
            <li><strong>Transparency:</strong> Clear tracking and accountability in all operations</li>
            <li><strong>Innovation:</strong> Leveraging technology to solve real-world problems</li>
            <li><strong>Community:</strong> Building partnerships with caterers, NGOs, and volunteers</li>
          </ul>
        </section>

        <section className="about-section">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <span className="step-number">1</span>
              <h3>Caterers List Food</h3>
              <p>Caterers register surplus food on our platform with details about quantity, type, and pickup location.</p>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <h3>AI Matches Recipients</h3>
              <p>Our algorithm matches available food with NGOs and communities based on location and needs.</p>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <h3>Logistics Coordinated</h3>
              <p>Volunteers are notified and routes are optimized for efficient pickup and delivery.</p>
            </div>
            <div className="step">
              <span className="step-number">4</span>
              <h3>Impact Tracked</h3>
              <p>Real-time tracking ensures food safety and provides data on environmental and social impact.</p>
            </div>
          </div>
        </section>

        <section className="about-section contact-cta">
          <h2>Join Our Mission</h2>
          <p>
            Whether you're a caterer with surplus food, an NGO serving communities, or a volunteer 
            wanting to make a difference, FrescoAI has a role for you.
          </p>
          <p>Together, we can create a more sustainable and equitable world.</p>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default AboutPage;
