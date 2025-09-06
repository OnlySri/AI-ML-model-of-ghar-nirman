"""
Advanced Prediction Engine for Tender Analysis
Combines multiple ML models for comprehensive tender and contractor evaluation.
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Tuple
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

from .core_models import TenderAwardPredictor, ContractorRankingSystem
from .data_processing import DataPreprocessor, DataValidator


class TenderPredictionEngine:
    """
    Main prediction engine that orchestrates all ML models for tender analysis.
    Provides comprehensive prediction and ranking capabilities.
    """
    
    def __init__(self):
        self.tender_predictor = TenderAwardPredictor()
        self.contractor_ranker = ContractorRankingSystem()
        self.data_preprocessor = DataPreprocessor()
        self.data_validator = DataValidator()
        self.is_initialized = False
    
    def initialize_models(self, tender_data: pd.DataFrame = None, contractor_data: pd.DataFrame = None):
        """Initialize all models with provided or sample data."""
        print("Initializing ML models...")
        
        # Initialize tender predictor
        if tender_data is not None:
            X, y = self.tender_predictor.prepare_data(tender_data)
            self.tender_predictor.train_model(X, y)
        else:
            # Load pre-trained model if available
            try:
                self.tender_predictor.load_model("ml_showcase/models/tender_model")
                print("Loaded pre-trained tender model")
            except:
                print("No pre-trained model found, using sample data")
                sample_data = self._create_sample_tender_data()
                X, y = self.tender_predictor.prepare_data(sample_data)
                self.tender_predictor.train_model(X, y)
        
        # Initialize contractor ranking system
        if contractor_data is not None:
            processed_data = self.data_preprocessor.clean_contractor_data(contractor_data)
            feature_cols = [col for col in processed_data.columns if col not in ['contractor_name']]
            X = processed_data[feature_cols]
            y = (self.contractor_ranker.calculate_composite_score(contractor_data) >= 
                 np.percentile(self.contractor_ranker.calculate_composite_score(contractor_data), 70)).astype(int)
            self.contractor_ranker.train_model(X, y)
        else:
            # Use sample data
            sample_data = self._create_sample_contractor_data()
            processed_data = self.data_preprocessor.clean_contractor_data(sample_data)
            feature_cols = [col for col in processed_data.columns if col not in ['contractor_name']]
            X = processed_data[feature_cols]
            y = (self.contractor_ranker.calculate_composite_score(sample_data) >= 
                 np.percentile(self.contractor_ranker.calculate_composite_score(sample_data), 70)).astype(int)
            self.contractor_ranker.train_model(X, y)
        
        self.is_initialized = True
        print("Models initialized successfully!")
    
    def predict_tender_success(self, tender_data: Dict) -> Dict:
        """Predict if a tender will be awarded successfully."""
        if not self.is_initialized:
            self.initialize_models()
        
        # Convert to DataFrame
        df = pd.DataFrame([tender_data])
        df = self.data_preprocessor.clean_tender_data(df)
        
        # Prepare features
        X, _ = self.tender_predictor.prepare_data(df)
        
        # Make prediction
        prediction_result = self.tender_predictor.predict(X)
        
        return {
            'prediction': int(prediction_result['predictions'][0]),
            'probability': float(prediction_result['probabilities'][0]),
            'cluster': int(prediction_result['clusters'][0]),
            'confidence': 'High' if prediction_result['probabilities'][0] > 0.8 else 'Medium' if prediction_result['probabilities'][0] > 0.6 else 'Low'
        }
    
    def rank_contractors(self, contractor_data: List[Dict]) -> pd.DataFrame:
        """Rank contractors based on multiple criteria."""
        if not self.is_initialized:
            self.initialize_models()
        
        # Convert to DataFrame
        df = pd.DataFrame(contractor_data)
        df = self.data_preprocessor.clean_contractor_data(df)
        
        # Validate data quality
        validation_errors = self.data_validator.validate_data(df)
        if validation_errors:
            print("Warning: Data validation issues found:", validation_errors)
        
        # Rank contractors
        rankings = self.contractor_ranker.predict_winner(df)
        
        return rankings
    
    def analyze_tender_competitiveness(self, tender_data: Dict, contractor_data: List[Dict]) -> Dict:
        """Comprehensive analysis of tender competitiveness."""
        if not self.is_initialized:
            self.initialize_models()
        
        # Predict tender success
        tender_prediction = self.predict_tender_success(tender_data)
        
        # Rank contractors
        contractor_rankings = self.rank_contractors(contractor_data)
        
        # Calculate market analysis
        market_analysis = self._analyze_market_conditions(contractor_rankings)
        
        # Risk assessment
        risk_assessment = self._assess_risks(tender_data, contractor_rankings)
        
        return {
            'tender_prediction': tender_prediction,
            'contractor_rankings': contractor_rankings.to_dict('records'),
            'market_analysis': market_analysis,
            'risk_assessment': risk_assessment,
            'recommendations': self._generate_recommendations(tender_prediction, contractor_rankings, market_analysis)
        }
    
    def _analyze_market_conditions(self, contractor_rankings: pd.DataFrame) -> Dict:
        """Analyze market conditions based on contractor data."""
        total_contractors = len(contractor_rankings)
        high_quality_contractors = len(contractor_rankings[contractor_rankings['composite_score'] > 70])
        avg_bid_amount = contractor_rankings['bid_amount'].mean()
        bid_std = contractor_rankings['bid_amount'].std()
        
        return {
            'total_contractors': total_contractors,
            'high_quality_contractors': high_quality_contractors,
            'quality_ratio': high_quality_contractors / total_contractors if total_contractors > 0 else 0,
            'avg_bid_amount': avg_bid_amount,
            'bid_variability': bid_std / avg_bid_amount if avg_bid_amount > 0 else 0,
            'market_competitiveness': 'High' if high_quality_contractors > total_contractors * 0.6 else 'Medium' if high_quality_contractors > total_contractors * 0.3 else 'Low'
        }
    
    def _assess_risks(self, tender_data: Dict, contractor_rankings: pd.DataFrame) -> Dict:
        """Assess risks associated with the tender."""
        risks = []
        risk_level = 'Low'
        
        # Check if there are enough qualified contractors
        qualified_contractors = len(contractor_rankings[contractor_rankings['composite_score'] > 60])
        if qualified_contractors < 3:
            risks.append("Limited qualified contractors")
            risk_level = 'High'
        
        # Check bid amount variability
        bid_cv = contractor_rankings['bid_amount'].std() / contractor_rankings['bid_amount'].mean()
        if bid_cv > 0.3:
            risks.append("High bid amount variability")
            if risk_level == 'Low':
                risk_level = 'Medium'
        
        # Check for very low bids (potential red flags)
        avg_bid = contractor_rankings['bid_amount'].mean()
        low_bids = len(contractor_rankings[contractor_rankings['bid_amount'] < avg_bid * 0.7])
        if low_bids > 0:
            risks.append(f"{low_bids} unusually low bids detected")
            if risk_level == 'Low':
                risk_level = 'Medium'
        
        return {
            'risk_level': risk_level,
            'identified_risks': risks,
            'qualified_contractors': qualified_contractors,
            'bid_variability': bid_cv
        }
    
    def _generate_recommendations(self, tender_prediction: Dict, contractor_rankings: pd.DataFrame, market_analysis: Dict) -> List[str]:
        """Generate actionable recommendations."""
        recommendations = []
        
        # Tender success recommendations
        if tender_prediction['probability'] < 0.6:
            recommendations.append("Consider revising tender requirements to increase success probability")
        
        # Market competitiveness recommendations
        if market_analysis['market_competitiveness'] == 'Low':
            recommendations.append("Extend tender deadline to attract more qualified contractors")
        
        # Risk mitigation recommendations
        if len(contractor_rankings) < 5:
            recommendations.append("Consider advertising the tender more broadly")
        
        # Quality recommendations
        top_contractor = contractor_rankings.iloc[0]
        if top_contractor['composite_score'] < 80:
            recommendations.append("Consider additional quality requirements for contractors")
        
        return recommendations
    
    def create_comprehensive_report(self, analysis_result: Dict, save_path: str = None) -> str:
        """Create a comprehensive analysis report."""
        report = f"""
