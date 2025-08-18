// const { AgentRegistrations, Agents } = require('../config/db');
// const { encryptPassword, decryptPassword } = require('../utils/Utils');
// const nodemailer = require('nodemailer');
// const jwt = require('jsonwebtoken');
// const crypto = require('crypto');
// const path = require('path');
// const fs = require('fs').promises;
// const multer = require('multer');
// const { generateRegistrationEmailTemplate, generateApprovalEmailTemplate, generateRejectionEmailTemplate } = require('../utils/AgentEmailTemplate');

// const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';
// const DEFAULT_LOGO = '/public/logo.png';

// // Configure Multer for file uploads
// const storage = multer.diskStorage({
//   destination: async (req, file, cb) => {
//     const uploadDir = path.join(__dirname, '..', 'upload');
//     try {
//       await fs.mkdir(uploadDir, { recursive: true });
//       cb(null, uploadDir);
//     } catch (err) {
//       cb(err);
//     }
//   },
//   filename: (req, file, cb) => {
//     const fileName = `logo-${req.agent.id}-${Date.now()}${path.extname(file.originalname)}`;
//     cb(null, fileName);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (['image/jpeg', 'image/png'].includes(file.mimetype)) {
//     cb(null, true);
//   } else {
//     cb(new Error('Only JPEG or PNG images are allowed'), false);
//   }
// };

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
// }).single('orgLogo');

// function generatePassword(length) {
//   const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
//   let result = '';
//   for (let i = 0; i < length; i++) {
//     result += chars.charAt(Math.floor(Math.random() * chars.length));
//   }
//   return result;
// }

// const registerAgent = async (req, res) => {
//   try {
//     upload(req, res, async (err) => {
//       if (err) {
//         console.error('RegisterAgent: Multer error:', err.message);
//         return res.status(400).json({ message: `Multer error: ${err.message}` });
//       }

//       const {
//         email,
//         orgName,
//         contactPersonName,
//         orgAddress,
//         phoneNo,
//         gst,
//         yearOfIncorporation,
//         description,
//         pincode,
//         state,
//         city,
//         fax,
//         country,
//         website_url,
//       } = req.body;

//       if (!AgentRegistrations) throw new Error('AgentRegistrations model is undefined');

//       const existingAgent = await AgentRegistrations.findOne({ where: { email } });
//       if (existingAgent) {
//         return res.status(400).json({ message: 'Agent with this email already exists' });
//       }

//       const agentUniqueKey = crypto.randomBytes(7).toString('hex');
//       const orgLogo = req.file ? `/upload/${req.file.filename}` : null;

//       const newAgent = await AgentRegistrations.create({
//         orgName,
//         orgAddress: orgAddress || null,
//         gst: gst || null,
//         yearOfIncorporation: yearOfIncorporation || null,
//         description: description || null,
//         contactPersonName,
//         email,
//         phoneNo: phoneNo || null,
//         agentUniqueKey,
//         orgLogo,
//         pincode: pincode || null,
//         state: state || null,
//         city: city || null,
//         fax: fax || null,
//         country: country || null,
//         website_url: website_url || null,
//         isApproved: false,
//         isLoginAvailable: 0,
//       });

//       const transporter = nodemailer.createTransport({
//         service: 'gmail',
//         auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
//       });

//       const htmlContent = generateRegistrationEmailTemplate({ contactPersonName, orgName });

//       await transporter.sendMail({
//         from: '"Urbane Travels" <demoid0077@gmail.com>',
//         to: email,
//         subject: 'Registration Confirmation - Urbane Travels',
//         html: htmlContent,
//       });

//       res.status(201).json({
//         message: 'Registration successful',
//         agent: {
//           id: newAgent.id,
//           orgName: newAgent.orgName,
//           email: newAgent.email,
//           contactPersonName: newAgent.contactPersonName,
//           agentUniqueKey: newAgent.agentUniqueKey,
//           orgLogo: newAgent.orgLogo,
//         },
//       });
//     });
//   } catch (error) {
//     console.error('Registration error:', error.message);
//     if (error.name === 'SequelizeValidationError') {
//       return res.status(400).json({ message: 'Validation error', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
//     }
//     if (error.name === 'SequelizeUniqueConstraintError') {
//       return res.status(400).json({ message: 'Unique constraint violation', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
//     }
//     res.status(500).json({ message: 'Server error during registration' });
//   }
// };

