"""
Data Processing and Feature Engineering Module
Handles data preprocessing, feature extraction, and data validation for ML models.
"""

import pandas as pd
import numpy as np
import re
from typing import Dict, List, Optional, Tuple
from sklearn.preprocessing import LabelEncoder, StandardScaler
import pdfplumber
import PyPDF2
from io import BytesIO


class DataPreprocessor:
    """
    Comprehensive data preprocessing class for tender and contractor data.
    Handles missing values, feature engineering, and data validation.
    """
    
    def __init__(self):
        self.label_encoders = {}
        self.scaler = StandardScaler()
        self.feature_stats = {}
    
    def clean_tender_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """Clean and preprocess tender data."""
        df_clean = df.copy()
        
        # Handle missing values
        df_clean = self._handle_missing_values(df_clean)
        
        # Convert data types
        df_clean = self._convert_data_types(df_clean)
        
        # Create derived features
        df_clean = self._create_tender_features(df_clean)
        
        return df_clean
    
    def clean_contractor_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """Clean and preprocess contractor data."""
        df_clean = df.copy()
        
        # Standardize contractor names
        df_clean['contractor_name'] = df_clean['contractor_name'].str.strip().str.title()
        
        # Handle missing values
        df_clean = self._handle_missing_values(df_clean)
        
        # Convert data types
        df_clean = self._convert_data_types(df_clean)
        
        # Standardize categorical values
        df_clean = self._standardize_categoricals(df_clean)
        
        # Create derived features
        df_clean = self._create_contractor_features(df_clean)
        
        return df_clean
    
    def _handle_missing_values(self, df: pd.DataFrame) -> pd.DataFrame:
        """Handle missing values with appropriate strategies."""
        for col in df.columns:
            if df[col].isnull().any():
                if df[col].dtype in ['object', 'string']:
                    # For categorical columns, use mode
                    mode_value = df[col].mode()
                    if not mode_value.empty:
                        df[col] = df[col].fillna(mode_value[0])
                    else:
                        df[col] = df[col].fillna('Unknown')
                elif df[col].dtype in ['int64', 'float64']:
                    # For numerical columns, use median
                    df[col] = df[col].fillna(df[col].median())
        
        return df
    
    def _convert_data_types(self, df: pd.DataFrame) -> pd.DataFrame:
        """Convert data types appropriately."""
        # Convert numeric columns
        numeric_columns = [
            'Tender_Amount', 'Awarded_Amount', 'award_delay_days',
            'Award_Year', 'Award_Month', 'Tender_to_Award_Ratio',
            'Agency_encoded', 'Supplier_Name_encoded', 'bid_amount',
            'project_duration', 'warranty_offered', 'years_experience',
            'success_rate', 'client_rating', 'rejection_history',
            'material_source_certainty'
        ]
        
        for col in numeric_columns:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce')
        
        # Convert boolean columns
        boolean_columns = ['safety_certification']
        for col in boolean_columns:
            if col in df.columns:
                df[col] = df[col].apply(
                    lambda x: 1 if str(x).lower() in ('yes', '1', 'true', 'y') else 0
                )
        
        return df
    
    def _standardize_categoricals(self, df: pd.DataFrame) -> pd.DataFrame:
        """Standardize categorical values."""
        # Standardize license categories
        if 'license_category' in df.columns:
            df['license_category'] = df['license_category'].str.upper().str.strip()
            df['license_category'] = df['license_category'].apply(
                lambda x: x if x in ['A', 'B', 'C'] else 'Unknown'
            )
        
        # Standardize specialization
        if 'specialization' in df.columns:
            df['specialization'] = df['specialization'].apply(self._standardize_specialization)
        
        return df
    
    def _standardize_specialization(self, specialization: str) -> str:
        """Standardize specialization values."""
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
    
    def _create_tender_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create derived features for tender data."""
        # Award efficiency (how close awarded amount is to tender amount)
        if 'Tender_Amount' in df.columns and 'Awarded_Amount' in df.columns:
            df['award_efficiency'] = df['Awarded_Amount'] / (df['Tender_Amount'] + 1e-6)
        
        # Time-based features
        if 'Award_Year' in df.columns and 'Award_Month' in df.columns:
            df['award_quarter'] = ((df['Award_Month'] - 1) // 3) + 1
            df['is_recent_award'] = (df['Award_Year'] >= 2022).astype(int)
        
        # Delay categories
        if 'award_delay_days' in df.columns:
            df['delay_category'] = pd.cut(
                df['award_delay_days'],
                bins=[0, 5, 15, 30, float('inf')],
                labels=['Fast', 'Normal', 'Slow', 'Very Slow']
            )
        
        return df
    
    def _create_contractor_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Create derived features for contractor data."""
        # Efficiency metrics
        if 'bid_amount' in df.columns and 'project_duration' in df.columns:
            df['bid_per_day'] = df['bid_amount'] / (df['project_duration'] + 1e-6)
        
        if 'years_experience' in df.columns and 'client_rating' in df.columns:
            df['experience_rating_ratio'] = df['years_experience'] / (df['client_rating'] + 1e-6)
        
        if 'success_rate' in df.columns and 'material_source_certainty' in df.columns:
            df['efficiency_score'] = (df['success_rate'] * df['material_source_certainty']) / 100
        
        # Risk indicators
        if 'rejection_history' in df.columns and 'years_experience' in df.columns:
            df['rejection_rate'] = df['rejection_history'] / (df['years_experience'] + 1e-6)
        
        # Quality indicators
        if 'client_rating' in df.columns and 'success_rate' in df.columns:
            df['quality_score'] = (df['client_rating'] * df['success_rate']) / 100
        
        return df


