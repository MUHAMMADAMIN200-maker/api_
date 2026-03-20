const mongoose = require('mongoose');

const botSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    botToken: {
        type: String,
        required: true,
        unique: true
    },
    systemPrompt: {
        type: String,
        default: 'You are a helpful AI assistant.'
    },
    status: {
        type: String,
        enum: ['running', 'stopped'],
        default: 'running'
    }
}, { timestamps: true });

module.exports = mongoose.model('Bot', botSchema);
