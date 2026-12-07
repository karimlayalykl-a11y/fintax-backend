//////////////////////////////////////////////GET RECURRING EXPENSES//////////////////////////////////////
const db = require('../Config/db');

const getRecurringExpenses = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [recurringExpenses] = await db.query(
            `SELECT
            recurring_expense_id,
            category_id,
            expense_name,
            amount,
            currency_code,
            expense_type,
            frequency,
            day_of_month,
            start_date,
            end_date,
            next_expected_date,
            is_active,
            created_at
            FROM recurring_expenses
            WHERE user_id = ?
            ORDER BY next_expected_date ASC`,
            [userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Recurring expenses retrieved successfully.',
            recurring_expenses: recurringExpenses
        });

    } catch (error) {
        console.error('Get recurring expenses error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve recurring expenses.'
        });
    }
};

/////////////////////////////////////////////////CREATE/////////////////////////////////////////

const createRecurringExpense = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            category_id,
            expense_name,
            amount,
            currency_code,
            expense_type,
            frequency,
            day_of_month,
            start_date,
            end_date,
            next_expected_date
        } = req.body;

        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid expense category ID.'
            });
        }

        if (!expense_name || !expense_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Expense name is required.'
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be greater than zero.'
            });
        }

        if (!['personal', 'business'].includes(expense_type)) {
            return res.status(400).json({
                status: 'error',
                message: 'Expense type must be personal or business.'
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
            FROM expense_categories
            WHERE category_id = ?
            AND (user_id IS NULL OR user_id = ?)`,
            [category_id, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Expense category not found.'
            });
        }

        const [result] = await db.query(
            `INSERT INTO recurring_expenses (
                user_id,
                category_id,
                expense_name,
                amount,
                currency_code,
                expense_type,
                frequency,
                day_of_month,
                start_date,
                end_date,
                next_expected_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                category_id,
                expense_name.trim(),
                amount,
                currency_code || 'EGP',
                expense_type,
                frequency,
                day_of_month || null,
                start_date,
                end_date || null,
                next_expected_date
            ]
        );

        return res.status(201).json({
            status: 'success',
            message: 'Recurring expense created successfully.',
            recurring_expense: {
                recurring_expense_id: result.insertId,
                user_id: userId,
                category_id: Number(category_id),
                expense_name: expense_name.trim(),
                amount: Number(amount),
                currency_code: currency_code || 'EGP',
                expense_type,
                frequency,
                day_of_month: day_of_month || null,
                start_date,
                end_date: end_date || null,
                next_expected_date
            }
        });

    } catch (error) {
        console.error('Create recurring expense error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to create recurring expense.'
        });
    }
};

///////////////////////////////////////////////UPDATE////////////////////////////////////////////

const updateRecurringExpense = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const recurringExpenseId = req.params.recurringExpenseId;

        const {
            category_id,
            expense_name,
            amount,
            currency_code,
            expense_type,
            frequency,
            day_of_month,
            start_date,
            end_date,
            next_expected_date
        } = req.body;

        if (
            !Number.isInteger(Number(recurringExpenseId)) ||
            Number(recurringExpenseId) <= 0
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Inavlid recurring expense ID.'
            });
        }

          const [records] = await db.query(
            `SELECT recurring_expense_id
            FROM recurring_expenses
            WHERE recurring_expense_id = ? AND user_id = ?`,
            [recurringExpenseId, userId]
        );

        if (records.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Recurring expense not found.'
            });
        }

        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid expense category ID.'
            });
        }

        if (!expense_name || !expense_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Expense name is required.'
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be greater than zero.'
            });
        }

        if (!['personal', 'business'].includes(expense_type)) {
            return res.status(400).json({
                status: 'error',
                message: 'Expense type must be personal or business.'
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
                status: 'error',
                message: 'End date cannot be before start date.'
            });
        }

        if (
            day_of_month !== undefined &&
            day_of_month !== null &&
            (
                !Number.isInteger(Number(day_of_month)) ||
                Number(day_of_month) < 1 ||
                Number(day_of_month) > 31
            )
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Day of month must be between 1 and 31.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
            FROM expense_categories
            WHERE category_id = ?
            AND (user_id IS NULL OR user_id = ?)`,
            [category_id, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Expense category not found.'
            });
        }

        await db.query(
            `UPDATE recurring_expenses
            SET category_id = ?,
            expense_name = ?,
            amount = ?,
            currency_code = ?,
            expense_type = ?,
            frequency = ?,
            day_of_month = ?,
            start_date = ?,
            end_date = ?,
            next_expected_date = ?
            WHERE recurring_expense_id = ? AND user_id = ?`,
            [
                category_id,
                expense_name.trim(),
                amount,
                currency_code || 'EGP',
                expense_type,
                frequency,
                day_of_month || null,
                start_date,
                end_date || null,
                next_expected_date,
                recurringExpenseId,
                userId
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Recurring expense updated successfully.'
        });

    } catch (error) {
        console.error('Update recurring expense error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update recurring expense.'
        });
    }
};

///////////////////////////////////////////DELETE///////////////////////////////////////////////

const deleteRecurringExpense = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const recurringExpenseId = req.params.recurringExpenseId;

        if (
            !Number.isInteger(Number(recurringExpenseId)) ||
            Number(recurringExpenseId) <= 0
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid recurring expense ID.'
            });
        }

        const [records] = await db.query(
            `SELECT recurring_expense_id
            FROM recurring_expenses
            WHERE recurring_expense_id = ? AND user_id = ?`,
            [recurringExpenseId, userId]
        );

        if (records.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Recurring expense not found.'
            });
        }

        await db.query(
            `DELETE FROM recurring_expenses
            WHERE recurring_expense_id = ? AND user_id = ?`,
            [recurringExpenseId, userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Recurring expense deleted successfully.'
        });

    } catch (error) {
        console.error('Delete recurring expense error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to delete recurring expense.'
        });
    }
};


module.exports = {
    getRecurringExpenses,
    createRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense
};