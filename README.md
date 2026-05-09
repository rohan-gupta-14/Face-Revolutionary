# Revolutionary Mirror 🇮🇳

An AI-powered web application that transforms users into Indian revolutionary characters based on their facial features using real-time face analysis.

## Features
- **Real-time Detection:** Uses `face-api.js` for facial recognition and attribute estimation.
- **Cinematic UI:** Dark theme with glassmorphism, gold/saffron glow, and smooth GSAP animations.
- **Smart Matching:** Logic-based character selection (Gender, Age, Expressions).
- **Interactive Flow:** 5-second countdown, scanning overlay, and cinematic result reveal.

## Tech Stack
- HTML5, CSS3, JavaScript (ES6+)
- [face-api.js](https://github.com/justadudewhohacks/face-api.js/) for AI analysis.
- [GSAP](https://greensock.com/gsap/) for cinematic animations.

## Folder Structure
```
/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── revolutionaries/  # Add images here: rani_laxmi_bai.jpg, bhagat_singh.jpg, etc.
└── models/               # AI models for face-api.js
```

## Setup Instructions

### 1. Download AI Models
You must download the following weights from the [face-api.js models repository](https://github.com/justadudewhohacks/face-api.js/tree/master/weights) and place them in the `models/` folder:
- `tiny_face_detector_model-weights_manifest.json`
- `tiny_face_detector_model-shard1`
- `face_landmark_68_model-weights_manifest.json`
- `face_landmark_68_model-shard1`
- `face_recognition_model-weights_manifest.json`
- `face_recognition_model-shard1`
- `face_expression_model-weights_manifest.json`
- `face_expression_model-shard1`
- `age_gender_model-weights_manifest.json`
- `age_gender_model-shard1`

### 2. Add Revolutionary Images
Place high-quality portrait images of the revolutionaries in `assets/revolutionaries/`:
- `rani_laxmi_bai.jpg`
- `bhagat_singh.jpg`
- `tatya_topey.jpg`
- `mangal_pandey.jpg`

### 3. Run the Application
Since the app uses webcam and loads local models, it **must be served via a local server** (e.g., VS Code Live Server, `http-server`, or `python -m http.server`).

1. Open the project in VS Code.
2. Click "Go Live" (Live Server extension) or run:
   ```bash
   npx http-server .
   ```
3. Open `http://localhost:8080` in your browser.
4. Allow webcam access when prompted.

## Matching Logic
- **Female Users:** Matched to Rani Laxmi Bai.
- **Male (Age > 40):** Matched to Tatya Topey.
- **Male (Smiling/Young):** Matched to Bhagat Singh.
- **Male (Neutral/Young):** Matched to Mangal Pandey.

## Deployment
For deployment (GitHub Pages, Vercel, Netlify):
1. Ensure all model files and assets are committed.
2. Use HTTPS, as webcam access is restricted on HTTP.
3. If using GitHub Pages, ensure the path to `/models` is correct relative to the base URL.

---
*Created for the Revolutionary Mirror Experience.*
