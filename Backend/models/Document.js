const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    fileType: { type: String, enum: ['pdf', 'jpeg', 'png'], required: true },
    url: { type: String, required: true }, // Cloudinary URL
    publicId: { type: String, required: true, select: false }, // Cloudinary public ID
    uploadedAt: { type: Date, default: Date.now },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: false,
    },
    property: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        required: false,
    },
});

module.exports = mongoose.model('Document', documentSchema);