# TENDER ANALYSIS REPORT
Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

## TENDER PREDICTION
- Success Probability: {analysis_result['tender_prediction']['probability']:.2%}
- Prediction: {'Awarded' if analysis_result['tender_prediction']['prediction'] == 1 else 'Not Awarded'}
- Confidence: {analysis_result['tender_prediction']['confidence']}

## TOP 5 CONTRACTORS
"""
        
        for i, contractor in enumerate(analysis_result['contractor_rankings'][:5]):
            report += f"""
{i+1}. {contractor['contractor_name']}
   - Composite Score: {contractor['composite_score']:.2f}
   - Win Probability: {contractor['win_probability']:.2%}
   - Bid Amount: ${contractor['bid_amount']:,.2f}
   - Technical Merit: {contractor['technical_merit']:.2f}
"""
        
        report += f"""
## MARKET ANALYSIS
- Total Contractors: {analysis_result['market_analysis']['total_contractors']}
- High Quality Contractors: {analysis_result['market_analysis']['high_quality_contractors']}
- Market Competitiveness: {analysis_result['market_analysis']['market_competitiveness']}
- Average Bid Amount: ${analysis_result['market_analysis']['avg_bid_amount']:,.2f}

## RISK ASSESSMENT
- Risk Level: {analysis_result['risk_assessment']['risk_level']}
- Qualified Contractors: {analysis_result['risk_assessment']['qualified_contractors']}
- Identified Risks: {', '.join(analysis_result['risk_assessment']['identified_risks']) if analysis_result['risk_assessment']['identified_risks'] else 'None'}

