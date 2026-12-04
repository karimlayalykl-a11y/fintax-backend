const db = require('../Config/db');

/////////////////////////////Get income categories////////////////////////////////////////

const getIncomeCategories = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [categories] = await db.query(
            `SELECT
                category_id,
                category_name,
                description,
                user_id
            FROM income_categories
            WHERE user_id IS NULL OR user_id = ?
            ORDER BY category_name ASC`,
            [userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Income categories retrieved successfully.',
            categories
        });

    } catch (error) {
        console.error('Get income categories error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrive income categories.'
        });
    }
};        

///////////////////////////////////////CREATE CUSTOM INCOME CATEGORIES////////////////////////////////

const createIncomeCategory = async (req, res) => {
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
            FROM income_categories
            WHERE LOWER(category_name) = LOWER(?)
            AND (user_id IS NULL OR user_id = ?)`,
            [category_name.trim(), userId]
        );
        
        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This income category already exists.'
            });
        }

        const [result] = await db.query(
            `INSERT INTO income_categories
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
            message: 'Custome income category created successfully.',
            category: {
                category_id: result.insertId,
                category_name: category_name.trim(),
                description: description?.trim() || null,
                user_id: userId
            }
        });

    } catch (error) {
        console.error('Create income category error:', error.message);
        
        return res.status(500).json({
            status: 'error',
            message: 'Unable to create income category.'
        });
    }
};

//////////////////////////////////////UPDATING CUSTOM CATEGORIES///////////////////////////////////

const updateIncomeCategory = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const categoryId = req.params.categoryId;
                            
        if (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0) {
            return res.status(400).json({
                status: 'error',
            message: 'Invalid category ID.'
        });
                
        }

        const {category_name, description} = req.body;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Category name is required.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
            FROM income_categories
            WHERE category_id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Custom income category not found.'
            });
        }

        const [existingCategories] = await db.query(
            `SELECT category_id
            FROM income_categories
            WHERE LOWER(category_name) = LOWER(?)
            AND (user_id IS NULL OR user_id = ?)
            AND category_id != ?`,
            [category_name.trim(), userId, categoryId]
        );

        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This income category name already exists.'
            });
        }

        const [result] = await db.query(
            `UPDATE income_categories
            SET category_name = ?, description = ?
            WHERE category_id = ? AND user_id = ?`,
            [
                category_name.trim(),
                description?.trim() || null,
                categoryId,
                userId
            ]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'No changes were made to the income category.'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'Income category updated successfully.',
            category: {
                category_id: Number(categoryId),
                category_name: category_name.trim(),
                description: description?.trim() || null,
                user_id: userId
            }
        });

     

    } catch (error) {
        console.error('Update income category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update income category.'
        });
    }
};

const deleteIncomeCategory = async (req, res) => {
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
            FROM income_categories
            WHERE category_id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Custom income category not found.'
            });
        }

        const [result] = await db.query(
            `DELETE FROM income_categories
            WHERE category_id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status:'error',
                message: 'Category could not be deleted.'
            });
        }

        return res.status(200).json({
            status: 'success',
            message: 'Income category deleted successfully.'
        });

    } catch (error) {
        console.error ('Delete income category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message :'Unable to delete income category.'
        });
    }
};

module.exports = {
    getIncomeCategories,
    createIncomeCategory,
    updateIncomeCategory,
    deleteIncomeCategory
};