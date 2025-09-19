const Document = require('../models/Document.js');
const HouseOwner = require('../models/HouseOwner.js');
const Project = require('../models/Project.js');
const Message = require('../models/Message.js');
const cloudinary = require('../util/cloudinary.js');
const fs = require('fs');
const Property = require('../models/Property.js');

exports.getAllDocuments = async (req, res) => {
    const houseOwnerId = req.query.houseOwnerId;
    const projectId = req.query.projectId;

    try {
        let docs = [];

        if (houseOwnerId) {
            const houseOwner = await HouseOwner.findById(houseOwnerId);
            if (
                !houseOwner ||
                houseOwner.energyConsultant.toString() !==
                    req.user._id.toString()
            ) {
                return res.status(401).send('Not authorized');
            }

            const [projects, properties] = await Promise.all([
                Project.find({ houseOwner: houseOwnerId }).populate(
                    'documents',
                ),
                Property.find({ houseOwner: houseOwnerId }).populate(
                    'documents',
                ),
            ]);

            const allDocs = [
                ...projects.flatMap((p) => p.documents),
                ...properties.flatMap((p) => p.documents),
            ];

            docs = Array.from(
                new Map(
                    allDocs.map((doc) => [doc._id.toString(), doc]),
                ).values(),
            );
        } else if (projectId) {
            const project = await Project.findById(projectId)
                .populate('documents')
                .populate('houseOwner');

            if (
                !project ||
                project.houseOwner.energyConsultant.toString() !==
                    req.user._id.toString()
            ) {
                return res.status(401).send('Not authorized');
            }
            docs = project.documents;
        } else {
            // return that either houseOwnerId or projectId is required
            return res
                .status(400)
                .send('Either houseOwnerId or projectId is required');
        }

        res.json(docs);
    } catch (err) {
        console.error('Error fetching documents:', err.message);
        res.status(500).send('Server error');
    }
};

exports.getDocumentsByProperty = async (req, res) => {
    try {
        const propertyId = req.params.propertyId;

        const property = await Property.findOne({
            _id: propertyId,
            energyConsultant: req.user._id,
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

exports.createDocument = async (req, res) => {
    let uploadedFilePath = null;
    try {
        const { originalname, mimetype, path } = req.file;
        const { projectId, propertyId } = req.body;
        uploadedFilePath = path;

        if (!projectId && !propertyId) {
            if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
                fs.unlinkSync(uploadedFilePath);
            }
            return res
                .status(400)
                .send('Either projectId or propertyId is required');
        }

        if (projectId && propertyId) {
            if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
                fs.unlinkSync(uploadedFilePath);
            }
            return res
                .status(400)
                .send('Only one of projectId or propertyId should be provided');
        }

        const isProject = !!projectId;
        const refModel = isProject ? Project : Property;
        const refId = isProject ? projectId : propertyId;

        const item = await refModel.findById(refId).lean();
        if (!item) {
            if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
                fs.unlinkSync(uploadedFilePath);
            }
            return res
                .status(404)
                .send(`${isProject ? 'Project' : 'Property'} not found`);
        }
        const houseOwner = await HouseOwner.findOne({
            _id: item.houseOwner,
            energyConsultant: req.user._id,
        });

        if (!houseOwner) {
            if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
                fs.unlinkSync(uploadedFilePath);
            }
            return res.status(401).send('Not authorized');
        }

        const result = await cloudinary.uploader.upload(path, {
            resource_type: 'raw',
            access_mode: 'public',
            public_id: `${originalname.replace(/\.[^/.]+$/, '')}_${refId}`,
        });

        const doc = await Document.create({
            name: originalname,
            fileType: mimetype.split('/')[1],
            url: result.secure_url,
            publicId: result.public_id,
            [isProject ? 'project' : 'property']: refId,
        });

        await refModel.findByIdAndUpdate(refId, {
            $push: { documents: doc._id },
        });

        if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
            fs.unlinkSync(uploadedFilePath);
        }
        res.status(201).json(doc);
    } catch (err) {
        if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
            try {
                fs.unlinkSync(uploadedFilePath);
            } catch (cleanupError) {
                console.error('Error cleaning up file:', cleanupError);
            }
        }
        res.status(500).json({ error: err.message });
    }
};

