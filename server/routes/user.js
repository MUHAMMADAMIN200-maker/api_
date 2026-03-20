const express = require('express');
const router = express.Router();
const { generateApiKey, getProfile, upgradePlan } = require('../controllers/user');
const { protect } = require('../middleware/auth');

router.post('/generate-key', protect, generateApiKey);
router.get('/profile', protect, getProfile);
router.post('/upgrade', protect, upgradePlan);

module.exports = router;