class PDFFeatureExtractor:
    """
    Extract features from PDF documents for tender analysis.
    Handles text extraction and feature parsing from tender documents.
    """
    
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
    
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """Extract text from PDF using multiple methods."""
        text = ""
        
        try:
            # Method 1: Using pdfplumber
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    text += page.extract_text() or ""
        except Exception as e:
            print(f"pdfplumber failed: {e}")
            
            try:
                # Method 2: Using PyPDF2
                with open(pdf_path, 'rb') as file:
                    pdf_reader = PyPDF2.PdfReader(file)
                    for page in pdf_reader.pages:
                        text += page.extract_text()
            except Exception as e2:
                print(f"PyPDF2 also failed: {e2}")
                return ""
        
        return text
    
    def extract_features_from_text(self, text: str) -> Dict[str, any]:
        """Extract structured features from PDF text."""
        features = {}
        
        for param, pattern in self.required_params.items():
            match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
            if match:
                value = match.group(1).strip()
                
                # Convert to appropriate data type
                if param in ['bid_amount', 'success_rate', 'material_source_certainty']:
                    try:
                        features[param] = float(value.replace(',', ''))
                    except ValueError:
                        features[param] = None
                elif param in ['project_duration', 'warranty_offered', 'years_experience', 
                             'client_rating', 'rejection_history']:
                    try:
                        features[param] = int(value)
                    except ValueError:
                        features[param] = None
                elif param == 'safety_certification':
                    features[param] = 1 if value.lower() in ('yes', '1', 'true') else 0
                else:
                    features[param] = value
            else:
                features[param] = None
        
        return features
    
    def extract_data_from_pdf(self, pdf_path: str) -> Dict[str, any]:
        """Complete pipeline: PDF to structured data."""
        text = self.extract_text_from_pdf(pdf_path)
        if not text:
            return {"error": "Failed to extract text from PDF"}
        
        features = self.extract_features_from_text(text)
        return features


class DataValidator:
    """
    Validate data quality and consistency for ML models.
    """
    
    def __init__(self):
        self.validation_rules = {
            'Tender_Amount': {'min': 0, 'max': 1e9},
            'Awarded_Amount': {'min': 0, 'max': 1e9},
            'award_delay_days': {'min': 0, 'max': 365},
            'Award_Year': {'min': 2020, 'max': 2024},
            'Award_Month': {'min': 1, 'max': 12},
            'Tender_to_Award_Ratio': {'min': 0, 'max': 1},
            'bid_amount': {'min': 0, 'max': 1e9},
            'project_duration': {'min': 1, 'max': 3650},
            'warranty_offered': {'min': 0, 'max': 120},
            'years_experience': {'min': 0, 'max': 50},
            'success_rate': {'min': 0, 'max': 100},
            'client_rating': {'min': 1, 'max': 5},
            'rejection_history': {'min': 0, 'max': 100},
            'material_source_certainty': {'min': 0, 'max': 100}
        }
    
    def validate_data(self, df: pd.DataFrame) -> Dict[str, List[str]]:
        """Validate data against defined rules."""
        errors = {}
        
        for column, rules in self.validation_rules.items():
            if column in df.columns:
                column_errors = []
                
                # Check for missing values
                missing_count = df[column].isnull().sum()
                if missing_count > 0:
                    column_errors.append(f"Missing values: {missing_count}")
                
                # Check value ranges
                if df[column].dtype in ['int64', 'float64']:
                    invalid_min = (df[column] < rules['min']).sum()
                    invalid_max = (df[column] > rules['max']).sum()
                    
                    if invalid_min > 0:
                        column_errors.append(f"Values below minimum ({rules['min']}): {invalid_min}")
                    if invalid_max > 0:
                        column_errors.append(f"Values above maximum ({rules['max']}): {invalid_max}")
                
                if column_errors:
                    errors[column] = column_errors
        
        return errors
    
    def get_data_quality_report(self, df: pd.DataFrame) -> Dict[str, any]:
        """Generate comprehensive data quality report."""
        report = {
            'total_rows': len(df),
            'total_columns': len(df.columns),
            'missing_data_percentage': (df.isnull().sum().sum() / (len(df) * len(df.columns))) * 100,
            'duplicate_rows': df.duplicated().sum(),
            'validation_errors': self.validate_data(df)
        }
        
        return report


