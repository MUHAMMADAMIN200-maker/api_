const User = require('../models/User');
const Log = require('../models/Log');

// @desc    Get all users
// @route   GET /api/admin/users
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({ success: true, count: users.length, data: users });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update user credits
// @route   PUT /api/admin/user/:id/credits
const updateUserCredits = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        user.credits = req.body.credits !== undefined ? req.body.credits : user.credits;
        await user.save();

        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Ban or unban user
// @route   PUT /api/admin/user/:id/ban
const toggleBanUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        user.isBanned = req.body.isBanned !== undefined ? req.body.isBanned : !user.isBanned;
        await user.save();

        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get system logs
// @route   GET /api/admin/logs
const getLogs = async (req, res) => {
    try {
        const logs = await Log.find({}).populate('user', 'email').sort('-createdAt').limit(100);
        res.json({ success: true, count: logs.length, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = { getUsers, updateUserCredits, toggleBanUser, getLogs };
