const mongoose = require('mongoose');
const { Address } = require('./Address');

const propertySchema = new mongoose.Schema({
    name: { type: String, required: true },
    houseOwner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'HouseOwner',
        required: true,
    },
    energyConsultant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EnergyConsultant',
        required: false,
    },
    documents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Document',
            required: false,
            default: [],
        },
    ],
}).add({
    address: Address,
});

module.exports = mongoose.model('Property', propertySchema);