// const loginAgent = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ 
//         message: 'Email and password are required for login',
//         redirect: 'http://localhost:5283/login' 
//       });
//     }

//     if (!Agents) throw new Error('Agents model is undefined');

//     const agent = await Agents.findOne({ where: { email } });
//     if (!agent || !agent.isApproved || !agent.isLoginAvailable) {
//       return res.status(401).json({ 
//         message: 'Invalid credentials or account not approved',
//         redirect: 'http://localhost:5283/login' 
//       });
//     }

//     const decryptedPassword = decryptPassword(agent.password);
//     if (decryptedPassword !== password) {
//       return res.status(401).json({ 
//         message: 'Invalid password',
//         redirect: 'http://localhost:5283/login' 
//       });
//     }

//     const token = jwt.sign(
//       { agentId: agent.id, email: agent.email, agentUniqueKey: agent.agentUniqueKey },
//       JWT_SECRET,
//       { expiresIn: '1d' }
//     );

//     res.status(200).json({
//       message: 'Login successful',
//       token,
//       agent: {
//         id: agent.id,
//         username: agent.username,
//         email: agent.email,
//         orgName: agent.orgName,
//         contactPersonName: agent.contactPersonName,
//         agentUniqueKey: agent.agentUniqueKey,
//         orgLogo: agent.orgLogo,
//       },
//     });
//   } catch (error) {
//     console.error('Login error:', error.message);
//     res.status(500).json({ 
//       message: 'Server error during login',
//       redirect: 'http://localhost:5283/login' 
//     });
//   }
// };

// const verifyAgent = async (req, res) => {
//   try {
//     if (!req.agent) {
//       return res.status(401).json({ message: 'Authentication required' });
//     }

//     const agent = await Agents.findOne({ where: { id: req.agent.id } });
//     if (!agent) {
//       return res.status(404).json({ message: 'Agent not found' });
//     }

//     const agentUniqueKey = req.headers['x-agent-unique-key'];
//     if (agentUniqueKey && agentUniqueKey !== agent.agentUniqueKey) {
//       return res.status(403).json({ message: 'Invalid agent unique key' });
//     }

//     res.status(200).json({
//       message: 'Authenticated',
//       agent: {
//         id: agent.id,
//         username: agent.username,
//         email: agent.email,
//         orgName: agent.orgName,
//         contactPersonName: agent.contactPersonName,
//         agentUniqueKey: agent.agentUniqueKey,
//         orgLogo: agent.orgLogo,
//       },
//     });
//   } catch (error) {
//     console.error('Verification error:', error.message);
//     res.status(500).json({ message: 'Server error during verification' });
//   }
// };

// const getAllAgents = async (req, res) => {
//   try {
//     const agents = await AgentRegistrations.findAll({
//       attributes: ['id', 'orgName', 'contactPersonName', 'email', 'phoneNo', 'isApproved', 'orgLogo'],
//     });
//     res.status(200).json({
//       agents: agents.map(agent => ({
//         ...agent.dataValues,
//         orgLogo: agent.orgLogo,
//       })),
//     });
//   } catch (error) {
//     console.error('Error fetching agents:', error.message);
//     res.status(500).json({ message: 'Server error fetching agents' });
//   }
// };

// const getAgentById = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const agent = await AgentRegistrations.findByPk(id, {
//       attributes: [
//         'id',
//         'orgName',
//         'orgAddress',
//         'gst',
//         'yearOfIncorporation',
//         'description',
//         'contactPersonName',
//         'email',
//         'phoneNo',
//         'agentUniqueKey',
//         'isApproved',
//         'rejectionReason',
//         'orgLogo',
//         'pincode',
//         'state',
//         'city',
//         'fax',
//         'country',
//         'website_url',
//       ],
//     });
//     if (!agent) {
//       return res.status(404).json({ message: 'Agent not found' });
//     }
//     res.status(200).json({
//       ...agent.dataValues,
//       orgLogo: agent.orgLogo,
//     });
//   } catch (error) {
//     console.error('Error fetching agent:', error.message);
//     res.status(500).json({ message: 'Server error fetching agent' });
//   }
// };

