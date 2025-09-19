const Project = require('../models/Project');
const Property = require('../models/Property');
const HouseOwner = require('../models/HouseOwner');
const Document = require('../models/Document');

exports.getAllProjects = async (req, res) => {
    const idHouseOwner = req.query.idHouseOwner;
    try {
        const houseOwner = await HouseOwner.findOne({
            _id: idHouseOwner,
            energyConsultant: req.user._id,
        });
        if (!houseOwner) {
            return res.status(401).send('Not authorized');
        }
        if (!idHouseOwner)
            return res.status(400).json({ error: 'HouseOwner ID required' });
        const projects = await Project.find({ houseOwner: idHouseOwner });
        res.json(projects);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (
            !project ||
            project.energyConsultant.toString() !== req.user._id.toString()
        ) {
            return res
                .status(404)
                .json({ error: 'Project not found or unauthorized' });
        }
        res.json(project);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.getProjectsByProperty = async (req, res) => {
    const propertyId = req.params.propertyId;
    try {
        const property = await Property.findOne({
            _id: propertyId,
            energyConsultant: req.user._id,
        });
        if (!property) {
            return res.status(401).send('Not authorized');
        }
        const projects = await Project.find({
            property: propertyId,
        });
        res.json(projects);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.createProject = async (req, res) => {
    let newProject;
    const body = req.body;
    const idProperty = body.property;
    try {
        const property = await Property.findOne({
            _id: idProperty,
            energyConsultant: req.user._id,
        });
        if (!property) {
            return res.status(401).send('Not authorized');
        }
        newProject = new Project({ ...body, energyConsultant: req.user._id });
        await newProject.save();
        await Property.findByIdAndUpdate(idProperty, {
            $push: { properties: newProject._id },
        });
        res.status(201).json(newProject);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.updateProject = async (req, res) => {
    const id = req.params.id;
    const body = req.body;
    try {
        const project = await Project.findOne({
            _id: id,
            energyConsultant: req.user._id,
        });
        if (!project) {
            return res.status(401).send('Not authorized');
        }
        const updated = await Project.findByIdAndUpdate(id, body, {
            new: true,
        });
        if (!updated)
            return res.status(404).json({ error: 'Project not found' });
        res.json(updated);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

exports.deleteProject = async (req, res) => {
    const id = req.params.id;

    try {
        const project = await Project.findOne({
            _id: id,
            energyConsultant: req.user._id,
        });
        if (!project) {
            return res.status(401).send('Not authorized');
        }

        if (project.documents && project.documents.length > 0) {
            await Document.deleteMany({ _id: { $in: project.documents } });
        }

        const deleted = await Project.findByIdAndDelete(id);
        if (!deleted)
            return res.status(404).json({ error: 'Project not found' });
        res.json({ message: 'Project deleted' }).status(204);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
