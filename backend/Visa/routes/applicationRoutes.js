const express = require('express');
const router = express.Router();
const verifyToken = require('../../middlewares/verifyToken');
const { submitApplication, getAgentApplications} = require('../controllers/VisaApplicationController');
const { copyTravellerToApplicant, addVisaApplicant, deleteVisaApplicant, getVisaApplicants, getVisaTravellers } = require('../controllers/VisaApplicantController');

// Apply JWT authentication to all routes
router.use(verifyToken);

// Visa Application Routes
router.post('/api/applications/visa-travellers', submitApplication);
router.get('/api/visa/applications', getAgentApplications);
// router.put('/api/visa/applications/:applicationId', updateApplication);
// router.delete('/api/visa/applications/:applicationId', cancelApplication);

// Visa Applicant Routes
router.post('/api/visa/applicants/copy/:visaTravellerId', copyTravellerToApplicant);
router.post('/api/visa/applicants', addVisaApplicant);
router.delete('/api/visa/applicants/:id', deleteVisaApplicant);
router.get('/api/visa/applicants', getVisaApplicants);
router.get('/api/visa/travellers', getVisaTravellers);

module.exports = router;