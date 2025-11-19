import React from 'react';
import '../styles/LoadingAnimation.css';

function LoadingAnimation({ analysisType = 'huggingface' }) {
  const analysisText = analysisType === 'huggingface' 
    ? 'Analizando con HuggingFace AI...' 
    : 'Analizando con OpenAI...';

  return (
    <div className="loading-container">
      <div className="loading-content">
        <div className="dna-loader">
          <div className="dna-strand"></div>
          <div className="dna-strand"></div>
        </div>
        <h3 className="loading-title">{analysisText}</h3>
        <div className="loading-steps">
          <div className="step active">
            <div className="step-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="2" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                <path d="M7 12 L10 15 L17 8" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </div>
            <span>Procesando imagen</span>
          </div>
          <div className="step active">
            <div className="step-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none"/>
                <path d="M12 7 L12 12 L16 14" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </div>
            <span>Análisis con IA</span>
          </div>
          <div className="step active">
            <div className="step-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" fill="none"/>
                <path d="M16 16 L20 20" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <span>Identificando patrones</span>
          </div>
        </div>
        <div className="progress-bar">
          <div className="progress-fill"></div>
        </div>
        <p className="loading-text">Esto puede tomar unos segundos...</p>
      </div>
    </div>
  );
}

export default LoadingAnimation;
