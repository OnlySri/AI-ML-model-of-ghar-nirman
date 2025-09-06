"""
Core Machine Learning Models for Tender Prediction System
This module contains the main ML algorithms and model training logic.
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.cluster import KMeans
import xgboost as xgb
import joblib
from typing import Dict, List, Tuple
import matplotlib.pyplot as plt


class TenderAwardPredictor:
    """
    XGBoost-based model for predicting tender award success.
    Uses government procurement data to predict if a tender will be awarded.
    """
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.kmeans = None
        self.feature_columns = [
            'Tender_Amount', 'Awarded_Amount', 'award_delay_days',
            'Award_Year', 'Award_Month', 'Tender_to_Award_Ratio',
            'Agency_encoded', 'Supplier_Name_encoded'
        ]
    
    def prepare_data(self, df: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare data for training/prediction."""
        # Select features
        X = df[self.feature_columns].values
        y = df['Award_Success (Label)'].values if 'Award_Success (Label)' in df.columns else None
        
        return X, y
    
    def train_model(self, X: np.ndarray, y: np.ndarray) -> Dict:
        """Train XGBoost model with hyperparameter optimization."""
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train XGBoost model
        self.model = xgb.XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            eval_metric='logloss'
        )
        
        # Train with early stopping
        self.model.fit(
            X_train_scaled, y_train,
            eval_set=[(X_test_scaled, y_test)],
            early_stopping_rounds=10,
            verbose=False
        )
        
        # Train KMeans for clustering
        self.kmeans = KMeans(n_clusters=3, random_state=42)
        self.kmeans.fit(X_train_scaled)
        
        # Calculate metrics
        train_score = self.model.score(X_train_scaled, y_train)
        test_score = self.model.score(X_test_scaled, y_test)
        
        return {
            'train_accuracy': train_score,
            'test_accuracy': test_score,
            'feature_importance': dict(zip(
                self.feature_columns, 
                self.model.feature_importances_
            ))
        }
    
    def predict(self, X: np.ndarray) -> Dict:
        """Make predictions on new data."""
        if self.model is None:
            raise ValueError("Model not trained yet. Call train_model() first.")
        
        X_scaled = self.scaler.transform(X)
        predictions = self.model.predict(X_scaled)
        probabilities = self.model.predict_proba(X_scaled)
        clusters = self.kmeans.predict(X_scaled)
        
        return {
            'predictions': predictions,
            'probabilities': probabilities[:, 1],  # Probability of success
            'clusters': clusters
        }
    
    def save_model(self, filepath: str):
        """Save trained model and scaler."""
        joblib.dump(self.model, f"{filepath}_model.pkl")
        joblib.dump(self.scaler, f"{filepath}_scaler.pkl")
        joblib.dump(self.kmeans, f"{filepath}_kmeans.pkl")
    
    def load_model(self, filepath: str):
        """Load pre-trained model and scaler."""
        self.model = joblib.load(f"{filepath}_model.pkl")
        self.scaler = joblib.load(f"{filepath}_scaler.pkl")
        self.kmeans = joblib.load(f"{filepath}_kmeans.pkl")


