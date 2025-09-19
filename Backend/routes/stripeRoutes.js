const express = require('express');
const router = express.Router();
const EnergyConsultant = require('.././controllers/energyConsultantController');

router.post('/webhook', express.raw(), EnergyConsultant.stripeWebhook);

module.exports = router;
