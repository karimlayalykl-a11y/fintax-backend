const db = require('../Config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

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
            [email.toLowerCase().trim()]
        );

        if (existingUsers.length > 0) {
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
////////////////////////////////////////////////USER LOGIN////////////////////////////////////////
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Email and password are required'
            });
        }

        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email.toLowerCase().trim()]
        );
        if (users.length === 0) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password'
            });
        }
        const user = users[0];

        if (!user.is_active) {
            return res.status(403).json({
                status: 'error',
                message: 'User account is inactive'
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { 
                user_id: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        res.cookie('jwt', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            status: 'success',
            message: 'Login successful',
            user: {
                user_id: user.user_id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                role: user.role
            }
        });

    }catch (error) {
            console.error('Login failed:', error.message);
            return res.status(500).json({
                status: 'error',
                message: 'An error occurred during login'
            });
    }
}

///////////////////////////////////////////////////USER LOGOUT//////////////////////////////////////////
const logoutUser = (req, res) => {
    res.clearCookie('jwt', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    });

    return res.status(200).json({
        status: 'success',
        message: 'Logout successful.'
    });
};

        

module.exports = {
    registerUser,
    loginUser,
    logoutUser
};