## RECOMMENDATIONS
"""
        for i, rec in enumerate(analysis_result['recommendations'], 1):
            report += f"{i}. {rec}\n"
        
        if save_path:
            with open(save_path, 'w') as f:
                f.write(report)
        
        return report
    
    def _create_sample_tender_data(self) -> pd.DataFrame:
        """Create sample tender data for model initialization."""
        np.random.seed(42)
        data = {
            'Tender_Amount': np.random.uniform(50000, 500000, 1000),
            'Awarded_Amount': np.random.uniform(45000, 480000, 1000),
            'award_delay_days': np.random.randint(1, 30, 1000),
            'Award_Year': np.random.choice([2021, 2022, 2023], 1000),
            'Award_Month': np.random.randint(1, 13, 1000),
            'Tender_to_Award_Ratio': np.random.uniform(0.85, 1.0, 1000),
            'Agency_encoded': np.random.randint(1, 6, 1000),
            'Supplier_Name_encoded': np.random.randint(1, 10, 1000),
            'Award_Success (Label)': np.random.choice([0, 1], 1000, p=[0.3, 0.7])
        }
        return pd.DataFrame(data)
    
    def _create_sample_contractor_data(self) -> pd.DataFrame:
        """Create sample contractor data for model initialization."""
        np.random.seed(42)
        data = {
            'contractor_name': [f'Contractor_{i}' for i in range(1, 201)],
            'license_category': np.random.choice(['A', 'B', 'C'], 200),
            'specialization': np.random.choice(['Road Construction', 'Building', 'Bridge', 'Infrastructure'], 200),
            'bid_amount': np.random.uniform(1e6, 5e6, 200),
            'project_duration': np.random.randint(180, 365, 200),
            'warranty_offered': np.random.randint(12, 60, 200),
            'years_experience': np.random.randint(5, 30, 200),
            'success_rate': np.random.uniform(70, 100, 200),
            'client_rating': np.random.randint(1, 6, 200),
            'rejection_history': np.random.randint(0, 5, 200),
            'safety_certification': np.random.choice([0, 1], 200),
            'material_source_certainty': np.random.uniform(75, 100, 200)
        }
        return pd.DataFrame(data)


