import React, { useState, useEffect } from 'react';
import './DonationAuthenticityVerifier.css';

/**
 * Donation Authenticity Verifier Component
 * 
 * This component allows NGOs to:
 * 1. View all available donations with AI authenticity verification status
 * 2. See detailed reports on whether donations are real or fake
 * 3. Make informed decisions about accepting donations
 * 4. Filter by authenticity status
 * 5. View donor reliability history
 */

const DonationAuthenticityVerifier = () => {
  const [donations, setDonations] = useState([]);
  const [filteredDonations, setFilteredDonations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [showDetailedReport, setShowDetailedReport] = useState(false);
  const [donorHistory, setDonorHistory] = useState(null);
  const [stats, setStats] = useState({
    totalAvailable: 0,
    verifiedSafe: 0,
    suspicious: 0,
    fake: 0
  });

  // Fetch available donations with authenticity info from backend
  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/authenticity/ngo/available-donations');
      const data = await response.json();
      
      setDonations(data.donations || []);
      filterDonations(data.donations, 'All');
      calculateStats(data.donations);
    } catch (error) {
      console.error('Error fetching donations:', error);
      alert('Failed to load donations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterDonations = (donationsList, status) => {
    setFilterStatus(status);
    
    if (status === 'All') {
      setFilteredDonations(donationsList);
    } else if (status === 'Safe') {
      setFilteredDonations(donationsList.filter(d => d.authenticity_status === 'Verified'));
    } else if (status === 'Suspicious') {
      setFilteredDonations(donationsList.filter(d => d.authenticity_status === 'Suspicious'));
    } else if (status === 'Fake') {
      setFilteredDonations(donationsList.filter(d => d.authenticity_status === 'Fake'));
    }
  };

  const calculateStats = (donationsList) => {
    const verified = donationsList.filter(d => d.authenticity_status === 'Verified').length;
    const suspicious = donationsList.filter(d => d.authenticity_status === 'Suspicious').length;
    const fake = donationsList.filter(d => d.authenticity_status === 'Fake').length;

    setStats({
      totalAvailable: donationsList.length,
      verifiedSafe: verified,
      suspicious: suspicious,
      fake: fake
    });
  };

  const viewDonationDetails = async (donation) => {
    setSelectedDonation(donation);
    
    // Fetch donor reliability history
    try {
      const response = await fetch(`/api/authenticity/donor/${donation.donor_id}/reliability`);
      const historyData = await response.json();
      setDonorHistory(historyData);
    } catch (error) {
      console.error('Error fetching donor history:', error);
    }
    
    setShowDetailedReport(true);
  };

  const acceptDonation = (donationId) => {
    // TODO: Implement backend call to claim/accept donation
    alert(`Donation ${donationId} marked for collection. NGO team will be notified.`);
  };

  const rejectDonation = (donationId) => {
    // TODO: Implement backend call to reject donation
    alert(`Donation ${donationId} rejected. Admin will be notified.`);
  };

  const getStatusBadgeStyle = (status) => {
    switch(status) {
      case 'Verified':
        return { backgroundColor: '#4CAF50', color: 'white' };
      case 'Suspicious':
        return { backgroundColor: '#FF9800', color: 'white' };
      case 'Fake':
        return { backgroundColor: '#F44336', color: 'white' };
      default:
        return { backgroundColor: '#999', color: 'white' };
    }
  };

  const getRiskLevelColor = (riskLevel) => {
    switch(riskLevel) {
      case 'HIGH':
        return '#F44336';
      case 'MEDIUM':
        return '#FF9800';
      case 'LOW':
        return '#4CAF50';
      default:
        return '#999';
    }
  };

  return (
    <div className="authenticity-verifier-container">
      <div className="verifier-header">
        <h1>🔍 Donation Authenticity Verification</h1>
        <p>AI-powered verification to identify genuine vs fake food donations</p>
      </div>

      {/* Statistics Dashboard */}
      <div className="stats-dashboard">
        <div className="stat-card total">
          <h3>{stats.totalAvailable}</h3>
          <p>Total Available</p>
        </div>
        <div className="stat-card verified">
          <h3>{stats.verifiedSafe}</h3>
          <p>Verified Safe ✅</p>
        </div>
        <div className="stat-card suspicious">
          <h3>{stats.suspicious}</h3>
          <p>Needs Inspection ⚠️</p>
        </div>
        <div className="stat-card fake">
          <h3>{stats.fake}</h3>
          <p>Rejected ❌</p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="filter-section">
        <button 
          className={filterStatus === 'All' ? 'active' : ''}
          onClick={() => filterDonations(donations, 'All')}
        >
          All Donations
        </button>
        <button 
          className={filterStatus === 'Safe' ? 'active' : ''}
          onClick={() => filterDonations(donations, 'Safe')}
        >
          ✅ Verified Safe
        </button>
        <button 
          className={filterStatus === 'Suspicious' ? 'active' : ''}
          onClick={() => filterDonations(donations, 'Suspicious')}
        >
          ⚠️ Suspicious
        </button>
        <button 
          className={filterStatus === 'Fake' ? 'active' : ''}
          onClick={() => filterDonations(donations, 'Fake')}
        >
          ❌ Rejected
        </button>
      </div>

      {/* Loading State */}
      {loading && <div className="loading">Loading donations...</div>}

      {/* Donations List */}
      {!loading && filteredDonations.length > 0 ? (
        <div className="donations-grid">
          {filteredDonations.map(donation => (
            <div key={donation.id} className="donation-card">
              <div className="donation-header">
                <h3>{donation.item_name}</h3>
                <span 
                  className="status-badge"
                  style={getStatusBadgeStyle(donation.authenticity_status)}
                >
                  {donation.authenticity_status}
                </span>
              </div>

              <div className="donation-info">
                <p><strong>Quantity:</strong> {donation.quantity}</p>
                <p><strong>Score:</strong> {donation.authenticity_score}/100</p>
                <p><strong>Confidence:</strong> {donation.confidence}</p>
                <p><strong>Risk Level:</strong> 
                  <span style={{ 
                    color: getRiskLevelColor(donation.risk_level),
                    fontWeight: 'bold'
                  }}>
                    {` ${donation.risk_level}`}
                  </span>
                </p>
                <p><strong>Donor Reliability:</strong> {donation.donor_reliability}%</p>
                <p><strong>Recommendation:</strong> {donation.recommendation}</p>
              </div>

              <div className="donation-actions">
                <button 
                  className="btn-details"
                  onClick={() => viewDonationDetails(donation)}
                >
                  📋 View Details
                </button>
                
                {donation.authenticity_status === 'Verified' && (
                  <button 
                    className="btn-accept"
                    onClick={() => acceptDonation(donation.id)}
                  >
                    ✅ Accept
                  </button>
                )}
                
                {donation.authenticity_status !== 'Fake' && (
                  <button 
                    className="btn-caution"
                    onClick={() => viewDonationDetails(donation)}
                  >
                    ⚠️ Inspect First
                  </button>
                )}
                
                {donation.authenticity_status === 'Fake' && (
                  <button 
                    className="btn-reject"
                    onClick={() => rejectDonation(donation.id)}
                  >
                    ❌ Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : !loading && (
        <div className="no-donations">
          <p>No donations found with the selected filter.</p>
        </div>
      )}

      {/* Detailed Report Modal */}
      {showDetailedReport && selectedDonation && (
        <div className="modal-overlay" onClick={() => setShowDetailedReport(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detailed Authenticity Report</h2>
              <button className="close-btn" onClick={() => setShowDetailedReport(false)}>×</button>
            </div>

            <div className="modal-body">
              <div className="report-section">
                <h3>🍕 Donation Information</h3>
                <p><strong>Item:</strong> {selectedDonation.item_name}</p>
                <p><strong>Quantity:</strong> {selectedDonation.quantity}</p>
                <p><strong>Status:</strong> 
                  <span 
                    style={{
                      ...getStatusBadgeStyle(selectedDonation.authenticity_status),
                      marginLeft: '10px',
                      padding: '4px 12px',
                      borderRadius: '4px'
                    }}
                  >
                    {selectedDonation.authenticity_status}
                  </span>
                </p>
              </div>

              <div className="report-section">
                <h3>🤖 AI Assessment</h3>
                <div className="authenticity-score">
                  <div className="score-circle">
                    <span className="score-value">{selectedDonation.authenticity_score}</span>
                    <span className="score-label">/100</span>
                  </div>
                  <div className="score-info">
                    <p><strong>Confidence Level:</strong> {selectedDonation.confidence}</p>
                    <p><strong>Risk Level:</strong> 
                      <span style={{ color: getRiskLevelColor(selectedDonation.risk_level), fontWeight: 'bold' }}>
                        {` ${selectedDonation.risk_level}`}
                      </span>
                    </p>
                    <p><strong>Recommendation:</strong> {selectedDonation.recommendation}</p>
                  </div>
                </div>
              </div>

              {donorHistory && (
                <div className="report-section">
                  <h3>👤 Donor Reliability History</h3>
                  <p><strong>Trust Rating:</strong> <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>
                    {donorHistory.trust_rating}
                  </span></p>
                  <p><strong>Reliability Score:</strong> {donorHistory.reliability_score}/100</p>
                  <p><strong>Total Donations:</strong> {donorHistory.total_donations}</p>
                  <div className="donor-stats">
                    <div className="donor-stat verified">
                      <strong>{donorHistory.verified_donations}</strong>
                      <span>Verified</span>
                    </div>
                    <div className="donor-stat suspicious">
                      <strong>{donorHistory.suspicious_donations}</strong>
                      <span>Suspicious</span>
                    </div>
                    <div className="donor-stat fake">
                      <strong>{donorHistory.fake_donations}</strong>
                      <span>Fake</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="report-section">
                <h3>📊 AI Detailed Report</h3>
                <pre className="report-text">{selectedDonation.ai_report || 'Report pending...'}</pre>
              </div>
            </div>

            <div className="modal-footer">
              {selectedDonation.authenticity_status === 'Verified' && (
                <button className="btn-accept" onClick={() => acceptDonation(selectedDonation.id)}>
                  ✅ Accept & Claim
                </button>
              )}
              {selectedDonation.authenticity_status === 'Suspicious' && (
                <button className="btn-caution" onClick={() => alert('Physical inspection scheduled')}>
                  ⚠️ Schedule Inspection
                </button>
              )}
              {selectedDonation.authenticity_status === 'Fake' && (
                <button className="btn-reject" onClick={() => rejectDonation(selectedDonation.id)}>
                  ❌ Reject Donation
                </button>
              )}
              <button className="btn-close" onClick={() => setShowDetailedReport(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonationAuthenticityVerifier;
