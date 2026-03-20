const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    endpoint: {
        type: String,
        required: true
    },
    requestBody: {
        type: Object
    },
    responseStatus: {
        type: Number
    },
    tokensUsed: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('Log', logSchema);
