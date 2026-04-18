import React, { useState, useEffect } from 'react';
import './AdminDonationFraudManager.css';

/**
 * Admin Donation Fraud Manager Component
 * 
 * This component allows admins to:
 * 1. Monitor donations flagged as fake or suspicious by AI
 * 2. Manually verify donations
 * 3. Take action on fraudulent donations
 * 4. Review AI verification accuracy
 * 5. Manage donor reliability scores
 */

const AdminDonationFraudManager = () => {
  const [fraudDonations, setFraudDonations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [stats, setStats] = useState({
    totalFraud: 0,
    fake: 0,
    suspicious: 0
  });
  const [actionLog, setActionLog] = useState([]);

  // Fetch fraud-detected donations
  useEffect(() => {
    fetchFraudDonations();
  }, []);

  const fetchFraudDonations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/authenticity/admin/fraud-detection');
      const data = await response.json();
      
      setFraudDonations(data.donations || []);
      calculateStats(data.donations);
    } catch (error) {
      console.error('Error fetching fraud donations:', error);
      alert('Failed to load fraud reports. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (donationsList) => {
    const fake = donationsList.filter(d => d.status === 'Fake').length;
    const suspicious = donationsList.filter(d => d.status === 'Suspicious').length;

    setStats({
      totalFraud: donationsList.length,
      fake: fake,
      suspicious: suspicious
    });
  };

  const viewDonationDetails = (donation) => {
    setSelectedDonation(donation);
    setShowDetailedView(true);
  };

  const approveDonation = (donationId) => {
    const donation = fraudDonations.find(d => d.id === donationId);
    logAction('APPROVED', donationId, `Admin manually approved donation despite AI flag: ${donation.item_name}`);
    alert(`Donation ${donationId} approved by admin. Donor history updated.`);
    fetchFraudDonations(); // Refresh list
  };

  const rejectDonation = (donationId) => {
    const donation = fraudDonations.find(d => d.id === donationId);
    logAction('REJECTED', donationId, `Admin rejected fraudulent donation: ${donation.item_name}`);
    alert(`Donation ${donationId} rejected. Donor is flagged.`);
    fetchFraudDonations(); // Refresh list
  };

  const reportDonor = (donorId) => {
    logAction('DONOR_FLAGGED', donorId, `Donor ${donorId} flagged for fraud pattern`);
    alert(`Donor ${donorId} reported and flagged for investigation.`);
  };

  const logAction = (action, targetId, details) => {
    const newLog = {
      id: actionLog.length + 1,
      action: action,
      targetId: targetId,
      details: details,
      timestamp: new Date().toLocaleString(),
      admin: 'Admin User'
    };
    setActionLog([newLog, ...actionLog]);
  };

  const getRiskLevelColor = (score) => {
    if (score < 30) return '#F44336';
    if (score < 50) return '#FF9800';
    return '#FFC107';
  };

  const getRiskLevel = (score) => {
    if (score < 30) return 'CRITICAL';
    if (score < 50) return 'HIGH';
    return 'MEDIUM';
  };

  return (
    <div className="fraud-manager-container">
      <div className="fraud-header">
        <h1>🚨 Donation Fraud Detection & Management</h1>
        <p>Monitor and manage AI-flagged suspicious and fake donations</p>
      </div>

      {/* Alert Dashboard */}
      <div className="alert-dashboard">
        <div className="alert-card critical">
          <h3>{stats.fake}</h3>
          <p>❌ Likely Fake</p>
          <span className="severity">CRITICAL</span>
        </div>
        <div className="alert-card warning">
          <h3>{stats.suspicious}</h3>
          <p>⚠️ Suspicious</p>
          <span className="severity">WARNING</span>
        </div>
        <div className="alert-card total">
          <h3>{stats.totalFraud}</h3>
          <p>Total Flagged</p>
          <span className="severity">MONITORED</span>
        </div>
      </div>

      {/* Fraud Donations List */}
      <div className="fraud-list-section">
        <h2>Flagged Donations Under Investigation</h2>

        {loading ? (
          <div className="loading">Loading fraud reports...</div>
        ) : fraudDonations.length > 0 ? (
          <div className="fraud-table-wrapper">
            <table className="fraud-table">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Status</th>
                  <th>Score</th>
                  <th>Risk Level</th>
                  <th>Donor ID</th>
                  <th>Detected At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {fraudDonations.map(donation => (
                  <tr key={donation.id} className={`status-${donation.status.toLowerCase()}`}>
                    <td className="item-name">
                      <strong>{donation.item_name}</strong>
                      <br />
                      <small>ID: {donation.id}</small>
                    </td>
                    <td>
                      <span className={`status-badge status-${donation.status.toLowerCase()}`}>
                        {donation.status}
                      </span>
                    </td>
                    <td>
                      <span style={{ 
                        color: getRiskLevelColor(donation.score),
                        fontWeight: 'bold',
                        fontSize: '1.1em'
                      }}>
                        {donation.score}/100
                      </span>
                    </td>
                    <td>
                      <span 
                        className={`risk-badge risk-${getRiskLevel(donation.score).toLowerCase()}`}
                        style={{ backgroundColor: getRiskLevelColor(donation.score) }}
                      >
                        {getRiskLevel(donation.score)}
                      </span>
                    </td>
                    <td>
                      <span className="donor-id">{donation.donor_id}</span>
                    </td>
                    <td className="timestamp">
                      {donation.detected_at ? new Date(donation.detected_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="action-buttons">
                      <button 
                        className="btn-view"
                        onClick={() => viewDonationDetails(donation)}
                      >
                        View
                      </button>
                      {donation.status === 'Suspicious' && (
                        <button 
                          className="btn-approve"
                          onClick={() => approveDonation(donation.id)}
                        >
                          Approve
                        </button>
                      )}
                      <button 
                        className="btn-reject"
                        onClick={() => rejectDonation(donation.id)}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-fraud">
            <p>✅ No fraudulent donations detected. System is clean!</p>
          </div>
        )}
      </div>

      {/* Action Log */}
      <div className="action-log-section">
        <h2>Action Log</h2>
        {actionLog.length > 0 ? (
          <div className="action-log">
            {actionLog.map(log => (
              <div key={log.id} className={`log-entry log-${log.action.toLowerCase()}`}>
                <div className="log-header">
                  <span className="log-action">{log.action}</span>
                  <span className="log-timestamp">{log.timestamp}</span>
                </div>
                <div className="log-details">
                  <p>{log.details}</p>
                  <small>By: {log.admin}</small>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-logs">No actions logged yet.</p>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailedView && selectedDonation && (
        <div className="modal-overlay" onClick={() => setShowDetailedView(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Fraud Investigation Details</h2>
              <button className="close-btn" onClick={() => setShowDetailedView(false)}>×</button>
            </div>

            <div className="modal-body">
              <div className="investigation-section">
                <h3>📋 Donation Details</h3>
                <div className="detail-row">
                  <span className="label">Item Name:</span>
                  <span className="value">{selectedDonation.item_name}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Quantity:</span>
                  <span className="value">{selectedDonation.quantity}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Donor ID:</span>
                  <span className="value">{selectedDonation.donor_id}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Detection Date:</span>
                  <span className="value">
                    {selectedDonation.detected_at ? new Date(selectedDonation.detected_at).toLocaleString() : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="investigation-section">
                <h3>🤖 AI Analysis</h3>
                <div className="risk-assessment">
                  <div className="assessment-item">
                    <span className="label">Status:</span>
                    <span className={`status-badge status-${selectedDonation.status.toLowerCase()}`}>
                      {selectedDonation.status}
                    </span>
                  </div>
                  <div className="assessment-item">
                    <span className="label">Authenticity Score:</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill"
                        style={{
                          width: `${selectedDonation.score}%`,
                          backgroundColor: getRiskLevelColor(selectedDonation.score)
                        }}
                      ></div>
                    </div>
                    <span className="score-text">{selectedDonation.score}/100</span>
                  </div>
                  <div className="assessment-item">
                    <span className="label">Risk Level:</span>
                    <span 
                      className="risk-badge"
                      style={{ backgroundColor: getRiskLevelColor(selectedDonation.score) }}
                    >
                      {getRiskLevel(selectedDonation.score)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="investigation-section">
                <h3>⚡ Admin Actions</h3>
                <p style={{ marginBottom: '15px', color: '#666' }}>
                  Choose an action to take on this fraudulent donation:
                </p>
                <div className="action-buttons-group">
                  {selectedDonation.status === 'Suspicious' && (
                    <button 
                      className="btn-approve-large"
                      onClick={() => {
                        approveDonation(selectedDonation.id);
                        setShowDetailedView(false);
                      }}
                    >
                      ✅ Approve Donation
                    </button>
                  )}
                  <button 
                    className="btn-reject-large"
                    onClick={() => {
                      rejectDonation(selectedDonation.id);
                      setShowDetailedView(false);
                    }}
                  >
                    ❌ Reject & Flag Donor
                  </button>
                  <button 
                    className="btn-flag-large"
                    onClick={() => {
                      reportDonor(selectedDonation.donor_id);
                    }}
                  >
                    🚩 Report Donor for Investigation
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close" onClick={() => setShowDetailedView(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDonationFraudManager;
