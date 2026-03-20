require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./server/config/db');
const path = require('path');

// Connect to MongoDB
connectDB();

const app = express();

// Security Middlewares
// Disable helmet entirely for now to prevent Firebase scripts from being blocked
// app.use(helmet());
app.use(cors());

// Rate Limiting (General)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parser
app.use(express.json());

// Serve static files from the client directory
app.use(express.static(path.join(__dirname, 'client')));

// Routes
app.use('/api/auth', require('./server/routes/auth'));
app.use('/api/ai', require('./server/routes/ai'));
app.use('/api/user', require('./server/routes/user'));
app.use('/api/admin', require('./server/routes/admin'));
app.use('/api/telegram', require('./server/routes/telegram'));

// Fallback to index.html for simple static hosting
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    // Auto-resume all Telegram bots from database
    const { resumeAllBots } = require('./server/controllers/telegram');
    setTimeout(() => {
        resumeAllBots();
    }, 2000);
});
