const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all departments
router.get('/', (req, res) => {
    const sql = `
        SELECT department_id, department_name, description
        FROM departments
        ORDER BY department_name
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Department fetch error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Failed to fetch departments'
            });
        }

        res.status(200).json({
            success: true,
            count: results.length,
            departments: results
        });
    });
});

module.exports = router;