// frontend/src/components/TextDisplay.js
import React from 'react';

const TextDisplay = ({ sentences, currentIndex }) => {
  if (sentences.length === 0) {
    return (
      <div className="text-display">
        <p>No text to display. Please upload a PDF.</p>
      </div>
    );
  }

  return (
    <div className="text-display">
      <h2>Reading Text</h2>
      {sentences.map((sentence, index) => (
        <p 
          key={index} 
          className={index === currentIndex ? 'current-sentence' : ''}
        >
          {sentence}
        </p>
      ))}
    </div>
  );
};

export default TextDisplay;