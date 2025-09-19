const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    content: {
        type: String,
        required: false,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    readAt: {
        type: Date,
        default: null,
    },
    isFile: {
        type: Boolean,
        default: false,
    },
    filename: {
        type: String,
        required: false,
    },
    filePublicId: {
        type: String,
        required: false,
        select: false,
    },
});

module.exports = mongoose.model('Message', messageSchema);
