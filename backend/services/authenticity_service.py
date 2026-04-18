"""
Food Donation Authenticity Verification Service
Analyzes food donations to determine if they are genuine or fake using AI
"""

import json
from datetime import datetime
from typing import Dict, Tuple
import os

class AuthenticityVerificationService:
    """
    AI-powered service to verify food donation authenticity
    """
    
    # Risk indicators that suggest fake/suspicious donations
    SUSPICIOUS_KEYWORDS = {
        'expired': 0.7,
        'moldy': 0.9,
        'contaminated': 0.95,
        'poison': 0.99,
        'damaged': 0.6,
        'spoiled': 0.85,
        'toxic': 0.99
    }
    
    # Positive keywords that indicate genuine donations
    AUTHENTIC_KEYWORDS = {
        'fresh': 0.15,
        'recent': 0.15,
        'prepared': 0.1,
        'certified': 0.05,
        'quality': 0.1,
        'hygienic': 0.1,
        'organic': 0.1
    }
    
    def __init__(self):
        """Initialize the authenticity verification service"""
        self.min_authenticity_threshold = 60.0  # Below this = suspicious
        
    def analyze_donation(self, 
                        donation_data: Dict,
                        donor_history_score: float = 50.0) -> Dict:
        """
        Analyze a food donation for authenticity
        
        Args:
            donation_data: Dictionary containing food item details
                - item_name: Name of the food item
                - quantity: Quantity of food
                - description: Optional description
                - storage_conditions: How it was stored
                - expiry_time: When it expires
                
            donor_history_score: Historical reliability score (0-100)
        
        Returns:
            Dictionary with authenticity analysis results
        """
        
        item_name = donation_data.get('item_name', '').lower()
        description = donation_data.get('description', '').lower()
        quantity = donation_data.get('quantity', 0)
        storage = donation_data.get('storage_conditions', '').lower()
        expiry = donation_data.get('expiry_time', '')
        
        # Initialize authenticity score starting from donor history
        base_score = donor_history_score
        
        # Analyze item name and description for red flags
        text_to_analyze = f"{item_name} {description} {storage}"
        
        risk_score = 0
        for suspicious_keyword, weight in self.SUSPICIOUS_KEYWORDS.items():
            if suspicious_keyword in text_to_analyze:
                risk_score = max(risk_score, weight)
        
        authentic_boost = 0
        for authentic_keyword, boost in self.AUTHENTIC_KEYWORDS.items():
            if authentic_keyword in text_to_analyze:
                authentic_boost = max(authentic_boost, boost)
        
        # Calculate authenticity score
        authenticity_score = base_score
        authenticity_score -= (risk_score * 40)  # Risk reduces score
        authenticity_score += (authentic_boost * 20)  # Authenticity keywords boost
        
        # Quantity analysis
        if quantity <= 0:
            authenticity_score -= 15
        elif quantity > 100:  # Unusually large quantity
            authenticity_score -= 5
        
        # Expiry date analysis
        if expiry and 'hour' in str(expiry).lower():
            # Items expiring very soon might be suspicious
            if any(x in str(expiry).lower() for x in ['1 hour', '30 min', '15 min']):
                authenticity_score -= 10
        
        # Clamp score between 0-100
        authenticity_score = max(0, min(100, authenticity_score))
        
        # Generate status based on score
        if authenticity_score >= 75:
            status = "Verified"
            confidence = "High"
        elif authenticity_score >= self.min_authenticity_threshold:
            status = "Verified"
            confidence = "Medium"
        elif authenticity_score >= 40:
            status = "Suspicious"
            confidence = "Medium"
        else:
            status = "Fake"
            confidence = "High"
        
        # Generate detailed report
        report = self._generate_report(
            item_name, 
            authenticity_score, 
            status, 
            risk_score, 
            donor_history_score,
            quantity
        )
        
        return {
            "authenticity_status": status,
            "authenticity_score": round(authenticity_score, 2),
            "confidence": confidence,
            "ai_verification_report": report,
            "recommendation": self._get_recommendation(status, authenticity_score),
            "risk_factors": self._identify_risk_factors(text_to_analyze),
            "positive_factors": self._identify_positive_factors(text_to_analyze)
        }
    
    def _generate_report(self, 
                        item_name: str, 
                        score: float, 
                        status: str,
                        risk_score: float,
                        donor_score: float,
                        quantity: float) -> str:
        """Generate a detailed AI verification report"""
        
        report = f"""
=== FOOD DONATION AUTHENTICITY REPORT ===
Item: {item_name.title()}
Authenticity Score: {score}/100
Status: {status}

Analysis Summary:
- Donor Trust Score: {donor_score}/100
- Content Risk Assessment: {risk_score * 100:.0f}%
- Quantity Analysis: {quantity} units

Classification:
{self._get_classification_details(score, status)}

AI Assessment: {self._get_ai_assessment(score, status)}
Generated: {datetime.utcnow().isoformat()}
=======================================
        """
        return report.strip()
    
    def _get_recommendation(self, status: str, score: float) -> str:
        """Get recommendation for NGO based on verification"""
        
        if status == "Verified":
            if score >= 85:
                return "✅ Recommended - High confidence genuine donation. Accept for distribution."
            else:
                return "✅ Recommended with inspection - Verify physically before distribution."
        
        elif status == "Suspicious":
            return "⚠️ Proceed with caution - Conduct physical inspection and quality check before accepting."
        
        else:  # Fake
            return "❌ Not Recommended - Reject donation. Risk of contamination or spoilage."
    
    def _get_classification_details(self, score: float, status: str) -> str:
        """Get detailed classification explanation"""
        
        if status == "Verified" and score >= 85:
            return "This donation shows strong indicators of being fresh and genuine quality food."
        elif status == "Verified":
            return "This donation appears to be legitimate but should be physically inspected before use."
        elif status == "Suspicious":
            return "This donation has some warning signs that require further investigation."
        else:
            return "This donation contains multiple risk factors indicating it may be spoiled or fake."
    
    def _get_ai_assessment(self, score: float, status: str) -> str:
        """Get AI's assessment message"""
        
        if score >= 90:
            return "AI Confidence: Very High - This is likely a genuine, quality donation."
        elif score >= 75:
            return "AI Confidence: High - This appears to be a genuine donation."
        elif score >= 60:
            return "AI Confidence: Medium - Physical verification recommended."
        elif score >= 40:
            return "AI Confidence: Low - Multiple concerns detected. Manual review essential."
        else:
            return "AI Confidence: Critical - Strong indicators of fraud or spoilage. Reject."
    
    def _identify_risk_factors(self, text: str) -> list:
        """Identify risk factors mentioned in donation"""
        
        risk_factors = []
        for keyword in self.SUSPICIOUS_KEYWORDS.keys():
            if keyword in text:
                risk_factors.append(f"⚠️ Potential {keyword}")
        
        return risk_factors
    
    def _identify_positive_factors(self, text: str) -> list:
        """Identify positive factors mentioned in donation"""
        
        positive_factors = []
        for keyword in self.AUTHENTIC_KEYWORDS.keys():
            if keyword in text:
                positive_factors.append(f"✓ {keyword.title()} quality indicated")
        
        return positive_factors
    
    def update_donor_reliability(self, 
                                donor_id: int, 
                                verification_status: str,
                                current_score: float) -> float:
        """
        Update donor's historical reliability score based on verification outcome
        
        Args:
            donor_id: ID of the donor
            verification_status: The verification status (Verified, Suspicious, Fake)
            current_score: Current reliability score
            
        Returns:
            Updated reliability score
        """
        
        if verification_status == "Verified":
            # Boost score for verified donations (max 100)
            return min(100, current_score + 2)
        
        elif verification_status == "Suspicious":
            # Slight penalty
            return max(0, current_score - 3)
        
        else:  # Fake
            # Significant penalty
            return max(0, current_score - 15)
    
    def batch_verify_donations(self, donations_list: list) -> list:
        """
        Verify multiple donations at once
        
        Args:
            donations_list: List of donation data dictionaries
            
        Returns:
            List of verification results
        """
        
        results = []
        for donation in donations_list:
            result = self.analyze_donation(donation)
            results.append(result)
        
        return results


# Initialize the service
authenticity_service = AuthenticityVerificationService()
