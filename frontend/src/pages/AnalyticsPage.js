import React from 'react';
import Footer from '../components/Footer';
import './AnalyticsPage.css';

const AnalyticsPage = () => {
  return (
    <div className="analytics-page">
      <div className="analytics-container">
        <div className="analytics-header">
          <h1>📊 Platform Analytics</h1>
          <p>Comprehensive data and insights on food waste reduction efforts</p>
        </div>

        {/* Overview Stats */}
        <div className="overview-stats">
          <div className="overview-stat">
            <div className="stat-large">50.2K</div>
            <div className="stat-label">Food Items Saved</div>
            <div className="stat-change">+12% this month</div>
          </div>
          <div className="overview-stat">
            <div className="stat-large">25.4K</div>
            <div className="stat-label">People Fed</div>
            <div className="stat-change">+18% this month</div>
          </div>
          <div className="overview-stat">
            <div className="stat-large">100.8K</div>
            <div className="stat-label">CO2 Prevented (kg)</div>
            <div className="stat-change">+15% this month</div>
          </div>
          <div className="overview-stat">
            <div className="stat-large">15.2K</div>
            <div className="stat-label">Active Users</div>
            <div className="stat-change">+8% this month</div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="charts-grid">
          <div className="chart-card">
            <h3>📈 Food Wasted vs Saved (Weekly)</h3>
            <div className="chart-placeholder">
              📊 Line Chart: Wasted vs Saved trend
            </div>
            <div className="chart-legend">
              <span className="legend-item wasted">Wasted</span>
              <span className="legend-item saved">Saved</span>
            </div>
          </div>

          <div className="chart-card">
            <h3>🕐 Peak Waste Times</h3>
            <div className="chart-placeholder">
              📊 Bar Chart: Waste by hour of day
            </div>
          </div>

          <div className="chart-card">
            <h3>🍽️ Most Wasted Foods</h3>
            <div className="top-items">
              <div className="item-row">
                <span>1. Rice & Curry</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '40%' }}></div>
                </div>
                <span>40%</span>
              </div>
              <div className="item-row">
                <span>2. Bread & Bakery</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '25%' }}></div>
                </div>
                <span>25%</span>
              </div>
              <div className="item-row">
                <span>3. Vegetables</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '20%' }}></div>
                </div>
                <span>20%</span>
              </div>
              <div className="item-row">
                <span>4. Fruits</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '15%' }}></div>
                </div>
                <span>15%</span>
              </div>
            </div>
          </div>

          <div className="chart-card">
            <h3>📍 Geographic Distribution</h3>
            <div className="chart-placeholder">
              🗺️ Map: Food distribution by location
            </div>
          </div>

          <div className="chart-card">
            <h3>👥 User Demographics</h3>
            <div className="demographics">
              <div className="demo-item">
                <span>Caterers: 450 (29%)</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '29%' }}></div>
                </div>
              </div>
              <div className="demo-item">
                <span>Users: 780 (50%)</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '50%' }}></div>
                </div>
              </div>
              <div className="demo-item">
                <span>NGOs: 180 (12%)</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '12%' }}></div>
                </div>
              </div>
              <div className="demo-item">
                <span>Volunteers: 140 (9%)</span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: '9%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="chart-card">
            <h3>💰 Financial Overview</h3>
            <div className="financial-items">
              <div className="financial-item">
                <span>Total Food Value</span>
                <strong>₹10,04,000</strong>
              </div>
              <div className="financial-item">
                <span>Cost Saved</span>
                <strong>₹5,02,000</strong>
              </div>
              <div className="financial-item">
                <span>Platform Revenue</span>
                <strong>₹50,000</strong>
              </div>
              <div className="financial-item">
                <span>Community Impact</span>
                <strong>₹4,52,000</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Insights Section */}
        <div className="insights-section">
          <h2>🔍 AI Insights & Predictions</h2>
          <div className="insights-grid">
            <div className="insight-card">
              <h3>📊 Trend Analysis</h3>
              <ul>
                <li>✅ Food waste is decreasing by 3% per week</li>
                <li>✅ Fastest growing region: South District</li>
                <li>⚠️ Weekend peaks need better management</li>
                <li>💡 Peak waste: Friday-Sunday (40%)</li>
              </ul>
            </div>

            <div className="insight-card">
              <h3>🤖 Predictions</h3>
              <ul>
                <li>Next month will save 10K more kg food</li>
                <li>Active users expected to reach 20K</li>
                <li>3 new NGOs likely to join</li>
                <li>4 new cities for expansion</li>
              </ul>
            </div>

            <div className="insight-card">
              <h3>💡 Recommendations</h3>
              <ul>
                <li>Focus on rice waste reduction strategy</li>
                <li>Recruitment drive for weekend volunteers</li>
                <li>Partner with more bakeries</li>
                <li>Expand to North District</li>
              </ul>
            </div>

            <div className="insight-card">
              <h3>🏆 Top Performers</h3>
              <ul>
                <li>🥇 Restaurant X: 2,500 kg saved</li>
                <li>🥈 NGO Alpha: 45 successful pickups</li>
                <li>🥉 Volunteer John: 25/25 tasks complete</li>
                <li>🎯 User Community: 500+ active donors</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Environmental Impact */}
        <div className="impact-section">
          <h2>🌍 Environmental Impact Summary</h2>
          <div className="impact-grid">
            <div className="impact-card">
              <div className="impact-icon">🌱</div>
              <div className="impact-content">
                <div className="impact-title">CO2 Emissions Prevented</div>
                <div className="impact-value">100.8K kg CO2</div>
                <small>Equivalent to 12 trees planted</small>
              </div>
            </div>
            <div className="impact-card">
              <div className="impact-icon">💧</div>
              <div className="impact-content">
                <div className="impact-title">Water Conserved</div>
                <div className="impact-value">50.2K liters</div>
                <small>Equivalent to 20 days of household water</small>
              </div>
            </div>
            <div className="impact-card">
              <div className="impact-icon">⚡</div>
              <div className="impact-content">
                <div className="impact-title">Energy Saved</div>
                <div className="impact-value">2,510 kWh</div>
                <small>Equivalent to 3 months of lighting</small>
              </div>
            </div>
            <div className="impact-card">
              <div className="impact-icon">❤️</div>
              <div className="impact-content">
                <div className="impact-title">Lives Impacted</div>
                <div className="impact-value">25,400 people</div>
                <small>Fed and helped by our community</small>
              </div>
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="export-section">
          <h2>📥 Export & Reports</h2>
          <div className="export-buttons">
            <button className="export-btn">📊 Download CSV</button>
            <button className="export-btn">📄 Download PDF Report</button>
            <button className="export-btn">📧 Email Report</button>
            <button className="export-btn">🔗 Share Analytics</button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AnalyticsPage;
