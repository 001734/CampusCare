
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const jwt = require('jsonwebtoken');

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

const authenticate = (role) => {
    return (req, res, next) => {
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

            if (decoded.role !== role) {
                return res.status(403).json({
                    success: false,
                    message: `${role} access only`
                });
            }

            req.user = decoded;
            next();

        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }
    };
};

const verifyStudent = authenticate('student');
const verifyAdmin = authenticate('admin');
const verifyDepartment = authenticate('department');

// ==========================================
// 1. STUDENT SUBMITS A COMPLAINT
// POST /api/complaints/submit
// ==========================================

router.post('/submit', verifyStudent, (req, res) => {

    const {
        title,
        category,
        location,
        description,
        priority
    } = req.body;

    if (!title || !category || !location || !description) {
        return res.status(400).json({
            success: false,
            message: 'Please fill all required fields'
        });
    }

    const validPriorities = ['low', 'medium', 'high'];
    const selectedPriority = priority || 'medium';

    if (!validPriorities.includes(selectedPriority)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid priority selected'
        });
    }

    const sql = `
        INSERT INTO complaints
        (student_id, title, category, location, description, priority, status)
        VALUES (?, ?, ?, ?, ?, ?, 'submitted')
    `;

    db.query(sql, [
        req.user.user_id,
        title,
        category,
        location,
        description,
        selectedPriority
    ], (err, result) => {

        if (err) {
            console.error('Complaint submission error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Failed to submit complaint'
            });
        }

        const complaintId = result.insertId;
        const complaintCode = `CC-${String(complaintId).padStart(4, '0')}`;

        db.query(
            'UPDATE complaints SET complaint_code = ? WHERE complaint_id = ?',
            [complaintCode, complaintId],
            (updateErr) => {

                if (updateErr) {
                    console.error(updateErr.message);

                    return res.status(500).json({
                        success: false,
                        message: 'Complaint created but ID update failed',
                        complaint_id: complaintId
                    });
                }

                const historySql = `
                    INSERT INTO complaint_history
                    (complaint_id, changed_by, new_status, remarks)
                    VALUES (?, ?, 'submitted', 'Complaint submitted by student')
                `;

                db.query(historySql, [
                    complaintId,
                    req.user.user_id
                ], (historyErr) => {

                    if (historyErr) {
                        console.error(historyErr.message);

                        return res.status(500).json({
                            success: false,
                            message: 'Complaint created but history update failed',
                            complaint_code: complaintCode
                        });
                    }

                    // Notify all active administrators
                    const notificationSql = `
                        INSERT INTO notifications
                        (user_id, complaint_id, message)
                        SELECT user_id, ?, ?
                        FROM users
                        WHERE role = 'admin'
                        AND is_active = 1
                    `;

                    db.query(notificationSql, [
                        complaintId,
                        `A new complaint (${complaintCode}) has been submitted.`
                    ], (notificationErr) => {

                        if (notificationErr) {
                            console.error(
                                'Admin notification error:',
                                notificationErr.message
                            );
                        }

                        return res.status(201).json({
                            success: true,
                            message: 'Complaint submitted successfully',
                            complaint: {
                                complaint_id: complaintId,
                                complaint_code: complaintCode,
                                status: 'submitted'
                            }
                        });
                    });
                });
            }
        );
    });
});

// ==========================================
// 2. ADMIN VIEWS ALL COMPLAINTS
// GET /api/complaints/admin/all
// ==========================================

router.get('/admin/all', verifyAdmin, (req, res) => {

    const sql = `
        SELECT
            c.complaint_id,
            c.complaint_code,
            c.title,
            c.category,
            c.location,
            c.description,
            c.priority,
            c.status,
            c.created_at,
            c.department_id,
            d.department_name,
            u.full_name AS student_name,
            u.roll_number
        FROM complaints c
        INNER JOIN users u
            ON c.student_id = u.user_id
        LEFT JOIN departments d
            ON c.department_id = d.department_id
        ORDER BY c.created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error('Admin complaints error:', err);

            return res.status(500).json({
                success: false,
                message: 'Failed to fetch complaints'
            });
        }

        return res.status(200).json({
            success: true,
            complaints: results
        });
    });
});

// ==========================================
// 3. STUDENT VIEWS OWN COMPLAINTS
// GET /api/complaints/my
// ==========================================

router.get('/my', verifyStudent, (req, res) => {

    const sql = `
        SELECT
            complaint_id,
            complaint_code,
            title,
            category,
            location,
            priority,
            status,
            created_at,
            updated_at
        FROM complaints
        WHERE student_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [req.user.user_id], (err, results) => {

        if (err) {
            console.error('Fetch student complaints:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Failed to fetch complaints'
            });
        }

        return res.json({
            success: true,
            count: results.length,
            complaints: results
        });
    });
});