// const approveAgent = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const agent = await AgentRegistrations.findByPk(id);
//     if (!agent) {
//       return res.status(404).json({ message: 'Agent not found' });
//     }

//     let username;
//     let isUnique = false;
//     while (!isUnique) {
//       const randomNumber = crypto.randomInt(1000, 9999);
//       username = `URBANE${randomNumber}`;
//       const existingAgentReg = await AgentRegistrations.findOne({ where: { username } });
//       const existingAgent = await Agents.findOne({ where: { username } });
//       if (!existingAgentReg && !existingAgent) {
//         isUnique = true;
//       }
//     }

//     const password = generatePassword(12);
//     const encryptedPassword = encryptPassword(password);

//     await agent.update({
//       username,
//       password: encryptedPassword,
//       isApproved: true,
//       isLoginAvailable: 1,
//       rejectionReason: null,
//       orgLogo: agent.orgLogo,
//     });

//     let agentInAgentDb = await Agents.findOne({ where: { email: agent.email } });
//     if (agentInAgentDb) {
//       await agentInAgentDb.update({
//         orgName: agent.orgName,
//         orgAddress: agent.orgAddress,
//         gst: agent.gst,
//         yearOfIncorporation: agent.yearOfIncorporation,
//         description: agent.description,
//         contactPersonName: agent.contactPersonName,
//         email: agent.email,
//         phoneNo: agent.phoneNo,
//         agentUniqueKey: agent.agentUniqueKey,
//         username,
//         password: encryptedPassword,
//         isApproved: true,
//         isLoginAvailable: 1,
//         rejectionReason: null,
//         orgLogo: agent.orgLogo,
//         pincode: agent.pincode,
//         state: agent.state,
//         city: agent.city,
//         fax: agent.fax,
//         country: agent.country,
//         website_url: agent.website_url,
//       });
//     } else {
//       agentInAgentDb = await Agents.create({
//         orgName: agent.orgName,
//         orgAddress: agent.orgAddress,
//         gst: agent.gst,
//         yearOfIncorporation: agent.yearOfIncorporation,
//         description: agent.description,
//         contactPersonName: agent.contactPersonName,
//         email: agent.email,
//         phoneNo: agent.phoneNo,
//         agentUniqueKey: agent.agentUniqueKey,
//         username,
//         password: encryptedPassword,
//         isApproved: true,
//         isLoginAvailable: 1,
//         rejectionReason: null,
//         orgLogo: agent.orgLogo,
//         pincode: agent.pincode,
//         state: agent.state,
//         city: agent.city,
//         fax: agent.fax,
//         country: agent.country,
//         website_url: agent.website_url,
//       });
//     }

//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
//     });

//     const htmlContent = generateApprovalEmailTemplate({
//       contactPersonName: agent.contactPersonName,
//       orgName: agent.orgName,
//       username,
//       password,
//     });

//     await transporter.sendMail({
//       from: '"Urbane Travels" <demoid0077@gmail.com>',
//       to: agent.email,
//       subject: 'Agent Approval - Urbane Travels',
//       html: htmlContent,
//     });

//     res.status(200).json({
//       message: 'Agent approved',
//       agent: {
//         ...agentInAgentDb.dataValues,
//         orgLogo: agentInAgentDb.orgLogo,
//       },
//     });
//   } catch (error) {
//     console.error('Approval error:', error.message);
//     res.status(500).json({ message: 'Server error during approval' });
//   }
// };

// const rejectAgent = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { rejectionReason } = req.body;

//     if (!rejectionReason || !rejectionReason.trim()) {
//       return res.status(400).json({ message: 'Rejection reason is required' });
//     }

//     const agent = await AgentRegistrations.findByPk(id);
//     if (!agent) {
//       return res.status(404).json({ message: 'Agent not found' });
//     }

//     await agent.update({
//       isApproved: false,
//       isLoginAvailable: 0,
//       rejectionReason,
//       orgLogo: agent.orgLogo,
//     });

