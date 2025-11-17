import React, { useState } from 'react';
import axios from 'axios';
import './App.css';
import LoadingAnimation from './components/LoadingAnimation';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisType, setAnalysisType] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      setImagePreview(URL.createObjectURL(file));
      setResults(null);
      setError(null);
    }
  };

  const handleAnalyze = async (type) => {
    if (!selectedImage) {
      setError('Por favor selecciona una imagen primero');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisType(type);
    setError(null);

    const formData = new FormData();
    formData.append('image', selectedImage);
    formData.append('type', type);

    try {
      const response = await axios.post(`${API_URL}/api/diagnose`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 second timeout
      });

      setResults(response.data.results);
    } catch (err) {
      console.error('Error:', err);
      if (err.code === 'ECONNABORTED') {
        setError('La solicitud tardó demasiado. Por favor intenta de nuevo.');
      } else if (err.response) {
        setError(`Error del servidor: ${err.response.data.error || 'Error desconocido'}`);
      } else if (err.request) {
        setError('No se pudo conectar con el servidor. Por favor verifica que el backend esté corriendo.');
      } else {
        setError('Error al procesar la imagen. Por favor intenta de nuevo.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="App">
      <div className="background-leaves">
        <div className="leaf leaf-1"></div>
        <div className="leaf leaf-2"></div>
        <div className="leaf leaf-3"></div>
        <div className="leaf leaf-4"></div>
      </div>

      <header className="app-header">
        <div className="header-content">
          <div className="logo-circle">
            <svg width="50" height="50" viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="20" fill="#10b981" opacity="0.2"/>
              <path d="M25 10 Q30 15 30 25 Q30 35 25 40 Q20 35 20 25 Q20 15 25 10" fill="#10b981"/>
            </svg>
          </div>
          <h1 className="main-title">Plant Disease Classification</h1>
          <p className="subtitle">Multi-AI Analysis of Plant Diseases</p>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div className="main-card">
            {error && (
              <div className="error-message">
                <svg className="error-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 20h20L12 2zm0 5l7 13H5l7-13z" fill="#f59e0b"/>
                  <path d="M11 10h2v5h-2v-5zm0 6h2v2h-2v-2z" fill="#fff"/>
                </svg>
                {error}
              </div>
            )}

            <div className="upload-section">
              <div className="upload-icon">
                <svg width="60" height="60" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg">
                  <path d="M50 10 Q75 30 75 70 Q75 110 50 130 Q25 110 25 70 Q25 30 50 10 M50 10 L50 130" fill="#10b981" stroke="#059669" strokeWidth="4"/>
                </svg>
              </div>
              
              <input
                type="file"
                id="file-input"
                accept="image/*"
                onChange={handleImageSelect}
                className="file-input-hidden"
              />
              
              <label htmlFor="file-input" className="upload-button">
                <svg className="leaf-icon" width="20" height="20" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg">
                  <path d="M50 10 Q75 30 75 70 Q75 110 50 130 Q25 110 25 70 Q25 30 50 10" fill="#fff" opacity="0.9"/>
                  <path d="M50 10 L50 130" stroke="#fff" strokeWidth="4" opacity="0.7"/>
                </svg>
                Upload Image
              </label>

              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Preview" />
                </div>
              )}
            </div>

            {imagePreview && !isAnalyzing && (
              <div className="analysis-buttons">
                <button 
                  className="analyze-btn huggingface"
                  onClick={() => handleAnalyze('huggingface')}
                >
                  <svg className="btn-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" fill="#fff" opacity="0.9"/>
                    <circle cx="9" cy="10" r="1.5" fill="#10b981"/>
                    <circle cx="15" cy="10" r="1.5" fill="#10b981"/>
                    <path d="M8 14 Q12 16 16 14" stroke="#10b981" strokeWidth="1.5" fill="none"/>
                  </svg>
                  Analyze with HuggingFace
                </button>
                <button 
                  className="analyze-btn openai"
                  onClick={() => handleAnalyze('openai')}
                >
                  <svg className="btn-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L15 8.5L22 9.5L17 14.5L18 21.5L12 18L6 21.5L7 14.5L2 9.5L9 8.5L12 2Z" fill="#fff" opacity="0.9"/>
                  </svg>
                  Analyze with OpenAI
                </button>
              </div>
            )}

            {isAnalyzing && <LoadingAnimation analysisType={analysisType} />}

            {results && (
              <div className="results-section">
                <h2 className="results-title">
                  {analysisType === 'huggingface' ? (
                    <>
                      <svg className="title-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10" fill="#10b981"/>
                        <circle cx="9" cy="10" r="1.5" fill="#fff"/>
                        <circle cx="15" cy="10" r="1.5" fill="#fff"/>
                        <path d="M8 14 Q12 16 16 14" stroke="#fff" strokeWidth="1.5" fill="none"/>
                      </svg>
                      HuggingFace Analysis
                    </>
                  ) : (
                    <>
                      <svg className="title-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2L15 8.5L22 9.5L17 14.5L18 21.5L12 18L6 21.5L7 14.5L2 9.5L9 8.5L12 2Z" fill="#3b82f6"/>
                      </svg>
                      OpenAI Analysis
                    </>
                  )}
                </h2>
                <div className="results-table">
                  <div className="table-header">
                    <div className="col-condition">CONDITION</div>
                    <div className="col-confidence">CONFIDENCE</div>
                    <div className="col-status">STATUS</div>
                  </div>
                  {results.map((result, index) => (
                    <div key={index} className="table-row">
                      <div className="col-condition">{result.disease}</div>
                      <div className="col-confidence">{result.confidence}%</div>
                      <div className="col-status">
                        <span className={`status-badge ${result.risk.toLowerCase().replace(' ', '-')}`}>
                          {result.risk}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="primary-diagnosis">
                  Primary diagnosis: <strong>{results[0].disease}</strong> with {results[0].confidence}% confidence
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
