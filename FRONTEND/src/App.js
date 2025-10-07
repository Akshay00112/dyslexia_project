// frontend/src/App.js
import React, { useState } from 'react';
import axios from 'axios';
import Header from './components/Header';
import PdfUpload from './components/PdfUpload';
import FocusReadingView from './components/FocusReadingView';
import SentencePractice from './components/SentencePractice';
import Status from './components/Status';
import './App.css';

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [allSentences, setAllSentences] = useState([]);
  const [selectedSentences, setSelectedSentences] = useState([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('Upload a PDF to begin');
  const [feedback, setFeedback] = useState('');
  const [currentView, setCurrentView] = useState('upload');
  const [readingSpeed, setReadingSpeed] = useState(120);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setStatus('Error: Please select a PDF file');
      return;
    }

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      setStatus('Uploading and processing PDF...');
      
      const response = await axios.post('http://localhost:5000/api/pdf/upload-pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      if (response.data.success) {
        setPdfFile(file.name);
        
        // Store all sentences for focus reading
        const sentencesWithSelection = response.data.sentences.map(sentence => ({
          ...sentence,
          selected: false
        }));
        setAllSentences(sentencesWithSelection);
        setSelectedSentences([]);
        setCurrentSentenceIndex(0);
        setCurrentView('focus');
        setStatus(`PDF loaded with ${sentencesWithSelection.length} sentences. Starting focus reading mode.`);
      } else {
        setStatus(`Error: ${response.data.error}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      if (error.response) {
        setStatus(`Server error: ${error.response.data.error || error.response.statusText}`);
      } else if (error.request) {
        setStatus('Network error: Cannot connect to backend server');
      } else {
        setStatus(`Error: ${error.message}`);
      }
    }
  };

  const handleSentenceSelection = (sentenceIndex, selected) => {
    const updatedSentences = [...allSentences];
    updatedSentences[sentenceIndex].selected = selected;
    setAllSentences(updatedSentences);

    const newSelected = updatedSentences.filter(s => s.selected);
    setSelectedSentences(newSelected);
    
    setStatus(`${newSelected.length} sentences selected for practice`);
  };

  const handleSelectAll = () => {
    const updatedSentences = allSentences.map(sentence => ({
      ...sentence,
      selected: true
    }));
    setAllSentences(updatedSentences);
    setSelectedSentences(updatedSentences);
    setStatus(`All ${allSentences.length} sentences selected`);
  };

  const handleDeselectAll = () => {
    const updatedSentences = allSentences.map(sentence => ({
      ...sentence,
      selected: false
    }));
    setAllSentences(updatedSentences);
    setSelectedSentences([]);
    setStatus('All sentences deselected');
  };

  const handleSentenceEdit = (sentenceIndex, newText) => {
    const updatedSentences = [...allSentences];
    updatedSentences[sentenceIndex].custom_text = newText;
    setAllSentences(updatedSentences);
    setStatus('Sentence updated successfully');
  };

  const handleSpeedChange = (newSpeed) => {
    setReadingSpeed(newSpeed);
    updateBackendSpeechSpeed(newSpeed);
  };

  const updateBackendSpeechSpeed = async (speed) => {
    try {
      await fetch('http://localhost:5000/api/practice/set-speech-rate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate: speed })
      });
    } catch (error) {
      console.log('Speed update not critical, continuing...');
    }
  };

  const startPractice = () => {
    if (selectedSentences.length === 0) {
      setStatus('Please select at least one sentence to practice');
      return;
    }
    setCurrentView('practice');
    setCurrentSentenceIndex(0);
    setStatus(`Starting practice with ${selectedSentences.length} selected sentences`);
    processCurrentSentence();
  };

  const processCurrentSentence = async () => {
    if (currentSentenceIndex >= selectedSentences.length) {
      setStatus('Session complete! Great job!');
      setCurrentView('focus');
      return;
    }

    setIsProcessing(true);
    setStatus('Processing sentence...');

    try {
      const currentSentence = selectedSentences[currentSentenceIndex];
      const sentenceText = currentSentence.custom_text || currentSentence.text;

      const response = await fetch('http://localhost:5000/api/practice/practice-sentence', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sentence: sentenceText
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
          setTimeout(() => {
            setCurrentSentenceIndex(prev => prev + 1);
            setIsProcessing(false);
          }, 2000);
        } else {
          setStatus('Let\'s try again ❌');
          setIsProcessing(false);
        }
      }
    } catch (error) {
      setStatus('Error connecting to server');
      setFeedback('Please make sure the backend server is running on port 5000');
      setIsProcessing(false);
    }
  };

  const nextSentence = () => {
    if (currentSentenceIndex < selectedSentences.length - 1) {
      setCurrentSentenceIndex(prev => prev + 1);
      if (currentView === 'practice') processCurrentSentence();
    } else {
      setStatus('Session complete! Great job!');
      if (currentView === 'practice') {
        setCurrentView('focus');
      }
    }
  };

  const repeatSentence = () => {
    if (currentView === 'practice') processCurrentSentence();
  };

  const exitPractice = () => {
    setCurrentView('focus');
    setCurrentSentenceIndex(0);
    setStatus('Returned to focus reading mode');
  };

  const progress = selectedSentences.length > 0 ? (currentSentenceIndex / selectedSentences.length) * 100 : 0;

  return (
    <div className="App">
      <Header />
      <div className="container">
        {currentView === 'upload' && (
          <PdfUpload onPdfUpload={handleFileUpload} />
        )}

        {pdfFile && (
          <div className="pdf-info">
            <p>📄 Currently loaded: <strong>{pdfFile}</strong></p>
            {currentView === 'focus' && (
              <div className="selection-stats">
                <span>{selectedSentences.length} of {allSentences.length} sentences selected</span>
              </div>
            )}
            {currentView === 'practice' && (
              <div className="practice-stats">
                <span>Practicing: {currentSentenceIndex + 1} of {selectedSentences.length} sentences</span>
              </div>
            )}
          </div>
        )}

        {currentView === 'focus' && allSentences.length > 0 && (
          <FocusReadingView 
            sentences={allSentences}
            onSentenceSelect={handleSentenceSelection}
            onStartPractice={startPractice}
            readingSpeed={readingSpeed}
            onSpeedChange={handleSpeedChange}
            onSelectAll={handleSelectAll}
            onDeselectAll={handleDeselectAll}
            onSentenceEdit={handleSentenceEdit}
          />
        )}

        {currentView === 'practice' && (
          <SentencePractice 
            sentences={selectedSentences}
            currentIndex={currentSentenceIndex}
            isProcessing={isProcessing}
            onNext={nextSentence}
            onRepeat={repeatSentence}
            onExit={exitPractice}
          />
        )}
        
        <Status 
          status={status}
          feedback={feedback}
          currentIndex={currentSentenceIndex}
          totalSentences={selectedSentences.length}
          progress={progress}
          practiceMode={currentView === 'practice'}
        />
      </div>
    </div>
  );
}

export default App;