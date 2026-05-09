/**
 * REVOLUTIONARY MIRROR - Main Script
 * Handles AI face detection, matching logic, and UI transitions.
 */

const video = document.getElementById('webcam');
const canvas = document.getElementById('overlay');
const stateWelcome = document.getElementById('state-welcome');
const stateResult = document.getElementById('state-result');
const scanningOverlay = document.getElementById('scanning-overlay');
const loadingOverlay = document.getElementById('loading-overlay');
const countdownEl = document.getElementById('countdown');
const revImage = document.getElementById('rev-image');
const revName = document.getElementById('rev-name');
const revQuote = document.getElementById('rev-quote');
const userCaptureContainer = document.getElementById('user-capture');
const btnStart = document.getElementById('btn-start');
const setupContainer = document.getElementById('setup-container');

// App Constants
const REVOLUTIONARIES = [
    {
        id: 'rani_laxmi_bai',
        name: 'Rani Laxmi Bai',
        image: 'assets/revolutionaries/rani_laxmi_bai.jpg',
        quote: '"I shall not surrender my Jhansi. I am the daughter of Bharatmata."',
        gender: 'female'
    },
    {
        id: 'bhagat_singh',
        name: 'Bhagat Singh',
        image: 'assets/revolutionaries/bhagat_singh.jpg',
        quote: '"Revolution is an inalienable right of mankind. Freedom is an imperishable birthright of all."',
        gender: 'male',
        feature: 'young'
    },
    {
        id: 'tatya_topey',
        name: 'Tatya Topey',
        image: 'assets/revolutionaries/tatya_topey.jpg',
        quote: '"I have nothing to fear. I have done my duty for my country."',
        gender: 'male',
        feature: 'warrior'
    },
    {
        id: 'mangal_pandey',
        name: 'Mangal Pandey',
        image: 'assets/revolutionaries/mangal_pandey.jpg',
        quote: '"The time has come to rise against the oppressors. Har Har Mahadev!"',
        gender: 'male',
        feature: 'clean'
    }
];

let isScanning = false;
let modelsLoaded = false;
let lastMatchId = null;

/**
 * 1. Initialize Application
 */
async function init() {
    console.log("Initializing Revolutionary Mirror...");
    const statusPanel = document.getElementById('status-panel');
    const stProtocol = document.getElementById('st-protocol');
    const stLib = document.getElementById('st-lib');
    const stPath = document.getElementById('st-path');
    const stModels = document.getElementById('st-models');

    try {
        statusPanel.style.display = 'block';
        stProtocol.innerText = window.location.protocol;
        
        if (window.location.protocol === 'file:') {
            stProtocol.innerHTML = '<b style="color: #ff4444;">file:// (RESTRICTED)</b>';
        } else {
            stProtocol.innerHTML = '<b style="color: #44ff44;">' + window.location.protocol + ' (OK)</b>';
        }

        if (typeof faceapi === 'undefined') {
            stLib.innerHTML = '<b style="color: #ff4444;">Not Found (Check Internet)</b>';
            throw new Error("face-api.js library not loaded.");
        }
        stLib.innerHTML = '<b style="color: #44ff44;">Loaded (v' + (faceapi.version || '0.22.2') + ')</b>';

        const MODEL_URL = new URL('models', window.location.href).href;
        stPath.innerText = MODEL_URL;

        btnStart.innerText = "Loading AI Models...";
        btnStart.disabled = true;

        stModels.innerText = "Starting...";
        await loadModels((progress) => {
            stModels.innerText = progress;
        });
        
        modelsLoaded = true;
        stModels.innerHTML = '<b style="color: #44ff44;">All Models Ready</b>';
        btnStart.innerText = "Start Mirror";
        btnStart.disabled = false;
        
        setTimeout(() => {
            if (modelsLoaded) statusPanel.style.opacity = '0.5';
        }, 2000);

        btnStart.addEventListener('click', async () => {
            try {
                setupContainer.classList.add('hidden');
                document.getElementById('camera-section').classList.remove('hidden');
                document.getElementById('instruction-box').classList.remove('hidden');
                
                await startWebcam();
                startDetectionLoop();
            } catch (err) {
                console.error("Camera startup failed:", err);
                alert("Camera Error: " + err.message);
                resetApp();
            }
        });

    } catch (err) {
        console.error("Initialization failed:", err);
        btnStart.innerText = "Initialization Failed";
        stModels.innerHTML = '<b style="color: #ff4444;">Error: ' + err.message + '</b>';
    }
}

/**
 * 2. Load face-api.js Models
 */
async function loadModels(onProgress) {
    const CDN_MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
    const LOCAL_MODEL_URL = new URL('models', window.location.href).href;
    
    const models = [
        { name: 'Face Detector', net: faceapi.nets.tinyFaceDetector },
        { name: 'Landmarks', net: faceapi.nets.faceLandmark68Net },
        { name: 'Recognition', net: faceapi.nets.faceRecognitionNet },
        { name: 'Expressions', net: faceapi.nets.faceExpressionNet },
        { name: 'Age/Gender', net: faceapi.nets.ageGenderNet }
    ];

    for (let i = 0; i < models.length; i++) {
        const m = models[i];
        onProgress(`Loading ${m.name} (${i+1}/${models.length})...`);
        try {
            await m.net.loadFromUri(CDN_MODEL_URL);
        } catch (cdnErr) {
            try {
                await m.net.loadFromUri(LOCAL_MODEL_URL);
            } catch (localErr) {
                throw new Error(`${m.name} load failed.`);
            }
        }
    }
}

