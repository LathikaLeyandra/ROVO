from flask import Flask
from flask_cors import CORS
from backend.config import Config
from backend.routes.detection_routes import detection_bp
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    # Ensure directories exist
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    os.makedirs(app.config['OUTPUT_FOLDER'], exist_ok=True)

    # Register Blueprints
    app.register_blueprint(detection_bp)

    @app.route('/')
    def index():
        return "AI-Based Traffic Violation Detection System API is running."

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
