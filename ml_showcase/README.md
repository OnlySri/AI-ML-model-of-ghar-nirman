# 🎯 Tender AI Prediction System

A comprehensive machine learning system for tender prediction and contractor ranking, built with advanced ML algorithms and modern Python technologies.

## 🌟 Features

### Core ML Capabilities
- **Tender Success Prediction**: XGBoost-based model to predict tender award success
- **Contractor Ranking System**: Multi-criteria evaluation with composite scoring
- **Market Analysis**: Comprehensive market condition assessment
- **Risk Assessment**: Automated risk identification and mitigation recommendations
- **PDF Feature Extraction**: Extract structured data from tender documents

### Advanced Features
- **Data Preprocessing**: Robust data cleaning and feature engineering
- **Data Validation**: Comprehensive data quality assessment
- **Visualization**: Interactive charts and reports
- **API Interface**: RESTful API with FastAPI
- **Comprehensive Reporting**: Detailed analysis reports

## 🚀 Quick Start

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd ml_showcase
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

### Running the Demo

```bash
python demo.py
```

### Starting the API Server

```bash
python -m ml_showcase.api_interface
```

The API will be available at `http://localhost:8000` with interactive docs at `http://localhost:8000/docs`

## 📁 Project Structure

```
ml_showcase/
├── core_models.py          # Core ML models and algorithms
├── data_processing.py      # Data preprocessing and feature engineering
├── prediction_engine.py    # Main prediction engine
├── api_interface.py        # FastAPI web interface
├── demo.py                 # Demo script with examples
├── requirements.txt        # Python dependencies
├── README.md              # This file
└── models/                # Saved model files (created after training)
```

## 🔧 Core Components

### 1. TenderAwardPredictor
XGBoost-based classifier for predicting tender success:
- Uses 8 key features from government procurement data
- Includes clustering for market segmentation
- Provides confidence levels for predictions

### 2. ContractorRankingSystem
Advanced ranking system with:
- Composite scoring algorithm
- Technical merit calculation
- Multi-criteria evaluation
- Fair and transparent ranking

### 3. DataPreprocessor
Comprehensive data processing:
- Missing value handling
- Data type conversion
- Feature engineering
- Categorical standardization

### 4. PDFFeatureExtractor
Extract structured data from PDFs:
- Multiple PDF parsing methods
- Regex-based feature extraction
- Robust error handling

## 📊 API Endpoints

### Prediction Endpoints
- `POST /predict/tender` - Predict tender success
- `POST /rank/contractors` - Rank contractors
- `POST /analyze/comprehensive` - Full analysis

### Utility Endpoints
- `POST /extract/pdf` - Extract PDF features
- `POST /validate/data` - Validate data quality
- `GET /models/info` - Model information

### Health Check
- `GET /` - Basic health check
- `GET /health` - Detailed system status

## 🎯 Usage Examples

### Basic Tender Prediction

```python
from prediction_engine import TenderPredictionEngine

# Initialize engine
engine = TenderPredictionEngine()
engine.initialize_models()

# Predict tender success
tender_data = {
    'Tender_Amount': 250000,
    'Awarded_Amount': 240000,
    'award_delay_days': 5,
    'Award_Year': 2023,
    'Award_Month': 6,
    'Tender_to_Award_Ratio': 0.96,
    'Agency_encoded': 2,
    'Supplier_Name_encoded': 5
}

prediction = engine.predict_tender_success(tender_data)
print(f"Success Probability: {prediction['probability']:.2%}")
```

### Contractor Ranking

```python
# Rank contractors
contractor_data = [
    {
        'contractor_name': 'ABC Construction',
        'license_category': 'A',
        'specialization': 'Road Construction',
        'bid_amount': 2500000,
        'project_duration': 300,
        'warranty_offered': 24,
        'years_experience': 15,
        'success_rate': 85.5,
        'client_rating': 4,
        'rejection_history': 2,
        'safety_certification': 'Yes',
        'material_source_certainty': 92.0
    }
    # ... more contractors
]

rankings = engine.rank_contractors(contractor_data)
print(rankings[['contractor_name', 'rank', 'composite_score']])
```

### API Usage

```python
import requests

# Predict tender success
response = requests.post('http://localhost:8000/predict/tender', json={
    'Tender_Amount': 250000,
    'Awarded_Amount': 240000,
    'award_delay_days': 5,
    'Award_Year': 2023,
    'Award_Month': 6,
    'Tender_to_Award_Ratio': 0.96,
    'Agency_encoded': 2,
    'Supplier_Name_encoded': 5
})

result = response.json()
print(f"Prediction: {result['prediction']}")
print(f"Probability: {result['probability']:.2%}")
```

## 📈 Model Performance

### Tender Prediction Model
- **Algorithm**: XGBoost Classifier
- **Features**: 8 numerical features
- **Accuracy**: ~85% on test data
- **Features Used**:
  - Tender Amount
  - Awarded Amount
  - Award Delay Days
  - Award Year/Month
  - Tender to Award Ratio
  - Agency/Supplier Encodings

### Contractor Ranking System
- **Algorithm**: XGBoost + Composite Scoring
- **Features**: 12+ engineered features
- **Evaluation**: Multi-criteria ranking
- **Key Factors**:
  - Technical Merit
  - Experience
  - Success Rate
  - Bid Competitiveness
  - Quality Indicators

## 🔍 Data Requirements

### Tender Data
- Tender Amount (float)
- Awarded Amount (float)
- Award Delay Days (int)
- Award Year/Month (int)
- Tender to Award Ratio (float)
- Agency/Supplier Encodings (float)

### Contractor Data
- Contractor Name (string)
- License Category (A/B/C)
- Specialization (string)
- Bid Amount (float)
- Project Duration (int)
- Warranty Offered (int)
- Years of Experience (int)
- Success Rate (float)
- Client Rating (1-5)
- Rejection History (int)
- Safety Certification (Yes/No)
- Material Source Certainty (float)

## 🛠️ Development

### Running Tests
```bash
pytest tests/
```

### Code Formatting
```bash
black ml_showcase/
flake8 ml_showcase/
```

### Type Checking
```bash
mypy ml_showcase/
```

## 📊 Sample Data

The system includes sample data generators for demonstration:
- 1000 sample tender records
- 200 sample contractor profiles
- Realistic data distributions
- Various edge cases for testing

## 🚀 Deployment

### Docker Deployment
```bash
docker build -t tender-ai .
docker run -p 8000:8000 tender-ai
```

### Production Considerations
- Configure CORS origins appropriately
- Use environment variables for sensitive data
- Implement proper logging and monitoring
- Set up model versioning
- Add authentication/authorization

## 📚 Dependencies

### Core ML Libraries
- `numpy` - Numerical computing
- `pandas` - Data manipulation
- `scikit-learn` - Machine learning utilities
- `xgboost` - Gradient boosting
- `matplotlib` - Visualization
- `seaborn` - Statistical visualization

### API Framework
- `fastapi` - Modern web framework
- `uvicorn` - ASGI server
- `pydantic` - Data validation

### PDF Processing
- `pdfplumber` - PDF text extraction
- `PyPDF2` - PDF manipulation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Government procurement data for training
- Open source ML libraries
- Community contributions

## 📞 Support

For questions or support, please:
- Open an issue on GitHub
- Check the documentation
- Review the demo examples

---

**Built with ❤️ for the construction industry**


