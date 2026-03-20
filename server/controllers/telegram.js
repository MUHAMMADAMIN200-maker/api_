const { Telegraf } = require('telegraf');
const OpenAI = require('openai');
const BotModel = require('../models/Bot');
const User = require('../models/User');
const Log = require('../models/Log');

const openai = new OpenAI({ 
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1' 
});
const activeBots = new Map();

const deductCredits = async (userId, cost = 1) => {
    const user = await User.findById(userId);
    if (!user || user.credits < cost) return false;
    user.credits -= cost;
    await user.save();
    return true;
};

const spawnBot = (botData) => {
    try {
        if (activeBots.has(botData._id.toString())) {
            const existing = activeBots.get(botData._id.toString());
            existing.stop('Spawning restarted bot');
            activeBots.delete(botData._id.toString());
        }

        const bot = new Telegraf(botData.botToken);

        bot.on('text', async (ctx) => {
            const hasCredits = await deductCredits(botData.user);
            if (!hasCredits) {
                return ctx.reply("Sizning AI provayderingizda kredit yakunlandi. API egasiga murojaat qiling.");
            }

            try {
                const completion = await openai.chat.completions.create({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "system", content: botData.systemPrompt },
                        { role: "user", content: ctx.message.text }
                    ]
                });
                const response = completion.choices[0].message.content;
                ctx.reply(response);

                await Log.create({
                    user: botData.user,
                    endpoint: `/api/ai/telegram`,
                    requestBody: { text: ctx.message.text },
                    responseStatus: 200,
                    tokensUsed: completion.usage?.total_tokens || 0
                });

            } catch (err) {
                console.error("OpenAI Error:", err);
                ctx.reply("Serverda uzilish yuz berdi. Ixtisoslashtirilgan AI ulanishini tekshiring.");
            }
        });

        // Gracefully catch telegraf errors
        bot.catch((err, ctx) => {
            console.log(`Ooops, encountered an error for ${ctx.updateType}`, err);
        });

        bot.launch();
        activeBots.set(botData._id.toString(), bot);
        console.log(`[Telegram Engine] Bot spawned successfully for user ${botData.user}`);
        return true;
    } catch (e) {
        console.error('[Telegram Engine] Failed to spawn bot:', e.message);
        return false;
    }
};

const resumeAllBots = async () => {
    try {
        const bots = await BotModel.find({ status: 'running' });
        bots.forEach(b => spawnBot(b));
        console.log(`[Telegram Engine] Resumed ${bots.length} active bots.`);
    } catch (e) {
        console.error('[Telegram Engine] Failed to resume bots:', e.message);
    }
};

// @desc    Start/Build a new Telegram Bot
// @route   POST /api/telegram/build-bot
// @access  Private (API Key needed)
const startBot = async (req, res) => {
    const { botToken, systemPrompt } = req.body;

    if (!botToken) {
        return res.status(400).json({ success: false, error: 'Telegram botToken is required' });
    }

    try {
        const user = await User.findById(req.user.id);
        if (user.credits < 20) {
            return res.status(402).json({ success: false, error: 'Insufficient credits. Starting a new bot engine costs 20 credits.' });
        }
        
        let botConfig = await BotModel.findOne({ botToken });
        if (!botConfig) {
            botConfig = new BotModel({
                user: req.user.id,
                botToken,
                systemPrompt: systemPrompt || 'Siz foydali AI yordamchisiz.',
                status: 'running'
            });
            user.credits -= 20;
            await user.save();
        } else {
            if(botConfig.user.toString() !== req.user.id.toString()) {
                return res.status(403).json({ success: false, error: 'Bot token already registered to another user' });
            }
            // Update existing bot's prompt
            botConfig.systemPrompt = systemPrompt || botConfig.systemPrompt;
            botConfig.status = 'running';
        }

        await botConfig.save();

        const success = spawnBot(botConfig);
        if (!success) {
            return res.status(500).json({ success: false, error: 'Invalid token or Telegram server rejected connection' });
        }

        res.json({ 
            success: true, 
            message: 'Telegram AI Bot Engine is now RUNNING! It will deduct 1 credit per interaction automatically.' 
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = { startBot, resumeAllBots };
