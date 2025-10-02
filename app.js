// Model loading and initialization
const MODEL_URL = './models';
let modelsLoaded = false;

// DOM elements
const video = document.getElementById('video');
const overlay = document.getElementById('overlay');
const startButton = document.getElementById('startButton');
const uploadButton = document.getElementById('uploadButton');
const imageInput = document.getElementById('imageInput');
const result = document.getElementById('result');
const loading = document.getElementById('loading');

// Load face-api.js models
async function loadModels() {
    loading.style.display = 'block';
    try {
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
        modelsLoaded = true;
        loading.style.display = 'none';
        console.log('Models loaded successfully');
    } catch (error) {
        loading.innerHTML = '<p style="color: red;">Model yükleme hatası. Lütfen models klasörünü kontrol edin.</p>';
        console.error('Error loading models:', error);
    }
}

// Beard detection logic based on facial landmarks and pixel analysis
function detectBeard(landmarks, imageSource) {
    // Get key points for beard detection
    const jawline = landmarks.getJawOutline();
    const mouth = landmarks.getMouth();
    const nose = landmarks.getNose();

    // Create a temporary canvas to analyze pixels
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Set canvas size to match the video/image
    if (imageSource.videoWidth) {
        canvas.width = imageSource.videoWidth;
        canvas.height = imageSource.videoHeight;
    } else {
        canvas.width = imageSource.width;
        canvas.height = imageSource.height;
    }

    ctx.drawImage(imageSource, 0, 0, canvas.width, canvas.height);

    // Get mouth bottom point
    const mouthBottom = mouth.reduce((max, point) =>
        point.y > max.y ? point : max, mouth[0]);

    // Get chin area (lower jawline points)
    const chinPoints = jawline.slice(5, 12); // Middle section of jawline

    // Define beard region (between mouth and chin)
    const beardRegion = {
        minX: Math.min(...chinPoints.map(p => p.x)),
        maxX: Math.max(...chinPoints.map(p => p.x)),
        minY: mouthBottom.y,
        maxY: Math.max(...chinPoints.map(p => p.y))
    };

    // Define forehead region for skin tone reference
    const noseTop = nose[0];
    const foreheadRegion = {
        minX: noseTop.x - 20,
        maxX: noseTop.x + 20,
        minY: noseTop.y - 60,
        maxY: noseTop.y - 20
    };

    // Analyze pixel darkness in beard region
    const beardDarkness = analyzeRegionDarkness(ctx, beardRegion);
    const foreheadDarkness = analyzeRegionDarkness(ctx, foreheadRegion);

    // Calculate relative darkness (beard area should be darker than forehead)
    const darknessDiff = foreheadDarkness - beardDarkness;

    // Threshold for beard detection (adjust based on testing)
    const hasBeard = darknessDiff > 15; // Beard is significantly darker than forehead
    const confidence = Math.min(Math.max((darknessDiff / 40) * 100, 0), 100);

    return {
        hasBeard,
        confidence: Math.round(confidence)
    };
}

// Helper function to analyze average darkness in a region
function analyzeRegionDarkness(ctx, region) {
    try {
        const width = Math.floor(region.maxX - region.minX);
        const height = Math.floor(region.maxY - region.minY);

        if (width <= 0 || height <= 0) return 128; // Return neutral value

        const imageData = ctx.getImageData(
            Math.floor(region.minX),
            Math.floor(region.minY),
            width,
            height
        );

        let totalBrightness = 0;
        const pixels = imageData.data;

        // Calculate average brightness (grayscale)
        for (let i = 0; i < pixels.length; i += 4) {
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            // Convert to grayscale using standard formula
            const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
            totalBrightness += brightness;
        }

        return totalBrightness / (pixels.length / 4);
    } catch (error) {
        console.error('Error analyzing region:', error);
        return 128; // Return neutral value on error
    }
}

