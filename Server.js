/////////////////////////////////////////////////IMPORTS////////////////////////////////////

const cookieParser = require('cookie-parser');
const express = require('express');
const dotenv = require('dotenv');
const db = require('./Config/db');
const authRoutes = require('./Routes/authRoutes');
const authenticateToken = require('./Middleware/authMiddleware');
const userRoutes = require('./Routes/userRoutes'); 
const incomeRoutes = require('./Routes/incomeRoutes');
const expenseRoutes = require('./Routes/expenseRoutes');
const recurringIncomeRoutes = require('./Routes/recurringIncomeRoutes');
const recurringExpenseRoutes = require('./Routes/recurringExpenseRoutes');
const dashboardRoutes = require('./Routes/dashboardRoutes');
const taxRoutes = require('./Routes/taxRoutes');
const reportsRoutes = require('./Routes/reportsRoutes');
const adminRoutes = require('./Routes/adminRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

////////////////////////////////////FOR MIDDLEWARE////////////////////////////////////

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/v1/auth', authRoutes); 
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/income', incomeRoutes);
app.use('/api/v1/expense', expenseRoutes);
app.use('/api/v1/recurring-income', recurringIncomeRoutes);
app.use('/api/v1/recurring-expenses', recurringExpenseRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/tax', authenticateToken, taxRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/admin', adminRoutes);

////////////////////////////////HEALTH CHECK ROUTE////////////////////////////////////

app.get('/api/health', (req,res) => {
    res.status(200).json({
        status: 'success',
        message: 'FinTax API is running successfully'
    });
});

////////////////////////////PROTECTED ROUTE/////////////////////////////////////////////

app.get('/api/v1/protected', authenticateToken, (req, res) => {
        console.log('Protected route reached');
        
    res.status(200).json({
        status: 'success',
        message: 'Protected route accessed successfully',
        user: req.user
    });
});

//////////////////////////////DATABASE CONNECTION TEST////////////////////////////////////

app.get('/api/db-check', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1 AS result');

        res.status(200).json({
            status: 'success',
            message: 'Database connection is working',
            result: rows[0].result
        });
    } catch (error) {
        console.error('Database connection failed:', error.message);
        res.status(500).json({
            status: 'error',
            message: 'Database connection failed'
        });
    }
});


////////////////////////////////////START SERVER////////////////////////////////////

app.listen(PORT, () => {
    console.log(`FinTax API is running on http://localhost:${PORT}`);
});