/**
 * 3. Start Webcam Stream
 */
async function startWebcam() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" } 
        });
        video.srcObject = stream;
        return new Promise((resolve, reject) => {
            video.onloadedmetadata = () => {
                video.play().then(() => {
                    video.width = video.videoWidth;
                    video.height = video.videoHeight;
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    resolve();
                }).catch(reject);
            };
        });
    } catch (err) {
        throw new Error("Webcam error: " + err.message);
    }
}

/**
 * 4. Detection Loop
 */
function startDetectionLoop() {
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    const interval = setInterval(async () => {
        if (isScanning || !video.srcObject) return;
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions());
        if (detections.length > 0 && !isScanning) {
            triggerScanning();
        }
    }, 200);
}

/**
 * 5. Trigger Scanning & Countdown
 */
async function triggerScanning() {
    isScanning = true;
    scanningOverlay.classList.remove('hidden');
    
    let count = 2;
    countdownEl.innerText = count;

    const timer = setInterval(() => {
        count--;
        countdownEl.innerText = count;
        if (count <= 0) {
            clearInterval(timer);
            performFinalAnalysis();
        }
    }, 1000);
}

/**
 * 6. Final AI Analysis (Captures the "Pose")
 */
async function performFinalAnalysis() {
    scanningOverlay.classList.add('hidden');
    loadingOverlay.classList.remove('hidden');

    try {
        // High quality detection at the end of countdown
        const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions()
            .withAgeAndGender();

        if (!detection) {
            alert("Analysis failed: Face lost. Please stay still!");
            resetApp();
            return;
        }

        setTimeout(() => {
            const selectedHero = matchRevolutionary(detection);
            showResult(selectedHero, detection);
        }, 1500);

    } catch (err) {
        console.error("Analysis error:", err);
        resetApp();
    }
}

/**
 * 7. Matching Algorithm with Streak Breaker
 */
function matchRevolutionary(detection) {
    const { gender, age, expressions } = detection;
    if (gender === 'female') return REVOLUTIONARIES.find(r => r.id === 'rani_laxmi_bai');

    const scores = { bhagat_singh: 0, tatya_topey: 0, mangal_pandey: 0 };

    // Expression Influence
    scores.bhagat_singh += (expressions.happy * 6) + (expressions.surprised * 1);
    scores.mangal_pandey += (expressions.neutral * 3) + (expressions.surprised * 4);
    scores.tatya_topey += (expressions.angry * 7) + (expressions.neutral * 1);

    // Age Influence
    if (age < 28) scores.bhagat_singh += 1.5;
    else if (age > 45) scores.tatya_topey += 2.0;
    else scores.mangal_pandey += 1.2;

    // Diversity Factor (Prevent same result twice if scores are close)
    if (lastMatchId) {
        for (const id in scores) { if (id !== lastMatchId) scores[id] += 0.8; }
    }

    let winnerId = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
    lastMatchId = winnerId;
    return REVOLUTIONARIES.find(r => r.id === winnerId);
}

/**
 * 8. Show Results
 */
function showResult(hero, detection) {
    loadingOverlay.classList.add('hidden');
    stateWelcome.classList.add('hidden');
    stateResult.classList.remove('hidden');

    revName.innerText = hero.name;
    revQuote.innerText = hero.quote;
    revImage.src = hero.image;

    // Random high match score for engagement
    const matchScore = Math.floor(Math.random() * 8) + 92;
    document.getElementById('match-percent').innerText = matchScore;

    captureUserFace(detection);

    gsap.from("#state-result", { duration: 1, opacity: 0, scale: 0.9, ease: "power2.out" });
}

function captureUserFace(detection) {
    const box = detection.detection.box;
    const tempCanvas = document.createElement('canvas');
    
    // Create a 3:4 aspect ratio crop area around the face
    // We want to expand the box slightly to include hair/neck
    const expandFactor = 1.6;
    let cropWidth = box.width * expandFactor;
    let cropHeight = cropWidth * (4/3);
    
    // Center the crop on the face
    let cropX = box.x - (cropWidth - box.width) / 2;
    let cropY = box.y - (cropHeight - box.height) / 2;

    // Output dimensions for the oval
    tempCanvas.width = 450;
    tempCanvas.height = 600;
    const ctx = tempCanvas.getContext('2d');
    
    // Mirroring: Since we want to match the "Mirror" view, 
    // and drawImage from video gets unmirrored frames
    ctx.translate(tempCanvas.width, 0);
    ctx.scale(-1, 1);
    
    // Draw the cropped area from video to our high-res canvas
    ctx.drawImage(
        video, 
        cropX, cropY, cropWidth, cropHeight, 
        0, 0, tempCanvas.width, tempCanvas.height
    );
    
    userCaptureContainer.innerHTML = '';
    const img = new Image();
    img.src = tempCanvas.toDataURL('image/png');
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    userCaptureContainer.appendChild(img);
}

function resetApp() {
    loadingOverlay.classList.add('hidden');
    scanningOverlay.classList.add('hidden');
    stateResult.classList.add('hidden');
    stateWelcome.classList.remove('hidden');
    isScanning = false;
}

document.getElementById('btn-try-again').addEventListener('click', resetApp);
document.getElementById('btn-download').addEventListener('click', () => alert("Image generated!"));

init();
