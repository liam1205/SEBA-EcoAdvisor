const EnergyConsultant = require('../models/EnergyConsultant');
const Analytics = require('../models/Analytics');

// HouseOwners: Add and Delete
exports.addHouseOwnerToAnalytics = async (consultantId, houseOwnerID) => {
    try {
        const consultant = await EnergyConsultant.findById(consultantId).select(
            'analytics',
        );
        if (!consultant) {
            res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            res.status(404).json({ error: 'Consultant analytics not found' });
        }
        const analyticsId = consultant.analytics._id;
        await Analytics.findByIdAndUpdate(
            analyticsId,
            {
                $push: {
                    'houseOwners.created': {
                        date: new Date(),
                        houseOwnerId: houseOwnerID,
                    },
                },
            },
            { new: true },
        );
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
exports.deleteHouseOwnerFromAnalytics = async (consultantId, houseOwnerID) => {
    try {
        const consultant = await EnergyConsultant.findById(consultantId).select(
            'analytics',
        );
        if (!consultant) {
            res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            res.status(404).json({ error: 'Consultant analytics not found' });
        }
        const analyticsId = consultant.analytics._id;
        await Analytics.findByIdAndUpdate(
            analyticsId,
            {
                $push: {
                    'houseOwners.deleted': {
                        date: new Date(),
                        houseOwnerId: houseOwnerID,
                    },
                },
            },
            { new: true },
        );
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateMaxHouseOwners = async (consultantId, newHouseOwnersMax) => {
    try {
        const consultant = await EnergyConsultant.findById(consultantId).select(
            'analytics',
        );
        if (!consultant) {
            res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            res.status(404).json({ error: 'Consultant analytics not found' });
        }
        const analyticsId = consultant.analytics._id;
        await Analytics.findByIdAndUpdate(analyticsId, {
            $set: {
                'houseOwners.maximum': newHouseOwnersMax, // Update nested field
            },
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Leads: Add and Delete
exports.addLeadToAnalytics = async (consultantId) => {
    try {
        const consultant = await EnergyConsultant.findById(consultantId).select(
            'analytics',
        );
        if (!consultant) {
            res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            res.status(404).json({ error: 'Consultant analytics not found' });
        }
        const analyticsId = consultant.analytics._id;
        const analytics = await Analytics.findByIdAndUpdate(
            analyticsId,
            {
                $push: {
                    'leads.created': {
                        date: new Date(),
                    },
                },
            },
            { new: true },
        );
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateMaxLeads = async (consultantId, newLeadMax) => {
    try {
        const consultant = await EnergyConsultant.findById(consultantId).select(
            'analytics',
        );
        if (!consultant) {
            res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            res.status(404).json({ error: 'Consultant analytics not found' });
        }
        const analyticsId = consultant.analytics._id;
        await Analytics.findByIdAndUpdate(analyticsId, {
            $set: {
                'leads.maximum': newLeadMax, // Update nested field
            },
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Messages: Add and Read
exports.addMessageFromHouseOwner = async (consultantId, houseOwnerID) => {
    try {
        const consultant = await EnergyConsultant.findById(consultantId).select(
            'analytics',
        );
        if (!consultant) {
            res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            res.status(404).json({ error: 'Consultant analytics not found' });
        }
        const analyticsId = consultant.analytics._id;

        const unreadAlreadyExist = await Analytics.findOne({
            _id: analyticsId,
            'messages.unread.houseOwnerId': houseOwnerID,
        });

        if (!unreadAlreadyExist) {
            await Analytics.findByIdAndUpdate(analyticsId, {
                $push: {
                    'messages.unread': {
                        date: new Date(),
                        houseOwnerId: houseOwnerID,
                    },
                },
            });
        }

        const contactedAlreadyExist = await Analytics.findOne({
            _id: analyticsId,
            'messages.contacted.houseOwnerId': houseOwnerID,
        });

        if (!contactedAlreadyExist) {
            await Analytics.findByIdAndUpdate(analyticsId, {
                $push: {
                    'messages.contacted': {
                        date: new Date(),
                        houseOwnerId: houseOwnerID,
                    },
                },
            });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.readMessageFromHouseOwner = async (consultantId, houseOwnerID) => {
    try {
        const consultant = await EnergyConsultant.findById(consultantId).select(
            'analytics',
        );
        if (!consultant) {
            res.status(404).json({ error: 'Consultant not found' });
        }
        if (!consultant.analytics) {
            res.status(404).json({ error: 'Consultant analytics not found' });
        }
        const analyticsId = consultant.analytics._id;
        await Analytics.findByIdAndUpdate(
            analyticsId,
            {
                $pull: {
                    'messages.unread': {
                        houseOwnerId: houseOwnerID,
                    },
                },
            },
            { new: true },
        );
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
