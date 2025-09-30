// frontend/src/App.js
import React, { useState } from 'react';
import Header from './components/Header';
import PdfUpload from './components/PdfUpload';
import TextDisplay from './components/TextDisplay';
import Controls from './components/Controls';
import Status from './components/Status';
import './App.css';

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [sentences, setSentences] = useState([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('Upload a PDF to begin');
  const [feedback, setFeedback] = useState('');
  const [sessionActive, setSessionActive] = useState(false);

  const handlePdfUpload = (file, sentences) => {
    setPdfFile(file);
    setSentences(sentences);
    setCurrentSentenceIndex(0);
    setStatus(`PDF loaded with ${sentences.length} sentences`);
  };

  const startSession = () => {
    if (sentences.length === 0) {
      setStatus('Please upload a PDF first');
      return;
    }
    setSessionActive(true);
    setCurrentSentenceIndex(0);
    processCurrentSentence();
  };

  const processCurrentSentence = async () => {
    if (currentSentenceIndex >= sentences.length) {
      setStatus('Session complete! Great job!');
      setSessionActive(false);
      return;
    }

    setIsProcessing(true);
    setStatus('Processing sentence...');

    try {
      const response = await fetch('/api/process-sentence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sentence: sentences[currentSentenceIndex]
        }),
      });

      const data = await response.json();

      if (data.error) {
        setStatus(`Error: ${data.error}`);
        setFeedback('There was a problem processing your speech.');
      } else {
        setFeedback(`You said: ${data.spoken} (${(data.score * 100).toFixed(1)}% match)`);
        
        if (data.is_correct) {
          setStatus('Good job! ✅');
          // Move to next sentence after a delay
          setTimeout(() => {
            setCurrentSentenceIndex(prev => prev + 1);
            setIsProcessing(false);
          }, 2000);
        } else {
          setStatus('Let\'s try again ❌');
          // Will stay on current sentence for another attempt
          setIsProcessing(false);
        }
      }
    } catch (error) {
      setStatus('Error connecting to server');
      setFeedback('Please make sure the backend server is running');
      setIsProcessing(false);
    }
  };

  const nextSentence = () => {
    if (currentSentenceIndex < sentences.length - 1) {
      setCurrentSentenceIndex(prev => prev + 1);
    } else {
      setStatus('Session complete! Great job!');
      setSessionActive(false);
    }
  };

  const repeatSentence = () => {
    processCurrentSentence();
  };

  return (
    <div className="App">
      <Header />
      <div className="container">
        <PdfUpload onPdfUpload={handlePdfUpload} />
        <TextDisplay 
          sentences={sentences} 
          currentIndex={currentSentenceIndex} 
        />
        <Controls 
          sessionActive={sessionActive}
          isProcessing={isProcessing}
          onStart={startSession}
          onNext={nextSentence}
          onRepeat={repeatSentence}
        />
        <Status 
          status={status}
          feedback={feedback}
          currentIndex={currentSentenceIndex}
          totalSentences={sentences.length}
        />
      </div>
    </div>
  );
}

export default App;