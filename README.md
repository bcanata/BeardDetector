# Sakal Dedektörü (Beard Detector) 🧔

A real-time beard detection web application powered by face-api.js and computer vision. Detects faces and analyzes whether individuals have beards using facial landmark detection and pixel analysis.

## ✨ Features

- **Real-time Detection**: Live webcam feed with instant beard detection
- **Image Upload**: Analyze static images for beard presence
- **Visual Feedback**: Overlay detection results directly on video/images
- **Confidence Scoring**: Provides percentage-based confidence for each detection
- **Multi-face Support**: Detects and analyzes multiple faces simultaneously

## 🎯 How It Works

The beard detection algorithm uses a sophisticated approach combining facial landmarks and pixel analysis:

1. **Face Detection**: Uses TinyFaceDetector model to locate faces in the frame
2. **Landmark Extraction**: Identifies 68 facial landmarks including jawline, mouth, and nose
3. **Region Definition**:
   - Beard region: Area between mouth bottom and jawline (points 5-12)
   - Reference region: Forehead area (40x40 pixels above nose)
4. **Pixel Analysis**: Compares average brightness between beard and reference regions
5. **Decision Making**: If beard region is significantly darker (threshold: 15 units), beard is detected
6. **Confidence Calculation**: Based on the degree of darkness difference

## 🛠️ Technologies Used

- **face-api.js** - Face detection and facial landmark recognition
- **Vanilla JavaScript** - Core application logic
- **HTML5 Canvas** - Real-time drawing and pixel analysis
- **WebRTC** - Webcam access
- **Live Server** - Development server

## 📦 Installation

### Prerequisites

```bash
Node.js and npm installed
```

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/SakalDedektoru.git
cd SakalDedektoru
```

2. Install dependencies:
```bash
npm install
```

3. Download face-api.js models:

Create a `models` directory and download the following models from [face-api.js models](https://github.com/justadudewhohacks/face-api.js-models):
- tiny_face_detector
- face_landmark_68
- face_recognition
- face_expression

Place them in the `./models` directory.

## 🚀 Usage

1. Start the development server:
```bash
npm start
# or
npm run dev
```

2. Open your browser and navigate to:
```
http://localhost:8080
```

3. Click "Kamerayı Başlat" (Start Camera) for live detection or "Fotoğraf Yükle" (Upload Photo) for image analysis

## 🔧 Technical Details

### Beard Detection Algorithm

Located in `app.js:32-92`, the algorithm:

- **Brightness Analysis**: Uses RGB to grayscale conversion (0.299R + 0.587G + 0.114B)
- **Threshold**: 15-point darkness difference between beard and forehead regions
- **Confidence Formula**: `(darknessDiff / 40) * 100`
- **Detection Interval**: 100ms for optimal performance/accuracy balance

### File Structure

```
SakalDedektoru/
├── index.html          # Main HTML structure
├── app.js             # Core application logic
├── style.css          # Styling
├── models/            # face-api.js model files (not included)
├── package.json       # Dependencies
└── README.md          # Documentation
```

## ⚙️ Configuration

Adjust detection sensitivity in `app.js:85`:

```javascript
const hasBeard = darknessDiff > 15; // Lower = more sensitive
```

## 🌐 Browser Requirements

- HTTPS or localhost (required for webcam access)
- Modern browser with WebRTC support
- JavaScript enabled

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 👨‍💻 Author

Built as a computer vision demonstration project

---

**Note**: This is a demonstration project. Detection accuracy may vary based on lighting conditions, camera quality, and facial hair styles.
