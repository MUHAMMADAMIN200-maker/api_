const User = require('../models/User');
const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user
// @route   POST /api/auth/register
const register = async (req, res) => {
    const { email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ success: false, error: 'User already exists' });
        }

        const user = await User.create({ email, password });

        if (user) {
            res.status(201).json({
                success: true,
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ success: false, error: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                success: true,
                token: generateToken(user._id),
                role: user.role
            });
        } else {
            res.status(401).json({ success: false, error: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Google Login/Registration
// @route   POST /api/auth/google
const googleLogin = async (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(400).json({ success: false, error: 'Token is required' });
    }

    try {
        // Verify Firebase Token
        const decodedToken = await admin.auth().verifyIdToken(token);
        const { email } = decodedToken;

        // Check if user already exists
        let user = await User.findOne({ email });

        if (!user) {
            // Register them automatically since they authenticated with Google
            // Generating a completely random complex string as the internal password
            const randomPassword = require('crypto').randomBytes(20).toString('hex');
            user = await User.create({ email, password: randomPassword });
        }

        // Generate our system JWT
        res.json({
            success: true,
            token: generateToken(user._id),
            role: user.role
        });
    } catch (error) {
        console.error("Firebase Token Error:", error);
        res.status(401).json({ success: false, error: 'Google Authentication failed' });
    }
};

module.exports = { register, login, getMe, googleLogin };