class ContractorRankingSystem:
    """
    Advanced ranking system for contractor evaluation using multiple ML techniques.
    Combines XGBoost classification with composite scoring for fair evaluation.
    """
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_importance = None
        
        # Expected categories for encoding
        self.categories = {
            'license_category': ['A', 'B', 'C'],
            'specialization': ['Road Construction', 'Building', 'Bridge', 'Infrastructure', 'Others']
        }
    
    def calculate_composite_score(self, df: pd.DataFrame) -> np.ndarray:
        """Calculate balanced composite score with equal parameter weighting."""
        normalized_scores = pd.DataFrame()
        
        # Parameters and their optimization direction
        params_config = {
            'bid_amount': True,  # Higher is better
            'project_duration': False,  # Lower is better
            'warranty_offered': True,
            'years_experience': True,
            'success_rate': True,
            'client_rating': True,
            'rejection_history': False,  # Lower is better
            'safety_certification': True,
            'material_source_certainty': True
        }
        
        # Normalize each parameter to 0-100 scale
        for param, higher_better in params_config.items():
            if param in df.columns:
                min_val = df[param].min()
                max_val = df[param].max()
                
                if higher_better:
                    normalized_scores[f'{param}_score'] = 100 * (df[param] - min_val) / (max_val - min_val) if max_val != min_val else 50
                else:
                    normalized_scores[f'{param}_score'] = 100 * (max_val - df[param]) / (max_val - min_val) if max_val != min_val else 50
        
        # Equal weighting of all parameters
        composite_score = normalized_scores.mean(axis=1)
        return composite_score.values
    
    def preprocess_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """Preprocess data for model training/prediction."""
        df_processed = df.copy()
        
        # Encode categorical features
        categorical_cols = ['license_category', 'specialization']
        for col in categorical_cols:
            if col in df_processed.columns:
                if col not in self.label_encoders:
                    self.label_encoders[col] = LabelEncoder()
                    self.label_encoders[col].fit(self.categories[col] + ['Unknown'])
                
                df_processed[col] = df_processed[col].apply(
                    lambda x: x if str(x) in self.label_encoders[col].classes_ else 'Unknown'
                )
                df_processed[col] = self.label_encoders[col].transform(df_processed[col])
        
        # Create engineered features
        if 'bid_amount' in df_processed.columns and 'project_duration' in df_processed.columns:
            df_processed['bid_per_day'] = df_processed['bid_amount'] / df_processed['project_duration']
        
        if 'years_experience' in df_processed.columns and 'client_rating' in df_processed.columns:
            df_processed['experience_rating_ratio'] = df_processed['years_experience'] / (df_processed['client_rating'] + 1e-6)
        
        if 'success_rate' in df_processed.columns and 'material_source_certainty' in df_processed.columns:
            df_processed['efficiency_score'] = (df_processed['success_rate'] * df_processed['material_source_certainty']) / 100
        
        # Scale numerical features
        numerical_cols = [col for col in df_processed.columns if col not in ['contractor_name'] and df_processed[col].dtype in ['int64', 'float64']]
        
        if not hasattr(self.scaler, 'n_features_in_'):
            df_processed[numerical_cols] = self.scaler.fit_transform(df_processed[numerical_cols])
        else:
            df_processed[numerical_cols] = self.scaler.transform(df_processed[numerical_cols])
        
        return df_processed
    
    def train_model(self, X: pd.DataFrame, y: pd.Series):
        """Train XGBoost classifier with early stopping."""
        X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42)
        
        self.model = xgb.XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            eval_metric='logloss',
            early_stopping_rounds=10
        )
        
        self.model.fit(
            X_train, y_train,
            eval_set=[(X_val, y_val)],
            verbose=False
        )
        
        self.feature_importance = pd.DataFrame({
            'feature': X_train.columns,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
    
    def predict_winner(self, tender_data: pd.DataFrame) -> pd.DataFrame:
        """Predict winner and rank all bidders with contractor names."""
        processed_data = self.preprocess_data(tender_data)
        feature_cols = [col for col in processed_data.columns if col not in ['contractor_name']]
        X = processed_data[feature_cols]
        
        win_probabilities = self.model.predict_proba(X)[:, 1]
        composite_scores = self.calculate_composite_score(tender_data)
        
        # Calculate technical merit score
        technical_merit = (
            tender_data.get('success_rate', 0) * 0.2 +
            tender_data.get('client_rating', 0) * 0.2 +
            tender_data.get('years_experience', 0) * 0.2 +
            tender_data.get('warranty_offered', 0) * 0.1 +
            tender_data.get('material_source_certainty', 0) * 0.2 +
            tender_data.get('safety_certification', 0) * 0.1
        )
        
        results = pd.DataFrame({
            'contractor_name': tender_data['contractor_name'],
            'win_probability': win_probabilities,
            'composite_score': composite_scores,
            'bid_amount': tender_data.get('bid_amount', 0),
            'project_duration': tender_data.get('project_duration', 0),
            'technical_merit': technical_merit,
            'predicted_winner': (win_probabilities >= 0.5).astype(int)
        })
        
        results = results.sort_values(['composite_score', 'win_probability'], ascending=False)
        results['rank'] = range(1, len(results) + 1)
        
        return results
    
    def create_visualization(self, results: pd.DataFrame, save_path: str = None):
        """Create radar chart comparison of contractors."""
        metrics = ['composite_score', 'technical_merit']
        normalized = results[['contractor_name'] + metrics].copy()
        normalized[metrics] = normalized[metrics].apply(lambda x: (x - x.min()) / (x.max() - x.min()) * 100)
        
        angles = np.linspace(0, 2 * np.pi, len(metrics), endpoint=False).tolist()
        angles += angles[:1]
        
        fig, ax = plt.subplots(figsize=(10, 8), subplot_kw={'polar': True})
        
        for idx, row in normalized.iterrows():
            values = row[metrics].tolist()
            values += values[:1]
            ax.plot(angles, values, 'o-', linewidth=2, label=row['contractor_name'])
            ax.fill(angles, values, alpha=0.1)
        
        ax.set_xticks(angles[:-1])
        ax.set_xticklabels(metrics)
        ax.set_title('Contractor Comparison (Normalized Scores)', size=14, pad=20)
        ax.legend(bbox_to_anchor=(1.3, 1.1))
        plt.tight_layout()
        
        if save_path:
            plt.savefig(save_path, dpi=300, bbox_inches='tight')
        plt.show()
        plt.close()


