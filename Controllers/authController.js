const db = require('../Config/db');
const bcrypt = require('bcrypt');

///////////////////////////////////////NEW USER REGISTRATION///////////////////////////////////////
const registerUser = async (req, res) => {
    try { 
        const {first_name, last_name, email, password} = req.body;

        if (!first_name || !last_name || !email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'All fields are required'
            });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a valid email address'
            });
        }
        
        if (password.length < 8 ) {
            return res.status(400).json({
                status: 'error',
                message: 'Password must be at least 8 characters long'
            });
        }
        
        const [existingUsers] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email.toLowerCase().trim]
        );

        if (existingUsers.lenth > 0) {
            return res.status(409).json({
                status: 'error',
                message: 'Email is already registered'
            });
        }
        const passwordHash = await bcrypt.hash(password, 12);


        const [result] = await db.query(  
            `INSERT INTO users
            (first_name, last_name, email, password_hash, role, jurisdiction_id)
            VALUES (?, ?, ?, ?, 'user', 1)`,
            [
                first_name.trim(),
                last_name.trim(),
                email.toLowerCase().trim(),
                passwordHash
            ]
        );  

        return res.status(201).json({
            status: 'success',
            message: 'User registered successfully',
            user: {
                user_id: result.insertId,
                first_name: first_name.trim(),
                last_name: last_name.trim(),
                email: email.toLowerCase().trim()
                }
        });

    }catch (error) {
        console.error('Registration failed:', error.message);
        return res.status(500).json({
            status: 'error',
            message: 'An error occurred during registration'
        });
    }
};

module.exports = {
    registerUser
};
