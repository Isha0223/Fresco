import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import './ContactPage.css';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Connect to backend endpoint for sending emails
    console.log('Form submitted:', formData);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 3000);
  };

  return (
    <div className="contact-page">
      <Navbar />
      
      <div className="contact-container">
        <div className="contact-header">
          <h1>Get In Touch</h1>
          <p>We'd love to hear from you. Send us a message!</p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <div className="info-card">
              <Mail size={32} className="icon" />
              <h3>Email</h3>
              <p><a href="mailto:hello@frescoai.com">hello@frescoai.com</a></p>
              <p className="secondary">We respond within 24 hours</p>
            </div>

            <div className="info-card">
              <Phone size={32} className="icon" />
              <h3>Phone</h3>
              <p><a href="tel:+919999999999">+91 9999 999 999</a></p>
              <p className="secondary">Monday to Friday, 9 AM - 6 PM</p>
            </div>

            <div className="info-card">
              <MapPin size={32} className="icon" />
              <h3>Office</h3>
              <p>Tech Hub, Innovation District</p>
              <p className="secondary">Bangalore, India - 560001</p>
            </div>
          </div>

          <div className="contact-form-wrapper">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Your Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject *</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="How can we help?"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message *</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Your message here..."
                  rows="6"
                  required
                ></textarea>
              </div>

              <button type="submit" className="submit-button">
                <Send size={18} /> Send Message
              </button>

              {submitted && (
                <div className="success-message">
                  ✓ Thank you! Your message has been sent successfully.
                </div>
              )}
            </form>
          </div>
        </div>

        <section className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h3>How do I register as a caterer?</h3>
              <p>Sign up through our Get Started button, select "Caterer" as your role, and complete your profile with business details.</p>
            </div>
            <div className="faq-item">
              <h3>Is the platform free to use?</h3>
              <p>Yes! FrescoAI is free for caterers and NGOs. We're committed to making food redistribution accessible to all.</p>
            </div>
            <div className="faq-item">
              <h3>How are food safety standards maintained?</h3>
              <p>We follow strict food safety protocols including temperature monitoring, proper storage, and certified handlers.</p>
            </div>
            <div className="faq-item">
              <h3>Can I volunteer for FrescoAI?</h3>
              <p>Absolutely! Contact us to join our volunteer network and help coordinate food pickups and deliveries.</p>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default ContactPage;
