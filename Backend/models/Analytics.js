const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
    houseOwners: {
        created: [
            {
                date: { type: Date },
                houseOwnerId: { type: String },
            },
            { _id: false },
        ],
        deleted: [
            {
                date: { type: Date },
                houseOwnerId: { type: String },
            },
            { _id: false },
        ],
        maximum: { type: Number, default: 2 },
    },
    messages: {
        contacted: [
            {
                date: { type: Date },
                houseOwnerId: { type: String },
            },
            { _id: false },
        ],
        unread: [
            {
                date: { type: Date },
                houseOwnerId: { type: String },
            },
            { _id: false },
        ],
    },
    leads: {
        created: [
            {
                date: { type: Date },
            },
            { _id: false },
        ],
        maximum: { type: Number, default: 2 },
    },
});

module.exports = mongoose.model('Analytics', analyticsSchema);
