const express = require('express');
const router = express.Router();
const { apiKeyAuth } = require('../middleware/apiKey');
const { startBot } = require('../controllers/telegram');

router.post('/build-bot', apiKeyAuth, startBot);

module.exports = router;
