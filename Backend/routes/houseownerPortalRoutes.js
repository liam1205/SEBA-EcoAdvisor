const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const houseownerPortalController = require('../controllers/houseownerPortalController');

router.get('/me', houseownerPortalController.getMe);

router.get(
    '/me/energyConsultant',
    houseownerPortalController.getMyEnergyConsultant,
);

router.get('/me/properties', houseownerPortalController.getMyProperties);

router.get(
    '/me/properties/:propertyId',
    houseownerPortalController.getMyProperty,
);

router.get(
    '/me/properties/:propertyId/projects',
    houseownerPortalController.getMyProjectsByProperty,
);

router.get(
    '/me/properties/:propertyId/documents',
    houseownerPortalController.getMyPropertyDocuments,
);

router.get(
    '/me/projects/:projectId',
    houseownerPortalController.getMyProject,
);

router.get(
    '/me/projects/:projectId/documents',
    houseownerPortalController.getMyProjectDocuments,
);

router.get(
    '/me/projects/:projectId/documents',
    houseownerPortalController.getMyProjectDocuments,
);

router.get(
    '/me/projects/:projectId',
    houseownerPortalController.getMyProject,
);

router.get(
    '/me/documents/:documentId/download',
    houseownerPortalController.downloadMyDocument,
);

router.get('/me/projects', houseownerPortalController.getMyProjects);

router.get('/me/messages', houseownerPortalController.getMyMessages);

router.put('/me/password', houseownerPortalController.changePassword);

module.exports = router;
