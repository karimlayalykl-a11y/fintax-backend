const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getRecurringIncome,
    createRecurringIncome,
    updateRecurringIncome,
    deleteRecurringIncome
} = require('../Controllers/recurringIncomeController');

router.get('/', authenticateToken, getRecurringIncome);
router.post('/', authenticateToken, createRecurringIncome);
router.put('/:recurringIncomeId', authenticateToken, updateRecurringIncome);
router.delete('/:recurringIncomeId', authenticateToken, deleteRecurringIncome);

module.exports = router;