// Start webcam
async function startVideo() {
    if (!modelsLoaded) {
        alert('Modeller henüz yüklenmedi. Lütfen bekleyin.');
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480
            }
        });
        video.srcObject = stream;
        video.onloadedmetadata = () => {
            overlay.width = video.videoWidth;
            overlay.height = video.videoHeight;
            detectFacesInVideo();
        };
    } catch (error) {
        console.error('Error accessing webcam:', error);
        result.innerHTML = '<p style="color: red;">Kamera erişim hatası!</p>';
    }
}

// Detect faces in video stream
async function detectFacesInVideo() {
    const displaySize = {
        width: video.videoWidth,
        height: video.videoHeight
    };

    faceapi.matchDimensions(overlay, displaySize);

    setInterval(async () => {
        const detections = await faceapi
            .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();

        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        // Clear canvas
        const ctx = overlay.getContext('2d');
        ctx.clearRect(0, 0, overlay.width, overlay.height);

        // Draw detections
        faceapi.draw.drawDetections(overlay, resizedDetections);
        faceapi.draw.drawFaceLandmarks(overlay, resizedDetections);

        // Analyze for beard
        if (resizedDetections.length > 0) {
            let resultText = '';
            resizedDetections.forEach((detection, index) => {
                const beardResult = detectBeard(detection.landmarks, video);

                // Draw beard detection result
                const box = detection.detection.box;
                ctx.fillStyle = beardResult.hasBeard ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
                ctx.fillRect(box.x, box.y, box.width, box.height);

                ctx.fillStyle = beardResult.hasBeard ? '#00ff00' : '#ff0000';
                ctx.font = '16px Arial';
                ctx.fillText(
                    beardResult.hasBeard ? '✓ Sakallı' : '✗ Sakalsız',
                    box.x,
                    box.y - 10
                );

                resultText += `Yüz ${index + 1}: ${beardResult.hasBeard ? 'Sakallı' : 'Sakalsız'} (${beardResult.confidence}%)<br>`;
            });
            result.innerHTML = resultText;
        } else {
            result.innerHTML = '<p>Yüz tespit edilemedi</p>';
        }
    }, 100);
}

// Handle image upload
async function handleImageUpload(event) {
    if (!modelsLoaded) {
        alert('Modeller henüz yüklenmedi. Lütfen bekleyin.');
        return;
    }

    const file = event.target.files[0];
    if (!file) return;

    const img = await faceapi.bufferToImage(file);

    // Create a canvas to display the image
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;

    const detections = await faceapi
        .detectAllFaces(img, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions();

    // Draw results
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const resizedDetections = faceapi.resizeResults(detections, {
        width: img.width,
        height: img.height
    });

    faceapi.draw.drawDetections(canvas, resizedDetections);
    faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);

    // Analyze for beard
    if (resizedDetections.length > 0) {
        let resultText = '';
        resizedDetections.forEach((detection, index) => {
            const beardResult = detectBeard(detection.landmarks, img);

            const box = detection.detection.box;
            ctx.fillStyle = beardResult.hasBeard ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
            ctx.fillRect(box.x, box.y, box.width, box.height);

            ctx.fillStyle = beardResult.hasBeard ? '#00ff00' : '#ff0000';
            ctx.font = '16px Arial';
            ctx.fillText(
                beardResult.hasBeard ? '✓ Sakallı' : '✗ Sakalsız',
                box.x,
                box.y - 10
            );

            resultText += `Yüz ${index + 1}: ${beardResult.hasBeard ? 'Sakallı' : 'Sakalsız'} (${beardResult.confidence}%)<br>`;
        });
        result.innerHTML = resultText + '<br>';
    } else {
        result.innerHTML = '<p>Yüz tespit edilemedi</p>';
    }

    // Replace video with uploaded image
    document.querySelector('.video-container').innerHTML = '';
    document.querySelector('.video-container').appendChild(canvas);
}

// Event listeners
startButton.addEventListener('click', startVideo);
uploadButton.addEventListener('click', () => imageInput.click());
imageInput.addEventListener('change', handleImageUpload);

// Load models on page load
loadModels();
