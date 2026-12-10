const db = require('../Config/db');

//////////////////////////////////GET ALL EXPENSE CATEGORIES//////////////////////////////////

const getExpenseCategories = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [categories] = await db.query(
             `SELECT category_id, category_name, description, user_id
             FROM expense_categories
             WHERE user_id IS NULL OR user_id = ?
             ORDER BY category_name ASC`,
            [userId]
        );
        
        return res.status(200).json({
            status: 'success',
            message: 'Expense categories retrieved successfully.',
            categories
        });
        
    } catch (error) {
        console.error('Get expense categories error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve expense categories.'
        });
    }
};

///////////////////////////////////CREATING CUSTOM EXPESNE CATEGORY////////////////////////////////////

const createExpenseCategory = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { category_name, description } = req.body;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Category name is required.'
            });
        }
        const [existingCategories] = await db.query(
            `SELECT category_id
             FROM expense_categories
             WHERE LOWER(category_name) = LOWER(?)
             AND (user_id IS NULL OR user_id = ?)`,
            [category_name.trim(), userId]
        );
        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This expense category already exists.'
            });
        }
        const [result] = await db.query(
            `INSERT INTO expense_categories
            (category_name, description, user_id)
            VALUES (?, ?, ?)`,
            [
                category_name.trim(),
                description?.trim() || null,
                userId
            ]
        );
        return res.status(201).json({
            status: 'success',
            message: 'Custom expense category created successfully.',
            category: {
                category_id: result.insertId,
                category_name: category_name.trim(),
                description: description?.trim() || null,
                user_id: userId
            }
        });

    } catch (error) {
        console.error('Create expense category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to create expense category.'
        });
    }
};

////////////////////////////////////////////UPDATE CUSTOM EXPENSE CATEGORY///////////////////////////////////////////
const updateExpenseCategory = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const categoryId = req.params.categoryId;

        if (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }
            const { category_name, description } = req.body;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Category name is required.'
            });
        }
            const [categories] = await db.query(
                `SELECT category_id
                FROM expense_categories
                WHERE category_id = ? AND user_id = ?`,
                [categoryId, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Custom expense category not found.'
            });
        }
        
        const [existingCategories] = await db.query(
            `SELECT category_id
            FROM expense_categories
            WHERE LOWER(category_name) = LOWER(?)
            AND (user_id IS NULL OR user_id = ?)
            AND category_id != ?`,
            [category_name.trim(), userId, categoryId]
        );

        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This expense category name already exists.'
            });
        }
        
        await db.query(
            `UPDATE expense_categories
            SET category_name = ?, description = ?
            WHERE category_id = ? AND user_id = ?`,
            [
                category_name.trim(),
                description?.trim() || null,
                categoryId,
                userId
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Expense category updated successfully.',
            category: {
                category_id: Number(categoryId),
                category_name: category_name.trim(),
                description: description?.trim() || null,
                user_id: userId
            }
        });

    } catch (error) {
        console.error('Update expense category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update expense category.'
        });
    }
};
        
///////////////////////////////////////////////////DELETE CATEGORY//////////////////////////////////////////////////////////////////////

const deleteExpenseCategory = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const categoryId = req.params.categoryId;

        if (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }
        const [categories] = await db.query(
            `SELECT category_id
            FROM expense_categories
            WHERE category_id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Custom expense category not found.'
            });
        }
        const [result] = await db.query(
            `DELETE FROM expense_categories
            WHERE category_id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Category could not be deleted.'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'Expense category deleted successfully.'
        });

    } catch (error) {
        console.error('Delete expense category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to delete expense category.'
        });
    }
};

/////////////////////////////////////////////GET EXPENSE TRANSACTIONS///////////////////////////////////////

const getExpenseTransactions = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [expenses] = await db.query(
            `SELECT 
            expense_id,
            category_id,
            expense_name,
            amount,
            currency_code,
            expense_date,
            expense_type,
            is_tax_deductible,
            description,
            created_at
            FROM expenses
            WHERE user_id = ?
            ORDER BY expense_date DESC`,
            [userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Expense transactions retrieved successfully.',
            expenses
        });

    }   catch (error) {
            console.error('Get expense transactions error:', error.message);

            return res.status(500).json({
                status: 'error',
                message: 'Unable to retrieve expense transactions.'
            });
    }
};

//////////////////////////////////////////////CREATE EXPENSE TRABSACTIONS//////////////////////////////////

