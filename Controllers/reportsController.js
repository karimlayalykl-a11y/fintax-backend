const db = require('../Config/db');

//////////////////////////////////// ANNUAL INCOME REPORT //////////////////////////////////////////

const getAnnualIncomeReport = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const year = Number(req.query.year);

        if (!Number.isInteger(year) || year < 2000 || year > 2100) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a valid year.'
            });
        }

        const [income] = await db.query(
            `SELECT
            currency_code,
            COUNT(income_id) AS transaction_count,
            SUM(amount) AS total_income
            FROM income
            WHERE user_id = ?
            AND income_date >= ?
            AND income_date < ?
            GROUP BY currency_code
            ORDER BY total_income DESC`,
            [
                userId,
                `${year}-01-01`,
                `${year + 1}-01-01`
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Annual income report retrieved successfully.',
            year: year,
            annual_income: income
        });

    } catch (error) {
        console.error('Annual income report error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve annual income report.'
        });
    }
};

//////////////////////////////////// ANNUAL EXPENSE REPORT //////////////////////////////////////

const getAnnualExpenseReport = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const year = Number(req.query.year);

        if (!Number.isInteger(year) || year < 2000 || year > 2100) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a valid year.'
            });
        }

        const [expenses] = await db.query(
            `SELECT
            currency_code,
            COUNT(expense_id) AS transaction_count,
            SUM(amount) AS total_expenses
            FROM expenses
            WHERE user_id = ?
            AND expense_date >= ?
            AND expense_date < ?
            GROUP BY currency_code
            ORDER BY total_expenses DESC`,
            [
                userId,
                `${year}-01-01`,
                `${year + 1}-01-01`
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Annual expense report retrieved successfully.',
            year: year,
            annual_expenses: expenses
        });

    } catch (error) {
        console.error('Annual expense report error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve annual expense report.'
        });
    }
};

//////////////////////////////////// ANNUAL FINANCIAL SUMMARY ////////////////////////////////////

const getAnnualFinancialSummary = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const year = Number(req.query.year);

        if (!Number.isInteger(year) || year < 2000 || year > 2100) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a valid year.'
            });
        }

        const [summary] = await db.query(
            `SELECT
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
            END) AS net_cash_flow,
            SUM(CASE
            WHEN transaction_type = 'income' THEN 1
            ELSE 0
            END) AS income_transactions,
            SUM(CASE
            WHEN transaction_type = 'expense' THEN 1
            ELSE 0
            END) AS expense_transactions
            FROM (
            SELECT
            currency_code,
            amount,
            'income' AS transaction_type
            FROM income
            WHERE user_id = ?
            AND income_date >= ?
            AND income_date < ?

            UNION ALL

            SELECT
            currency_code,
            amount,
            'expense' AS transaction_type
            FROM expenses
            WHERE user_id = ?
            AND expense_date >= ?
            AND expense_date < ?
            ) AS transactions
            GROUP BY currency_code
            ORDER BY currency_code ASC`,
            [
                userId,
                `${year}-01-01`,
                `${year + 1}-01-01`,
                userId,
                `${year}-01-01`,
                `${year + 1}-01-01`
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Annual financial summary retrieved successfully.',
            year: year,
            financial_summary: summary
        });

    } catch (error) {
        console.error('Annual financial summary error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve annual financial summary.'
        });
    }
};

//////////////////////////////////// ANNUAL TAX SUMMARY ////////////////////////////////////

const getAnnualTaxSummary = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const year = Number(req.query.year);

        if (!Number.isInteger(year) || year < 2000 || year > 2100) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a valid year.'
            });
        }

        const [taxSummary] = await db.query(
            `SELECT
            tc.currency_code,
            tc.calculation_id,
            tc.calculation_date,
            tc.total_income,
            tc.total_deductions,
            tc.taxable_income,
            tc.estimated_tax
            FROM tax_calculations tc
            INNER JOIN (
            SELECT
            user_id,
            tax_year_id,
            MAX(calculation_id) AS latest_calculation_id
            FROM tax_calculations
            WHERE user_id = ?
            GROUP BY user_id, tax_year_id
            ) AS latest
            ON tc.calculation_id = latest.latest_calculation_id
            INNER JOIN tax_years ty
            ON tc.tax_year_id = ty.tax_year_id
            WHERE tc.user_id = ?
            AND ty.start_date >= ?
            AND ty.start_date < ?`,
            [
                userId,
                userId,
                `${year}-01-01`,
                `${year + 1}-01-01`
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Annual tax summary retrieved successfully.',
            year: year,
            tax_summary: taxSummary
        });

    } catch (error) {
        console.error('Annual tax summary error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve annual tax summary.'
        });
    }
};



module.exports = {
    getAnnualIncomeReport,
    getAnnualExpenseReport,
    getAnnualFinancialSummary,
    getAnnualTaxSummary
};