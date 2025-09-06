"""
Demo Script for Tender AI Prediction System
This script demonstrates the capabilities of the ML system with sample data.
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime
import json
import warnings
warnings.filterwarnings('ignore')

from prediction_engine import TenderPredictionEngine
from data_processing import DataPreprocessor, PDFFeatureExtractor, DataValidator


def create_sample_tender_data():
    """Create sample tender data for demonstration."""
    np.random.seed(42)
    data = {
        'Tender_Amount': np.random.uniform(50000, 500000, 100),
        'Awarded_Amount': np.random.uniform(45000, 480000, 100),
        'award_delay_days': np.random.randint(1, 30, 100),
        'Award_Year': np.random.choice([2021, 2022, 2023], 100),
        'Award_Month': np.random.randint(1, 13, 100),
        'Tender_to_Award_Ratio': np.random.uniform(0.85, 1.0, 100),
        'Agency_encoded': np.random.randint(1, 6, 100),
        'Supplier_Name_encoded': np.random.randint(1, 10, 100),
        'Award_Success (Label)': np.random.choice([0, 1], 100, p=[0.3, 0.7])
    }
    return pd.DataFrame(data)


def create_sample_contractor_data():
    """Create sample contractor data for demonstration."""
    np.random.seed(42)
    data = {
        'contractor_name': [f'Contractor_{i}' for i in range(1, 21)],
        'license_category': np.random.choice(['A', 'B', 'C'], 20),
        'specialization': np.random.choice(['Road Construction', 'Building', 'Bridge', 'Infrastructure'], 20),
        'bid_amount': np.random.uniform(1e6, 5e6, 20),
        'project_duration': np.random.randint(180, 365, 20),
        'warranty_offered': np.random.randint(12, 60, 20),
        'years_experience': np.random.randint(5, 30, 20),
        'success_rate': np.random.uniform(70, 100, 20),
        'client_rating': np.random.randint(1, 6, 20),
        'rejection_history': np.random.randint(0, 5, 20),
        'safety_certification': np.random.choice([0, 1], 20),
        'material_source_certainty': np.random.uniform(75, 100, 20)
    }
    return pd.DataFrame(data)


def demo_tender_prediction():
    """Demonstrate tender prediction capabilities."""
    print("🎯 TENDER PREDICTION DEMO")
    print("=" * 50)
    
    # Initialize prediction engine
    engine = TenderPredictionEngine()
    
    # Create sample data
    tender_data = create_sample_tender_data()
    contractor_data = create_sample_contractor_data()
    
    # Initialize models
    engine.initialize_models(tender_data, contractor_data)
    
    # Test tender prediction
    test_tender = {
        'Tender_Amount': 250000,
        'Awarded_Amount': 240000,
        'award_delay_days': 5,
        'Award_Year': 2023,
        'Award_Month': 6,
        'Tender_to_Award_Ratio': 0.96,
        'Agency_encoded': 2,
        'Supplier_Name_encoded': 5
    }
    
    print("Testing tender prediction...")
    prediction = engine.predict_tender_success(test_tender)
    
    print(f"Tender Amount: ${test_tender['Tender_Amount']:,.2f}")
    print(f"Prediction: {'Awarded' if prediction['prediction'] == 1 else 'Not Awarded'}")
    print(f"Probability: {prediction['probability']:.2%}")
    print(f"Confidence: {prediction['confidence']}")
    print(f"Cluster: {prediction['cluster']}")
    
    return prediction


def demo_contractor_ranking():
    """Demonstrate contractor ranking capabilities."""
    print("\n🏆 CONTRACTOR RANKING DEMO")
    print("=" * 50)
    
    # Initialize prediction engine
    engine = TenderPredictionEngine()
    
    # Create sample data
    contractor_data = create_sample_contractor_data()
    
    # Initialize models
    engine.initialize_models(contractor_data=contractor_data)
    
    # Test contractor ranking
    contractor_list = contractor_data.to_dict('records')
    rankings = engine.rank_contractors(contractor_list)
    
    print("Top 10 Contractors:")
    print("-" * 80)
    print(f"{'Rank':<4} {'Name':<15} {'Score':<8} {'Win Prob':<10} {'Bid Amount':<12} {'Tech Merit':<10}")
    print("-" * 80)
    
    for _, row in rankings.head(10).iterrows():
        print(f"{row['rank']:<4} {row['contractor_name']:<15} {row['composite_score']:<8.2f} "
              f"{row['win_probability']:<10.2%} ${row['bid_amount']:<11,.0f} {row['technical_merit']:<10.2f}")
    
    return rankings


def demo_comprehensive_analysis():
    """Demonstrate comprehensive analysis capabilities."""
    print("\n📊 COMPREHENSIVE ANALYSIS DEMO")
    print("=" * 50)
    
    # Initialize prediction engine
    engine = TenderPredictionEngine()
    
    # Create sample data
    tender_data = create_sample_tender_data()
    contractor_data = create_sample_contractor_data()
    
    # Initialize models
    engine.initialize_models(tender_data, contractor_data)
    
    # Test comprehensive analysis
    test_tender = {
        'Tender_Amount': 300000,
        'Awarded_Amount': 285000,
        'award_delay_days': 8,
        'Award_Year': 2023,
        'Award_Month': 7,
        'Tender_to_Award_Ratio': 0.95,
        'Agency_encoded': 3,
        'Supplier_Name_encoded': 7
    }
    
    contractor_list = contractor_data.to_dict('records')
    
    print("Performing comprehensive analysis...")
    analysis = engine.analyze_tender_competitiveness(test_tender, contractor_list)
    
    print(f"\nTender Prediction: {'Awarded' if analysis['tender_prediction']['prediction'] == 1 else 'Not Awarded'}")
    print(f"Success Probability: {analysis['tender_prediction']['probability']:.2%}")
    
    print(f"\nMarket Analysis:")
    print(f"- Total Contractors: {analysis['market_analysis']['total_contractors']}")
    print(f"- High Quality Contractors: {analysis['market_analysis']['high_quality_contractors']}")
    print(f"- Market Competitiveness: {analysis['market_analysis']['market_competitiveness']}")
    
    print(f"\nRisk Assessment:")
    print(f"- Risk Level: {analysis['risk_assessment']['risk_level']}")
    print(f"- Identified Risks: {', '.join(analysis['risk_assessment']['identified_risks']) if analysis['risk_assessment']['identified_risks'] else 'None'}")
    
    print(f"\nRecommendations:")
    for i, rec in enumerate(analysis['recommendations'], 1):
        print(f"{i}. {rec}")
    
    return analysis


def demo_data_processing():
    """Demonstrate data processing capabilities."""
    print("\n🔧 DATA PROCESSING DEMO")
    print("=" * 50)
    
    # Initialize data processor
    processor = DataPreprocessor()
    validator = DataValidator()
    
    # Create sample data with some issues
    data = create_sample_contractor_data()
    
    # Introduce some data quality issues
    data.loc[0, 'bid_amount'] = np.nan  # Missing value
    data.loc[1, 'client_rating'] = 6    # Invalid rating
    data.loc[2, 'license_category'] = 'D'  # Invalid category
    
    print("Original data issues:")
    print(f"- Missing values: {data.isnull().sum().sum()}")
    print(f"- Invalid client ratings: {(data['client_rating'] > 5).sum()}")
    print(f"- Invalid license categories: {(data['license_category'] == 'D').sum()}")
    
    # Clean data
    cleaned_data = processor.clean_contractor_data(data)
    
    print("\nAfter cleaning:")
    print(f"- Missing values: {cleaned_data.isnull().sum().sum()}")
    print(f"- Invalid client ratings: {(cleaned_data['client_rating'] > 5).sum()}")
    print(f"- Invalid license categories: {(cleaned_data['license_category'] == 'D').sum()}")
    
    # Validate data
    validation_errors = validator.validate_data(cleaned_data)
    quality_report = validator.get_data_quality_report(cleaned_data)
    
    print(f"\nData Quality Report:")
    print(f"- Total rows: {quality_report['total_rows']}")
    print(f"- Missing data percentage: {quality_report['missing_data_percentage']:.2f}%")
    print(f"- Duplicate rows: {quality_report['duplicate_rows']}")
    print(f"- Validation errors: {len(validation_errors)}")
    
    return cleaned_data, quality_report


def demo_visualizations():
    """Demonstrate visualization capabilities."""
    print("\n📈 VISUALIZATION DEMO")
    print("=" * 50)
    
    # Create sample data
    contractor_data = create_sample_contractor_data()
    
    # Initialize prediction engine
    engine = TenderPredictionEngine()
    engine.initialize_models(contractor_data=contractor_data)
    
    # Rank contractors
    contractor_list = contractor_data.to_dict('records')
    rankings = engine.rank_contractors(contractor_list)
    
    # Create visualizations
    fig, axes = plt.subplots(2, 2, figsize=(15, 12))
    
    # 1. Composite Score Distribution
    axes[0, 0].hist(rankings['composite_score'], bins=10, alpha=0.7, color='skyblue')
    axes[0, 0].set_title('Composite Score Distribution')
    axes[0, 0].set_xlabel('Composite Score')
    axes[0, 0].set_ylabel('Frequency')
    
    # 2. Win Probability vs Bid Amount
    scatter = axes[0, 1].scatter(rankings['bid_amount'], rankings['win_probability'], 
                                c=rankings['composite_score'], cmap='viridis', alpha=0.7)
    axes[0, 1].set_title('Win Probability vs Bid Amount')
    axes[0, 1].set_xlabel('Bid Amount ($)')
    axes[0, 1].set_ylabel('Win Probability')
    plt.colorbar(scatter, ax=axes[0, 1], label='Composite Score')
    
    # 3. Top 10 Contractors by Rank
    top_10 = rankings.head(10)
    axes[1, 0].barh(range(len(top_10)), top_10['composite_score'], color='lightcoral')
    axes[1, 0].set_yticks(range(len(top_10)))
    axes[1, 0].set_yticklabels(top_10['contractor_name'], fontsize=8)
    axes[1, 0].set_title('Top 10 Contractors by Composite Score')
    axes[1, 0].set_xlabel('Composite Score')
    
    # 4. Technical Merit vs Experience
    axes[1, 1].scatter(contractor_data['years_experience'], rankings['technical_merit'], 
                      alpha=0.7, color='green')
    axes[1, 1].set_title('Technical Merit vs Years of Experience')
    axes[1, 1].set_xlabel('Years of Experience')
    axes[1, 1].set_ylabel('Technical Merit')
    
    plt.tight_layout()
    plt.savefig('ml_showcase/demo_visualizations.png', dpi=300, bbox_inches='tight')
    plt.show()
    
    print("Visualizations saved as 'demo_visualizations.png'")
    
    return rankings


def demo_pdf_extraction():
    """Demonstrate PDF feature extraction capabilities."""
    print("\n📄 PDF EXTRACTION DEMO")
    print("=" * 50)
    
    # Initialize PDF extractor
    extractor = PDFFeatureExtractor()
    
    # Create sample text that mimics PDF content
    sample_text = """
    Contractor Name: ABC Construction Ltd
    License Category: A
    Specialization: Road Construction
    Bid Amount: 2,500,000
    Project Duration (days): 300
    Warranty (months): 24
    Years of Experience: 15
    Success Rate (%): 85.5
    Client Rating (1-5): 4
    Rejection History (count): 2
    Safety Certification (Yes/No): Yes
    Material Source Certainty (%): 92.0
    """
    
    print("Sample PDF text:")
    print(sample_text)
    
    # Extract features
    features = extractor.extract_features_from_text(sample_text)
    
    print("\nExtracted features:")
    for key, value in features.items():
        print(f"- {key}: {value}")
    
    return features


def generate_demo_report():
    """Generate a comprehensive demo report."""
    print("\n📋 GENERATING DEMO REPORT")
    print("=" * 50)
    
    # Run all demos
    tender_prediction = demo_tender_prediction()
    contractor_rankings = demo_contractor_ranking()
    comprehensive_analysis = demo_comprehensive_analysis()
    cleaned_data, quality_report = demo_data_processing()
    rankings = demo_visualizations()
    pdf_features = demo_pdf_extraction()
    
    # Generate report
    report = {
        "demo_timestamp": datetime.now().isoformat(),
        "tender_prediction": tender_prediction,
        "top_5_contractors": contractor_rankings.head(5).to_dict('records'),
        "market_analysis": comprehensive_analysis['market_analysis'],
        "risk_assessment": comprehensive_analysis['risk_assessment'],
        "data_quality": quality_report,
        "pdf_extraction": pdf_features,
        "summary": {
            "total_contractors_analyzed": len(contractor_rankings),
            "average_composite_score": contractor_rankings['composite_score'].mean(),
            "highest_win_probability": contractor_rankings['win_probability'].max(),
            "data_quality_score": 100 - quality_report['missing_data_percentage']
        }
    }
    
    # Save report
    with open('ml_showcase/demo_report.json', 'w') as f:
        json.dump(report, f, indent=2, default=str)
    
    print("Demo report saved as 'demo_report.json'")
    
    return report


def main():
    """Main demo function."""
    print("🚀 TENDER AI PREDICTION SYSTEM - DEMO")
    print("=" * 60)
    print("This demo showcases the capabilities of the ML-powered tender prediction system.")
    print("=" * 60)
    
    try:
        # Run comprehensive demo
        report = generate_demo_report()
        
        print("\n✅ DEMO COMPLETED SUCCESSFULLY!")
        print("=" * 60)
        print("Key Results:")
        print(f"- Tender Success Probability: {report['tender_prediction']['probability']:.2%}")
        print(f"- Top Contractor: {report['top_5_contractors'][0]['contractor_name']}")
        print(f"- Average Composite Score: {report['summary']['average_composite_score']:.2f}")
        print(f"- Data Quality Score: {report['summary']['data_quality_score']:.1f}%")
        print("\nCheck the generated files:")
        print("- demo_visualizations.png")
        print("- demo_report.json")
        
    except Exception as e:
        print(f"❌ Demo failed with error: {str(e)}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()


