const HouseOwner = require('../models/HouseOwner');
const User = require('../models/User');
const EnergyConsultant = require('../models/EnergyConsultant');
const Message = require('../models/Message');
const { generateSecurePassword } = require('../services/passwordService');
const bcrypt = require('bcrypt');
const { transporter } = require('../services/emailService');
const { getHouseOwnerWelcomeEmail } = require('../services/emailService');
const { isValidEmail } = require('../services/validationService');
const analyticsService = require('../services/analyticsService');
const Analytics = require('../models/Analytics');
const Property = require('../models/Property');
const Project = require('../models/Project');
const Document = require('../models/Document');

// Create new house owner
exports.createHouseOwner = async (req, res) => {
    try {
        const consultant = await EnergyConsultant.findById(req.user._id);
        if (!consultant) {
            return res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            return res
                .status(404)
                .json({ error: 'Consultant analytics not found' });
        }
        const analytics = await Analytics.findById(consultant.analytics);

        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.houseOwners) {
            return res
                .status(404)
                .json({ error: 'HouseOwner analytics not found' });
        }
        if (consultant.houseOwner.length >= analytics.houseOwners.maximum) {
            return res.status(403).json({
                error: 'The current subscription plan does not allow more house owners to be created.',
            });
        }
        const body = req.body;
        const idEnergyConsultant = req.user._id;

        if (body.email) {
            if (!isValidEmail(body.email)) {
                return res.status(400).json({
                    error: 'Please provide a valid email address',
                });
            }

            const existingUser = await User.findOne({
                email: body.email,
            });
            if (existingUser) {
                return res.status(400).json({
                    error: 'Email address is already in use',
                });
            }
        }

        const newOwner = await new HouseOwner({
            ...body,
            energyConsultant: idEnergyConsultant,
        });

        const password = generateSecurePassword();
        const hashedPassword = await bcrypt.hash(password, 10);
        newOwner.password = hashedPassword;

        await newOwner.save();
        await EnergyConsultant.findByIdAndUpdate(idEnergyConsultant, {
            $push: { houseOwner: newOwner._id },
        });
        analyticsService.addHouseOwnerToAnalytics(
            idEnergyConsultant,
            newOwner._id,
        );

        const emailTemplate = getHouseOwnerWelcomeEmail(
            newOwner.firstname + ' ' + newOwner.lastname,
            req.user.firstname + ' ' + req.user.lastname,
            newOwner.email,
            password,
            `${process.env.FRONTEND_URL}/houseowner-portal/login`,
        );

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: newOwner.email,
            ...emailTemplate,
        };
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error('Error sending email:', error);
                return res.status(500).json({
                    error: 'Error sending password email to houseowner',
                });
            }
            console.log('Email sent:', info.response);
            res.status(201).json({
                message:
                    'House owner created successfully and welcome email sent',
                houseOwner: {
                    ...newOwner.toObject(),
                    password: undefined,
                },
            });
        });

        res.status(201).json(newOwner);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// Get all house owners
exports.getAllHouseOwners = async (req, res) => {
    const energyConsultantId = req.user._id;
    try {
        const consultant = await EnergyConsultant.findById(req.user._id);
        if (!consultant) {
            return res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            return res
                .status(404)
                .json({ error: 'Consultant analytics not found' });
        }
        const analytics = await Analytics.findById(consultant.analytics);

        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.houseOwners) {
            return res
                .status(404)
                .json({ error: 'HouseOwner analytics not found' });
        }
        const max = analytics.houseOwners.maximum;
        const houseOwners = await HouseOwner.find({
            energyConsultant: energyConsultantId,
        })
            .sort({ _id: -1 })
            .limit(max);
        res.json(houseOwners);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get one house owner by ID
exports.getHouseOwnerById = async (req, res) => {
    const id = req.params.id;
    try {
        const owner = await HouseOwner.findById(id);
        if (!owner) {
            return res.status(404).json({ message: 'Not found' });
        }
        if (
            owner.energyConsultant &&
            owner.energyConsultant.toString() !== req.user._id.toString()
        ) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        res.json(owner);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get address of a specific house owner
exports.getAddressOfHouseOwnerById = async (req, res) => {
    const id = req.params.id;
    try {
        const houseOwner = await HouseOwner.findById(id).select(
            'address energyConsultant',
        );
        if (
            houseOwner.energyConsultant.toString() !== req.user._id.toString()
        ) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        if (!houseOwner)
            return res.status(404).json({ error: 'House owner not found' });

        res.status(200).json(houseOwner.address);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Update house owner
exports.updateHouseOwner = async (req, res) => {
    const body = req.body;
    const id = req.params.id;
    const owner = await HouseOwner.findById(id);

    if (
        !owner ||
        owner.energyConsultant.toString() !== req.user._id.toString()
    ) {
        return res.status(401).json({ message: 'Not authorized' });
    }

    try {
        const updated = await HouseOwner.findByIdAndUpdate(id, body, {
            new: true,
        });
        if (!updated) return res.status(404).json({ message: 'Not found' });
        res.json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// Delete house owner
exports.deleteHouseOwner = async (req, res) => {
    const id = req.params.id;
    try {
        const owner = await HouseOwner.findById(id);

        if (owner.energyConsultant.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const deleted = await HouseOwner.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: 'Not found' });
        await analyticsService.deleteHouseOwnerFromAnalytics(req.user._id, id);
        await EnergyConsultant.findByIdAndUpdate(req.user._id, {
            $pull: { houseOwner: id },
        });
        await Message.deleteMany({ $or: [{ sender: id }, { receiver: id }] });
        const propertiesToDelete = await Property.find({ houseOwner: id });
        const projectsToDelete = await Project.find({ houseOwner: id });
        for (const property of propertiesToDelete) {
            await Document.deleteMany({ property: property._id });
            await property.deleteOne();
        }
        for (const project of projectsToDelete) {
            await Document.deleteMany({ project: project._id });
            await project.deleteOne();
        }

        res.status(204).json({ message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Count all House Owners of a consultant
exports.countHouseOwners = async (req, res) => {
    const idEnergyConsultant = req.query.idEnergyConsultant;
    try {
        const count = await HouseOwner.countDocuments({
            energyConsultant: idEnergyConsultant,
        });

        res.json({ totalCustomers: count });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

// Count active House Owners of a consultant
exports.countActiveHouseOwners = async (req, res) => {
    const idEnergyConsultant = req.query.idEnergyConsultant;
    try {
        const count = await HouseOwner.countDocuments({
            energyConsultant: idEnergyConsultant,
            status: 'active',
        });
        res.json({ activeCustomers: count });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};
