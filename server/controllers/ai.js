const { OpenAI } = require('openai');
const Log = require('../models/Log');

const openai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY, // Groq kaliti ishlatiladi
    baseURL: 'https://api.groq.com/openai/v1', // Groq endpointi
});

// Helper to deduct credits and log requests
const processRequest = async (req, res, endpoint, generateFn, cost = 1) => {
    try {
        if (req.user.credits < cost) {
            return res.status(402).json({ success: false, error: 'Insufficient credits. Please upgrade your plan.' });
        }

        const result = await generateFn();

        // Deduct credits
        req.user.credits -= cost;
        await req.user.save();

        // Log request
        await Log.create({
            user: req.user._id,
            endpoint,
            requestBody: req.body,
            responseStatus: 200,
            tokensUsed: result.usage?.total_tokens || 0
        });

        res.json({ success: true, data: result.data, creditsRemaining: req.user.credits });
    } catch (error) {
        console.error('AI Processing Error:', error);
        
        // Log failed request
        await Log.create({
            user: req.user._id,
            endpoint,
            requestBody: req.body,
            responseStatus: error.status || 500
        });

        res.status(500).json({ success: false, error: error.message || 'AI Generation Failed' });
    }
};

// @desc    Generate chat response
// @route   POST /api/ai/chat
const generateChat = async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'Message is required' });

    await processRequest(req, res, '/api/ai/chat', async () => {
        const response = await openai.chat.completions.create({
            model: 'llama-3.3-70b-versatile', // Groq modeli
            messages: [{ role: 'user', content: message }],
            max_tokens: 300,
        });
        return { data: response.choices[0].message.content, usage: response.usage };
    });
};

// @desc    Generate text completion
// @route   POST /api/ai/text
const generateText = async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ success: false, error: 'Prompt is required' });

    await processRequest(req, res, '/api/ai/text', async () => {
        const response = await openai.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }], // Groq uchun chat completions ishlatish kerak
            max_tokens: 500,
        });
        return { data: response.choices[0].message.content, usage: response.usage };
    });
};

// @desc    Generate code snippet
// @route   POST /api/ai/code
const generateCode = async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ success: false, error: 'Prompt is required' });

    await processRequest(req, res, '/api/ai/code', async () => {
        const response = await openai.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: 'You are an expert programmer. Output only code.' },
                { role: 'user', content: prompt }
            ],
            max_tokens: 500,
        });
        return { data: response.choices[0].message.content, usage: response.usage };
    });
};

// @desc    Generate image
// @route   POST /api/ai/image
const generateImage = async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ success: false, error: 'Prompt is required' });

    // Image generation costs 2 credits
    await processRequest(req, res, '/api/ai/image', async () => {
        const response = await openai.images.generate({
            prompt,
            n: 1,
            size: '512x512',
        });
        return { data: response.data[0].url, usage: { total_tokens: 0 } };
    }, 2);
};

module.exports = { generateChat, generateText, generateCode, generateImage };
