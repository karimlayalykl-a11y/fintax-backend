const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getRecurringIncome,
    createRecurringIncome
} = require('../Controllers/recurringIncomeController');

router.get('/', authenticateToken, getRecurringIncome);
router.post('/', authenticateToken, createRecurringIncome);

module.exports = router;