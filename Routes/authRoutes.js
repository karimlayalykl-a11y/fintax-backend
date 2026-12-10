const express = require('express');
const router = express.Router();

const loginLimiter = require('../Middleware/rateLimitMiddleware');

const { registerUser, loginUser, logoutUser } = require('../Controllers/authController');


router.post('/register', registerUser);
router.post('/login', loginLimiter, loginUser);
router.post('/logout', logoutUser);

module.exports = router; 