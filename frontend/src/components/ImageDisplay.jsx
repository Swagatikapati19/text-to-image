import React from 'react';

export default function ImageDisplay({ result, error }) {
  if (error) {
    return (
      <div className="result-box error-box" role="alert">
        <span className="error-icon">⚠️</span>
        <p>{error}</p>
      </div>
    );
  }

  if (!result) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = result.imageData;
    a.download = `generated-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="result-box image-box">
      <img
        src={result.imageData}
        alt={result.prompt}
        className="generated-image"
      />
      <div className="image-meta">
        <p className="image-prompt">"{result.prompt}"</p>
        <button className="download-btn" onClick={handleDownload}>
          ⬇ Download
        </button>
      </div>
    </div>
  );
}