//     const agentInAgentDb = await Agents.findOne({ where: { email: agent.email } });
//     if (agentInAgentDb) {
//       await agentInAgentDb.update({
//         isApproved: false,
//         isLoginAvailable: 0,
//         rejectionReason,
//         orgLogo: agent.orgLogo,
//       });
//     }

//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
//     });

//     const htmlContent = generateRejectionEmailTemplate({
//       contactPersonName: agent.contactPersonName,
//       orgName: agent.orgName,
//       rejectionReason,
//     });

//     await transporter.sendMail({
//       from: '"Urbane Travels" <demoid0077@gmail.com>',
//       to: agent.email,
//       subject: 'Agent Registration Rejected - Urbane Travels',
//       html: htmlContent,
//     });

//     res.status(200).json({
//       message: 'Agent rejected',
//       agent: {
//         ...agent.dataValues,
//         orgLogo: agent.orgLogo,
//       },
//     });
//   } catch (error) {
//     console.error('Rejection error:', error.message);
//     res.status(500).json({ message: 'Server error during rejection' });
//   }
// };

// const updateProfile = async (req, res) => {
//   try {
//     upload(req, res, async (err) => {
//       if (err) {
//         console.error('UpdateProfile: Multer error:', err.message);
//         return res.status(400).json({ message: `Multer error: ${err.message}` });
//       }

//       const { id } = req.agent;
//       const {
//         orgName,
//         orgAddress,
//         gst,
//         yearOfIncorporation,
//         description,
//         contactPersonName,
//         email,
//         phoneNo,
//         pincode,
//         state,
//         city,
//         fax,
//         country,
//         website_url,
//       } = req.body;

//       if (!id) {
//         return res.status(401).json({ message: 'Authentication required' });
//       }

//       const agentReg = await AgentRegistrations.findByPk(id);
//       if (!agentReg) {
//         return res.status(404).json({ message: 'Agent not found in AgentRegistrations' });
//       }

//       const agent = await Agents.findOne({ where: { id, agentUniqueKey: agentReg.agentUniqueKey } });
//       if (!agent) {
//         return res.status(404).json({ message: 'Agent not found in Agents' });
//       }

//       if (email && email !== agent.email) {
//         const existingAgentReg = await AgentRegistrations.findOne({ where: { email } });
//         const existingAgent = await Agents.findOne({ where: { email } });
//         if (existingAgentReg || existingAgent) {
//           return res.status(400).json({ message: 'Email already in use' });
//         }
//       }

//       let orgLogo = agent.orgLogo;
//       if (req.file) {
//         // Delete old logo if it exists and is not the default
//         if (agentReg.orgLogo && agentReg.orgLogo !== DEFAULT_LOGO) {
//           const oldLogoPath = path.join(__dirname, '..', agentReg.orgLogo);
//           try {
//             await fs.unlink(oldLogoPath);
//             console.log('UpdateProfile: Deleted old logo:', oldLogoPath);
//           } catch (err) {
//             console.warn('UpdateProfile: Error deleting old logo:', err.message);
//           }
//         }
//         orgLogo = `/upload/${req.file.filename}`;
//       }

//       const updateData = {
//         orgName: orgName || agent.orgName,
//         orgAddress: orgAddress !== undefined ? orgAddress : agent.orgAddress,
//         gst: gst !== undefined ? gst : agent.gst,
//         yearOfIncorporation: yearOfIncorporation !== undefined ? yearOfIncorporation : agent.yearOfIncorporation,
//         description: description !== undefined ? description : agent.description,
//         contactPersonName: contactPersonName || agent.contactPersonName,
//         email: email || agent.email,
//         phoneNo: phoneNo !== undefined ? phoneNo : agent.phoneNo,
//         pincode: pincode !== undefined ? pincode : agent.pincode,
//         state: state !== undefined ? state : agent.state,
//         city: city !== undefined ? city : agent.city,
//         fax: fax !== undefined ? fax : agent.fax,
//         country: country !== undefined ? country : agent.country,
//         website_url: website_url !== undefined ? website_url : agent.website_url,
//         orgLogo,
//       };

//       await agentReg.update(updateData);
//       await agent.update(updateData);

