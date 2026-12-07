const db = require('../Config/db');

//////////////////////////////////////////MONTHLY DASHBOARD SUMMARY////////////////////////////////

const getDashboardSummary = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [income] = await db.query(
            `SELECT
            currency_code,
            SUM(amount) AS total_income
            FROM income
            WHERE user_id = ?
            AND income_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
            AND income_date < DATE_ADD(LAST_DAY(CURDATE()), INTERVAL 1 DAY)
            GROUP BY currency_code`,
            [userId]
        );

         const [expenses] = await db.query(
            `SELECT
            currency_code,
            SUM(amount) AS total_expenses
            FROM expenses
            WHERE user_id = ?
            AND expense_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
            AND expense_date < DATE_ADD(LAST_DAY(CURDATE()), INTERVAL 1 DAY)
            GROUP BY currency_code`,
            [userId]
        );

        const currencies = {};

        income.forEach(item => {
            currencies[item.currency_code] = {
            currency_code: item.currency_code,
            total_income: Number(item.total_income),
            total_expenses: 0,
            net_cash_flow: Number(item.total_income)
            };
        });

         expenses.forEach(item => {
            if (!currencies[item.currency_code]) {
                currencies[item.currency_code] = {
                currency_code: item.currency_code,
                total_income: 0,
                total_expenses: 0,
                net_cash_flow: 0
                };
            }

            currencies[item.currency_code].total_expenses =
                Number(item.total_expenses);

            currencies[item.currency_code].net_cash_flow =
                currencies[item.currency_code].total_income -
                currencies[item.currency_code].total_expenses;
        });

        return res.status(200).json({
            status: 'success',
            message: 'Dashboard summary retrieved successfully.',
            monthly_summary: Object.values(currencies)
        });

    } catch (error) {
        console.error('Dashboard summary error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve dashboard summary.'
        });
    }
};

//////////////////////////////////////////////////EXPENSE CATEGORY///////////////////////////////////////////

const getExpenseBreakdown = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [expenses] = await db.query(
            `SELECT
            ec.category_id,
            ec.category_name,
            e.currency_code,
            SUM(e.amount) AS total_amount,
            COUNT(e.expense_id) AS transaction_count
            FROM expenses e
            INNER JOIN expense_categories ec
            ON e.category_id = ec.category_id
            WHERE e.user_id = ?
            AND e.expense_date >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
            AND e.expense_date < DATE_ADD(LAST_DAY(CURDATE()), INTERVAL 1 DAY)
            GROUP BY
            ec.category_id,
            ec.category_name,
            e.currency_code
            ORDER BY total_amount DESC`,
            [userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Expense breakdown retrieved successfully.',
            expense_breakdown: expenses
        });

    } catch (error) {
        console.error('Expense breakdown error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve expense breakdown.'
        });
    }
};

/////////////////////////////////////ALL RECENT TRANSACTIONS/////////////////////////////////

const getRecentTransactions = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [transactions] = await db.query(
            `SELECT *
            FROM (
                SELECT
                income_id AS transaction_id,
                'income' AS transaction_type,
                source_name AS transaction_name,
                amount,
                currency_code,
                income_date AS transaction_date,
                description,
                created_at
                FROM income
                WHERE user_id = ?

                UNION ALL

                SELECT
                expense_id AS transaction_id,
                'expense' AS transaction_type,
                expense_name AS transaction_name,
                amount,
                currency_code,
                expense_date AS transaction_date,
                description,
                created_at
                FROM expenses
                WHERE user_id = ?
            ) AS recent_transactions
            ORDER BY transaction_date DESC, created_at DESC
            LIMIT 10`,
            [userId, userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Recent transactions retrieved successfully.',
            recent_transactions: transactions
        });

    } catch (error) {
        console.error('Recent transactions error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve recent transactions.'
        });
    }
};

////////////////////////////////////INCOME vs EXPENSES STATISTICS/////////////////////////////////

const getMonthlyFinancialSummary = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [monthly_summary] = await db.query(
            `SELECT
                transaction_month,
                currency_code,
                SUM(CASE
                WHEN transaction_type = 'income' THEN amount
                ELSE 0
                END) AS total_income,
                SUM(CASE
                WHEN transaction_type = 'expense' THEN amount
                ELSE 0
                END) AS total_expenses,
                SUM(CASE
                WHEN transaction_type = 'income' THEN amount
                ELSE -amount
                END) AS net_cash_flow
            FROM (
                SELECT
                DATE_FORMAT(income_date, '%Y-%m') AS transaction_month,
                currency_code,
                amount,
                'income' AS transaction_type
                FROM income
                WHERE user_id = ?
                AND income_date >= DATE_SUB(
                DATE_FORMAT(CURDATE(), '%Y-%m-01'),
                INTERVAL 5 MONTH
                )
                AND income_date < DATE_ADD(
                LAST_DAY(CURDATE()), INTERVAL 1 DAY
                )

                UNION ALL

                SELECT
                DATE_FORMAT(expense_date, '%Y-%m') AS transaction_month,
                currency_code,
                amount,
                'expense' AS transaction_type
                FROM expenses
                WHERE user_id = ?
                AND expense_date >= DATE_SUB(
                DATE_FORMAT(CURDATE(), '%Y-%m-01'),
                INTERVAL 5 MONTH
                )
                AND expense_date < DATE_ADD(
                LAST_DAY(CURDATE()), INTERVAL 1 DAY
                )
            ) AS transactions
            GROUP BY transaction_month, currency_code
            ORDER BY transaction_month ASC`,
            [userId, userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Monthly financial summary retrieved successfully.',
            monthly_summary: monthly_summary
        });

    } catch (error) {
        console.error('Monthly financial summary error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve financial summary.'
        });
    }
};

module.exports = {
    getDashboardSummary,
    getExpenseBreakdown,
    getRecentTransactions,
    getMonthlyFinancialSummary
};
