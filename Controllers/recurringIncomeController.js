/////////////////////////////////////////////////GET RECURRING INCOME///////////////////////////////////////////
const db = require('../Config/db');

const getRecurringIncome = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [recurringIncome] = await db.query(
            `SELECT 
                recurring_income_id,
                category_id,
                source_name,
                amount,
                currency_code,
                frequency,
                day_of_month,
                start_date,
                end_date,
                next_expected_date,
                is_active,
                created_at
            FROM recurring_income
            WHERE user_id = ?
            ORDER BY next_expected_date ASC`,
            [userId]    
        );

        return res.status(200).json({
            status: 'success',
            message: 'Recurring income retrieved successfully.',
            recurring_income: recurringIncome
        });

    }   catch (error) {
        console.error('Get recurring income error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve recurring income.'
        });
    }
};

//////////////////////////////////////////////CREATE///////////////////////////////////

const createRecurringIncome = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            category_id,
            source_name,
            amount,
            currency_code,
            frequency,
            day_of_month,
            start_date,
            end_date,
            next_expected_date
        } = req.body;

       if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid income category ID.'
            });
       }

        if (!source_name || !source_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Income source name is required.'
            });
        }
        
        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be greater than zero.'
            });
        }

        if (!['weekly', 'monthly', 'annually'].includes(frequency)) {
            return res.status(400).json({
                status: 'error',
                message: 'Frequency must be weekly, monthly or annually.'   
            });
        }

        if (
            !start_date || Number.isNaN(Date.parse(start_date)) ||
            !next_expected_date || Number.isNaN(Date.parse(next_expected_date))
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Valid start and next expected dates are required.'
            });
        }

        if (end_date && Number.isNaN(Date.parse(end_date))) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid end date.'
            });
        }

        if (end_date && end_date < start_date) {
            return res.status(400).json({
                status: 'error',
                message: 'End date cannot be before start date.'
            });
        }
        
        if (
            day_of_month !== undefined &&
            day_of_month !== null &&
            (!Number.isInteger(Number(day_of_month)) || 
            Number(day_of_month) < 1 || Number(day_of_month) > 31)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Day of month must be between 1 and 31.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
            FROM income_categories
            WHERE category_id = ?
            AND (user_id IS NULL OR user_id = ?)`,
            [category_id, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Income category not found.'
            });
        }

        const [result] = await db.query(
            `INSERT INTO recurring_income (
            user_id,
            category_id,
            source_name,
            amount,
            currency_code,
            frequency,
            day_of_month,
            start_date,
            end_date,
            next_expected_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                category_id,
                source_name.trim(),
                amount,
                currency_code || 'EGP',
                frequency,
                day_of_month || null,
                start_date,
                end_date || null,
                next_expected_date  
            ]
        );

        return res.status(201).json ({
            status: 'success',
            message: 'Recurring income created successfully.',
            recurring_income: {
                recurring_income_id: result.insertId,
                user_id: userId,
                category_id: Number(category_id),
                source_name: source_name.trim(),
                amount: Number(amount),
                currency_code: currency_code || 'EGP',
                frequency,
                day_of_month: day_of_month || null,
                start_date,
                end_date: end_date || null,
                next_expected_date
            }
        });

    }   catch (error) {
        console.error('Create recurring income error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to create recurring income.'
        });
    }
};

////////////////////////////////////////////UPDATE RECURRING INCOME/////////////////////////////////////////

const updateRecurringIncome = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const recurringIncomeId = req.params.recurringIncomeId;

        const {
            category_id,
            source_name,
            amount,
            currency_code,
            frequency,
            day_of_month,
            start_date,
            end_date,
            next_expected_date
        } = req.body;

        if (!Number.isInteger(Number(recurringIncomeId)) || Number(recurringIncomeId) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid recurring income ID.'
            });
        }

        const [records] = await db.query(
            `SELECT recurring_income_id
            FROM recurring_income
            WHERE recurring_income_id = ? AND user_id = ?`,
            [recurringIncomeId, userId]
        );

        if (records.length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Recyrring income not found.'
            });
        }

        if (!source_name || !source_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Income source name is required.'
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be breater than zero.'
            });
        }
         if (!['weekly', 'monthly', 'annually'].includes(frequency)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid frequency.'
            });
        }

        if (
            !start_date || Number.isNaN(Date.parse(start_date)) ||
            !next_expected_date || Number.isNaN(Date.parse(next_expected_date))
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Valid start and next expected dates are required.'
            });
        }

        if (end_date && Number.isNaN(Date.parse(end_date))) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid end date.'
            });
        }

        if (end_date && end_date < start_date) {
            return res.status(400).json({
                status: '400',
                message: 'End date cannot be before start date.'
            });
        }

        if (
            day_of_month !== undefined &&
            day_of_month !== null &&
            (!Number.isInteger(Number(day_of_month)) ||
             Number(day_of_month) < 1 ||
             Number(day_of_month) > 31)
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Day of month must be between 1 and 31.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
             FROM income_categories
             WHERE category_id = ?
             AND (user_id IS NULL OR user_id = ?)`,
            [category_id, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Income category not found.'
            });
        }

        await db.query(
            `UPDATE recurring_income
            SET category_id = ?,
            source_name = ?,
            amount = ?,
            currency_code = ?,
            frequency = ?,
            day_of_month = ?,
            start_date = ?,
            end_date = ?,
            next_expected_date = ?
            WHERE recurring_income_id = ? AND user_id = ?`,
            [
                category_id,
                source_name.trim(),
                amount,
                currency_code || 'EGP',
                frequency,
                day_of_month || null,
                start_date,
                end_date || null,
                next_expected_date,
                recurringIncomeId,
                userId
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Recurring income updated successfully.'
        });

    }catch (error) {
        console.error('Update recurring income error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update recurring income.'
        });
    }
};

//////////////////////////////////////////////DELETE////////////////////////////////////////////

const deleteRecurringIncome = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const recurringIncomeId = req.params.recurringIncomeId;
        
        if (!Number.isInteger(Number(recurringIncomeId)) || 
            Number(recurringIncomeId) <= 0) 
        { return res.status(400).json({
            status: 'error',
            message: 'Invalid recurring ID.'
        });
    }
        const [records] = await db.query(
            `SELECT recurring_income_id
            FROM recurring_income
            WHERE recurring_income_id = ? AND user_id = ?`,
            [recurringIncomeId, userId]
        );

        if (records.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Recurring income not found.'
            });
        }

        await db.query(
            `DELETE FROM recurring_income
            WHERE recurring_income_id = ? AND user_id = ?`,
            [recurringIncomeId, userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Recurring income deleted successfully.'
        });

    } catch (error) {
        console.error('Delete recurring income error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to delete recurring income.'
        });
    }
};
        

module.exports = {
    getRecurringIncome,
    createRecurringIncome,
    updateRecurringIncome,
    deleteRecurringIncome
};