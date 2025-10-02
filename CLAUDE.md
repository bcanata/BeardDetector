# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Sakal Dedektörü (Beard Detector) is a web application that uses face-api.js to detect faces and analyze whether detected individuals have beards. The application works with both live webcam feeds and uploaded images.

## Development Commands

### Install dependencies
```bash
npm install
```

### Run development server
```bash
npm start
# or
npm run dev
```

The application will be available at http://localhost:8080

## Architecture

### Core Components

1. **index.html** - Main HTML structure with:
   - Video element for webcam stream
   - Canvas overlay for drawing face detection results
   - File upload input for image analysis
   - Control buttons for camera start and image upload

2. **app.js** - Main application logic:
   - `loadModels()`: Loads face-api.js models from ./models directory (TinyFaceDetector, FaceLandmark68Net, FaceRecognition, FaceExpression)
   - `detectBeard(landmarks, imageSource)`: Custom beard detection algorithm using facial landmarks and pixel analysis
   - `analyzeRegionDarkness(ctx, region)`: Helper function to calculate average brightness in a facial region
   - `startVideo()`: Initializes webcam stream
   - `detectFacesInVideo()`: Continuous face detection loop (100ms interval) that processes video frames
   - `handleImageUpload()`: Processes uploaded images for beard detection

3. **style.css** - Styling with gradient background and responsive design

### Face-api.js Integration

The application requires face-api.js model files to be placed in a `./models` directory. These models are:
- tiny_face_detector model
- face_landmark_68 model
- face_recognition model
- face_expression model

### Beard Detection Algorithm

Located in `detectBeard()` function (app.js:32-92) and `analyzeRegionDarkness()` (app.js:95-127):

**How it works:**
1. Defines the beard region using facial landmarks (area between mouth bottom and chin)
2. Defines a reference region (forehead) to establish baseline skin tone
3. Analyzes actual pixel brightness in both regions using canvas getImageData
4. Compares darkness: beard area should be significantly darker than forehead
5. Uses a threshold of 15 brightness difference to determine beard presence
6. Calculates confidence based on the degree of darkness difference

**Key parameters:**
- Beard region: Jawline points 5-12, from mouth bottom to chin
- Forehead reference: 40x40 pixel area above nose
- Threshold: 15 brightness units darker than forehead indicates beard
- Confidence calculation: (darknessDiff / 40) * 100

**Tuning:** Adjust the threshold value (line 85) if detection is too sensitive/insensitive. Lower values = more sensitive to detecting beards.

## Important Notes

- Models must be downloaded separately and placed in `./models` directory (not included in repository)
- Application requires HTTPS or localhost for webcam access (browser security requirement)
- Canvas overlay is positioned absolutely over video element for real-time annotation
- Detection runs at 100ms intervals during video streaming for performance balance
