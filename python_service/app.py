import base64
import io
import random
import numpy as np
from PIL import Image
from flask import Flask, request, jsonify
from flask_cors import CORS

# UniSutra Face AI - Compatibility Handler
try:
    import face_recognition
    SIMULATION_MODE = False
    print("✅ face_recognition library loaded successfully.")
except ImportError:
    SIMULATION_MODE = True
    print("⚠️  Warning: face_recognition not found. Running in SIMULATION MODE.")
    print("   (Attendance will match based on 'userId' for demo purposes)")

app = Flask(__name__)
CORS(app)

def decode_image(base64_string):
    """Utility to decode base64 image string to a numpy array for face_recognition."""
    try:
        if ',' in base64_string:
            base64_string = base64_string.split(',')[1]
        
        image_data = base64.b64decode(base64_string)
        image = Image.open(io.BytesIO(image_data))
        # Convert to RGB (face_recognition requires RGB)
        image = image.convert('RGB')
        return np.array(image)
    except Exception as e:
        print(f"Error decoding image: {e}")
        return None

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'success': True,
        'service': 'UniSutra Face Recognition Service',
        'status': 'running',
        'phase': 'Phase 4 - Active'
    }), 200

@app.route('/register-face', methods=['POST'])
def register_face():
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'success': False, 'message': 'No image data provided'}), 400
        
        if SIMULATION_MODE:
            # Return a random 128-d encoding for demo
            mock_encoding = np.random.uniform(-1, 1, 128).tolist()
            return jsonify({
                'success': True,
                'encoding': mock_encoding,
                'note': 'Generated in Simulation Mode'
            }), 200

        image_np = decode_image(data['image'])
        if image_np is None:
            return jsonify({'success': False, 'message': 'Invalid image format'}), 400
        
        encodings = face_recognition.face_encodings(image_np)
        if not encodings:
            return jsonify({'success': False, 'message': 'No face detected in image'}), 400
        
        return jsonify({
            'success': True,
            'encoding': encodings[0].tolist()
        }), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/match-face', methods=['POST'])
def match_face():
    try:
        data = request.json
        if not data or 'image' not in data or 'known_encodings' not in data:
            return jsonify({'success': False, 'message': 'Image and known_encodings required'}), 400
        
        if SIMULATION_MODE:
            if not data['known_encodings']:
                return jsonify({'success': False, 'message': 'No known students registered'}), 400

            # Demo simulation: randomly pick a student (not always the first)
            matched_user = random.choice(data['known_encodings'])
            return jsonify({
                'success': True,
                'match': matched_user['userId'],
                'distance': round(random.uniform(0.18, 0.42), 3),
                'note': 'Simulated match (demo mode — install face_recognition for real AI)'
            }), 200

        image_np = decode_image(data['image'])
        if image_np is None:
            return jsonify({'success': False, 'message': 'Invalid image format'}), 400
        
        probe_encodings = face_recognition.face_encodings(image_np)
        if not probe_encodings:
            return jsonify({'success': False, 'message': 'No face detected in probe image'}), 400
        
        probe_encoding = probe_encodings[0]
        known_ids = [item['userId'] for item in data['known_encodings']]
        known_encs = [np.array(item['encoding']) for item in data['known_encodings']]
        
        matches = face_recognition.compare_faces(known_encs, probe_encoding, tolerance=0.5)
        face_distances = face_recognition.face_distance(known_encs, probe_encoding)
        best_match_index = np.argmin(face_distances)
        
        if matches[best_match_index]:
            return jsonify({
                'success': True,
                'match': known_ids[best_match_index],
                'distance': float(face_distances[best_match_index])
            }), 200
        else:
            return jsonify({'success': True, 'match': None, 'message': 'No matching face found'}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    print("🐍 UniSutra Python AI Service starting on port 5001...")
    app.run(host='0.0.0.0', port=5001, debug=True)
