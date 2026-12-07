const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getDashboardSummary,
    getExpenseBreakdown,
    getRecentTransactions,
    getMonthlyFinancialSummary
} = require('../Controllers/dashboardController');

router.get('/summary', authenticateToken, getDashboardSummary);
router.get('/expense-breakdown', authenticateToken, getExpenseBreakdown);
router.get('/recent-transactions', authenticateToken, getRecentTransactions);
router.get('/monthly-summary', authenticateToken, getMonthlyFinancialSummary);


module.exports = router;
