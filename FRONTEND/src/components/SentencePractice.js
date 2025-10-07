// frontend/src/components/SentencePractice.js
import React from 'react';

const SentencePractice = ({ 
  sentences, 
  currentIndex, 
  isProcessing, 
  onNext, 
  onRepeat, 
  onExit 
}) => {
  const currentSentence = sentences[currentIndex];
  const sentenceText = currentSentence?.custom_text || currentSentence?.text || '';

  return (
    <div className="sentence-practice">
      <div className="practice-header">
        <h2>🎯 Practice Session</h2>
        <button onClick={onExit} className="btn-exit-practice">
          ↩️ Back to Reading
        </button>
      </div>

      <div className="practice-progress">
        <div className="progress-info">
          Sentence {currentIndex + 1} of {sentences.length}
        </div>
      </div>

      <div className="current-sentence-display">
        <div className="sentence-card practice-mode">
          <h3>Read this sentence aloud:</h3>
          <div className="practice-sentence-text">
            {sentenceText}
          </div>
        </div>
      </div>

      <div className="practice-controls">
        <button onClick={onRepeat} disabled={isProcessing}>
          🔄 Repeat Sentence
        </button>
        <button onClick={onNext} disabled={isProcessing}>
          ⏭️ Next Sentence
        </button>
      </div>

      {isProcessing && (
        <div className="processing-indicator">
          <p>Listening... Please speak the sentence</p>
        </div>
      )}
    </div>
  );
};

export default SentencePractice;