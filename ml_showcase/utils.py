"""
Utility functions for the Tender AI Prediction System
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, List, Any, Optional, Tuple
import json
import os
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')


def save_model_artifacts(model, scaler, kmeans, filepath: str):
    """Save model artifacts to disk."""
    import joblib
    
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    joblib.dump(model, f"{filepath}_model.pkl")
    joblib.dump(scaler, f"{filepath}_scaler.pkl")
    joblib.dump(kmeans, f"{filepath}_kmeans.pkl")


def load_model_artifacts(filepath: str):
    """Load model artifacts from disk."""
    import joblib
    
    model = joblib.load(f"{filepath}_model.pkl")
    scaler = joblib.load(f"{filepath}_scaler.pkl")
    kmeans = joblib.load(f"{filepath}_kmeans.pkl")
    
    return model, scaler, kmeans


def create_sample_tender_data(n_samples: int = 1000) -> pd.DataFrame:
    """Create sample tender data for testing and demonstration."""
    np.random.seed(42)
    
    data = {
        'Tender_Amount': np.random.uniform(50000, 500000, n_samples),
        'Awarded_Amount': np.random.uniform(45000, 480000, n_samples),
        'award_delay_days': np.random.randint(1, 30, n_samples),
        'Award_Year': np.random.choice([2021, 2022, 2023], n_samples),
        'Award_Month': np.random.randint(1, 13, n_samples),
        'Tender_to_Award_Ratio': np.random.uniform(0.85, 1.0, n_samples),
        'Agency_encoded': np.random.randint(1, 6, n_samples),
        'Supplier_Name_encoded': np.random.randint(1, 10, n_samples),
        'Award_Success (Label)': np.random.choice([0, 1], n_samples, p=[0.3, 0.7])
    }
    
    return pd.DataFrame(data)


def create_sample_contractor_data(n_samples: int = 200) -> pd.DataFrame:
    """Create sample contractor data for testing and demonstration."""
    np.random.seed(42)
    
    data = {
        'contractor_name': [f'Contractor_{i}' for i in range(1, n_samples + 1)],
        'license_category': np.random.choice(['A', 'B', 'C'], n_samples),
        'specialization': np.random.choice(['Road Construction', 'Building', 'Bridge', 'Infrastructure'], n_samples),
        'bid_amount': np.random.uniform(1e6, 5e6, n_samples),
        'project_duration': np.random.randint(180, 365, n_samples),
        'warranty_offered': np.random.randint(12, 60, n_samples),
        'years_experience': np.random.randint(5, 30, n_samples),
        'success_rate': np.random.uniform(70, 100, n_samples),
        'client_rating': np.random.randint(1, 6, n_samples),
        'rejection_history': np.random.randint(0, 5, n_samples),
        'safety_certification': np.random.choice([0, 1], n_samples),
        'material_source_certainty': np.random.uniform(75, 100, n_samples)
    }
    
    return pd.DataFrame(data)


def calculate_metrics(y_true: np.ndarray, y_pred: np.ndarray, y_prob: np.ndarray = None) -> Dict[str, float]:
    """Calculate comprehensive evaluation metrics."""
    from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
    
    metrics = {
        'accuracy': accuracy_score(y_true, y_pred),
        'precision': precision_score(y_true, y_pred, zero_division=0),
        'recall': recall_score(y_true, y_pred, zero_division=0),
        'f1_score': f1_score(y_true, y_pred, zero_division=0)
    }
    
    if y_prob is not None:
        metrics['roc_auc'] = roc_auc_score(y_true, y_prob)
    
    return metrics


def plot_feature_importance(feature_names: List[str], importances: np.ndarray, 
                          title: str = "Feature Importance", save_path: str = None):
    """Plot feature importance."""
    plt.figure(figsize=(10, 6))
    
    # Sort features by importance
    indices = np.argsort(importances)[::-1]
    
    plt.bar(range(len(importances)), importances[indices])
    plt.title(title)
    plt.xlabel('Features')
    plt.ylabel('Importance')
    plt.xticks(range(len(importances)), [feature_names[i] for i in indices], rotation=45)
    plt.tight_layout()
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.show()


def plot_confusion_matrix(y_true: np.ndarray, y_pred: np.ndarray, 
                         labels: List[str] = None, save_path: str = None):
    """Plot confusion matrix."""
    from sklearn.metrics import confusion_matrix
    
    cm = confusion_matrix(y_true, y_pred)
    
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=labels or ['Not Awarded', 'Awarded'],
                yticklabels=labels or ['Not Awarded', 'Awarded'])
    plt.title('Confusion Matrix')
    plt.xlabel('Predicted')
    plt.ylabel('Actual')
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.show()


def plot_roc_curve(y_true: np.ndarray, y_prob: np.ndarray, save_path: str = None):
    """Plot ROC curve."""
    from sklearn.metrics import roc_curve, auc
    
    fpr, tpr, _ = roc_curve(y_true, y_prob)
    roc_auc = auc(fpr, tpr)
    
    plt.figure(figsize=(8, 6))
    plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (AUC = {roc_auc:.2f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate')
    plt.ylabel('True Positive Rate')
    plt.title('Receiver Operating Characteristic (ROC) Curve')
    plt.legend(loc="lower right")
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.show()


def create_radar_chart(data: pd.DataFrame, categories: List[str], 
                      title: str = "Radar Chart", save_path: str = None):
    """Create radar chart for multi-dimensional data."""
    # Number of variables
    N = len(categories)
    
    # Compute angle for each axis
    angles = [n / float(N) * 2 * np.pi for n in range(N)]
    angles += angles[:1]  # Complete the circle
    
    # Initialize the plot
    fig, ax = plt.subplots(figsize=(10, 10), subplot_kw=dict(projection='polar'))
    
    # Plot data for each row
    for idx, row in data.iterrows():
        values = row[categories].values.flatten().tolist()
        values += values[:1]  # Complete the circle
        
        ax.plot(angles, values, 'o-', linewidth=2, label=row.get('name', f'Item {idx}'))
        ax.fill(angles, values, alpha=0.25)
    
    # Add category labels
    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(categories)
    
    # Add title
    plt.title(title, size=16, pad=20)
    
    # Add legend
    plt.legend(loc='upper right', bbox_to_anchor=(1.3, 1.0))
    
    if save_path:
        plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.show()


def export_results_to_json(results: Dict[str, Any], filepath: str):
    """Export results to JSON file."""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    
    with open(filepath, 'w') as f:
        json.dump(results, f, indent=2, default=str)


def export_results_to_csv(data: pd.DataFrame, filepath: str):
    """Export DataFrame to CSV file."""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    data.to_csv(filepath, index=False)


def generate_report_summary(results: Dict[str, Any]) -> str:
    """Generate a text summary of results."""
    summary = f"""
