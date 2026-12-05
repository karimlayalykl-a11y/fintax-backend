const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getExpenseCategories,
    createExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory
} = require('../Controllers/expenseController');

router.get('/categories', authenticateToken, getExpenseCategories);
router.post('/categories', authenticateToken, createExpenseCategory);

router.put(
    '/categories/:categoryId',
    authenticateToken,
    updateExpenseCategory
);

router.delete(
    '/categories/:categoryId',
    authenticateToken,
    deleteExpenseCategory
);

module.exports = router;