//       res.status(200).json({
//         message: 'Profile updated successfully',
//         agent: {
//           id: agent.id,
//           orgName: updateData.orgName,
//           orgAddress: updateData.orgAddress,
//           gst: updateData.gst,
//           yearOfIncorporation: updateData.yearOfIncorporation,
//           description: updateData.description,
//           contactPersonName: updateData.contactPersonName,
//           email: updateData.email,
//           phoneNo: updateData.phoneNo,
//           pincode: updateData.pincode,
//           state: updateData.state,
//           city: updateData.city,
//           fax: updateData.fax,
//           country: updateData.country,
//           website_url: updateData.website_url,
//           orgLogo: updateData.orgLogo,
//         },
//       });
//     });
//   } catch (error) {
//     console.error('Error updating profile:', error.message);
//     if (error.name === 'SequelizeValidationError') {
//       return res.status(400).json({ message: 'Validation error', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
//     }
//     if (error.name === 'SequelizeUniqueConstraintError') {
//       return res.status(400).json({ message: 'Unique constraint violation', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
//     }
//     res.status(500).json({ message: 'Server error during profile update' });
//   }
// };

// const uploadProfileImage = async (req, res) => {
//   try {
//     const { id } = req.agent;

//     if (!id) {
//       console.error('UploadProfileImage: No agent ID provided');
//       return res.status(401).json({ message: 'Authentication required' });
//     }

//     console.log('UploadProfileImage: Starting upload for agent ID:', id);
//     console.log('Upload request headers:', req.headers);

//     upload(req, res, async (err) => {
//       if (err) {
//         console.error('UploadProfileImage: Multer error:', err.message, err.stack);
//         return res.status(400).json({ message: `Multer error: ${err.message}` });
//       }

//       const orgLogoFile = req.file;
//       console.log('UploadProfileImage: Uploaded file:', orgLogoFile);

//       if (!orgLogoFile) {
//         console.error('UploadProfileImage: No image file provided');
//         return res.status(400).json({ message: 'No image file provided' });
//       }

//       const agentReg = await AgentRegistrations.findByPk(id);
//       if (!agentReg) {
//         console.error('UploadProfileImage: Agent not found in AgentRegistrations for ID:', id);
//         return res.status(404).json({ message: 'Agent not found in AgentRegistrations' });
//       }

//       let agent = await Agents.findOne({ where: { id, agentUniqueKey: agentReg.agentUniqueKey } });
//       if (!agent) {
//         console.warn('UploadProfileImage: Agent not found in Agents table, creating new record for ID:', id);
//         agent = await Agents.create({
//           id,
//           orgName: agentReg.orgName,
//           orgAddress: agentReg.orgAddress,
//           gst: agentReg.gst,
//           yearOfIncorporation: agentReg.yearOfIncorporation,
//           description: agentReg.description,
//           contactPersonName: agentReg.contactPersonName,
//           email: agentReg.email,
//           phoneNo: agentReg.phoneNo,
//           agentUniqueKey: agentReg.agentUniqueKey,
//           isApproved: agentReg.isApproved,
//           isLoginAvailable: agentReg.isLoginAvailable,
//           orgLogo: null,
//           pincode: agentReg.pincode,
//           state: agentReg.state,
//           city: agentReg.city,
//           fax: agentReg.fax,
//           country: agentReg.country,
//           website_url: agentReg.website_url,
//         });
//       }

//       // Delete old logo if it exists and is not the default
//       if (agentReg.orgLogo && agentReg.orgLogo !== DEFAULT_LOGO) {
//         const oldLogoPath = path.join(__dirname, '..', agentReg.orgLogo);
//         try {
//           await fs.unlink(oldLogoPath);
//           console.log('UploadProfileImage: Deleted old logo:', oldLogoPath);
//         } catch (err) {
//           console.warn('UploadProfileImage: Error deleting old logo:', err.message);
//         }
//       }

//       const orgLogo = `/upload/${orgLogoFile.filename}`;
//       console.log('UploadProfileImage: New orgLogo path:', orgLogo);

