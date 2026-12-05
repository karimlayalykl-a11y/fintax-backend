const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getIncomeCategories,
    createIncomeCategory,
    updateIncomeCategory,
    deleteIncomeCategory,
    getIncomeTransactions,
    createIncomeTransaction,
    updateIncomeTransaction,
    deleteIncomeTransaction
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

router.get('/transactions', authenticateToken, getIncomeTransactions);
router.post('/transactions', authenticateToken, createIncomeTransaction);
router.put('/transactions/:incomeId', authenticateToken, updateIncomeTransaction);
router.delete('/transactions/:incomeId', authenticateToken, deleteIncomeTransaction);




module.exports = router;
