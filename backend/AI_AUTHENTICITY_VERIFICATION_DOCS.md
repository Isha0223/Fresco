# 🔍 AI Food Donation Authenticity Verification System

## Overview

This is a comprehensive AI-powered feature that determines whether food donations from admins/caterers are **genuine (real)** or **fake** when adding food for donation. NGOs can use this verification to make informed decisions about accepting donations.

---

## ✨ Key Features

### 1. **Automatic AI Verification**
- When an admin/caterer adds food for donation, AI automatically analyzes it
- Generates authenticity score (0-100)
- Classifies as: **Verified**, **Suspicious**, or **Fake**
- Provides detailed reasoning and recommendations

### 2. **Donor Reliability Tracking**
- Each donor (admin/caterer) gets a reliability score (0-100)
- Score updates based on past donation history
- NGOs can see donor trust ratings before claiming donations

### 3. **NGO Verification Dashboard**
- NGOs can view all donations with AI authenticity status
- Filter by authenticity level (Safe, Suspicious, Fake)
- See detailed AI reports before claiming
- View donor reliability history

### 4. **Admin Fraud Management**
- Dashboard to monitor all fraudulent donations
- View donations flagged by AI as fake/suspicious
- Manual override options
- Action log to track all verifications
- Donor flagging and banning capabilities

---

## 🛠️ Database Changes

### New Donation Model Fields

The `Donation` model now includes:

```python
# AI Authenticity Verification Fields
authenticity_status = db.Column(db.String(20), default='Pending')
authenticity_score = db.Column(db.Float, default=0.0)  # 0-100
ai_verification_report = db.Column(db.Text, default='')
verification_timestamp = db.Column(db.DateTime, nullable=True)
donation_image = db.Column(db.String(255), nullable=True)
donor_history_score = db.Column(db.Float, default=50.0)  # 0-100
```

---

## 🚀 API Endpoints

### **For NGOs**

#### 1. Get All Available Donations with Authenticity Info
```
GET /api/authenticity/ngo/available-donations
```
**Response:**
```json
{
  "total_available": 5,
  "donations": [
    {
      "id": 1,
      "item_name": "Rice",
      "quantity": 50,
      "authenticity_status": "Verified",
      "authenticity_score": 85.5,
      "confidence": "High",
      "risk_level": "LOW",
      "donor_reliability": 78.5,
      "recommendation": "Accept"
    }
  ]
}
```

#### 2. Get Detailed Authenticity Report
```
GET /api/authenticity/donation/<donation_id>/authenticity
```

#### 3. Get Donor Reliability History
```
GET /api/authenticity/donor/<donor_id>/reliability
```
**Response:**
```json
{
  "donor_id": 1,
  "total_donations": 10,
  "verified_donations": 8,
  "suspicious_donations": 1,
  "fake_donations": 1,
  "reliability_score": 75.5,
  "trust_rating": "Trusted"
}
```

---

### **For Admins/Caterers**

#### 1. Add Food for Donation (with Auto AI Verification)
```
POST /api/admin/add-donation
```
**Request Body:**
```json
{
  "donor_id": 1,
  "item_name": "Biryani",
  "quantity": 25,
  "description": "Fresh biryani prepared today",
  "storage_conditions": "Cold storage",
  "expiry_time": "2 days",
  "donation_image": "base64_image_string"
}
```
**Response:**
```json
{
  "donation_id": 5,
  "authenticity_status": "Verified",
  "authenticity_score": 82.3,
  "recommendation": "✅ Recommended - High confidence genuine donation",
  "ai_report": "..."
}
```

#### 2. Manually Verify a Donation (Admin Override)
```
POST /api/admin/verify-donation/<donation_id>
```
**Request Body:**
```json
{
  "override_status": "Verified",
  "admin_notes": "Personally inspected item, confirmed fresh"
}
```

#### 3. Get Donations Summary
```
GET /api/admin/donations-summary
```

#### 4. Get AI-Flagged Fraudulent Donations
```
GET /api/authenticity/admin/fraud-detection
```

#### 5. Get List of Flagged Donors
```
GET /api/admin/flagged-donors
```

#### 6. Ban Donor
```
POST /api/admin/ban-donor/<donor_id>
```

---

## 🤖 AI Verification Logic

### Scoring Algorithm

The AI analyzes multiple factors:

1. **Risk Keywords** (Decreases Score)
   - "expired" (-28%), "moldy" (-36%), "contaminated" (-38%), etc.

2. **Quality Keywords** (Increases Score)
   - "fresh" (+3%), "certified" (+1%), "hygienic" (+2%), etc.

3. **Donor History** (Base Score)
   - Starts from donor's historical reliability (0-100)

4. **Quantity Analysis**
   - Invalid or unusually large quantities decrease score

5. **Expiry Analysis**
   - Items expiring very soon get slight penalty

### Classification

- **Verified** (≥75): Safe to claim
- **Suspicious** (40-74): Requires inspection before claiming
- **Fake** (<40): Reject donation

