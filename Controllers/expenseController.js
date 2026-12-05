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
            return res.status(400)({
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

module.exports = {
    getExpenseCategories,
    createExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory
};