// frontend/src/components/Controls.js
import React from 'react';

const Controls = ({ sessionActive, isProcessing, onStart, onNext, onRepeat }) => {
  return (
    <div className="controls">
      <h2>Session Controls</h2>
      <button 
        onClick={onStart} 
        disabled={sessionActive || isProcessing}
      >
        Start Session
      </button>
      <button 
        onClick={onNext} 
        disabled={!sessionActive || isProcessing}
      >
        Next Sentence
      </button>
      <button 
        onClick={onRepeat} 
        disabled={!sessionActive || isProcessing}
      >
        Repeat Sentence
      </button>
    </div>
  );
};

export default Controls;