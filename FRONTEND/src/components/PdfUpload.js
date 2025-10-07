// frontend/src/components/PdfUpload.js
import React from 'react';

const PdfUpload = ({ onPdfUpload }) => {
  const handleFileChange = (event) => {
    if (event.target.files[0]) {
      onPdfUpload(event);
    }
  };

  return (
    <div className="upload-section">
      <h2>Upload PDF</h2>
      <input 
        type="file" 
        accept=".pdf" 
        onChange={handleFileChange}
      />
      <p>Select a PDF file to begin practicing</p>
    </div>
  );
};

export default PdfUpload;