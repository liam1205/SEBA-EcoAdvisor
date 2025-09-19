const express = require('express');
const router = express.Router();
const pdfController = require('../controllers/pdfController');
const authMiddleware = require('../middleware/authMiddleware');


router.get('/generatePdf', pdfController.generatePdf);
router.get('/checkProfile', pdfController.checkProfile);

module.exports = router;