---

## 💻 Frontend Components

### 1. **DonationAuthenticityVerifier** (NGO Dashboard)
**File:** `frontend/src/components/DonationAuthenticityVerifier.js`

Features:
- View all donations with authenticity status
- Statistics dashboard (total, safe, suspicious, fake)
- Filter by authenticity level
- Detailed verification reports
- Donor reliability history
- Accept/Reject buttons

### 2. **AdminDonationFraudManager** (Admin Dashboard)
**File:** `frontend/src/components/AdminDonationFraudManager.js`

Features:
- Monitor fraudulent donations
- View AI flags and risk levels
- Manual verification with override
- Action logging
- Donor flagging system
- Detailed investigation reports

---

## 📥 Integration Steps

### Step 1: Update Database
```bash
# Add new fields to Donation model (already done in models/donation.py)
python init_db.py  # Re-initialize database
```

### Step 2: Register Routes
```python
# Already added to app.py
from routes.authenticity import authenticity_bp
app.register_blueprint(authenticity_bp, url_prefix='/api/authenticity')
```

### Step 3: Add Frontend Components
```javascript
// In NGO Dashboard
import DonationAuthenticityVerifier from './components/DonationAuthenticityVerifier';

// In Admin Dashboard
import AdminDonationFraudManager from './components/AdminDonationFraudManager';
```

### Step 4: Update Navigation
Add menu items to access new components:
```
NGO Dashboard → Available Donations → View with Authenticity Status
Admin Dashboard → Fraud Management → Monitor Flagged Items
```

---

## 📊 Example Workflows

### NGO Workflow

1. NGO logs into dashboard
2. Navigates to "Verify Donations" section
3. Sees list of available donations with AI authenticity status
4. Filters to show only "Verified" donations
5. Clicks on a donation to see detailed report
6. Reviews:
   - AI authenticity score
   - Donor reliability history
   - Risk factors and positive factors
   - AI recommendation
7. Clicks "Accept & Claim" for verified donations
8. System marks donation as claimed

### Admin Workflow

1. Admin logs into dashboard
2. Navigates to "Fraud Detection" section
3. Views all donations flagged as "Fake" or "Suspicious"
4. For each flagged donation:
   - Views detailed AI analysis
   - Checks donor history
   - Either approves or rejects in override
5. System logs all actions
6. Can ban donors with multiple fraud attempts
7. Monitors fraud trends in dashboard

---

## 🔐 Security & Trust

### Donor Accountability
- Every false/fake donation penalizes donor score
- Multiple offenses lead to donor banning
- History visible to NGOs

### AI Accuracy Improvement
- NGOs can report donations found fake after claiming
- Feedback used to improve AI model
- Admin can correct AI decisions

### Transparency
- All verification decisions logged
- Admin overrides tracked
- Reports available for audits

---

## ⚙️ Configuration

### Adjust Authenticity Threshold
In `services/authenticity_service.py`:
```python
self.min_authenticity_threshold = 60.0  # Change this value
```

### Customize Keywords
Edit SUSPICIOUS_KEYWORDS and AUTHENTIC_KEYWORDS dictionaries to add more indicators.

### Modify Scoring Weights
Adjust multipliers in `analyze_donation()` method:
```python
authenticity_score -= (risk_score * 40)  # Change 40 to adjust impact
```

---

## 📈 Analytics & Reporting

### Available Metrics
- Total donations verified
- Fraud detection rate
- Donor trust distribution
- Most common fraud indicators
- NGO acceptance rate by authenticity level

### Sample Queries
```python
# Get fraud rate
fraud_count = Donation.query.filter_by(authenticity_status='Fake').count()
total_count = Donation.query.count()
fraud_rate = (fraud_count / total_count) * 100

# Get trusted donors
trusted_donors = Donation.query.filter(Donation.donor_history_score >= 80).all()
```

---

## 🐛 Troubleshooting

### AI Not Verifying Donations
- Check if `authenticity_service.py` is in `/backend/services/`
- Verify imports in routes

### Scores Always Same
- Check keyword lists are populated
- Verify donor_history_score is being updated

### NGO Not Seeing Donations
- Ensure donations have `status='available'`
- Check authenticity verification completed
- Verify API endpoint returns data

---

## 🚀 Future Enhancements

1. **Image Analysis**: Use computer vision to analyze donated food images
2. **Temperature Sensors**: Integration with IoT for storage condition verification
3. **Machine Learning**: Improve AI with historical donation data
4. **Blockchain**: Create immutable audit trail for all donations
5. **Multi-language Reports**: Localize AI reports for different languages
6. **API Integration**: Connect to external food safety databases

---

## 📞 Support

For issues or questions about the AI authenticity feature:
1. Check this documentation
2. Review API endpoint responses
3. Check server logs for errors
4. Contact development team

---

## 📄 Document Version

- **Version**: 1.0
- **Last Updated**: 2024
- **Status**: Production Ready
- **Feature**: AI Food Donation Authenticity Verification System
