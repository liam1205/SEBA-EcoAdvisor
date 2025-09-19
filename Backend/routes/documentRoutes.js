const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload.js');
const documentController = require('../controllers/documentController');

router.get('/', documentController.getAllDocuments);
router.get('/property/:propertyId', documentController.getDocumentsByProperty);
router.post('/', upload.single('file'), documentController.createDocument);
router.delete('/:id', documentController.deleteDocument);
router.get('/download/:id', documentController.downloadDocument);
router.post('/from-message', documentController.createDocumentFromMessage);

module.exports = router;
