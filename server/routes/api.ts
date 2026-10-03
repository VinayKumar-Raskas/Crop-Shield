import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import * as authCtrl from '../controllers/authController';
import * as farmCtrl from '../controllers/farmController';
import * as cropCtrl from '../controllers/cropController';
import * as dashCtrl from '../controllers/dashboardController';
import * as scanCtrl from '../controllers/scanController';
import * as notifCtrl from '../controllers/notificationController';
import * as assistantCtrl from '../controllers/assistantController';
import * as visionCtrl from '../controllers/visionController';

const router = Router();

// Public Health Check
router.get('/health', (_req, res) => {
  res.json({
    status: 'online',
    platform: 'CropShield AI 2026',
    timestamp: new Date().toISOString(),
  });
});

// Authentication Routes
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.post('/auth/login-otp', authCtrl.loginWithOtp);
router.get('/auth/me', authenticateToken, authCtrl.getMe);
router.patch('/auth/profile', authenticateToken, authCtrl.updateProfile);

// Dashboard Aggregation
router.get('/dashboard', authenticateToken, dashCtrl.getDashboardData);

// Farm Management Routes
router.get('/farms', authenticateToken, farmCtrl.getFarms);
router.post('/farms', authenticateToken, farmCtrl.createFarm);
router.get('/farms/:id', authenticateToken, farmCtrl.getFarmById);
router.patch('/farms/:id', authenticateToken, farmCtrl.updateFarm);
router.delete('/farms/:id', authenticateToken, farmCtrl.deleteFarm);

// Crop Management Routes
router.get('/crops', authenticateToken, cropCtrl.getCrops);
router.post('/crops', authenticateToken, cropCtrl.addCrop);
router.patch('/crops/:id', authenticateToken, cropCtrl.updateCrop);
router.delete('/crops/:id', authenticateToken, cropCtrl.deleteCrop);

// Scan History Routes
router.get('/scans', authenticateToken, scanCtrl.getScanHistory);
router.post('/scans', authenticateToken, scanCtrl.recordScan);
router.get('/scans/:id', authenticateToken, scanCtrl.getScanById);

// Notifications Routes
router.get('/notifications', authenticateToken, notifCtrl.getNotifications);
router.patch('/notifications/:id/read', authenticateToken, notifCtrl.markAsRead);
router.post('/notifications/read-all', authenticateToken, notifCtrl.markAllAsRead);
router.post('/notifications', authenticateToken, notifCtrl.createNotification);

// AI Assistant Route (LLM Proxy / Multi-Lingual Agronomy)
router.post('/assistant/chat', assistantCtrl.chatWithAssistant);
router.get('/assistant/tts', assistantCtrl.streamAudioTTS);

// Live Machine Learning Vision Route (Gemini 1.5 Flash Vision / CNN Proxy)
router.post('/ml/predict-disease', visionCtrl.predictDiseaseWithVision);

export default router;
