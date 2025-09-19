const mongoose = require('mongoose');

exports.Profile = new mongoose.Schema(
    {
        picture: {
            data: { type: Buffer },
            contentType: { type: String },
        },
        motivation: { type: String, required: false },
        specialization: { type: String, required: false },
        activeArea: { type: String, required: false },
        email: { type: String, required: false },
        phone: { type: String, required: false },
    },
    { _id: false },
);
