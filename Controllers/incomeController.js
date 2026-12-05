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
////////////////////////////////////////////////////////DELETE/////////////////////////////////////////////////////////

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

/////////////////////////////////////////////////////GET INCOME TRANSACTTONS////////////////////////////////////////////////////////

const getIncomeTransactions = async(req, res) => {
    try {
        const userId = req.user.user_id;

        const [income] = await db.query(
            `SELECT
                income_id,
                category_id,
                source_name,
                amount,
                currency_code,
                income_date,
                description,
                created_at
                FROM income
                WHERE user_id = ?
                ORDER BY income_date DESC`,
                [userId]
        );

        return res.status(200).json({
            status: 'succes',
            message: 'Income transactions retrieved successfully.',
            income
        });

    }   catch (error) {
        console.error('Get income transactions error;', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve income transactions.'
        });
    }
};

///////////////////////////////////////////////////CREATE INCOME TRANSACTIONS//////////////////////////////////////////////////

const createIncomeTransaction = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const {
            category_id,
            source_name,
            amount,
            currency_code,
            income_date,
            description
        }= req.body;

        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }

        if(!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be greater than zero'
            });
        } 
        if (!income_date || isNaN(Date.parse(income_date))) {
            return res.status(400).json({
                status: 'error',
                message: 'A valid income date is required.'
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
           `INSERT INTO income
            (user_id, category_id, source_name, amount, currency_code, income_date, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                category_id,
                source_name?.trim() || null,
                amount,
                currency_code || 'EGP',
                income_date,
                description?.trim() || null
            ]
        );

        return res.status(201).json({
            status: 'success',
            message: 'Income transaction created successfully.',
            income: {
                income_id: result.insertId,
                user_id: userId,
                category_id: Number(category_id),
                source_name: source_name?.trim() || null,
                amount: Number(amount),
                currency_code: currency_code || 'EGP',
                income_date,
                description: description?.trim() || null
            }
        });

    } catch (error) {
        console.error('Create income transaction error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to create income transactions.'
        });
    }
};
//////////////////////////////////////UPDATE///////////////////////////////////////////////////////

const updateIncomeTransaction = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const incomeId = req.params.incomeId;

        if (!Number.isInteger(Number(incomeId)) || Number(incomeId) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid income transaction ID.'
            });
        }

        const [transactions] = await db.query(
            `SELECT income_id
            FROM income
            WHERE income_id = ? AND user_id = ?`,
            [incomeId, userId]
        );

        if (transactions.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Income transaction not found.'
            });
        }

        const {
            category_id,
            source_name,
            amount,
            currency_code,
            income_date,
            description
        } = req.body;

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Amount must be greater than zero.'
            });
        }

        if (!income_date || isNaN(Date.parse(income_date))) {
            return res.status(400).json({
                status: 'error',
                message: 'A valid income date is required.'
            });
        }

        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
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
            `UPDATE income
            SET category_id = ?,
            source_name = ?,
            amount = ?,
            currency_code = ?,
            income_date = ?,
            description = ?
            WHERE income_id = ? AND user_id = ?`,

            [
            category_id,
            source_name?.trim() || null,
            amount,
            currency_code || 'EGP',
            income_date,
            description?.trim() || null,
            incomeId,
            userId
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Income transaction updated successfully.',
            income: {
                income_id: Number(incomeId),
                user_id: userId,
                category_id: Number(category_id),
                source_name: source_name?.trim() || null,
                amount: Number(amount),
                currency_code: currency_code || 'EGP',
                income_date,
                description: description?.trim() || null
            }
        });

    }   catch (error) {
        console.error('Update income transaction error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update income transaction.'
        });
    }
};

///////////////////////////////////////////////////DELETE///////////////////////////////////////////////////////

const deleteIncomeTransaction = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const incomeId = req.params.incomeId;

        if (!Number.isInteger(Number(incomeId)) || Number(incomeId) <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid income transaction ID.'
            });
        }

        const [transactions] = await db.query(
            `SELECT income_id
            FROM income
            WHERE income_id = ? AND user_id =?`,
            [incomeId, userId]
        );

        if (transactions.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Income transaction not found.'
            });
        }

        const [result] = await db.query(
            `DELETE FROM income
            WHERE income_id = ? AND user_id =?`,
            [incomeId, userId]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Income transaction deleted successfully.'
        });

    } catch (error) {
        console.error('Delete income transaction error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to delete income transaction.'
        });
    }
};


module.exports = {
    getIncomeCategories,
    createIncomeCategory,
    updateIncomeCategory,
    deleteIncomeCategory,
    getIncomeTransactions,
    createIncomeTransaction,
    updateIncomeTransaction,
    deleteIncomeTransaction
};