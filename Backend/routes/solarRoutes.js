const express = require('express');
const router = express.Router();
const solarController = require('../controllers/solarController');

router.get('/fetchBuilding', solarController.fetchBuilding);

router.get('/apiKey', solarController.apiKey);

module.exports = router;