// ==========================================
// 4. STUDENT VIEWS COMPLAINT DETAILS + HISTORY
// GET /api/complaints/:id
// ==========================================

router.get('/:id', verifyStudent, (req, res) => {

    const complaintId = req.params.id;

    const complaintSql = `
        SELECT
            c.complaint_id,
            c.complaint_code,
            c.title,
            c.category,
            c.location,
            c.description,
            c.priority,
            c.status,
            c.created_at,
            c.updated_at,
            c.deadline,
            c.resolution_remarks,
            d.department_name AS department_name
        FROM complaints c
        LEFT JOIN departments d
            ON c.department_id = d.department_id
        WHERE c.complaint_id = ?
          AND c.student_id = ?
    `;

    db.query(
        complaintSql,
        [complaintId, req.user.user_id],
        (err, complaints) => {

            if (err) {
                console.error(err.message);

                return res.status(500).json({
                    success: false,
                    message: 'Failed to fetch complaint details'
                });
            }

            if (complaints.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Complaint not found'
                });
            }

            const historySql = `
                SELECT
                    history_id,
                    old_status,
                    new_status,
                    remarks,
                    changed_at
                FROM complaint_history
                WHERE complaint_id = ?
                ORDER BY changed_at ASC
            `;

            db.query(historySql, [complaintId], (historyErr, history) => {

                if (historyErr) {
                    console.error(historyErr.message);

                    return res.status(500).json({
                        success: false,
                        message: 'Failed to fetch complaint history'
                    });
                }

                return res.json({
                    success: true,
                    complaint: complaints[0],
                    history
                });
            });
        }
    );
});

// ==========================================
// 5. ADMIN ASSIGNS COMPLAINT TO DEPARTMENT
// PUT /api/complaints/assign
// ==========================================

router.put('/assign', verifyAdmin, (req, res) => {

    const { complaint_id, department_id } = req.body;

    if (!complaint_id || !department_id) {
        return res.status(400).json({
            success: false,
            message: 'Complaint ID and Department ID are required'
        });
    }

    const findSql = `
        SELECT student_id, status
        FROM complaints
        WHERE complaint_id = ?
    `;

    db.query(findSql, [complaint_id], (err, results) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        const studentId = results[0].student_id;
        const oldStatus = results[0].status;

        db.query(
            'SELECT department_id FROM departments WHERE department_id = ?',
            [department_id],
            (departmentErr, departments) => {

                if (departmentErr) {
                    return res.status(500).json({
                        success: false,
                        message: 'Failed to verify department'
                    });
                }

                if (departments.length === 0) {
                    return res.status(404).json({
                        success: false,
                        message: 'Department not found'
                    });
                }

                const updateSql = `
                    UPDATE complaints
                    SET department_id = ?, status = 'assigned'
                    WHERE complaint_id = ?
                `;

                db.query(
                    updateSql,
                    [department_id, complaint_id],
                    (updateErr) => {

                        if (updateErr) {
                            console.error(updateErr.message);

                            return res.status(500).json({
                                success: false,
                                message: 'Failed to assign complaint'
                            });
                        }

                        const historySql = `
                            INSERT INTO complaint_history
                            (complaint_id, changed_by, old_status, new_status, remarks)
                            VALUES (?, ?, ?, 'assigned', ?)
                        `;

                        db.query(historySql, [
                            complaint_id,
                            req.user.user_id,
                            oldStatus,
                            `Complaint assigned to department ID ${department_id}`
                        ], (historyErr) => {

                            if (historyErr) {
                                console.error(historyErr.message);

                                return res.status(500).json({
                                    success: false,
                                    message: 'Assigned but history recording failed'
                                });
                            }

                            // Notify the student
                            const studentNotificationSql = `
                                INSERT INTO notifications
                                (user_id, complaint_id, message)
                                VALUES (?, ?, ?)
                            `;

                            db.query(studentNotificationSql, [
                                studentId,
                                complaint_id,
                                'Your complaint has been assigned to a department.'
                            ], (studentNotificationErr) => {

                                if (studentNotificationErr) {
                                    console.error(
                                        'Student notification error:',
                                        studentNotificationErr.message
                                    );
                                }

                                // Notify active staff in the assigned department
                                const departmentNotificationSql = `
                                    INSERT INTO notifications
                                    (user_id, complaint_id, message)
                                    SELECT user_id, ?, ?
                                    FROM users
                                    WHERE role = 'department'
                                    AND department_id = ?
                                    AND is_active = 1
                                `;

                                db.query(departmentNotificationSql, [
                                    complaint_id,
                                    'A new complaint has been assigned to your department.',
                                    department_id
                                ], (departmentNotificationErr) => {

                                    if (departmentNotificationErr) {
                                        console.error(
                                            'Department notification error:',
                                            departmentNotificationErr.message
                                        );
                                    }

                                    return res.json({
                                        success: true,
                                        message: 'Complaint assigned successfully',
                                        complaint_id,
                                        department_id,
                                        status: 'assigned'
                                    });
                                });
                            });
                        });
                    }
                );
            }
        );
    });
});

// ==========================================
// 6. DEPARTMENT VIEWS ASSIGNED COMPLAINTS
// GET /api/complaints/department/assigned
// ==========================================

router.get('/department/assigned', verifyDepartment, (req, res) => {

    const departmentId = req.user.department_id;

    if (!departmentId) {
        return res.status(400).json({
            success: false,
            message: 'Department ID missing from login token'
        });
    }

    const sql = `
        SELECT
            c.complaint_id,
            c.complaint_code,
            c.title,
            c.category,
            c.location,
            c.description,
            c.priority,
            c.status,
            c.created_at,
            c.resolution_remarks,
            u.full_name AS student_name,
            u.roll_number
        FROM complaints c
        JOIN users u ON c.student_id = u.user_id
        WHERE c.department_id = ?
        ORDER BY
            FIELD(c.priority, 'high', 'medium', 'low'),
            c.created_at DESC
    `;

    db.query(sql, [departmentId], (err, results) => {

        if (err) {
            console.error('Department complaints error:', err.message);

            return res.status(500).json({
                success: false,
                message: 'Failed to fetch department complaints'
            });
        }

        return res.json({
            success: true,
            count: results.length,
            complaints: results
        });
    });
});

// ==========================================
// 7. DEPARTMENT UPDATES COMPLAINT STATUS
// PUT /api/complaints/update-status
// ==========================================

router.put('/update-status', verifyDepartment, (req, res) => {

    const { complaint_id, status, resolution_remarks } = req.body;

    const departmentId = req.user.department_id;
    const departmentUserId = req.user.user_id;

    const validStatuses = ['in_progress', 'resolved'];

    if (!complaint_id || !status) {
        return res.status(400).json({
            success: false,
            message: 'Complaint ID and status are required'
        });
    }

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid status'
        });
    }

    if (status === 'resolved' && !resolution_remarks?.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Resolution remarks are required'
        });
    }

    const findSql = `
        SELECT complaint_id, status, student_id, complaint_code
        FROM complaints
        WHERE complaint_id = ?
          AND department_id = ?
    `;

    db.query(findSql, [complaint_id, departmentId], (err, results) => {

        if (err) {
            console.error(err.message);

            return res.status(500).json({
                success: false,
                message: 'Database error'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found in your department'
            });
        }

        const oldStatus = results[0].status;
        const studentId = results[0].student_id;
        const complaintCode = results[0].complaint_code;

        if (!['assigned', 'in_progress'].includes(oldStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Complaint cannot be updated from its current status'
            });
        }

        const remarks = resolution_remarks?.trim() || null;

        const updateSql = `
            UPDATE complaints
            SET status = ?, resolution_remarks = ?
            WHERE complaint_id = ? AND department_id = ?
        `;

        db.query(updateSql, [
            status,
            remarks,
            complaint_id,
            departmentId
        ], (updateErr) => {

            if (updateErr) {
                console.error(updateErr.message);

                return res.status(500).json({
                    success: false,
                    message: 'Failed to update complaint'
                });
            }

            const historySql = `
                INSERT INTO complaint_history
                (complaint_id, changed_by, old_status, new_status, remarks)
                VALUES (?, ?, ?, ?, ?)
            `;

            db.query(historySql, [
                complaint_id,
                departmentUserId,
                oldStatus,
                status,
                remarks || `Complaint status updated to ${status}`
            ], (historyErr) => {

                if (historyErr) {
                    console.error(historyErr.message);

                    return res.status(500).json({
                        success: false,
                        message: 'Status updated but history recording failed'
                    });
                }

                // Prepare student notification based on new status
                let notificationMessage;

                if (status === 'in_progress') {
                    notificationMessage =
                        `Work has started on your complaint (${complaintCode}).`;
                } else {
                    notificationMessage =
                        `Your complaint (${complaintCode}) has been resolved.`;
                }

                const notificationSql = `
                    INSERT INTO notifications
                    (user_id, complaint_id, message)
                    VALUES (?, ?, ?)
                `;

                db.query(notificationSql, [
                    studentId,
                    complaint_id,
                    notificationMessage
                ], (notificationErr) => {

                    if (notificationErr) {
                        console.error(
                            'Status notification error:',
                            notificationErr.message
                        );
                    }

                    return res.json({
                        success: true,
                        message: 'Complaint status updated successfully',
                        complaint_id,
                        old_status: oldStatus,
                        new_status: status
                    });
                });
            });
        });
    });
});

// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