//       // Update both tables
//       try {
//         await agentReg.update({ orgLogo });
//         console.log('UploadProfileImage: Updated orgLogo in AgentRegistrations for ID:', id);
//         await agent.update({ orgLogo });
//         console.log('UploadProfileImage: Updated orgLogo in Agents for ID:', id);
//       } catch (updateError) {
//         console.error('UploadProfileImage: Error updating orgLogo in database:', updateError.message);
//         return res.status(500).json({ message: 'Failed to update orgLogo in database' });
//       }

//       // Verify updates
//       const updatedAgentReg = await AgentRegistrations.findByPk(id, { attributes: ['orgLogo'] });
//       const updatedAgent = await Agents.findByPk(id, { attributes: ['orgLogo'] });
//       console.log('UploadProfileImage: Verified orgLogo in AgentRegistrations:', updatedAgentReg.orgLogo);
//       console.log('UploadProfileImage: Verified orgLogo in Agents:', updatedAgent.orgLogo);

//       res.status(200).json({
//         message: 'Profile image uploaded successfully',
//         orgLogo,
//       });
//     });
//   } catch (error) {
//     console.error('UploadProfileImage: Error uploading profile image:', error.message, error.stack);
//     res.status(500).json({ message: `Server error during profile image upload: ${error.message}` });
//   }
// };

// const getAgentProfile = async (req, res) => {
//   try {
//     const { id } = req.agent;

//     if (!id) {
//       return res.status(401).json({ message: 'Authentication required' });
//     }

//     const agent = await Agents.findOne({
//       where: { id },
//       attributes: [
//         'id',
//         'orgName',
//         'orgAddress',
//         'gst',
//         'yearOfIncorporation',
//         'description',
//         'contactPersonName',
//         'email',
//         'phoneNo',
//         'username',
//         'agentUniqueKey',
//         'pincode',
//         'state',
//         'city',
//         'fax',
//         'country',
//         'website_url',
//         'orgLogo',
//       ],
//     });

//     if (!agent) {
//       return res.status(404).json({ message: 'Agent not found' });
//     }

//     const agentUniqueKey = req.headers['x-agent-unique-key'];
//     if (agentUniqueKey && agentUniqueKey !== agent.agentUniqueKey) {
//       return res.status(403).json({ message: 'Invalid agent unique key' });
//     }

//     console.log('getAgentProfile: Fetched orgLogo for agent ID:', id, 'orgLogo:', agent.orgLogo);

//     res.status(200).json({
//       message: 'Profile retrieved successfully',
//       agent: {
//         ...agent.dataValues,
//         orgLogo: agent.orgLogo,
//       },
//     });
//   } catch (error) {
//     console.error('Error fetching agent profile:', error.message);
//     res.status(500).json({ message: 'Server error fetching agent profile' });
//   }
// };

// module.exports = {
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
// };


const {  Agents } = require('../models/Agents');
const { AgentRegistrations } = require('../models/AgentRegistrations');
const { decryptPassword } = require('../utils/Utils');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs').promises;
const multer = require('multer');
const { generateRegistrationEmailTemplate } = require('../utils/AgentEmailTemplate');

const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';
const DEFAULT_LOGO = '/public/logo.png';

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'upload');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      console.log('Multer: Created upload directory:', uploadDir);
      cb(null, uploadDir);
    } catch (err) {
      console.error('Multer: Error creating upload directory:', err.message);
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    if (!req.user || !req.user.id) {
      return cb(new Error('User ID not found for file naming'));
    }
    const fileName = `logo-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`;
    console.log('Multer: Generated filename:', fileName);
    cb(null, fileName);
  },
});

const fileFilter = (req, file, cb) => {
  if (['image/jpeg', 'image/png'].includes(file.mimetype)) {
    console.log('Multer: File type accepted:', file.mimetype);
    cb(null, true);
  } else {
    console.error('Multer: Invalid file type:', file.mimetype);
    cb(new Error('Only JPEG or PNG images are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
}).single('orgLogo');

const registerAgent = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        console.error('RegisterAgent: Multer error:', err.message, err.stack);
        return res.status(400).json({ message: `Multer error: ${err.message}` });
      }

      const {
        email,
        orgName,
        contactPersonName,
        orgAddress,
        phoneNo,
        gst,
        yearOfIncorporation,
        description,
        pincode,
        state,
        city,
        fax,
        country,
        website_url,
      } = req.body;

      if (!AgentRegistrations) throw new Error('AgentRegistrations model is undefined');

      const existingAgent = await AgentRegistrations.findOne({ where: { email } });
      if (existingAgent) {
        return res.status(400).json({ message: 'Agent with this email already exists' });
      }

      const agentUniqueKey = crypto.randomBytes(7).toString('hex');
      const orgLogo = req.file ? `/upload/${req.file.filename}` : null;

      const newAgent = await AgentRegistrations.create({
        orgName,
        orgAddress: orgAddress || null,
        gst: gst || null,
        yearOfIncorporation: yearOfIncorporation || null,
        description: description || null,
        contactPersonName,
        email,
        phoneNo: phoneNo || null,
        agentUniqueKey,
        orgLogo,
        pincode: pincode || null,
        state: state || null,
        city: city || null,
        fax: fax || null,
        country: country || null,
        website_url: website_url || null,
        isApproved: false,
        isLoginAvailable: 0,
      });

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      });

      const htmlContent = generateRegistrationEmailTemplate({ contactPersonName, orgName });

      await transporter.sendMail({
        from: '"Urbane Travels" <demoid0077@gmail.com>',
        to: email,
        subject: 'Registration Confirmation - Urbane Travels',
        html: htmlContent,
      });

      res.status(201).json({
        message: 'Registration successful',
        agent: {
          id: newAgent.id,
          orgName: newAgent.orgName,
          email: newAgent.email,
          contactPersonName: newAgent.contactPersonName,
          agentUniqueKey: newAgent.agentUniqueKey,
          orgLogo: newAgent.orgLogo,
        },
      });
    });
  } catch (error) {
    console.error('Registration error:', error.message, error.stack);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Unique constraint violation', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
    }
    res.status(500).json({ message: 'Server error during registration' });
  }
};

const loginAgent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email and password are required for login',
        redirect: '/' 
      });
    }

    if (!Agents) throw new Error('Agents model is undefined');

    const agent = await Agents.findOne({ where: { email } });
    if (!agent || !agent.isApproved || !agent.isLoginAvailable) {
      return res.status(401).json({ 
        message: 'Invalid credentials or account not approved',
        redirect: '/' 
      });
    }

    const decryptedPassword = decryptPassword(agent.password);
    if (decryptedPassword !== password) {
      return res.status(401).json({ 
        message: 'Invalid password',
        redirect: '/' 
      });
    }

   const accessToken = jwt.sign(
    { id: agent.agentId, role: 'agent', email: agent.email },
    JWT_SECRET,
    { expiresIn: '7d' } // Token valid for 7 days
    );

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // Cookie valid for 7 days (in ms)
    });

    res.status(200).json({
      message: 'Login successful',
      agent: {
        agentId: agent.agentId,
        username: agent.username,
        email: agent.email,
        agentUniqueKey: agent.agentUniqueKey,
        orgName: agent.orgName,
        contactPersonName: agent.contactPersonName,
        orgLogo: agent.orgLogo,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message, error.stack);
    res.status(500).json({ 
      message: 'Server error during login',
      redirect: 'http://localhost:5445/agent/login' 
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      console.log('UpdateProfile: Request headers:', req.headers);
      console.log('UpdateProfile: Request body:', req.body);
      console.log('UpdateProfile: Request file:', req.file);
      if (err) {
        console.error('UpdateProfile: Multer error:', err.message, err.stack);
        return res.status(400).json({ message: `Multer error: ${err.message}` });
      }

      const { id } = req.user;
      const {
        orgName,
        orgAddress,
        gst,
        yearOfIncorporation,
        description,
        contactPersonName,
        email,
        phoneNo,
        pincode,
        state,
        city,
        fax,
        country,
        website_url,
      } = req.body;

      if (!id) {
        console.error('UpdateProfile: No user ID in req.user');
        return res.status(401).json({ message: 'Authentication required' });
      }

      const agentReg = await AgentRegistrations.findByPk(id);
      if (!agentReg) {
        console.error('UpdateProfile: Agent not found in AgentRegistrations for ID:', id);
        return res.status(404).json({ message: 'Agent not found in AgentRegistrations' });
      }

      const agent = await Agents.findOne({ where: { id } });
      if (!agent) {
        console.error('UpdateProfile: Agent not found in Agents for ID:', id);
        return res.status(404).json({ message: 'Agent not found in Agents' });
      }

      if (email && email !== agent.email) {
        const existingAgentReg = await AgentRegistrations.findOne({ where: { email } });
        const existingAgent = await Agents.findOne({ where: { email } });
        if (existingAgentReg || existingAgent) {
          return res.status(400).json({ message: 'Email already in use' });
        }
      }

      let orgLogo = agent.orgLogo;
      if (req.file) {
        if (agentReg.orgLogo && agentReg.orgLogo !== DEFAULT_LOGO) {
          const oldLogoPath = path.join(__dirname, '..', agentReg.orgLogo);
          try {
            await fs.unlink(oldLogoPath);
            console.log('UpdateProfile: Deleted old logo:', oldLogoPath);
          } catch (err) {
            console.warn('UpdateProfile: Error deleting old logo:', err.message);
          }
        }
        orgLogo = `/upload/${req.file.filename}`;
        console.log('UpdateProfile: New orgLogo path:', orgLogo);
      }

      const updateData = {
        orgName: orgName || agent.orgName,
        orgAddress: orgAddress !== undefined ? orgAddress : agent.orgAddress,
        gst: gst !== undefined ? gst : agent.gst,
        yearOfIncorporation: yearOfIncorporation !== undefined ? yearOfIncorporation : agent.yearOfIncorporation,
        description: description !== undefined ? description : agent.description,
        contactPersonName: contactPersonName || agent.contactPersonName,
        email: email || agent.email,
        phoneNo: phoneNo !== undefined ? phoneNo : agent.phoneNo,
        pincode: pincode !== undefined ? pincode : agent.pincode,
        state: state !== undefined ? state : agent.state,
        city: city !== undefined ? city : agent.city,
        fax: fax !== undefined ? fax : agent.fax,
        country: country !== undefined ? country : agent.country,
        website_url: website_url !== undefined ? website_url : agent.website_url,
        orgLogo,
      };

      await agentReg.update(updateData);
      await agent.update(updateData);

      console.log('UpdateProfile: Updated agent data:', updateData);

      res.status(200).json({
        message: 'Profile updated successfully',
        agent: {
          id: agent.id,
          orgName: updateData.orgName,
          orgAddress: updateData.orgAddress,
          gst: updateData.gst,
          yearOfIncorporation: updateData.yearOfIncorporation,
          description: updateData.description,
          contactPersonName: updateData.contactPersonName,
          email: updateData.email,
          phoneNo: updateData.phoneNo,
          pincode: updateData.pincode,
          state: updateData.state,
          city: updateData.city,
          fax: updateData.fax,
          country: updateData.country,
          website_url: updateData.website_url,
          orgLogo: updateData.orgLogo,
        },
      });
    });
  } catch (error) {
    console.error('UpdateProfile: Error updating profile:', error.message, error.stack);
    res.status(500).json({ message: 'Server error during profile update' });
  }
};

const getAgentProfile = async (req, res) => {
  try {
    const { id } = req.user;

    if (!id) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const agent = await Agents.findOne({
      where: { id },
      attributes: [
        'id',
        'orgName',
        'orgAddress',
        'gst',
        'yearOfIncorporation',
        'description',
        'contactPersonName',
        'email',
        'phoneNo',
        'username',
        'agentUniqueKey',
        'pincode',
        'state',
        'city',
        'fax',
        'country',
        'website_url',
        'orgLogo',
      ],
    });

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    console.log('getAgentProfile: Fetched orgLogo for agent ID:', id, 'orgLogo:', agent.orgLogo);

    res.status(200).json({
      message: 'Profile retrieved successfully',
      agent: {
        ...agent.dataValues,
        orgLogo: agent.orgLogo,
      },
    });
  } catch (error) {
    console.error('Error fetching agent profile:', error.message, error.stack);
    res.status(500).json({ message: 'Server error fetching agent profile' });
  }
};

module.exports = {
  registerAgent,
  loginAgent,
  updateProfile,
  getAgentProfile,
};