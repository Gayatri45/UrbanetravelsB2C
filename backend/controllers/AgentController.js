const { Agents } = require('../models/Agents');
const { AgentRegistrations } = require('../models/AgentRegistrations');
const { decryptPassword } = require('../utils/Utils');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs').promises;
const { generateRegistrationEmailTemplate } = require('../utils/AgentEmailTemplate');

const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';
const DEFAULT_LOGO = '/public/logo.png';

const registerAgent = async (req, res) => {
  try {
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

    const existingAgent = await AgentRegistrations.findOne({ where: { email } });
    if (existingAgent) {
      return res.status(400).json({ message: 'Agent with this email already exists' });
    }

    let orgLogo = null;

    if (req.files && req.files.orgLogo) {
      const file = req.files.orgLogo;
      const allowedTypes = ['image/jpeg', 'image/png'];

      if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({ message: 'Only JPEG or PNG images are allowed' });
      }

      const fileName = `logo-${Date.now()}-${file.name}`;
      const uploadPath = path.join(__dirname, '..', 'upload', fileName);

      await file.mv(uploadPath);
      orgLogo = `/upload/${fileName}`;
    }

    const agentUniqueKey = crypto.randomBytes(7).toString('hex');

    const newAgent = await AgentRegistrations.create({
      orgName,
      orgAddress,
      gst,
      yearOfIncorporation,
      description,
      contactPersonName,
      email,
      phoneNo,
      agentUniqueKey,
      orgLogo,
      pincode,
      state,
      city,
      fax,
      country,
      website_url,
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
        agentId: newAgent.agentId, // Changed from id to agentId
        orgName: newAgent.orgName,
        email: newAgent.email,
        contactPersonName: newAgent.contactPersonName,
        agentUniqueKey: newAgent.agentUniqueKey,
        orgLogo: newAgent.orgLogo,
      },
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

const loginAgent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email and password are required for login',
      });
    }

    if (!Agents) throw new Error('Agents model is undefined');

    const agent = await Agents.findOne({ where: { email } });
    if (!agent || !agent.isApproved || !agent.isLoginAvailable) {
      return res.status(401).json({ 
        message: 'Invalid credentials or account not approved',
      });
    }

    const decryptedPassword = decryptPassword(agent.password);
    if (decryptedPassword !== password) {
      return res.status(401).json({ 
        message: 'Invalid password',
      });
    }

    const accessToken = jwt.sign(
      { agentId: agent.agentId, role: 'agent', email: agent.email }, // Changed id to agentId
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
        agentId: agent.agentId, // Changed from id to agentId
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
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { id:agentId } = req.params; // Changed from id to agentId

    console.log("agentId ",agentId)

    if (!agentId) {
      console.error('UpdateProfile: No user agentId in req.user');
      return res.status(401).json({ message: 'Authentication required' });
    }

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

    const agentReg = await AgentRegistrations.findByPk(agentId); // Changed from id to agentId
    if (!agentReg) {
      console.error('UpdateProfile: Agent not found in AgentRegistrations for agentId:', agentId);
      return res.status(404).json({ message: 'Agent not found in AgentRegistrations' });
    }

    const agent = await Agents.findOne({ where: { agentId } }); // Changed from id to agentId
    if (!agent) {
      console.error('UpdateProfile: Agent not found in Agents for agentId:', agentId);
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

    if (req.files && req.files.orgLogo) {
      const file = req.files.orgLogo;
      const allowedTypes = ['image/jpeg', 'image/png'];

      if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({ message: 'Only JPEG or PNG images are allowed' });
      }

      // Delete old logo if not default
      if (agentReg.orgLogo && agentReg.orgLogo !== DEFAULT_LOGO) {
        const oldLogoPath = path.join(__dirname, '..', agentReg.orgLogo);
        try {
          await fs.unlink(oldLogoPath);
          console.log('UpdateProfile: Deleted old logo:', oldLogoPath);
        } catch (err) {
          console.warn('UpdateProfile: Error deleting old logo:', err.message);
        }
      }

      const fileName = `logo-${agentId}-${Date.now()}${path.extname(file.name)}`; // Changed from id to agentId
      const uploadPath = path.join(__dirname, '..', 'upload', fileName);

      await file.mv(uploadPath);
      orgLogo = `/upload/${fileName}`;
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
        agentId: agent.agentId, // Changed from id to agentId
        ...updateData,
      },
    });
  } catch (error) {
    console.error('UpdateProfile: Error updating profile:', error.message, error.stack);
    res.status(500).json({ message: 'Server error during profile update' });
  }
};

const getAgentProfile = async (req, res) => {
  try {
    const { id:agentId } = req.user; // Changed from id to agentId
    console.log("agentId ",agentId)

    if (!agentId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const agent = await Agents.findOne({
      where: { agentId }, // Changed from id to agentId
      attributes: [
        'agentId', // Changed from id to agentId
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

    console.log('getAgentProfile: Fetched orgLogo for agent agentId:', agentId, 'orgLogo:', agent.orgLogo);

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

// const {  Agents } = require('../models/Agents');
// const { AgentRegistrations } = require('../models/AgentRegistrations');
// const { decryptPassword } = require('../utils/Utils');
// const nodemailer = require('nodemailer');
// const jwt = require('jsonwebtoken');
// const crypto = require('crypto');
// const path = require('path');
// const fs = require('fs').promises;
// const multer = require('multer');
// const { generateRegistrationEmailTemplate } = require('../utils/AgentEmailTemplate');

// const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';
// const DEFAULT_LOGO = '/public/logo.png';

// // Configure Multer for file uploads
// const storage = multer.diskStorage({
//   destination: async (req, file, cb) => {
//     const uploadDir = path.join(__dirname, '..', 'upload');
//     try {
//       await fs.mkdir(uploadDir, { recursive: true });
//       console.log('Multer: Created upload directory:', uploadDir);
//       cb(null, uploadDir);
//     } catch (err) {
//       console.error('Multer: Error creating upload directory:', err.message);
//       cb(err);
//     }
//   },
//   filename: (req, file, cb) => {
//     if (!req.user || !req.user.id) {
//       return cb(new Error('User ID not found for file naming'));
//     }
//     const fileName = `logo-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`;
//     console.log('Multer: Generated filename:', fileName);
//     cb(null, fileName);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (['image/jpeg', 'image/png'].includes(file.mimetype)) {
//     console.log('Multer: File type accepted:', file.mimetype);
//     cb(null, true);
//   } else {
//     console.error('Multer: Invalid file type:', file.mimetype);
//     cb(new Error('Only JPEG or PNG images are allowed'), false);
//   }
// };

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
// }).single('orgLogo');

// const registerAgent = async (req, res) => {
//   try {
//     upload(req, res, async (err) => {
//       if (err) {
//         console.error('RegisterAgent: Multer error:', err.message, err.stack);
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
//     console.error('Registration error:', error.message, error.stack);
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
//         redirect: '/' 
//       });
//     }

//     if (!Agents) throw new Error('Agents model is undefined');

//     const agent = await Agents.findOne({ where: { email } });
//     if (!agent || !agent.isApproved || !agent.isLoginAvailable) {
//       return res.status(401).json({ 
//         message: 'Invalid credentials or account not approved',
//         redirect: '/' 
//       });
//     }

//     const decryptedPassword = decryptPassword(agent.password);
//     if (decryptedPassword !== password) {
//       return res.status(401).json({ 
//         message: 'Invalid password',
//         redirect: '/' 
//       });
//     }

//    const accessToken = jwt.sign(
//     { id: agent.agentId, role: 'agent', email: agent.email },
//     JWT_SECRET,
//     { expiresIn: '7d' } // Token valid for 7 days
//     );

//     res.cookie('accessToken', accessToken, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       sameSite: 'strict',
//       maxAge: 7 * 24 * 60 * 60 * 1000, // Cookie valid for 7 days (in ms)
//     });

//     res.status(200).json({
//       message: 'Login successful',
//       agent: {
//         agentId: agent.agentId,
//         username: agent.username,
//         email: agent.email,
//         agentUniqueKey: agent.agentUniqueKey,
//         orgName: agent.orgName,
//         contactPersonName: agent.contactPersonName,
//         orgLogo: agent.orgLogo,
//       },
//     });
//   } catch (error) {
//     console.error('Login error:', error.message, error.stack);
//     res.status(500).json({ 
//       message: 'Server error during login',
//       redirect: 'http://localhost:5445/agent/login' 
//     });
//   }
// };

// const updateProfile = async (req, res) => {
//   try {
//     upload(req, res, async (err) => {
//       console.log('UpdateProfile: Request headers:', req.headers);
//       console.log('UpdateProfile: Request body:', req.body);
//       console.log('UpdateProfile: Request file:', req.file);
//       if (err) {
//         console.error('UpdateProfile: Multer error:', err.message, err.stack);
//         return res.status(400).json({ message: `Multer error: ${err.message}` });
//       }

//       const { agentId } = req.user;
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

//       if (!agentId) {
//         console.error('UpdateProfile: No user ID in req.user');
//         return res.status(401).json({ message: 'Authentication required' });
//       }

//       const agentReg = await AgentRegistrations.findByPk(agentId);
//       if (!agentReg) {
//         console.error('UpdateProfile: Agent not found in AgentRegistrations for ID:', agentId);
//         return res.status(404).json({ message: 'Agent not found in AgentRegistrations' });
//       }

//       const agent = await Agents.findOne({ where: { agentId } });
//       if (!agent) {
//         console.error('UpdateProfile: Agent not found in Agents for ID:', agentId);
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
//         console.log('UpdateProfile: New orgLogo path:', orgLogo);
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

//       console.log('UpdateProfile: Updated agent data:', updateData);

//       res.status(200).json({
//         message: 'Profile updated successfully',
//         agent: {
//           agentId: agent.agentId,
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
//     console.error('UpdateProfile: Error updating profile:', error.message, error.stack);
//     res.status(500).json({ message: 'Server error during profile update' });
//   }
// };

// const getAgentProfile = async (req, res) => {
//   try {
//     const { id } = req.user;

//     if (!id) {
//       return res.status(401).json({ message: 'Authentication required' });
//     }

//     const agent = await Agents.findOne({
//       where: { agentId },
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

//     console.log('getAgentProfile: Fetched orgLogo for agent ID:', id, 'orgLogo:', agent.orgLogo);

//     res.status(200).json({
//       message: 'Profile retrieved successfully',
//       agent: {
//         ...agent.dataValues,
//         orgLogo: agent.orgLogo,
//       },
//     });
//   } catch (error) {
//     console.error('Error fetching agent profile:', error.message, error.stack);
//     res.status(500).json({ message: 'Server error fetching agent profile' });
//   }
// };

// module.exports = {
//   registerAgent,
//   loginAgent,
//   updateProfile,
//   getAgentProfile,
// };