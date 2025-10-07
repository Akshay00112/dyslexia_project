# backend/app.py
from flask import Flask
from flask_cors import CORS
from config import Config

# Import blueprints directly
from routes.pdf_routes import pdf_bp
from routes.selection_routes import selection_bp
from routes.practice_routes import practice_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS
    CORS(app, origins=["http://localhost:3000"])
    
    # Register blueprints
    app.register_blueprint(pdf_bp, url_prefix='/api/pdf')
    app.register_blueprint(selection_bp, url_prefix='/api/selection')
    app.register_blueprint(practice_bp, url_prefix='/api/practice')
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return {
            'status': 'healthy',
            'service': 'Dyslexia Reading Assistant API',
            'version': '1.0.0'
        }
    
    return app

if __name__ == '__main__':
    app = create_app()
    print("Starting Dyslexia Reading Assistant Backend...")
    print("API available at: http://localhost:5000")
    print("Health check: http://localhost:5000/api/health")
    app.run(debug=True, host='0.0.0.0', port=5000)