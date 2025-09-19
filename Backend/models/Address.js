const mongoose = require('mongoose');

exports.Address = new mongoose.Schema(
    {
        street: { type: String },
        city: { type: String },
        postCode: { type: String },
        country: { type: String },
        extraInfo: { type: String },
        latitude: { type: String },
        longitude: { type: String },
    },
    { _id: false },
);
