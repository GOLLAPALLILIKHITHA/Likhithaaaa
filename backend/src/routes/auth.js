const router = require('express').Router();
const {
  sendRegisterOtp,
  verifyRegisterOtp,
  setPasswordAndRegister,
  login,
  getMe
} = require('../controllers/authController');
const auth = require('../middleware/auth');

// Registration (3 steps)
router.post('/send-register-otp', sendRegisterOtp);
router.post('/verify-register-otp', verifyRegisterOtp);
router.post('/set-password', setPasswordAndRegister);

// Login (email + password)
router.post('/login', login);

// Get current user
router.get('/me', auth, getMe);

module.exports = router;
