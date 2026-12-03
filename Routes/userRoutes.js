const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');
const { 
    getUserProfile, 
    updateUserProfile
} = require('../Controllers/userController');


router.get ('/me', authenticateToken, getUserProfile);
router.put ('/me', authenticateToken, updateUserProfile);


module.exports = router;