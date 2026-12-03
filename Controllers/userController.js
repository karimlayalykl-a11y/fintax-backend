const db = require('../Config/db');


const getUserProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;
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
        WHERE user_id = ?`,
        [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found.'
            });
        }

        return res.status(200).json({
            status: 'success',
            message : 'User profile retrieved successfully.',
            user: users[0]
        });
        
    } catch (error) {
        console.error('Get profile error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'An error occurred while retrieving the user profile.'
        });
    };
};

/////////////////////////////////////////////update user profile////////////////////////////////////////
const updateUserProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { first_name, last_name, email } = req.body;

             if (
              !first_name?.trim() ||
              !last_name?.trim() ||
             !email?.trim()
        ) {

            return res.status(400).json({
                status: 'error',
                message: 'First name, last name, and email are required.'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid email format.'
            });
        }

        const [existingUsers] = await db.query(
            'SELECT user_id FROM users WHERE email = ? AND user_id != ?',
            [email.toLowerCase().trim(), userId]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'Email is already in use by another user.'
            });
        }

        await db.query(
         'UPDATE users SET first_name = ?, last_name = ?, email = ? WHERE user_id = ?',
              [
             first_name.trim(),
              last_name.trim(),
             email.toLowerCase().trim(),
                userId
              ]
        );

        return res.status(200).json({
            status: 'success',
            message: 'User profile updated successfully.'
        });
    } catch (error) {
        console.error('Update profile error:', error.message);

        return res.status(500).json({
            status: 'error',
            message: 'An error occurred while updating the user profile.'
        });
    }
};

module.exports = {
    getUserProfile,
    updateUserProfile
};
