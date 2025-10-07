# backend/routes/pdf_routes.py
from flask import Blueprint, request, jsonify
import os
from config import Config
from models.pdf_processor import PDFProcessor

pdf_bp = Blueprint('pdf', __name__)
pdf_processor = PDFProcessor()

@pdf_bp.route('/upload-pdf', methods=['POST'])
def upload_pdf():
    """Handle PDF file upload and text extraction"""
    if 'pdf' not in request.files:
        return jsonify({'error': 'No PDF file provided'}), 400
    
    pdf_file = request.files['pdf']
    if pdf_file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not pdf_file.filename.lower().endswith('.pdf'):
        return jsonify({'error': 'File must be a PDF'}), 400
    
    try:
        # Save uploaded file
        file_path = os.path.join(Config.UPLOAD_FOLDER, pdf_file.filename)
        pdf_file.save(file_path)
        
        # Extract text from PDF
        sentences = pdf_processor.extract_text_with_positions(file_path)
        
        response_data = {
            'success': True,
            'filename': pdf_file.filename,
            'file_path': file_path,
            'total_sentences': len(sentences),
            'pages': len(pdf_processor.page_texts),
            'sentences': sentences,
            'stats': pdf_processor.get_sentence_stats()
        }
        
        return jsonify(response_data)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@pdf_bp.route('/pdf-info', methods=['GET'])
def get_pdf_info():
    """Get information about the currently loaded PDF"""
    try:
        stats = pdf_processor.get_sentence_stats()
        
        return jsonify({
            'success': True,
            'has_pdf': len(pdf_processor.sentences) > 0,
            'stats': stats,
            'current_pdf': pdf_processor.current_pdf_path
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500