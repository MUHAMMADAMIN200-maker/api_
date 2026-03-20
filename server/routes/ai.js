const express = require('express');
const router = express.Router();
const { generateChat, generateText, generateCode, generateImage } = require('../controllers/ai');
const { apiKeyAuth } = require('../middleware/apiKey');

// All AI routes require a valid x-api-key
router.use(apiKeyAuth);

router.post('/chat', generateChat);
router.post('/text', generateText);
router.post('/code', generateCode);
router.post('/image', generateImage);

module.exports = router;
