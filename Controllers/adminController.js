const db = require('../Config/db');

/////////////////////////////////////////GET ALL USERS////////////////////////////////////

const getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query(
            `SELECT
            user_id,
            first_name,
            last_name,
            email,
            role,
            is_active,
            jurisdiction_id,
            created_at
            FROM users
            ORDER BY created_at DESC`
        );

        return res.status(200).json({
            status: 'success',
            message: 'Users retrieved successfully.',
            totalUsers: users.length,
            users
        });

    } catch (error) {
        console.error('Get all users error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'An error occurred while retrieving users.'
        });
    }
};

//////////////////////////////////ACTIVATE AND DEACTIVATE//////////////////////////

const updateUserStatus = async (req, res) => {
    let connection;

    try {
        const targetUserId = Number(req.params.userId);
        const { is_active } = req.body;
        const adminId = req.user.user_id;

        if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid user ID.'
            });
        }

        if (typeof is_active !== 'boolean') {
            return res.status(400).json({
                status: 'error',
                message: 'is_active must be true or false.'
            });
        }

        if (targetUserId === adminId && !is_active) {
            return res.status(400).json({
                status: 'error',
                message: 'You cannot deactivate your own account.'
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [users] = await connection.query(
            'SELECT user_id, role, is_active FROM users WHERE user_id = ? FOR UPDATE',
            [targetUserId]
        );

        if (users.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                status: 'error',
                message: 'User not found.'
            });
        }

        const targetUser = users[0];

        if (targetUser.role === 'admin' && !is_active && targetUser.is_active) {
            const [admins] = await connection.query(
                'SELECT user_id FROM users WHERE role = ? AND is_active = TRUE FOR UPDATE',
                ['admin']
            );

            if (admins.length <= 1) {
                await connection.rollback();

                return res.status(400).json({
                    status: 'error',
                    message: 'Cannot deactivate the last active administrator.'
                });
            }
        }

        await connection.query(
            'UPDATE users SET is_active = ? WHERE user_id = ?',
            [is_active, targetUserId]
        );

        await connection.commit();

        return res.status(200).json({
            status: 'success',
            message: `User account ${is_active ? 'activated' : 'deactivated'} successfully.`
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Update user status error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'An error occurred while updating the user status.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

////////////////////////////////////////UPDATE USERS//////////////////////////////////

const updateUserRole = async (req, res) => {
    let connection;

    try {
        const targetUserId = Number(req.params.userId);
        const { role } = req.body;
        const adminId = req.user.user_id;

        if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid user ID.'
            });
        }

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({
                status: 'error',
                message: 'Role must be either user or admin.'
            });
        }

        if (targetUserId === adminId) {
            return res.status(400).json({
                status: 'error',
                message: 'You cannot change your own role.'
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [users] = await connection.query(
            `SELECT user_id, role, is_active
            FROM users
            WHERE user_id = ?
            FOR UPDATE`,
            [targetUserId]
        );

        if (users.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                status: 'error',
                message: 'User not found.'
            });
        }

        const targetUser = users[0];

        if (
            targetUser.role === 'admin' &&
            targetUser.is_active &&
            role === 'user'
        ) {
            const [admins] = await connection.query(
                `SELECT user_id
                 FROM users
                 WHERE role = 'admin'
                 AND is_active = TRUE
                 FOR UPDATE`
            );

            if (admins.length <= 1) {
                await connection.rollback();

                return res.status(400).json({
                    status: 'error',
                    message: 'Cannot demote the last active administrator.'
                });
            }
        }

        await connection.query(
            'UPDATE users SET role = ? WHERE user_id = ?',
            [role, targetUserId]
        );

        await connection.commit();

        return res.status(200).json({
            status: 'success',
            message: `User role updated to ${role} successfully.`
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Update user role error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'An error occurred while updating the user role.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

//////////////////////////////GET INCOME CATEGORIES////////////////////////////////////

const getAllIncomeCategories = async (req, res) => {
    try {
        const [categories] = await db.query(
            `SELECT
            category_id,
            category_name,
            description,
            income_type,
            is_active,
            created_at
            FROM income_categories
            WHERE user_id IS NULL
            ORDER BY category_name ASC`
        );

        return res.status(200).json({
            status: 'success',
            message: 'Global income categories retrieved successfully.',
            totalCategories: categories.length,
            categories
        });

    } catch (error) {
        console.error('Get global income categories error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve global income categories.'
        });
    }
};

//////////////////////////////////////////CREATE GLOBAL CATEGORIES/////////////////////////////

const createIncomeCategory = async (req, res) => {
    try {
        const { category_name, description, income_type } = req.body;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Category name is required.'
            });
        }

        if (!['employment', 'freelance', 'other'].includes(income_type)) {
            return res.status(400).json({
                status: 'error',
                message: 'Income type must be employment, freelance, or other.'
            });
        }

        const [existingCategories] = await db.query(
            `SELECT category_id
            FROM income_categories
            WHERE LOWER(category_name) = LOWER(?)
            AND user_id IS NULL`,
            [category_name.trim()]
        );

        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This global income category already exists.'
            });
        }

        const [result] = await db.query(
            `INSERT INTO income_categories
            (category_name, description, income_type, user_id, is_active)
            VALUES (?, ?, ?, NULL, TRUE)`,
            [
                category_name.trim(),
                description?.trim() || null,
                income_type
            ]
        );

        return res.status(201).json({
            status: 'success',
            message: 'Global income category created successfully.',
            category: {
                category_id: result.insertId,
                category_name: category_name.trim(),
                description: description?.trim() || null,
                income_type,
                user_id: null,
                is_active: true
            }
        });

    } catch (error) {
        console.error('Create global income category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to create global income category.'
        });
    }
};

