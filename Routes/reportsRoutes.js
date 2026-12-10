const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');

const {
    getAnnualIncomeReport,
    getAnnualExpenseReport,
    getAnnualFinancialSummary,
    getAnnualTaxSummary
} = require('../Controllers/reportsController');

router.get('/annual-income', authenticateToken, getAnnualIncomeReport);
router.get('/annual-expenses', authenticateToken, getAnnualExpenseReport);
router.get('/financial-summary', authenticateToken, getAnnualFinancialSummary);
router.get('/tax-summary', authenticateToken, getAnnualTaxSummary);

module.exports = router;