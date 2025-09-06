"""
Configuration settings for the Tender AI Prediction System
"""

import os
from typing import Dict, Any

# Model Configuration
MODEL_CONFIG = {
    "tender_predictor": {
        "n_estimators": 200,
        "max_depth": 6,
        "learning_rate": 0.1,
        "subsample": 0.8,
        "colsample_bytree": 0.8,
        "random_state": 42,
        "eval_metric": "logloss",
        "early_stopping_rounds": 10
    },
    "contractor_ranker": {
        "n_estimators": 200,
        "max_depth": 6,
        "learning_rate": 0.1,
        "subsample": 0.8,
        "colsample_bytree": 0.8,
        "random_state": 42,
        "eval_metric": "logloss",
        "early_stopping_rounds": 10
    },
    "kmeans": {
        "n_clusters": 3,
        "random_state": 42
    }
}

# Feature Configuration
FEATURE_CONFIG = {
    "tender_features": [
        'Tender_Amount', 'Awarded_Amount', 'award_delay_days',
        'Award_Year', 'Award_Month', 'Tender_to_Award_Ratio',
        'Agency_encoded', 'Supplier_Name_encoded'
    ],
    "contractor_features": [
        'contractor_name', 'license_category', 'specialization',
        'bid_amount', 'project_duration', 'warranty_offered',
        'years_experience', 'success_rate', 'client_rating',
        'rejection_history', 'safety_certification', 'material_source_certainty'
    ]
}

# Data Validation Rules
VALIDATION_RULES = {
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

# API Configuration
API_CONFIG = {
    "title": "Tender AI Prediction API",
    "description": "Advanced ML-powered tender prediction and contractor ranking system",
    "version": "1.0.0",
    "host": "0.0.0.0",
    "port": 8000,
    "reload": True,
    "log_level": "info"
}

# File Paths
PATHS = {
    "upload_dir": "uploaded_files",
    "models_dir": "ml_showcase/models",
    "static_dir": "ml_showcase/static",
    "reports_dir": "ml_showcase/reports"
}

# Create directories if they don't exist
for path in PATHS.values():
    os.makedirs(path, exist_ok=True)

# Environment Variables
ENV_VARS = {
    "debug": os.getenv("DEBUG", "False").lower() == "true",
    "log_level": os.getenv("LOG_LEVEL", "INFO"),
    "model_path": os.getenv("MODEL_PATH", "ml_showcase/models"),
    "max_file_size": int(os.getenv("MAX_FILE_SIZE", "10485760")),  # 10MB
    "cors_origins": os.getenv("CORS_ORIGINS", "*").split(",")
}

# Composite Score Weights
COMPOSITE_WEIGHTS = {
    'bid_amount': 0.1,
    'project_duration': 0.1,
    'warranty_offered': 0.1,
    'years_experience': 0.1,
    'success_rate': 0.2,
    'client_rating': 0.1,
    'rejection_history': 0.1,
    'safety_certification': 0.1,
    'material_source_certainty': 0.1
}

# Technical Merit Weights
TECHNICAL_MERIT_WEIGHTS = {
    'success_rate': 0.2,
    'client_rating': 0.2,
    'years_experience': 0.2,
    'warranty_offered': 0.1,
    'material_source_certainty': 0.2,
    'safety_certification': 0.1
}

# Risk Assessment Thresholds
RISK_THRESHOLDS = {
    'min_qualified_contractors': 3,
    'high_bid_variability': 0.3,
    'low_bid_threshold': 0.7,
    'quality_score_threshold': 80
}

# Market Analysis Thresholds
MARKET_THRESHOLDS = {
    'high_quality_ratio': 0.6,
    'medium_quality_ratio': 0.3,
    'competitive_market': 0.5
}


