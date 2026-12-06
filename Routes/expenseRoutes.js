const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getExpenseCategories,
    createExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory,
    getExpenseTransactions,
    createExpenseTransaction,
    updateExpenseTransaction,
    deleteExpenseTransaction
} = require('../Controllers/expenseController');

router.get('/categories', authenticateToken, getExpenseCategories);
router.post('/categories', authenticateToken, createExpenseCategory);
router.put('/categories/:categoryId', authenticateToken, updateExpenseCategory);
router.delete('/categories/:categoryId', authenticateToken, deleteExpenseCategory);

router.get('/transactions', authenticateToken, getExpenseTransactions);
router.post('/transactions', authenticateToken, createExpenseTransaction);
router.put('/transactions/:expenseId', authenticateToken, updateExpenseTransaction);
router.delete('/transactions/:expenseId', authenticateToken, deleteExpenseTransaction);

module.exports = router;