const createExpenseTransaction = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            category_id,
            expense_name,
            amount,
            currency_code,
            expense_date,
            expense_type,
            is_tax_deductible = false,
            description
        } = req.body;

        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be greater than zero.'
            });
        }

        if (!expense_date || isNaN(Date.parse(expense_date))) {
            return res.status(400).json({
                status: 'error',
                message: 'A valid expense date is required.'
            });
        }

        if (!['personal', 'business'].includes(expense_type)) {
            return res.status(400).json({
                status: 'error',
                message: 'Expense type must be personal or business.'
            });
        }

        if (typeof is_tax_deductible !== 'boolean') {
            return res.status(400).json({
                status: 'error',
                message: 'Tax deductibility must be true or flase.'
            });
        }

        if (expense_type === 'personal' && is_tax_deductible) {
            return res.status(400).json({
                status: 'error',
                message: 'Personal expenses cannot be marked as tax deductiblke'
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
            `INSERT INTO expenses
            (user_id, category_id, expense_name, amount, currency_code,
            expense_date, expense_type, is_tax_deductible, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                category_id,
                expense_name?.trim() || null,
                amount,
                currency_code || 'EGP',
                expense_date,
                expense_type,
                is_tax_deductible,
                description?.trim() || null
            ]
        );

        return res.status(201).json({
            status: 'success',
            message: 'Expense transaction created successfully.',
            expense: {
                expense_id: result.insertId,
                user_id: userId,
                category_id: Number(category_id),
                expense_name: expense_name?.trim() || null,
                amount: Number(amount),
                currency_code: currency_code || 'EGP',
                expense_date,
                expense_type,
                is_tax_deductible,
                description: description?.trim() || null
            }
        });

    } catch (error) {
        console.error('Create expense transaction error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to create expense transaction.'
        });
    }
};

///////////////////////////////////////////////UPDATE EXPENSE TRANSACTIONS////////////////////////////////

const updateExpenseTransaction = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const expenseId = req.params.expenseId;

        if (!Number.isInteger(Number(expenseId)) || Number(expenseId) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid expense transaction ID.'
            });
        }
         const [expenses] = await db.query(
            `SELECT expense_id
            FROM expenses
            WHERE expense_id = ? AND user_id = ?`,
            [expenseId, userId]
        );

        if (expenses.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Expense transaction not found.'
            });
        }

        const {
            category_id,
            expense_name,
            amount,
            currency_code,
            expense_date,
            expense_type,
            is_tax_deductible = false,
            description
        } = req.body;

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be greater than zero.'
            });
        }
        if (!expense_date || isNaN(Date.parse(expense_date))) {
            return res.status(400).json({
                status: 'error',
                message: 'A valid expense date is required.'
            });
        }
        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }
           if (!['personal', 'business'].includes(expense_type)) {
            return res.status(400).json({
                status: 'error',
                message: 'Expense type must be personal or business.'
            });
        }
        if (typeof is_tax_deductible !== 'boolean') {
            return res.status(400).json({
                status: 'error',
                message: 'Tax deductibility must be true or false.'
            });
        }
        if (expense_type === 'personal' && is_tax_deductible) {
            return res.status(400).json({
                status: 'error',
                message: 'Personal expenses cannot be marked as tax-deductible.'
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
            `UPDATE expenses
            SET category_id = ?,
            expense_name = ?,
            amount = ?,
            currency_code = ?,
            expense_date = ?,
            expense_type = ?,
            is_tax_deductible = ?,
            description = ?
            WHERE expense_id = ? AND user_id = ?`,
            [
                category_id,
                expense_name?.trim() || null,
                amount,
                currency_code || 'EGP',
                expense_date,
                expense_type,
                is_tax_deductible,
                description?.trim() || null,
                expenseId,
                userId
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Expense transaction updated successfully.',
            expense: {
                expense_id: Number(expenseId),
                user_id: userId,
                category_id: Number(category_id),
                expense_name: expense_name?.trim() || null,
                amount: Number(amount),
                currency_code: currency_code || 'EGP',
                expense_date,
                expense_type,
                is_tax_deductible,
                description: description?.trim() || null
            }
        });

    } catch (error) {
        console.error('Update expense transaction error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update expense transaction.'
        });
    }
};
/////////////////////////////////////////////DELETE EXPENSE TRANSACTION////////////////////////////////////

const deleteExpenseTransaction = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const expenseId = req.params.expenseId;

        if (!Number.isInteger(Number(expenseId)) || Number(expenseId) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid expense transaction ID.'
            });
        }

         const [expenses] = await db.query(
            `SELECT expense_id
             FROM expenses
             WHERE expense_id = ? AND user_id = ?`,
            [expenseId, userId]
        );

        if (expenses.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Expense transaction not found.'
            });
        }
        await db.query(
            `DELETE FROM expenses
             WHERE expense_id = ? AND user_id = ?`,
            [expenseId, userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Expense transaction deleted successfully.'
        });

    } catch (error) {
        console.error('Delete expense transaction error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to delete expense transaction.'
        });
    }
};




module.exports = {
    getExpenseCategories,
    createExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory,
    getExpenseTransactions,
    createExpenseTransaction,
    updateExpenseTransaction,
    deleteExpenseTransaction
};