# TENDER AI PREDICTION SYSTEM - ANALYSIS SUMMARY
Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

## PREDICTION RESULTS
- Tender Success Probability: {results.get('tender_prediction', {}).get('probability', 'N/A'):.2%}
- Prediction: {'Awarded' if results.get('tender_prediction', {}).get('prediction', 0) == 1 else 'Not Awarded'}
- Confidence Level: {results.get('tender_prediction', {}).get('confidence', 'N/A')}

## CONTRACTOR RANKINGS
"""
    
    if 'contractor_rankings' in results:
        for i, contractor in enumerate(results['contractor_rankings'][:5], 1):
            summary += f"""
{i}. {contractor.get('contractor_name', 'N/A')}
   - Composite Score: {contractor.get('composite_score', 0):.2f}
   - Win Probability: {contractor.get('win_probability', 0):.2%}
   - Bid Amount: ${contractor.get('bid_amount', 0):,.2f}
"""
    
    if 'market_analysis' in results:
        summary += f"""
## MARKET ANALYSIS
- Total Contractors: {results['market_analysis'].get('total_contractors', 'N/A')}
- Market Competitiveness: {results['market_analysis'].get('market_competitiveness', 'N/A')}
- Average Bid Amount: ${results['market_analysis'].get('avg_bid_amount', 0):,.2f}
"""
    
    if 'risk_assessment' in results:
        summary += f"""
## RISK ASSESSMENT
- Risk Level: {results['risk_assessment'].get('risk_level', 'N/A')}
- Identified Risks: {', '.join(results['risk_assessment'].get('identified_risks', []))}
"""
    
    return summary


def validate_input_data(data: Dict[str, Any], required_fields: List[str]) -> Tuple[bool, List[str]]:
    """Validate input data against required fields."""
    errors = []
    
    for field in required_fields:
        if field not in data:
            errors.append(f"Missing required field: {field}")
        elif data[field] is None:
            errors.append(f"Field {field} cannot be None")
    
    return len(errors) == 0, errors


def format_currency(amount: float) -> str:
    """Format currency amount."""
    return f"${amount:,.2f}"


def format_percentage(value: float) -> str:
    """Format percentage value."""
    return f"{value:.2%}"


def get_system_info() -> Dict[str, Any]:
    """Get system information."""
    import platform
    import sys
    
    return {
        "python_version": sys.version,
        "platform": platform.platform(),
        "architecture": platform.architecture(),
        "processor": platform.processor(),
        "timestamp": datetime.now().isoformat()
    }


