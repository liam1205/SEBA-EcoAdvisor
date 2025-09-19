const mongoose = require('mongoose');
const { Address } = require('./Address');

// subdocuments, no separate collections
const PVArea = new mongoose.Schema(
    {
        peakPowerKW: { type: Number, required: true },
        orientation: { type: Number, required: true },
        inclination: { type: Number, required: true },
    },
    { _id: false },
);

const PVStorage = new mongoose.Schema(
    {
        capacityKWh: { type: Number, required: true },
    },
    { _id: false },
);

const PhotovoltaikConfiguration = new mongoose.Schema(
    {
        areas: { type: [PVArea], required: true },
        storage: { type: PVStorage, required: false },
    },
    { _id: false },
);

const BalconySolarConfiguration = new mongoose.Schema(
    {
        area: { type: PVArea, required: true },
        storage: { type: PVStorage, required: false },
    },
    { _id: false },
);

const HotWaterTank = new mongoose.Schema(
    {
        capacityKWh: { type: Number, required: true },
    },
    { _id: false },
);

const HeatPumpConfiguration = new mongoose.Schema(
    {
        powerKW: { type: Number, required: true },
        heatPumpModel: { type: String, required: true },
        heatPumpUsage: { type: [String], required: true }, // E.g. ["Heating", "Drinking Water"]
        hotWaterTank: { type: HotWaterTank, required: false },
    },
    { _id: false },
);

// main document
const projectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    houseOwner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'HouseOwner',
        required: true,
    },
    property: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: true,
    },
    energyConsultant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EnergyConsultant',
        required: false,
    },
    projectType: {
        type: String,
        enum: [
            'Photovoltaik',
            'Balcony Solar',
            'Heatpump',
            'Individual (Notes and Documents)',
        ],
        required: true,
    },
    individualNote: {
        type: String,
        required: false,
    },
    photovoltaikConfiguration: {
        type: PhotovoltaikConfiguration,
        required: false,
    },
    balconySolarConfiguration: {
        type: BalconySolarConfiguration,
        required: false,
    },
    heatPumpConfiguration: {
        type: HeatPumpConfiguration,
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

module.exports = mongoose.model('Project', projectSchema);
