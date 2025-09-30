# backend/app.py
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
from dyslexia_reading_assistant import extract_text_from_pdf, speak, listen_once, transcribe, sim

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/api/upload-pdf', methods=['POST'])
def upload_pdf():
    if 'pdf' not in request.files:
        return jsonify({'error': 'No PDF file provided'}), 400
    
    pdf_file = request.files['pdf']
    if pdf_file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    file_path = os.path.join(UPLOAD_FOLDER, pdf_file.filename)
    pdf_file.save(file_path)
    
    try:
        sentences = extract_text_from_pdf(file_path)
        return jsonify({'sentences': sentences, 'filename': pdf_file.filename})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/process-sentence', methods=['POST'])
def process_sentence():
    data = request.json
    sentence = data.get('sentence')
    
    if not sentence:
        return jsonify({'error': 'No sentence provided'}), 400
    
    try:
        # Speak the sentence
        speak(sentence)
        
        # Listen for response
        audio = listen_once()
        spoken = transcribe(audio) if audio else None
        
        if not spoken:
            return jsonify({'error': 'No speech detected'})
        
        # Calculate similarity
        score = sim(sentence, spoken)
        
        return jsonify({
            'spoken': spoken,
            'score': score,
            'is_correct': score >= 0.75
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)