/////////////////////////////////UPDATE categpries////////////////////////////////////////

const updateIncomeCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.categoryId);

        const { category_name, description, income_type } = req.body;

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Category name is required.'
            });
        }

        if (!['employment', 'freelance', 'other'].includes(income_type)) {
            return res.status(400).json({
                status: 'error',
                message: 'Income type must be employment, freelance, or other.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
            FROM income_categories
            WHERE category_id = ?
            AND user_id IS NULL`,
            [categoryId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Global income category not found.'
            });
        }

        const [existingCategories] = await db.query(
            `SELECT category_id
            FROM income_categories
            WHERE LOWER(category_name) = LOWER(?)
            AND user_id IS NULL
            AND category_id != ?`,
            [category_name.trim(), categoryId]
        );

        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This global income category name already exists.'
            });
        }

        await db.query(
            `UPDATE income_categories
            SET category_name = ?,
            description = ?,
            income_type = ?
            WHERE category_id = ?
            AND user_id IS NULL`,
            [
                category_name.trim(),
                description?.trim() || null,
                income_type,
                categoryId
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Global income category updated successfully.',
            category: {
                category_id: categoryId,
                category_name: category_name.trim(),
                description: description?.trim() || null,
                income_type,
                user_id: null
            }
        });

    } catch (error) {
        console.error('Update global income category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update global income category.'
        });
    }
};

///////////////////////////////////////////Category STATUS////////////////////////////

const updateIncomeCategoryStatus = async (req, res) => {
    try {
        const categoryId = Number(req.params.categoryId);
        const { is_active } = req.body;

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }

        if (typeof is_active !== 'boolean') {
            return res.status(400).json({
                status: 'error',
                message: 'is_active must be true or false.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
            FROM income_categories
            WHERE category_id = ?
            AND user_id IS NULL`,
            [categoryId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Global income category not found.'
            });
        }

        await db.query(
            `UPDATE income_categories
            SET is_active = ?
            WHERE category_id = ?
            AND user_id IS NULL`,
            [is_active, categoryId]
        );

        return res.status(200).json({
            status: 'success',
            message: `Global income category ${is_active ? 'activated' : 'deactivated'} successfully.`
        });

    } catch (error) {
        console.error('Update global income category status error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update global income category status.'
        });
    }
};

