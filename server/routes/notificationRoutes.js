
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const jwt = require('jsonwebtoken');

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Authentication token required'
        });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
};

// ==========================================
// 1. GET LOGGED-IN USER'S NOTIFICATIONS
// GET /api/notifications
// ==========================================

router.get('/', authenticate, (req, res) => {
    const sql = `
        SELECT
            notification_id,
            complaint_id,
            message,
            is_read,
            created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [req.user.user_id], (error, results) => {
        if (error) {
            console.error('Notification fetch error:', error.message);

            return res.status(500).json({
                success: false,
                message: 'Unable to fetch notifications'
            });
        }

        res.json({
            success: true,
            notifications: results,
            unread_count: results.filter(n => !n.is_read).length
        });
    });
});

// ==========================================
// 2. MARK ONE NOTIFICATION AS READ
// PUT /api/notifications/:id/read
// ==========================================

router.put('/:id/read', authenticate, (req, res) => {
    const notificationId = Number(req.params.id);

    if (!Number.isInteger(notificationId) || notificationId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid notification ID'
        });
    }

    const sql = `
        UPDATE notifications
        SET is_read = 1
        WHERE notification_id = ?
        AND user_id = ?
    `;

    db.query(sql, [notificationId, req.user.user_id], (error, result) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: 'Unable to update notification'
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found'
            });
        }

        res.json({
            success: true,
            message: 'Notification marked as read'
        });
    });
});

// ==========================================
// 3. MARK ALL NOTIFICATIONS AS READ
// PUT /api/notifications/read-all
// ==========================================

router.put('/read-all', authenticate, (req, res) => {
    const sql = `
        UPDATE notifications
        SET is_read = 1
        WHERE user_id = ?
        AND is_read = 0
    `;

    db.query(sql, [req.user.user_id], (error, result) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: 'Unable to update notifications'
            });
        }

        res.json({
            success: true,
            message: 'All notifications marked as read',
            updated_count: result.affectedRows
        });
    });
});

module.exports = router;
