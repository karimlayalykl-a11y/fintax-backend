const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getIncomeCategories,
    createIncomeCategory,
    updateIncomeCategory,
    deleteIncomeCategory
} = require('../Controllers/incomeController');

router.get('/categories', authenticateToken, getIncomeCategories);
router.post('/categories', authenticateToken, createIncomeCategory);
router.put(
    '/categories/:categoryId',
    authenticateToken,
    updateIncomeCategory
);
router.delete(
    '/categories/:categoryId',
    authenticateToken,
    deleteIncomeCategory
);

module.exports = router;
