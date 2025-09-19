const express = require('express');
const router = express.Router();
const houseOwnerController = require('../../controllers/houseOwnerController');
const authMiddleware = require('../../middleware/authMiddleware');


router.post('/', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.createHouseOwner);
router.get('/', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.getAllHouseOwners);
router.get('/count', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.countHouseOwners);
router.get('/countActive', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.countActiveHouseOwners);
router.get('/:id', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.getHouseOwnerById);
router.get('/address/:id', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.getAddressOfHouseOwnerById);
router.put('/:id', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.updateHouseOwner);
router.delete('/:id', authMiddleware.checkAuthentication, authMiddleware.checkRole('EnergyConsultant'), houseOwnerController.deleteHouseOwner);

module.exports = router;