exports.deleteDocument = async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id).select(
            'publicId project property',
        );
        if (!doc) {
            return res.status(404).json({ message: 'Not found' });
        }
        if (doc.property) {
            // Document belongs to a property
            const property = await Property.findById(doc.property).select(
                'energyConsultant documents',
            );
            if (!property) {
                return res
                    .status(404)
                    .send('Property of the document not found');
            }

            if (!property.energyConsultant.equals(req.user._id)) {
                return res.status(401).send('Not authorized');
            }

            property.documents.pull(doc._id);
        } else if (doc.project) {
            // Document belongs to a project
            const project = await Project.findById(doc.project).populate(
                'houseOwner',
            );
            if (!project) {
                return res
                    .status(404)
                    .send('Project of the document not found');
            }

            if (!project.houseOwner.energyConsultant.equals(req.user._id)) {
                return res.status(401).send('Not authorized');
            }

            project.documents.pull(doc._id);
        } else {
            return res
                .status(404)
                .send('Document has no associated project or property');
        }

        await cloudinary.uploader.destroy(doc.publicId, {
            resource_type: 'raw',
        });

        const result = await Document.findByIdAndDelete(req.params.id);
        res.json({ message: 'Document deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.downloadDocument = async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id).select(
            'url name fileType publicId project property',
        );
        if (!doc) return res.status(404).send('Not found');

        if (doc.project) {
            // Document belongs to a project
            const project = await Project.findById(doc.project).populate(
                'houseOwner',
            );
            if (!project) {
                return res
                    .status(404)
                    .send('Project of the document not found');
            }

            if (!project.houseOwner.energyConsultant.equals(req.user._id)) {
                return res.status(401).send('Not authorized');
            }
        } else if (doc.property) {
            // Document belongs to a property
            const property = await Property.findById(doc.property).select(
                'energyConsultant',
            );
            if (!property) {
                return res
                    .status(404)
                    .send('Property of the document not found');
            }

            if (!property.energyConsultant.equals(req.user._id)) {
                return res.status(401).send('Not authorized');
            }
        } else {
            return res
                .status(404)
                .send('Document has no associated project or property');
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
        res.status(500).json({ error: 'Server error' });
    }
};

exports.createDocumentFromMessage = async (req, res) => {
    try {
        const { houseownerId, projectId, propertyId, messageId } = req.body;

        if (!projectId && !propertyId) {
            return res
                .status(400)
                .send('Either projectId or propertyId is required');
        }

        if (projectId && propertyId) {
            return res
                .status(400)
                .send('Only one of projectId or propertyId should be provided');
        }

        const isProject = !!projectId;
        const refModel = isProject ? Project : Property;
        const refId = isProject ? projectId : propertyId;

        try {
            const message = await Message.findById(messageId).select(
                '+filePublicId',
            );
            if (!message) {
                return res.status(404).send('Message not found');
            }

            if (!message.isFile || !message.filePublicId) {
                return res
                    .status(400)
                    .json({ error: 'Message does not contain a file' });
            }

            //message does not belong to houseowner and energy consultant
            if (
                !(
                    (message.sender.equals(houseownerId) &&
                        message.receiver.equals(req.user._id)) ||
                    (message.receiver.equals(houseownerId) &&
                        message.sender.equals(req.user._id))
                )
            ) {
                return res
                    .status(403)
                    .send(
                        'Not authorized to create document from this message',
                    );
            }

            const referenceObject = await refModel.find({
                _id: refId,
                houseOwner: houseownerId,
                energyConsultant: req.user._id,
            });
            if (!referenceObject) {
                return res
                    .status(400)
                    .send((isProject ? 'Project' : 'Property') + ' not found');
            }

            const fileExtension = message.filename
                ? message.filename.split('.').pop()
                : '';

            const url = cloudinary.url(message.filePublicId, {
                secure: true,
                resource_type: 'raw',
                access_mode: 'public',
            });

            const document = await Document.create({
                name: message.filename,
                fileType: fileExtension,
                url: url,
                publicId: message.filePublicId,
                [isProject ? 'project' : 'property']: refId,
            });

            await refModel.findByIdAndUpdate(refId, {
                $push: { documents: document._id },
            });

            res.status(201).json(document);
        } catch (err) {
            console.error('Error creating document from message:', err);
            res.status(500).send('Server error');
        }
    } catch {
        return res.status(400).send('Invalid request data');
    }
};
