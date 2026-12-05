const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// Student Registration API
router.post('/register', async (req, res) => {
    try {
        const {
            full_name,
            email,
            roll_number,
            department_id,
            password
        } = req.body;

        // Validate required fields
        if (!full_name || !email || !roll_number || !department_id || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters'
            });
        }

        // Check whether email or roll number already exists
        const checkSql = `
            SELECT user_id FROM users
            WHERE email = ? OR roll_number = ?
        `;

        db.query(checkSql, [email, roll_number], async (err, results) => {
            if (err) {
                console.error(err.message);
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (results.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'Email or roll number already registered'
                });
            }

            try {
                const hashedPassword = await bcrypt.hash(password, 10);

                const insertSql = `
                    INSERT INTO users
                    (full_name, email, roll_number, department_id, password, role)
                    VALUES (?, ?, ?, ?, ?, 'student')
                `;

                db.query(
                    insertSql,
                    [full_name, email, roll_number, department_id, hashedPassword],
                    (insertErr, result) => {
                        if (insertErr) {
                            console.error(insertErr.message);
                            return res.status(500).json({
                                success: false,
                                message: 'Registration failed'
                            });
                        }

                        res.status(201).json({
                            success: true,
                            message: 'Student registered successfully',
                            user_id: result.insertId
                        });
                    }
                );
            } catch (hashError) {
                console.error(hashError.message);
                return res.status(500).json({
                    success: false,
                    message: 'Password processing failed'
                });
            }
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// Student Login API
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    const sql = `
        SELECT user_id, full_name, email, password, role, department_id
        FROM users
        WHERE email = ? AND is_active = TRUE
    `;

    db.query(sql, [email], async (err, results) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = results[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

      
        const token = jwt.sign(
    {
        user_id: user.user_id,
        role: user.role,
        department_id: user.department_id
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                department_id: user.department_id
            }
        });
    });
});
module.exports = router;
