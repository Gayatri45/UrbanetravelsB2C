const express = require('express');
const router = express.Router();
const cooperateController = require('../controllers/CooperateController');
const verifyToken = require('../middlewares/verifyToken');

router.post('/login', cooperateController.login);
router.get('/productions', cooperateController.getProductionsByCooperate);
router.get('/getUrbaneGST', cooperateController.getUrbaneGST);
router.get('/projectsByProductionId', verifyToken, cooperateController.getProjectsByProductionId);
router.get('/projects', verifyToken, cooperateController.getProjects);
router.post('/assignProject', verifyToken, cooperateController.assignProject);
router.post('/createProjects', verifyToken, cooperateController.createProjectByCooperate);
router.put('/projects/:id', verifyToken, cooperateController.updateProjectByCooperate);
router.delete('/projects/:id', cooperateController.deleteProject);
module.exports = router