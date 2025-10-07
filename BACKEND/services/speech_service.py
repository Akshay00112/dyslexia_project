# backend/services/speech_service.py
import pyttsx3
import speech_recognition as sr
from difflib import SequenceMatcher
import time
from config import Config

# Remove the typing imports for now and use simple type hints
class SpeechService:
    def __init__(self):
        self.engine = self._init_tts()
        self.recognizer = sr.Recognizer()
        self._configure_recognizer()
        self.microphone_available = self._check_microphone()
    
    def _init_tts(self):
        """Initialize text-to-speech engine"""
        try:
            engine = pyttsx3.init()
            engine.setProperty('rate', Config.SPEECH_RATE)
            return engine
        except Exception as e:
            print(f"Warning: TTS initialization failed: {e}")
            return None
    
    def _check_microphone(self):
        """Check if microphone is available"""
        try:
            with sr.Microphone() as source:
                return True
        except:
            print("Warning: Microphone not available. Speech recognition will be disabled.")
            return False
    
    def _configure_recognizer(self):
        """Configure speech recognition settings"""
        self.recognizer.dynamic_energy_threshold = True
        self.recognizer.pause_threshold = 1.5
    
    def speak(self, text):
        """Speak text using TTS"""
        if self.engine is None:
            print(f"TTS Simulation: {text}")
            return
            
        try:
            self.engine.stop()
            self.engine.say(text)
            self.engine.runAndWait()
            time.sleep(0.3)
        except Exception as e:
            print(f"TTS Error: {e}")
    
    def listen_once(self, calibrate_seconds=1.0):
        """Listen to microphone and return audio"""
        if not self.microphone_available:
            raise RuntimeError("Microphone not available")
            
        try:
            with sr.Microphone() as source:
                self.recognizer.adjust_for_ambient_noise(source, duration=calibrate_seconds)
                audio = self.recognizer.listen(source, timeout=10, phrase_time_limit=15)
                return audio
        except sr.WaitTimeoutError:
            raise RuntimeError("No speech detected within timeout period")
        except Exception as e:
            raise RuntimeError(f"Microphone error: {e}")
    
    def transcribe(self, audio):
        """Convert speech to text"""
        try:
            text = self.recognizer.recognize_google(audio)
            return text
        except sr.UnknownValueError:
            raise RuntimeError("Could not understand the audio")
        except sr.RequestError as e:
            raise RuntimeError(f"Speech recognition service error: {e}")
    
    def calculate_similarity(self, original, spoken):
        """Calculate similarity between original and spoken text"""
        if not original or not spoken:
            return 0.0
            
        original_clean = original.lower().strip()
        spoken_clean = spoken.lower().strip()
        
        return SequenceMatcher(None, original_clean, spoken_clean).ratio()
    
    def practice_sentence(self, sentence):
        """Complete practice cycle with fallback for missing microphone"""
        try:
            # Always speak the sentence
            self.speak(sentence)
            
            # Try to listen if microphone is available
            if self.microphone_available:
                audio = self.listen_once()
                spoken_text = self.transcribe(audio)
                similarity = self.calculate_similarity(sentence, spoken_text)
                is_correct = similarity >= Config.SIMILARITY_THRESHOLD
                
                return {
                    'success': True,
                    'spoken': spoken_text,
                    'score': similarity,
                    'is_correct': is_correct,
                    'mode': 'full'
                }
            else:
                # Microphone not available - simulate response
                return {
                    'success': True,
                    'spoken': '[Microphone not available - simulation mode]',
                    'score': 0.85,  # Simulated score
                    'is_correct': True,
                    'mode': 'simulation'
                }
                
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'spoken': None,
                'score': 0.0,
                'is_correct': False,
                'mode': 'error'
            }