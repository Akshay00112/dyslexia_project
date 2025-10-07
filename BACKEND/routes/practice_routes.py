# backend/routes/practice_routes.py
from flask import Blueprint, request, jsonify
from models.pdf_processor import PDFProcessor
from services.speech_service import SpeechService

practice_bp = Blueprint('practice', __name__)
pdf_processor = PDFProcessor()
speech_service = SpeechService()

@practice_bp.route('/start-practice', methods=['POST'])
def start_practice():
    """Start a practice session with selected sentences"""
    try:
        selected_sentences = pdf_processor.get_selected_sentences()
        
        if not selected_sentences:
            return jsonify({'error': 'No sentences selected for practice'}), 400
        
        # Prepare practice sentences
        practice_sentences = []
        for sent in selected_sentences:
            text = sent['custom_text'] if sent['custom_text'] else sent['text']
            practice_sentences.append({
                'text': text,
                'original_index': sent['global_index'],
                'page': sent['page'],
                'paragraph': sent['paragraph'],
                'read_count': sent['read_count'],
                'success_count': sent['success_count']
            })
        
        return jsonify({
            'success': True,
            'practice_sentences': practice_sentences,
            'total_sentences': len(practice_sentences),
            'message': f'Practice session started with {len(practice_sentences)} sentences'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@practice_bp.route('/practice-sentence', methods=['POST'])
def practice_sentence():
    """Practice a single sentence"""
    data = request.json
    sentence_text = data.get('sentence')
    sentence_index = data.get('sentence_index')
    
    if not sentence_text:
        return jsonify({'error': 'No sentence provided'}), 400
    
    try:
        # Use speech service to practice the sentence
        result = speech_service.practice_sentence(sentence_text)
        
        # Record the practice attempt
        if sentence_index is not None and result['success']:
            pdf_processor.record_practice_result(sentence_index, result['is_correct'])
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'spoken': None,
            'score': 0.0,
            'is_correct': False
        }), 500

@practice_bp.route('/practice-stats', methods=['GET'])
def get_practice_stats():
    """Get practice statistics"""
    try:
        selected_sentences = pdf_processor.get_selected_sentences()
        
        total_reads = sum(s.get('read_count', 0) for s in selected_sentences)
        total_success = sum(s.get('success_count', 0) for s in selected_sentences)
        
        return jsonify({
            'success': True,
            'stats': {
                'total_sentences': len(selected_sentences),
                'total_practice_sessions': total_reads,
                'successful_attempts': total_success,
                'success_rate': (total_success / total_reads * 100) if total_reads > 0 else 0
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500