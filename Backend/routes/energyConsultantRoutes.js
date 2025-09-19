const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fieldSize: 4 * 1024 * 1024 } });
const energyConsultantController = require('../controllers/energyConsultantController');

router.get('/', energyConsultantController.getEnergyConsultants);
router.get('/single', energyConsultantController.getEnergyConsultantById);
router.post('/', energyConsultantController.createEnergyConsultant);
router.delete('/:id', energyConsultantController.deleteEnergyConsultantById);
router.put(
    '/portrait',
    upload.single('picture'),
    energyConsultantController.updateEnergyConsultantPortrait,
);
router.put(
    '/profile',
    energyConsultantController.updateEnergyConsultantProfile,
);
router.post(
    '/checkout',
    energyConsultantController.initiateStripeCheckoutSession,
);
router.post(
    '/modify-payment-information',
    energyConsultantController.initiateStripePaymentModificationSession,
);
router.get(
    '/show-manage-payment',
    energyConsultantController.getManagePaymentVisibility,
);
router.get('/subscription', energyConsultantController.getSubscriptionModel);

module.exports = router;
