# Sakal Dedektörü (Beard Detector)

A web application that detects beards in faces using face-api.js.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Download face-api.js models:
   - Create a `models` folder in the project root
   - Download the required models from [face-api.js models](https://github.com/justadudewhohacks/face-api.js-models)
   - Place these models in the `models` folder:
     - tiny_face_detector
     - face_landmark_68
     - face_recognition
     - face_expression

3. Run the application:
```bash
npm start
```

4. Open http://localhost:8080 in your browser

## Usage

- **Webcam Mode**: Click "Kamerayı Başlat" to start detecting beards from your webcam
- **Image Upload**: Click "Fotoğraf Yükle" to analyze a photo

## How It Works

The application uses facial landmarks to detect beards by analyzing the distance between the mouth and jawline. Green overlay indicates a beard is detected, red indicates no beard.
