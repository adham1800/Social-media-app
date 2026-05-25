const router = require('express').Router();
const authController = require('../controllers/auth.controller.js');
const { applyValidation } = require('../middlewares/apply-validation.middleware.js');
const { authMiddleware } = require('../middlewares/auth.middleware.js');
const authValidation = require('../validations/auth.validation.js');
const upload = require('../utils/upload.service');

router.post(
    '/login',
    applyValidation(authValidation.loginAuthSchema),
    authController.login
);
router.post(
    '/register',
    applyValidation(authValidation.registerAuthSchema),
    authController.register)
router.post('/verify-email',authMiddleware,authController.verifyMe)
router.put('/update-profile', authMiddleware, upload.single('profilePicture'), authController.updateProfile)
router.get('/notifications', authMiddleware, authController.getNotifications)
router.post('/notifications/mark-read', authMiddleware, authController.markNotificationAsRead)
router.post('/notifications/clear', authMiddleware, authController.clearNotification)

module.exports = router;