<div align="center">
  <img src="public/og-image.png" alt="CropShield Logo" width="100%" />

  # 🌿 CropShield

  **AI-Powered Crop Disease Detection & Pest Risk Engine for Smart Agriculture**

  [![Live Demo](https://img.shields.io/badge/Live_Demo-crop--shield--mmwy.onrender.com-success?style=for-the-badge&logo=render)](https://crop-shield-mmwy.onrender.com)
  [![React](https://img.shields.io/badge/React-18.3-blue?style=for-the-badge&logo=react)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
</div>

---

## 📖 About CropShield

CropShield is a state-of-the-art agricultural platform designed to empower farmers with AI-driven insights. It helps detect crop diseases from photos, predict pest risks using machine learning models (XGBoost & SHAP), monitor regional outbreaks on an interactive GIS map, and provides multilingual voice guidance tailored for Indian farmers.

## ✨ Key Features

- **🔍 AI Crop Disease Detection:** Upload a photo of a leaf, and the AI instantly diagnoses the disease and provides actionable remedies.
- **🛡️ Pest Risk Engine:** Predicts the likelihood of pest outbreaks based on weather data, crop type, and soil conditions using XGBoost and SHAP explainability.
- **🗺️ Interactive GIS Map:** Visualizes regional crop health and outbreak data in real-time using Leaflet and OpenStreetMap.
- **🗣️ Multilingual Voice Guidance:** Accessible to everyone. Supports English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, and Punjabi with text-to-speech AI guidance.
- **⚡ Fast & Responsive:** Built as a modern PWA (Progressive Web App) with React + Vite, ensuring it works seamlessly on low-end devices and poor network connections.

---

## ⚙️ How It Works (The Process)

1. **Upload & Analyze**: Farmers snap a picture of a diseased crop leaf or input their field parameters (temperature, humidity, soil type).
2. **AI Processing**: 
   - **Computer Vision** analyzes the visual data for disease markers.
   - **Machine Learning (XGBoost)** processes environmental data to calculate pest outbreak probabilities.
3. **Transparent Insights**: The engine uses **SHAP Explainability** to explain exactly *why* a risk is high (e.g., "High humidity and low wind are causing the risk"), building trust with the farmer.
4. **Multilingual Audio Delivery**: The diagnosis and actionable remedies are translated and read aloud in the farmer's native regional language (Hindi, Telugu, Tamil, etc.) using Google TTS AI.
5. **Community GIS Mapping**: Sourced data is anonymized and pinned on a live interactive map, allowing neighboring farmers to monitor regional outbreak trends in real-time.

---

## 🛠️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, Leaflet, Lucide Icons
- **Backend/AI (Integration):** REST APIs for ML Models, Google Text-to-Speech
- **Deployment:** Render (Fullstack Auto-Deploy)

---

## 🚀 Live Demo

Try CropShield now: **[https://crop-shield-mmwy.onrender.com](https://crop-shield-mmwy.onrender.com)**

---

## 📈 Search Engine Optimization (SEO)

CropShield is fully optimized for search engines and social media sharing. 
- ✅ Structured Data (JSON-LD) for Google 
- ✅ Open Graph Tags for rich previews on WhatsApp, Facebook, LinkedIn
- ✅ Progressive Web App (PWA) compatible

---

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request if you want to improve CropShield.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

<div align="center">
  <p>Built with ❤️ for Farmers</p>
</div>
