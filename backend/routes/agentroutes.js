// const express = require('express');
// const router = express.Router();
// const {
//   registerAgent,
//   loginAgent,
//   verifyAgent,
//   getAllAgents,
//   getAgentById,
//   approveAgent,
//   rejectAgent,
//   updateProfile,
//   uploadProfileImage,
//   getAgentProfile,
// } = require('../controllers/AgentController');
// const verifyToken = require('../middlewares/verifyToken');
// const { addAgentAmount, getAgentAmount } = require('../controllers/AmountController');

// // Configure multer with memory storage

// // Log incoming requests for debugging
// router.use('/api', (req, res, next) => {
//   console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
//   console.log('Headers:', {
//     'content-type': req.headers['content-type'],
//     'content-length': req.headers['content-length'],
//   });
//   if (req.method === 'PUT' || req.method === 'POST') {
//     console.log('Body keys:', Object.keys(req.body));
//   }
//   next();
// });

// router.post('/register', registerAgent);
// router.post('/login', loginAgent);
// router.get('/verify', verifyToken, verifyAgent);
// router.get('/all', getAllAgents);
// router.get('/:id', getAgentById);
// router.put('/approve/:id', approveAgent);
// router.put('/reject/:id', rejectAgent);
// router.put('/api/profile', verifyToken, updateProfile);
// router.post('/api/upload-profile-image', verifyToken, uploadProfileImage);
// router.post('/amount', verifyToken, addAgentAmount);
// router.get('/amount/:agentId', verifyToken, getAgentAmount);
// router.get('/api/profile', verifyToken, getAgentProfile);
// module.exports = router;

const express = require('express');
const router = express.Router();
const {
  registerAgent,
  loginAgent,
  updateProfile,
  getAgentProfile,
} = require('../controllers/AgentController');
const verifyToken = require('../middlewares/verifyToken');
const { addAgentAmount, getAgentAmount } = require('../controllers/AmountController');

router.post('/register', registerAgent);
router.post('/login', loginAgent);
router.put('/profile/:agentId', verifyToken, updateProfile);
router.post('/amount', verifyToken, addAgentAmount);
router.get('/amount/:agentId', verifyToken, getAgentAmount);
router.get('/api/profile', verifyToken, getAgentProfile);

module.exports = router;