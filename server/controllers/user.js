const User = require('../models/User');
const crypto = require('crypto');

// @desc    Generate a new API key for the user
// @route   POST /api/user/generate-key
const generateApiKey = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        // Generate a random string as API Key
        const newKey = 'sk_' + crypto.randomBytes(24).toString('hex');
        user.apiKey = newKey;
        await user.save();

        res.json({ success: true, apiKey: newKey });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get user profile & usage
// @route   GET /api/user/profile
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Dummy endpoint to upgrade to premium and add credits
// @route   POST /api/user/upgrade
const upgradePlan = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });

        // Simulate payment success
        user.plan = 'premium';
        user.credits += 1000;
        await user.save();

        res.json({ success: true, message: 'Successfully upgraded to premium!', credits: user.credits, plan: user.plan });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = { generateApiKey, getProfile, upgradePlan };
