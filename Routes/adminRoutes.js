const express = require('express');
const router = express.Router();

const authenticateToken = require('../Middleware/authMiddleware');
const authorizeAdmin = require('../Middleware/adminMiddleware');
const adminController = require('../Controllers/adminController');

router.use(authenticateToken, authorizeAdmin);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:userId/status', adminController.updateUserStatus);
router.patch('/users/:userId/role', adminController.updateUserRole);
router.get('/income-categories', adminController.getAllIncomeCategories);
router.post('/income-categories', adminController.createIncomeCategory);
router.put('/income-categories/:categoryId', adminController.updateIncomeCategory);
router.patch('/income-categories/:categoryId/status', adminController.updateIncomeCategoryStatus);
router.get('/expense-categories', adminController.getAllExpenseCategories);
router.post('/expense-categories', adminController.createExpenseCategory);
router.put('/expense-categories/:categoryId', adminController.updateExpenseCategory);
router.patch('/expense-categories/:categoryId/status', adminController.updateExpenseCategoryStatus);

router.get('/test', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Admin access granted.',
        admin: req.user
    });
});

module.exports = router;