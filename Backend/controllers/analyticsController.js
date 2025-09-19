const EnergyConsultant = require('../models/EnergyConsultant');
const HouseOwner = require('../models/HouseOwner');
const Analytics = require('../models/Analytics');

// Customers Analytics
// done
exports.getActiveHouseOwners = async (req, res) => {
    try {
        const consultant = await EnergyConsultant.findById(
            req.user._id,
        ).populate('analytics');
        if (!consultant) {
            return res.status(404).json({ error: 'Consultant not found' });
        }

        if (!consultant.analytics) {
            return res
                .status(404)
                .json({ error: 'Consultant analytics not found' });
        }
        const houseOwnersActive = await HouseOwner.find({
            energyConsultant: consultant._id,
            status: 'active',
        });
        res.status(200).json(houseOwnersActive ? houseOwnersActive.length : 0);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
// done
exports.getInactiveHouseOwners = async (req, res) => {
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
        const houseOwnersInactive = await HouseOwner.find({
            energyConsultant: consultant._id,
            status: 'inactive',
        });
        res.status(200).json(
            houseOwnersInactive ? houseOwnersInactive.length : 0,
        );
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
exports.getTotalHouseOwners = async (req, res) => {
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
        const houseOwners = await HouseOwner.find({
            energyConsultant: consultant._id,
        });

        res.status(200).json(
            houseOwners && houseOwners.length > 0 ? houseOwners.length : 0,
        );
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
exports.getMaximumHouseOwners = async (req, res) => {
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
        res.status(200).json(analytics.houseOwners.maximum);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
exports.getAddedHouseOwnersThisMonth = async (req, res) => {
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

        const analytics = await Analytics.findById(
            consultant.analytics,
        ).populate('houseOwners');
        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.houseOwners) {
            return res
                .status(404)
                .json({ error: 'HouseOwner analytics not found' });
        }

        const now = new Date();
        const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const houseOwnersThisMonth = analytics.houseOwners.created.filter(
            (item) => {
                const date = new Date(item.date);
                return date >= firstOfMonth && date <= now;
            },
        );

        const countMap = new Map();
        houseOwnersThisMonth.forEach((entry) => {
            const dateKey = entry.date.toISOString().split('T')[0];
            countMap.set(dateKey, (countMap.get(dateKey) || 0) + 1);
        });
        const response = Array.from(countMap.entries()).map(
            ([date, amount]) => ({
                date: new Date(date),
                amount,
            }),
        );
        res.status(200).json(response);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Message Analytics
exports.getUnreadMessages = async (req, res) => {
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
        const analytics = await Analytics.findById(
            consultant.analytics,
        ).populate('messages');
        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.messages) {
            return res
                .status(404)
                .json({ error: 'Message analytics not found' });
        }
        const unread = analytics.messages.unread;
        res.status(200).json(unread.length);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
exports.getReadMessages = async (req, res) => {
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
        const analytics = await Analytics.findById(
            consultant.analytics,
        ).populate('messages');
        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.messages) {
            return res
                .status(404)
                .json({ error: 'Message analytics not found' });
        }
        const unread = analytics.messages.unread;
        const contacted = analytics.messages.contacted;
        res.status(200).json(contacted.length - unread.length);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
exports.getUncontactedCustomers = async (req, res) => {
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
        const analytics = await Analytics.findById(
            consultant.analytics,
        ).populate('messages');
        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.messages) {
            return res
                .status(404)
                .json({ error: 'Message analytics not found' });
        }
        const contacted = analytics.messages.contacted;
        res.status(200).send(contacted);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
exports.getContactsThisMonth = async (req, res) => {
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
        const analytics = await Analytics.findById(
            consultant.analytics,
        ).populate('messages');
        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.messages) {
            return res
                .status(404)
                .json({ error: 'Message analytics not found' });
        }
        const now = new Date();
        const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const messagesThisMonth = analytics.messages.contacted.filter(
            (item) => {
                const date = new Date(item.date);
                return date >= firstOfMonth && date <= now;
            },
        );

        const countMap = new Map();
        messagesThisMonth.forEach((entry) => {
            const dateKey = entry.date.toISOString().split('T')[0];
            countMap.set(dateKey, (countMap.get(dateKey) || 0) + 1);
        });
        const response = Array.from(countMap.entries()).map(
            ([date, amount]) => ({
                date: new Date(date),
                amount,
            }),
        );
        res.status(200).json(response);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Leads Analytics
exports.getLeadsThisMonth = async (req, res) => {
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
        const analytics = await Analytics.findById(
            consultant.analytics,
        ).populate('leads');
        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }
        if (!analytics.leads) {
            return res.status(404).json({ error: 'Lead analytics not found' });
        }
        const now = new Date();
        const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const leadsThisMonth = analytics.leads.created.filter((item) => {
            const date = new Date(item.date);
            return date >= firstOfMonth && date <= now;
        });
        const countMap = new Map();
        leadsThisMonth.forEach((entry) => {
            const dateKey = entry.date.toISOString().split('T')[0];
            countMap.set(dateKey, (countMap.get(dateKey) || 0) + 1);
        });
        const response = Array.from(countMap.entries()).map(
            ([date, amount]) => ({
                date: new Date(date),
                amount,
            }),
        );
        res.status(200).json(response);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.getTotalLeads = async (req, res) => {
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
        if (!analytics.leads) {
            return res
                .status(404)
                .json({ error: 'HouseOwner analytics not found' });
        }
        const now = new Date();
        const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const leadsThisMonth = analytics.leads.created.filter((item) => {
            const date = new Date(item.date);
            return date >= firstOfMonth && date <= now;
        });
        res.status(200).json(leadsThisMonth.length);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.getMaximumLeads = async (req, res) => {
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
        if (!analytics.leads) {
            return res
                .status(404)
                .json({ error: 'HouseOwner analytics not found' });
        }
        res.status(200).json(analytics.leads.maximum);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
