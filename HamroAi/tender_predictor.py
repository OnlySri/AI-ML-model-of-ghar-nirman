import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
import xgboost as xgb
import matplotlib.pyplot as plt
from typing import Dict, List

class TenderPredictor:
    def __init__(self):
        self.required_params = {
            'contractor_name': r'Contractor Name:\s*(.+)',
            'license_category': r'License Category:\s*([A-C])',
            'specialization': r'Specialization:\s*(.+)',
            'bid_amount': r'Bid Amount:\s*([\d,]+\.?\d*)',
            'project_duration': r'Project Duration \(days\):\s*(\d+)',
            'warranty_offered': r'Warranty \(months\):\s*(\d+)',
            'years_experience': r'Years of Experience:\s*(\d+)',
            'success_rate': r'Success Rate \(%\):\s*(\d+\.?\d*)',
            'client_rating': r'Client Rating \(1-5\):\s*(\d)',
            'rejection_history': r'Rejection History \(count\):\s*(\d+)',
            'safety_certification': r'Safety Certification \(Yes/No\):\s*(\w+)',
            'material_source_certainty': r'Material Source Certainty \(%\):\s*(\d+\.?\d*)'
        }
        
        self.d_categories = {
            'license_category': ['A', 'B', 'C'],
            'specialization': ['Road Construction', 'Building', 'Bridge', 'Infrastructure', 'Others']
        }
    
        self.label_encoders = {}
        self.scaler = StandardScaler()
        self.model = None
        self.feature_importance = None

    def process_database_data(self, db_data: List[Dict]) -> pd.DataFrame:
        """Process data from database records into a DataFrame."""
        all_data = []
        
        for record in db_data:
            processed_record = {}
            for param in self.required_params.keys():
                value = record.get(param)
                
                if value is not None:
                    if param in ['bid_amount', 'success_rate', 'material_source_certainty']:
                        value = float(value)
                    elif param in ['project_duration', 'warranty_offered', 'years_experience', 
                                 'client_rating', 'rejection_history']:
                        value = int(value)
                    elif param == 'safety_certification':
                        value = 1 if str(value).lower() in ('yes', '1', 'true') else 0
                    elif param == 'specialization':
                        value = self.standardize_specialization(value)
                
                processed_record[param] = value
            
            # Handle missing values for required fields
            if 'contractor_name' not in processed_record or not processed_record['contractor_name']:
                processed_record['contractor_name'] = f"Contractor_{len(all_data)+1}"
            
            all_data.append(processed_record)
        
        df = pd.DataFrame(all_data)
        
        # Handle missing values
        for col in df.columns:
            if df[col].isnull().any():
                if col in ['license_category', 'specialization']:
                    df[col] = df[col].fillna(df[col].mode()[0])
                elif col in self.required_params:
                    if df[col].dtype in ['int64', 'float64']:
                        df[col] = df[col].fillna(df[col].median())
        
        return df

    def standardize_specialization(self, specialization: str) -> str:
        """Standardize specialization values to expected categories."""
        if not isinstance(specialization, str):
            return 'Others'
            
        specialization = specialization.strip().title()
        if 'road' in specialization.lower():
            return 'Road Construction'
        elif 'build' in specialization.lower():
            return 'Building'
        elif 'bridge' in specialization.lower():
            return 'Bridge'
        elif 'infra' in specialization.lower():
            return 'Infrastructure'
        return 'Others'

    def calculate_composite_score(self, df: pd.DataFrame) -> np.ndarray:
        """Calculate balanced composite score with equal parameter weighting"""
        normalized_scores = pd.DataFrame()
        
        # Normalize each parameter to 0-100 scale
        params_to_normalize = {
            'bid_amount': True,  # Higher is better
            'project_duration': False,
            'warranty_offered': True,  # Higher is better
            'years_experience': True,
            'success_rate': True,
            'client_rating': True,
            'rejection_history': False,
            'safety_certification': True,
            'material_source_certainty': True
        }
        
        for param, higher_better in params_to_normalize.items():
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
            if col not in self.label_encoders:
                self.label_encoders[col] = LabelEncoder()
                self.label_encoders[col].fit(self.d_categories[col] + ['Unknown'])
            
            df_processed[col] = df_processed[col].apply(
                lambda x: x if str(x) in self.label_encoders[col].classes_ else 'Unknown'
            )
            df_processed[col] = self.label_encoders[col].transform(df_processed[col])
        
        # Create additional engineered features
        df_processed['bid_per_day'] = df_processed['bid_amount'] / df_processed['project_duration']
        df_processed['experience_rating_ratio'] = df_processed['years_experience'] / (df_processed['client_rating'] + 1e-6)
        df_processed['efficiency_score'] = (df_processed['success_rate'] * df_processed['material_source_certainty']) / 100
        
        # Scale numerical features
        numerical_cols = [
            'bid_amount', 'project_duration', 'warranty_offered', 
            'years_experience', 'success_rate', 'material_source_certainty',
            'bid_per_day', 'experience_rating_ratio', 'efficiency_score'
        ]
        
        # Only fit scaler if it hasn't been fit yet (during training)
        if not hasattr(self.scaler, 'n_features_in_'):
            df_processed[numerical_cols] = self.scaler.fit_transform(df_processed[numerical_cols])
        else:
            df_processed[numerical_cols] = self.scaler.transform(df_processed[numerical_cols])
        
        return df_processed

    def train_model(self, X_train: pd.DataFrame, y_train: pd.Series):
        """Train XGBoost classifier with early stopping."""
        X_train, X_val, y_train, y_val = train_test_split(X_train, y_train, test_size=0.2, random_state=42)
        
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
            verbose=10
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
        
        results = pd.DataFrame({
            'contractor_name': tender_data['contractor_name'],
            'win_probability': win_probabilities,
            'composite_score': composite_scores,
            'bid_amount': tender_data['bid_amount'],
            'project_duration': tender_data['project_duration'],
            'technical_merit': (
                tender_data['success_rate'] * 0.2 +
                tender_data['client_rating'] * 0.2 +
                tender_data['years_experience'] * 0.2 +
                tender_data['warranty_offered'] * 0.1 +
                tender_data['material_source_certainty'] * 0.2 +
                tender_data['safety_certification'] * 0.1
            ),
            'predicted_winner': (win_probabilities >= 0.5).astype(int)
        })
        
        results = results.sort_values(['composite_score', 'win_probability'], ascending=False)
        results['rank'] = range(1, len(results) + 1)
        
        return results

    def plot_comparison(self, results: pd.DataFrame, show_plot=True, save_path=None):
        """Visual comparison of all bidders with contractor names."""
        
        metrics = ['composite_score', 'technical_merit']
        normalized = results[['contractor_name'] + metrics].copy()
        normalized[metrics] = normalized[metrics].apply(lambda x: (x - x.min()) / (x.max() - x.min()) * 100)
        
        angles = np.linspace(0, 2 * np.pi, len(metrics), endpoint=False).tolist()
        angles += angles[:1]
        
        fig, ax = plt.subplots(figsize=(8, 8), subplot_kw={'polar': True})
        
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
            plt.savefig(save_path)
        if show_plot:
            plt.show()
        plt.close()

    def create_sample_data(self) -> pd.DataFrame:
        """Generate sample training data."""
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

    def initialize_model(self):
        """Initialize the model with sample data if not already trained."""
        if self.model is None:
            print("Initializing model with sample data...")
            train_data = self.create_sample_data()
            processed_data = self.preprocess_data(train_data)
            X = processed_data.drop(columns=['contractor_name'], errors='ignore')
            y = (self.calculate_composite_score(train_data) >= np.percentile(
                self.calculate_composite_score(train_data), 70)).astype(int)
            self.train_model(X, y)
            print("Model initialized successfully.")

    def run_prediction_pipeline(self, db_data: List[Dict]):
        """Complete pipeline from database data to winner prediction."""
        self.initialize_model()
        
        print("\nProcessing data from database...")
        tender_data = self.process_database_data(db_data)
        
        print("\nAnalyzing and ranking bidders...")
        results = self.predict_winner(tender_data)
        
        print("\n=== FINAL RANKING ===")
        print(results[['rank', 'contractor_name', 'composite_score', 'win_probability', 
                     'bid_amount', 'technical_merit']].to_string(index=False))
        
        winner = results.iloc[0]
        print(f"\n🏆 Winner: {winner['contractor_name']}")
        print(f"📊 Composite Score: {winner['composite_score']:.2f}")
        print(f"🎯 Win Probability: {winner['win_probability']:.2%}")
        print(f"💰 Bid Amount: {winner['bid_amount']:,.2f}")
        print(f"🛠 Technical Merit: {winner['technical_merit']:.2f}")
        
        # For API usage, you can save the plot if needed or show it conditionally
        self.plot_comparison(results)
        
        return results
