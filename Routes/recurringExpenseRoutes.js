const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getRecurringExpenses,
    createRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense
} = require('../Controllers/recurringExpenseController');

router.get('/', authenticateToken, getRecurringExpenses);
router.post('/', authenticateToken, createRecurringExpense);
router.put('/:recurringExpenseId', authenticateToken, updateRecurringExpense);
router.delete('/:recurringExpenseId', authenticateToken, deleteRecurringExpense);


module.exports = router;