//////////////////////////////////EXPENSE CATEGORIES/////////////////////////

const getAllExpenseCategories = async (req, res) => {
    try {
        const [categories] = await db.query(
            `SELECT
            category_id,
            category_name,
            description,
            is_active,
            created_at
            FROM expense_categories
            WHERE user_id IS NULL
            ORDER BY category_name ASC`
        );

        return res.status(200).json({
            status: 'success',
            message: 'Global expense categories retrieved successfully.',
            totalCategories: categories.length,
            categories
        });

    } catch (error) {
        console.error('Get global expense categories error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to retrieve global expense categories.'
        });
    }
};

/////////////////////////////////////CREATE EXPESNE GLOLABL///////////////////////

const createExpenseCategory = async (req, res) => {
    try {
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
            AND user_id IS NULL`,
            [category_name.trim()]
        );

        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This global expense category already exists.'
            });
        }

        const [result] = await db.query(
            `INSERT INTO expense_categories
            (category_name, description, user_id, is_active)
            VALUES (?, ?, NULL, TRUE)`,
            [
                category_name.trim(),
                description?.trim() || null
            ]
        );

        return res.status(201).json({
            status: 'success',
            message: 'Global expense category created successfully.',
            category: {
                category_id: result.insertId,
                category_name: category_name.trim(),
                description: description?.trim() || null,
                user_id: null,
                is_active: true
            }
        });

    } catch (error) {
        console.error('Create global expense category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to create global expense category.'
        });
    }
};

//////////////////////////////////////////update expense global////////////////////////

const updateExpenseCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.categoryId);
        const { category_name, description } = req.body;

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                status: 'error',
                message: 'Category name is required.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
            FROM expense_categories
            WHERE category_id = ?
            AND user_id IS NULL`,
            [categoryId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Global expense category not found.'
            });
        }

        const [existingCategories] = await db.query(
            `SELECT category_id
            FROM expense_categories
            WHERE LOWER(category_name) = LOWER(?)
            AND user_id IS NULL
            AND category_id != ?`,
            [category_name.trim(), categoryId]
        );

        if (existingCategories.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'This global expense category already exists.'
            });
        }

        await db.query(
            `UPDATE expense_categories
            SET category_name = ?, description = ?
            WHERE category_id = ?
            AND user_id IS NULL`,
            [
                category_name.trim(),
                description?.trim() || null,
                categoryId
            ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'Global expense category updated successfully.'
        });

    } catch (error) {
        console.error('Update global expense category error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update global expense category.'
        });
    }
};

////////////////////////////////////////STAUS EXPESNE////////////////////////////////

const updateExpenseCategoryStatus = async (req, res) => {
    try {
        const categoryId = Number(req.params.categoryId);
        const { is_active } = req.body;

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid category ID.'
            });
        }

        if (typeof is_active !== 'boolean') {
            return res.status(400).json({
                status: 'error',
                message: 'is_active must be true or false.'
            });
        }

        const [categories] = await db.query(
            `SELECT category_id
            FROM expense_categories
            WHERE category_id = ?
            AND user_id IS NULL`,
            [categoryId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'Global expense category not found.'
            });
        }

        await db.query(
            `UPDATE expense_categories
            SET is_active = ?
            WHERE category_id = ?
            AND user_id IS NULL`,
            [is_active, categoryId]
        );

        return res.status(200).json({
            status: 'success',
            message: `Global expense category ${is_active ? 'activated' : 'deactivated'} successfully.`
        });

    } catch (error) {
        console.error('Update global expense category status error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'Unable to update global expense category status.'
        });
    }
};

module.exports = {
    getAllUsers,
    updateUserStatus,
    updateUserRole,
    getAllIncomeCategories,
    createIncomeCategory,
    updateIncomeCategory,
    updateIncomeCategoryStatus,
    getAllExpenseCategories,
    createExpenseCategory,
    updateExpenseCategory,
    updateExpenseCategoryStatus
};