const HouseOwner = require('../models/HouseOwner');
const Property = require('../models/Property');
const Project = require('../models/Project');
const Document = require('../models/Document');
const cloudinary = require('../util/cloudinary.js');
const Message = require('../models/Message');
const bcrypt = require('bcrypt');

exports.getMe = async (req, res) => {
    try {
        res.json(req.user);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyEnergyConsultant = async (req, res) => {
    try {
        const houseOwner = await HouseOwner.findById(req.user._id).populate(
            'energyConsultant',
            'email firstname lastname _id phone profile',
        );
        if (!houseOwner) return res.status(404).json({ message: 'Not found' });
        res.json(houseOwner.energyConsultant);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyProperties = async (req, res) => {
    try {
        const properties = await Property.find({ houseOwner: req.user._id });
        res.json(properties);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyProperty = async (req, res) => {
    try {
        const property = await Property.findById(req.params.propertyId);
        if (!property)
            return res.status(404).json({ message: 'Property not found' });

        if (!property.houseOwner.equals(req.user._id)) {
            return res.status(403).json({ message: 'Forbidden' });
        }
        res.json(property);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyProjects = async (req, res) => {
    try {
        const projects = await Project.find({ houseOwner: req.user._id });
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);
        if (!project) return res.status(404).json({ message: 'Project not found' });
        if (!project.houseOwner.equals(req.user._id)) {
            return res.status(403).json({ message: 'Forbidden' });
        }
        res.json(project);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyProjectsByProperty = async (req, res) => {
    try {
        const projects = await Project.find({
            houseOwner: req.user._id,
            property: req.params.propertyId,
        });
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyPropertyDocuments = async (req, res) => {
    try {
        const propertyId = req.params.propertyId;

        const property = await Property.findOne({
            _id: propertyId,
            houseOwner: req.user._id,
        }).populate('documents');

        if (!property) {
            return res
                .status(404)
                .json({ message: 'Property not found or unauthorized' });
        }

        res.json(property.documents);
    } catch (err) {
        console.error('Error fetching documents by property:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getMyMessages = async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user._id;

        // Validate input
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                error: 'Current password and new password are required',
            });
        }

        // Get house owner with password field
        const houseOwner = await HouseOwner.findById(userId).select(
            '+password',
        );
        if (!houseOwner) {
            return res.status(404).json({ error: 'Houseowner not found' });
        }

        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(
            currentPassword,
            houseOwner.password,
        );
        if (!isCurrentPasswordValid) {
            return res.status(400).json({
                error: 'Current password is incorrect',
            });
        }

        // Hash new password
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await HouseOwner.findByIdAndUpdate(userId, {
            password: hashedNewPassword,
        });

        res.status(200).json({
            message: 'Password changed successfully',
        });
    } catch (err) {
        console.error('Error changing password:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.downloadMyDocument = async (req, res) => {
    try {
        const doc = await Document.findById(req.params.documentId).select(
            'url name fileType publicId project property',
        );
        if (!doc) return res.status(404).send('Document not found');

        let isAuthorized = false;

        // Check if document belongs to project or property owned by the house owner
        if (doc.project) {
            const project = await Project.findOne({
                _id: doc.project,
                houseOwner: req.user._id,
            });
            isAuthorized = !!project;
        } else if (doc.property) {
            const property = await Property.findOne({
                _id: doc.property,
                houseOwner: req.user._id,
            });
            isAuthorized = !!property;
        }

        if (!isAuthorized) {
            return res.status(403).send('Not authorized to access this document');
        }

        const publicId = doc.publicId;

        const signedUrl = cloudinary.url(publicId, {
            sign_url: true,
            expires_at: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes expiry
            resource_type: 'raw',
        });

        res.json({ url: signedUrl, name: doc.name, fileType: doc.fileType });
    } catch (err) {
        console.error('Error downloading document:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.downloadMyDocument = async (req, res) => {
    try {
        const doc = await Document.findById(req.params.documentId).select(
            'url name fileType publicId project property',
        );
        if (!doc) return res.status(404).send('Document not found');

        let isAuthorized = false;

        // Check if document belongs to project or property owned by the house owner
        if (doc.project) {
            const project = await Project.findOne({
                _id: doc.project,
                houseOwner: req.user._id,
            });
            isAuthorized = !!project;
        } else if (doc.property) {
            const property = await Property.findOne({
                _id: doc.property,
                houseOwner: req.user._id,
            });
            isAuthorized = !!property;
        }

        if (!isAuthorized) {
            return res.status(403).send('Not authorized to access this document');
        }

        const publicId = doc.publicId;

        const signedUrl = cloudinary.url(publicId, {
            sign_url: true,
            expires_at: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes expiry
            resource_type: 'raw',
        });

        res.json({ url: signedUrl, name: doc.name, fileType: doc.fileType });
    } catch (err) {
        console.error('Error downloading document:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.getMyProjectDocuments = async (req, res) => {
    try {
        const projectId = req.params.projectId;

        const project = await Project.findOne({
            _id: projectId,
            houseOwner: req.user._id,
        }).populate('documents');

        if (!project) {
            return res
                .status(404)
                .json({ message: 'Project not found or unauthorized' });
        }

        res.json(project.documents);
    } catch (err) {
        console.error('Error fetching documents by property:', err);
        res.status(500).json({ error: 'Server error' });
    }
};