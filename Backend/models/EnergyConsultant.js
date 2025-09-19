const { Profile } = require('./EnergyConsultantProfile');
const { Subscription } = require('./Subscription');
const User = require('./User');
const mongoose = require('mongoose');

const energyConsultantSchema = new mongoose.Schema({
    password: { type: String, required: true, select: false },
    houseOwner: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'HouseOwner',
            required: false,
        },
    ],
    email_validated: { type: Boolean, default: false },
    validationToken: { type: String, required: false },
    resetPasswordToken: { type: String, required: false },
    analytics: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Analytics',
    },
}).add({
    profile: Profile,
    subscription: Subscription,
    analytics: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Analytics',
    },
});

module.exports = User.discriminator('EnergyConsultant', energyConsultantSchema);
