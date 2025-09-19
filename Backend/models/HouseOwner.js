const User = require('./User');
const mongoose = require('mongoose');

const houseOwnerSchema = new mongoose.Schema({
    password: { type: String, select: false },
    status: { type: String },
    energyConsultant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EnergyConsultant',
    },
    properties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
    resetPasswordToken: { type: String, required: false },
});

module.exports = User.discriminator('HouseOwner', houseOwnerSchema);
