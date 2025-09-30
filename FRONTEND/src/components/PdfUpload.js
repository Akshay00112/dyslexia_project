// frontend/src/components/PdfUpload.js
import React, { useState } from 'react';
import axios from 'axios';

const PdfUpload = ({ onPdfUpload }) => {
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const response = await axios.post('/api/upload-pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      onPdfUpload(file.name, response.data.sentences);
    } catch (error) {
      alert('Error uploading PDF: ' + (error.response?.data?.error || error.message));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-section">
      <h2>Upload PDF</h2>
      <input 
        type="file" 
        accept=".pdf" 
        onChange={handleFileUpload}
        disabled={uploading}
      />
      {uploading && <p>Uploading and processing PDF...</p>}
    </div>
  );
};

export default PdfUpload;