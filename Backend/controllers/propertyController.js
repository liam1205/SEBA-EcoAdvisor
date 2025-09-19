const Property = require('../models/Property');
const HouseOwner = require('../models/HouseOwner');
const Project = require('../models/Project');
const Document = require('../models/Document');
const { subscriptionLimits } = require('../models/Subscription');

exports.getAllProperties = async (req, res) => {
    const idHouseOwner = req.query.idHouseOwner;

    try {
        if (idHouseOwner) {
            const houseOwner = await HouseOwner.findOne({
                _id: idHouseOwner,
                energyConsultant: req.user._id,
            });
            if (!houseOwner) {
                return res.status(404).json({ error: 'Unauthorized' });
            }
            const properties = await Property.find({
                houseOwner: idHouseOwner,
            });

            res.json(properties);
        }
        if (!idHouseOwner) {
            let houseOwners = await HouseOwner.find({
                energyConsultant: req.user._id,
            })
                .populate('properties')
                .select('properties');

            //only return the number of house owners that are allowed by the subscription model
            const numberOfAllowedHouseOwners =
                subscriptionLimits[req.user.subscription.subscriptionModel]
                    .maxHouseOwners;
            houseOwners = houseOwners
                .sort((a, b) => {
                    return b.toString().localeCompare(a.toString());
                })
                .slice(0, numberOfAllowedHouseOwners);
            if (!houseOwners) {
                return res.status(404).json({ error: 'Unauthorized' });
            }
            const properties = houseOwners.flatMap((owner) => owner.properties);

            res.json(properties);
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.getPropertyById = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);
        const houseOwner = await HouseOwner.findById(property.houseOwner);
        if (
            !property ||
            houseOwner.energyConsultant.toString() !== req.user._id.toString()
        ) {
            return res
                .status(404)
                .json({ error: 'Property not found or unauthorized' });
        }
        res.json(property);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.createProperty = async (req, res) => {
    let newProperty;
    const body = req.body;
    const idHouseOwner = body.houseOwner;
    try {
        if (!idHouseOwner) {
            return res.status(400).json({ error: 'HouseOwner ID required' });
        }
        const houseOwner = await HouseOwner.findOne({
            _id: idHouseOwner,
            energyConsultant: req.user._id,
        });
        if (!houseOwner) {
            return res.status(404).json({ error: 'Unauthorized' });
        }
        newProperty = new Property({
            ...body,
            energyConsultant: req.user._id,
        });
        await newProperty.save();
        await HouseOwner.findByIdAndUpdate(idHouseOwner, {
            $push: { properties: newProperty._id },
        });
        res.status(201).json(newProperty);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateProperty = async (req, res) => {
    const body = req.body;
    const id = req.params.id;
    try {
        let property = await Property.findOne({
            _id: id,
            energyConsultant: req.user._id,
        });

        if (!property) return res.status(404).json({ message: 'Not found' });

        const houseOwner = await HouseOwner.findById(property.houseOwner);
        if (
            !houseOwner ||
            houseOwner.energyConsultant.toString() !== req.user._id.toString()
        ) {
            return res
                .status(404)
                .json({ error: 'Property not found or unauthorized' });
        }
        property = await property.updateOne(body, { new: true });

        res.json(property);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.deletePropertyById = async (req, res) => {
    const id = req.params.id;
    try {
        const property = await Property.findOne({
            _id: id,
            energyConsultant: req.user._id,
        });

        if (!property) return res.status(404).json({ message: 'Not found' });

        const houseOwner = await HouseOwner.findById(property.houseOwner);
        if (
            !houseOwner ||
            houseOwner.energyConsultant.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        await HouseOwner.findByIdAndUpdate(property.houseOwner, {
            $pull: { properties: id },
        });

        await Document.deleteMany({ property: id });

        const projectsToDelete = await Project.find({ property: id });
        for (const project of projectsToDelete) {
            await Document.deleteMany({ project: project._id });
            await project.deleteOne();
        }
        await property.deleteOne();
        res.json({ message: 'Deleted' }).status(204);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
