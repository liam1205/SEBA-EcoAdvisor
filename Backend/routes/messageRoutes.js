const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const Role = require('../models/Role');

router.get(
    '/by-houseowner/:houseOwnerId',
    authMiddleware.checkRole(Role.ENERGY_CONSULTANT),
    messageController.getMessagesByHouseOwner,
);

router.post(
    '/to/:receiverId',
    authMiddleware.checkAuthentication,
    upload.single('file'),
    messageController.sendMessage,
);

router.get(
    '/:messageId/file',
    authMiddleware.checkAuthentication,
    messageController.getFileUrl,
);

router.patch(
    '/:messageId/read-status',
    authMiddleware.checkAuthentication,
    messageController.updateReadStatusMessage,
);

router.patch(
    '/from/:senderId/read-status',
    authMiddleware.checkAuthentication,
    messageController.updateReadStatusBatch,
);

router.get(
    '/overview',
    authMiddleware.checkAuthentication,
    messageController.getChatOverviews,
);

module.exports = router;
