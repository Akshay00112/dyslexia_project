# backend/models/pdf_processor.py
import PyPDF2
import re
from typing import List, Dict, Any

class PDFProcessor:
    def __init__(self):
        self.sentences = []
        self.page_texts = []
        self.current_pdf_path = None
    
    def extract_text_with_positions(self, pdf_path: str) -> List[Dict[str, Any]]:
        """Extract text from PDF with detailed sentence positions"""
        self.sentences = []
        self.page_texts = []
        self.current_pdf_path = pdf_path
        
        try:
            with open(pdf_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                
                for page_num in range(len(pdf_reader.pages)):
                    page = pdf_reader.pages[page_num]
                    text = page.extract_text()
                    self.page_texts.append(text)
                    
                    # Clean and split text
                    paragraphs = self._split_into_paragraphs(text)
                    
                    for para_num, paragraph in enumerate(paragraphs):
                        sentences_in_para = self._split_into_sentences(paragraph)
                        
                        for sent_num, sentence in enumerate(sentences_in_para):
                            if sentence.strip() and len(sentence.strip()) > 5:  # Minimum length
                                sentence_data = {
                                    'text': sentence.strip(),
                                    'page': page_num,
                                    'paragraph': para_num,
                                    'sentence_in_para': sent_num,
                                    'global_index': len(self.sentences),
                                    'selected': False,
                                    'custom_text': None,
                                    'read_count': 0,
                                    'success_count': 0
                                }
                                self.sentences.append(sentence_data)
                
                return self.sentences
                
        except Exception as e:
            raise RuntimeError(f"Error reading PDF: {e}")
    
    def _split_into_paragraphs(self, text: str) -> List[str]:
        """Split text into paragraphs"""
        paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
        return paragraphs
    
    def _split_into_sentences(self, text: str) -> List[str]:
        """Improved sentence splitting using regex"""
        # Handle abbreviations and decimal points
        text = re.sub(r'([A-Za-z])\.', r'\1#PERIOD#', text)
        
        # Split sentences
        sentences = re.split(r'(?<=[.!?])\s+', text)
        
        # Restore abbreviations
        sentences = [s.replace('#PERIOD#', '.') for s in sentences]
        
        return [s.strip() for s in sentences if s.strip()]
    
    def get_sentences_by_page(self, page_num: int) -> List[Dict]:
        """Get all sentences from a specific page"""
        return [sent for sent in self.sentences if sent['page'] == page_num]
    
    def update_sentence_selection(self, sentence_indices: List[int], selected: bool = True):
        """Update selection status for multiple sentences"""
        for idx in sentence_indices:
            if 0 <= idx < len(self.sentences):
                self.sentences[idx]['selected'] = selected
    
    def update_sentence_text(self, sentence_index: int, new_text: str):
        """Update custom text for a sentence"""
        if 0 <= sentence_index < len(self.sentences):
            self.sentences[sentence_index]['custom_text'] = new_text
    
    def get_selected_sentences(self) -> List[Dict]:
        """Get all selected sentences"""
        return [sent for sent in self.sentences if sent['selected']]
    
    def record_practice_result(self, sentence_index: int, success: bool):
        """Record practice attempt results"""
        if 0 <= sentence_index < len(self.sentences):
            self.sentences[sentence_index]['read_count'] += 1
            if success:
                self.sentences[sentence_index]['success_count'] += 1
    
    def get_sentence_stats(self) -> Dict[str, Any]:
        """Get statistics about sentences"""
        total = len(self.sentences)
        selected = len(self.get_selected_sentences())
        
        return {
            'total_sentences': total,
            'selected_sentences': selected,
            'completion_percentage': (selected / total * 100) if total > 0 else 0
        }