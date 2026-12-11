/////////////////////////////////////////////////IMPORTS////////////////////////////////////
const dotenv = require('dotenv');
dotenv.config();

const cookieParser = require('cookie-parser');
const express = require('express');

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
const cors = require('cors');


const app = express();
const PORT = process.env.PORT || 3000;

////////////////////////////////////FOR MIDDLEWARE////////////////////////////////////

app.use(express.json({ limit: '10kb'}));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

app.use(cors({origin: [
    'http://127.0.0.1:5500',
    'http://localhost:5500'
    ],
    credentials: true
    }))

////////////////////////////////////API ROUTES///////////////////////////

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

////////////////////////////////////START SERVER////////////////////////////////////

app.listen(PORT, () => {
    console.log(`FinTax API is running on http://localhost:${PORT}`);
});