const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');

router.get('/', projectController.getAllProjects);
router.get('/property/:propertyId', projectController.getProjectsByProperty);
router.put('/:id', projectController.updateProject);
router.post('/', projectController.createProject);
router.get('/:id', projectController.getProjectById);
router.delete('/:id', projectController.deleteProject);

module.exports = router;
