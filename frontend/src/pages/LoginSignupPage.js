import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import './LoginSignupPage.css';

const LoginSignupPage = () => {
  const [isSignup, setIsSignup] = useState(false);
  
  // State for toggling password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  
  const [errors, setErrors] = useState({});
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (isSignup) {
      if (!formData.name.trim()) newErrors.name = 'Name is required';
      if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
        newErrors.email = 'Valid email is required';
      }
      if (!formData.password || formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    } else {
      if (!formData.email) newErrors.email = 'Email is required';
      if (!formData.password) newErrors.password = 'Password is required';
      if (!formData.role) newErrors.role = 'Role is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const redirectUser = (role) => {
    const normalizedRole = role.toLowerCase();
    if (normalizedRole === 'user') {
      navigate('/dashboard/caterer');
    } else if (normalizedRole === 'admin') {
      navigate('/dashboard/admin');
    } else if (normalizedRole === 'ngo') {
      navigate('/dashboard/ngo');
    } else {
      navigate('/');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      const userData = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: formData.role,
      });
      // Always redirect based on what the server says your role is
      redirectUser(userData.role);
    } catch (err) {
      alert(err.message || "Login failed. Please check your credentials.");
      console.error("Login failed", err);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      const userData = await signup({
        name: formData.name,
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone,
        password: formData.password,
        role: formData.role,
      });
      // Always redirect based on what the server says your role is
      redirectUser(userData.role);
    } catch (err) {
      alert(err.message || "Signup failed. Please try again.");
      console.error("Signup failed", err);
    }
  };

  return (
    <div className="login-signup-page">
      <div className="auth-container">
        <div className="auth-form-wrapper">
          <div className="form-tabs">
            <button
              type="button"
              className={`tab-button ${!isSignup ? 'active' : ''}`}
              onClick={() => { setIsSignup(false); setErrors({}); setShowPassword(false); }}
            >
              Login
            </button>
            <button
              type="button"
              className={`tab-button ${isSignup ? 'active' : ''}`}
              onClick={() => { setIsSignup(true); setErrors({}); setShowPassword(false); }}
            >
              Sign Up
            </button>
          </div>

          <form className="auth-form" onSubmit={isSignup ? handleSignup : handleLogin}>
            {isSignup && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>
            )}

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
              />
              {errors.email && <span className="error">{errors.email}</span>}
            </div>

            {isSignup && (
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                />
              </div>
            )}

            <div className="form-group">
              <label>Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter password"
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle-eye" 
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? '👁️‍🗨️' : '👁️'}
                </button>
              </div>
              {errors.password && <span className="error">{errors.password}</span>}
            </div>

            {isSignup && (
              <div className="form-group">
                <label>Confirm Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm password"
                    required
                  />
                  <button 
                    type="button" 
                    className="password-toggle-eye" 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? '👁️‍🗨️' : '👁️'}
                  </button>
                </div>
                {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
              </div>
            )}

            <div className="form-group">
              <label>Select Role</label>
              <select name="role" value={formData.role} onChange={handleInputChange} required>
                <option value="user">User</option>
                <option value="ngo">NGO</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role && <span className="error">{errors.role}</span>}
            </div>

            <button type="submit" className="button button-primary button-block">
              {isSignup ? 'Create Account' : 'Login'}
            </button>
          </form>

          <div className="auth-info">
            {isSignup ? (
              <p>Already have an account? <button type="button" className="switch-button" onClick={() => setIsSignup(false)}>Login</button></p>
            ) : (
              <>
                <p>Don't have an account? <button type="button" className="switch-button" onClick={() => setIsSignup(true)}>Sign Up</button></p>
                <p className="forgot-password-link">
                  <Link to="/forgot-password">Forgot Password?</Link>
                </p>
              </>
            )}
          </div>
        </div>

        <div className="auth-image">
          <div className="auth-visual">
            <h2>Welcome to Fresco</h2>
            <p>Reduce Food Waste</p>
            <p>Help People</p>
            <p>Save Planet</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default LoginSignupPage;
