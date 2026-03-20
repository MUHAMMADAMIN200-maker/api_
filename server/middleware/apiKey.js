const User = require('../models/User');

const apiKeyAuth = async (req, res, next) => {
    const apiKey = req.header('x-api-key');

    if (!apiKey) {
        return res.status(401).json({ success: false, error: 'API Key is missing from headers.' });
    }

    try {
        const user = await User.findOne({ apiKey });

        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid API Key' });
        }

        if (user.credits <= 0) {
            return res.status(402).json({ success: false, error: 'Insufficient credits. Please upgrade your plan.' });
        }

        req.user = user; // Attach the authenticated user to the request
        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, error: 'Server error during API Key validation' });
    }
};

module.exports = { apiKeyAuth };
