"""
FastAPI Interface for ML Services
Clean, production-ready API endpoints for tender prediction and contractor ranking.
"""

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import pandas as pd
import numpy as np
import uvicorn
import os
import uuid
import shutil
from datetime import datetime

from .prediction_engine import TenderPredictionEngine
from .data_processing import PDFFeatureExtractor, DataValidator


# Initialize FastAPI app
app = FastAPI(
    title="Tender AI Prediction API",
    description="Advanced ML-powered tender prediction and contractor ranking system",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize prediction engine
prediction_engine = TenderPredictionEngine()
pdf_extractor = PDFFeatureExtractor()
data_validator = DataValidator()

# Create upload directory
UPLOAD_DIR = "uploaded_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# Pydantic models for request/response
class TenderData(BaseModel):
    """Tender data for prediction."""
    Tender_Amount: float = Field(..., description="Original tender amount")
    Awarded_Amount: float = Field(..., description="Awarded amount")
    award_delay_days: float = Field(..., description="Days of delay in award")
    Award_Year: int = Field(..., description="Year of award")
    Award_Month: int = Field(..., description="Month of award")
    Tender_to_Award_Ratio: float = Field(..., description="Ratio of awarded to tender amount")
    Agency_encoded: float = Field(..., description="Encoded agency identifier")
    Supplier_Name_encoded: float = Field(..., description="Encoded supplier identifier")


class ContractorData(BaseModel):
    """Contractor data for ranking."""
    contractor_name: str = Field(..., description="Name of the contractor")
    license_category: str = Field(..., description="License category (A, B, or C)")
    specialization: str = Field(..., description="Area of specialization")
    bid_amount: float = Field(..., description="Bid amount")
    project_duration: int = Field(..., description="Project duration in days")
    warranty_offered: int = Field(..., description="Warranty period in months")
    years_experience: int = Field(..., description="Years of experience")
    success_rate: float = Field(..., description="Success rate percentage")
    client_rating: int = Field(..., ge=1, le=5, description="Client rating (1-5)")
    rejection_history: int = Field(..., description="Number of rejections")
    safety_certification: str = Field(..., description="Safety certification (Yes/No)")
    material_source_certainty: float = Field(..., description="Material source certainty percentage")


class TenderPredictionResponse(BaseModel):
    """Response model for tender prediction."""
    prediction: int = Field(..., description="Prediction (1 for awarded, 0 for not awarded)")
    probability: float = Field(..., description="Probability of success")
    cluster: int = Field(..., description="Cluster assignment")
    confidence: str = Field(..., description="Confidence level")
    timestamp: str = Field(..., description="Prediction timestamp")


class ContractorRankingResponse(BaseModel):
    """Response model for contractor ranking."""
    contractor_name: str
    rank: int
    win_probability: float
    composite_score: float
    bid_amount: float
    technical_merit: float
    predicted_winner: int


class ComprehensiveAnalysisResponse(BaseModel):
    """Response model for comprehensive analysis."""
    tender_prediction: TenderPredictionResponse
    contractor_rankings: List[ContractorRankingResponse]
    market_analysis: Dict[str, Any]
    risk_assessment: Dict[str, Any]
    recommendations: List[str]
    analysis_timestamp: str


# API Endpoints
@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint."""
    return {
        "message": "🎯 Tender AI Prediction API is running",
        "version": "1.0.0",
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Detailed health check."""
    return {
        "status": "healthy",
        "services": {
            "prediction_engine": "operational",
            "data_processing": "operational",
            "pdf_extraction": "operational"
        },
        "timestamp": datetime.now().isoformat()
    }


@app.post("/predict/tender", response_model=TenderPredictionResponse, tags=["Prediction"])
async def predict_tender_success(tender_data: TenderData):
    """
    Predict if a tender will be awarded successfully.
    
    This endpoint uses machine learning to predict the likelihood of tender success
    based on historical data patterns.
    """
    try:
        # Convert to dictionary for processing
        tender_dict = tender_data.dict()
        
        # Make prediction
        result = prediction_engine.predict_tender_success(tender_dict)
        
        return TenderPredictionResponse(
            prediction=result['prediction'],
            probability=result['probability'],
            cluster=result['cluster'],
            confidence=result['confidence'],
            timestamp=datetime.now().isoformat()
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@app.post("/rank/contractors", response_model=List[ContractorRankingResponse], tags=["Ranking"])
async def rank_contractors(contractors: List[ContractorData]):
    """
    Rank contractors based on multiple criteria.
    
    This endpoint analyzes and ranks contractors using a composite scoring system
    that considers technical merit, experience, and other factors.
    """
    try:
        # Convert to list of dictionaries
        contractor_list = [contractor.dict() for contractor in contractors]
        
        # Rank contractors
        rankings_df = prediction_engine.rank_contractors(contractor_list)
        
        # Convert to response format
        rankings = []
        for _, row in rankings_df.iterrows():
            rankings.append(ContractorRankingResponse(
                contractor_name=row['contractor_name'],
                rank=int(row['rank']),
                win_probability=float(row['win_probability']),
                composite_score=float(row['composite_score']),
                bid_amount=float(row['bid_amount']),
                technical_merit=float(row['technical_merit']),
                predicted_winner=int(row['predicted_winner'])
            ))
        
        return rankings
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ranking failed: {str(e)}")


@app.post("/analyze/comprehensive", response_model=ComprehensiveAnalysisResponse, tags=["Analysis"])
async def comprehensive_analysis(
    tender_data: TenderData,
    contractors: List[ContractorData]
):
    """
    Perform comprehensive tender analysis.
    
    This endpoint provides a complete analysis including tender prediction,
    contractor ranking, market analysis, risk assessment, and recommendations.
    """
    try:
        # Convert data
        tender_dict = tender_data.dict()
        contractor_list = [contractor.dict() for contractor in contractors]
        
        # Perform comprehensive analysis
        analysis_result = prediction_engine.analyze_tender_competitiveness(
            tender_dict, contractor_list
        )
        
        # Convert contractor rankings to response format
        contractor_rankings = []
        for contractor in analysis_result['contractor_rankings']:
            contractor_rankings.append(ContractorRankingResponse(
                contractor_name=contractor['contractor_name'],
                rank=contractor['rank'],
                win_probability=contractor['win_probability'],
                composite_score=contractor['composite_score'],
                bid_amount=contractor['bid_amount'],
                technical_merit=contractor['technical_merit'],
                predicted_winner=contractor['predicted_winner']
            ))
        
        return ComprehensiveAnalysisResponse(
            tender_prediction=TenderPredictionResponse(
                prediction=analysis_result['tender_prediction']['prediction'],
                probability=analysis_result['tender_prediction']['probability'],
                cluster=analysis_result['tender_prediction']['cluster'],
                confidence=analysis_result['tender_prediction']['confidence'],
                timestamp=datetime.now().isoformat()
            ),
            contractor_rankings=contractor_rankings,
            market_analysis=analysis_result['market_analysis'],
            risk_assessment=analysis_result['risk_assessment'],
            recommendations=analysis_result['recommendations'],
            analysis_timestamp=datetime.now().isoformat()
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.post("/extract/pdf", tags=["PDF Processing"])
async def extract_pdf_features(
    file: UploadFile = File(..., description="PDF file to extract features from")
):
    """
    Extract features from PDF documents.
    
    This endpoint processes PDF files and extracts structured data
    for tender analysis.
    """
    try:
        # Generate unique filename
        file_extension = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        # Save uploaded file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Extract features
        features = pdf_extractor.extract_data_from_pdf(file_path)
        
        # Clean up file
        os.remove(file_path)
        
        return {
            "filename": file.filename,
            "extracted_features": features,
            "extraction_timestamp": datetime.now().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF extraction failed: {str(e)}")


@app.post("/validate/data", tags=["Data Validation"])
async def validate_data(data: List[ContractorData]):
    """
    Validate contractor data quality.
    
    This endpoint checks data quality and consistency for contractor information.
    """
    try:
        # Convert to DataFrame
        contractor_list = [contractor.dict() for contractor in data]
        df = pd.DataFrame(contractor_list)
        
        # Validate data
        validation_errors = data_validator.validate_data(df)
        quality_report = data_validator.get_data_quality_report(df)
        
        return {
            "validation_errors": validation_errors,
            "quality_report": quality_report,
            "validation_timestamp": datetime.now().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Validation failed: {str(e)}")


@app.get("/models/info", tags=["Model Information"])
async def get_model_info():
    """
    Get information about the ML models.
    
    This endpoint provides details about the trained models and their performance.
    """
    try:
        # Initialize models if not already done
        if not prediction_engine.is_initialized:
            prediction_engine.initialize_models()
        
        return {
            "models": {
                "tender_predictor": {
                    "type": "XGBoost Classifier",
                    "features": prediction_engine.tender_predictor.feature_columns,
                    "status": "trained"
                },
                "contractor_ranker": {
                    "type": "XGBoost Classifier with Composite Scoring",
                    "status": "trained"
                }
            },
            "capabilities": [
                "Tender success prediction",
                "Contractor ranking and evaluation",
                "Market analysis",
                "Risk assessment",
                "PDF feature extraction",
                "Data validation"
            ],
            "timestamp": datetime.now().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get model info: {str(e)}")


# Error handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return JSONResponse(
        status_code=404,
        content={"message": "Endpoint not found", "error": str(exc)}
    )


@app.exception_handler(500)
async def internal_error_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"message": "Internal server error", "error": str(exc)}
    )


if __name__ == "__main__":
    uvicorn.run(
        "ml_showcase.api_interface:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )


