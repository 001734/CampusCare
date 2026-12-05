const complaintRoutes = require('./routes/complaintRoutes');
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');
const departmentRoutes = require('./routes/departmentRoutes');
const authRoutes = require('./routes/authRoutes');
const app = express();
const notificationRoutes = require('./routes/notificationRoutes');

// Middleware
app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());
app.use('/api/departments', departmentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/notifications', notificationRoutes);
// Home route
app.get('/', (req, res) => {
    res.send('Welcome to CampusCare Backend!');
});

// API health check
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'CampusCare API is running successfully!'
    });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
    console.log(`CampusCare server running on http://localhost:${PORT}`);
});