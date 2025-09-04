const jwt = require("jsonwebtoken");
const { Cooperate, Staff } = require("../models/Cooperate");
const { Agents } = require("../models/Agents");
const { decryptPassword } = require("../utils/Utils");

const JWT_SECRET = process.env.JWT_SECRET || "urbane_travels_jwt_secret_2025";

const verifyToken = async (req, res, next) => {
  const token =req.cookies?.accessToken || (req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.split(" ")[1] : null);

  console.log("Access Token:", token);
  console.log("Request path:", req.originalUrl);
  console.log("Request headers:", req.headers);

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log("Decoded token:", decoded);

    if (!["agent", "staff"].includes(decoded.role)) {
      return res.status(401).json({ message: "Invalid token payload" });
    }

    let user;
    const role = decoded.role;

    // Query based on role
    if (role === "agent") {
      user = await Agents.findOne({
        where: { agentId: decoded.agentId, isApproved: true, isLoginAvailable: 1,
        },
      });
      if (!user) {
        return res.status(401).json({ message: "Agent not found or not approved" });
      }
    } else if (role === "staff") {
      user = await Staff.findOne({ where: { staffId: decoded.staffId } });
      if (!user) {
        return res.status(401).json({ message: "Staff not found" });
      }
    }

    // Decrypt sensitive fields if needed
    if (user.password) {
      user.password = decryptPassword(user.password);
    }

    // Attach user data to request
    req.user = {
      role,
      id: role === "agent" ? user.agentId : user.staffId,
      name: user.name || user.username,
      email: user.email,
      ...(role === "agent" && {
        orgName: user.orgName,
        contactPersonName: user.contactPersonName,
        agentUniqueKey: user.agentUniqueKey,
        orgLogo: user.orgLogo,
      }),
    };

    // Handle verification endpoints
    if (req.method === "GET" && req.originalUrl === "/api/agents/verify" && role === "agent") {
      return res.status(200).json({ message: "Authenticated", role: "agent", user: req.user });
    }
    if (req.method === "GET" && req.originalUrl === "/api/cooperate/verify" && role === "staff") {
      return res.status(200).json({ message: "Authenticated", role: "staff", user: req.user });
    }

    // Ensure role matches the route
    if (req.originalUrl.includes("/api/agents") && role !== "agent") {
      return res.status(403).json({ message: "Forbidden: Agent access required" });
    }
    if (req.originalUrl.includes("/api/cooperate") && role !== "staff") {
      return res.status(403).json({ message: "Forbidden: Staff access required" });
    }

    next();
  } catch (error) {
    console.error("Token verification error:", error.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = verifyToken;

// const jwt = require('jsonwebtoken');
// const { Agents } = require('../config/db');

// const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';

// const verifyToken = async (req, res, next) => {
//   const token = req.headers['authorization']?.split(' ')[1]; // Expecting "Bearer <token>"
//   if (!token) {
//     return res.status(401).json({ message: 'Authentication required', redirect: 'http://localhost:5248/login' });
//   }
//   try {
//     const decoded = jwt.verify(token, JWT_SECRET);
//     const agent = await Agents.findOne({ where: { id: decoded.agentId, isApproved: true, isLoginAvailable: 1 } });
//     if (!agent) {
//       return res.status(401).json({ message: 'Agent not found or not approved', redirect: 'http://localhost:5248/login' });
//     }

//     // Validate x-agent-unique-key header if present
//     const agentUniqueKey = req.headers['x-agent-unique-key'];
//     if (agentUniqueKey && agentUniqueKey !== agent.agentUniqueKey) {
//       return res.status(401).json({ message: 'Invalid agent unique key', redirect: 'http://localhost:5248/login' });
//     }

//     req.agent = { id: agent.id, username: agent.username, email: agent.email, agentUniqueKey: agent.agentUniqueKey };
//     next();
//   } catch (error) {
//     console.error('Token verification error:', error.message);
//     return res.status(401).json({ message: 'Invalid or expired token', redirect: 'http://localhost:5248/login' });
//   }
// };

// module.exports = verifyToken;
// const jwt = require('jsonwebtoken');
// const { Cooperate } = require('../models/Cooperate');
// const { Agents } = require('../models/Agents');
// const { decryptPassword } = require('../utils/Utils');

// const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';

// const verifyToken = async (req, res, next) => {
//   // const token = req.cookies.accessToken; // Read from httpOnly cookie

//   // console.log(token)
//   // if (!token) {
//   //   return res.status(401).json({ 
//   //     message: 'Authentication required',
//   //   });
//   // }

//   const token = req.cookies.accessToken || req.headers.authorization?.split(" ")[1];
//   console.log("Access Token:", token);
//   console.log("Request path:", req.originalUrl);
//   console.log("Request headers:", req.headers);

//   console.log("JWT_SECRET ", JWT_SECRET)
//   console.log(token)
//   if (!token) {
//     return res.status(401).json({ 
//       message: 'Authentication required',
//     });
//   }

//   try {
//     const decoded = jwt.verify(token, JWT_SECRET);
//     console.log(decoded);
//     if (!decoded.agentId || !['agent', 'staff'].includes(decoded.role)) {
//       return res.status(401).json({ 
//         message: 'Invalid token payload', 
//       });
//     }

//     let user;
//     let role = decoded.role;

//     // Query based on role
//     if (role === 'agent') {
//       user = await Agents.findOne({ 
//         where: { 
//           agentId: decoded.agentId, // Changed from id to agentId
//           isApproved: true, 
//           isLoginAvailable: 1 
//         } 
//       });
//       if (!user) {
//         return res.status(401).json({ 
//           message: 'Agent not found or not approved', 
//         });
//       }
//     } else if (role === 'staff') {
//       user = await Cooperate.findOne({ where: { id: decoded.id } });
//       if (!user) {
//         return res.status(401).json({ 
//           message: 'Cooperate not found', 
//         });
//       }
//     }

//     // Decrypt sensitive fields if needed (e.g., password for validation)
//     if (user.password) {
//       user.password = decryptPassword(user.password); // Decrypt password if stored encrypted
//     }

//     // Attach user data to request
//     req.user = {
//       role,
//       id: user.agentId || user.id, // Use agentId for agents, id for cooperate
//       username: user.username,
//       email: user.email,
//       ...(role === 'agent' && { 
//         orgName: user.orgName, 
//         contactPersonName: user.contactPersonName, 
//         agentUniqueKey: user.agentUniqueKey, 
//         orgLogo: user.orgLogo 
//       })
//     };

//     // Handle verification endpoints
//     if (req.method === 'GET' && req.originalUrl === '/api/agents/verify' && role === 'agent') {
//       return res.status(200).json({ message: 'Authenticated', role: 'agent', user: req.user });
//     }
//     if (req.method === 'GET' && req.originalUrl === '/api/cooperate/verify' && role === 'cooperate') {
//       return res.status(200).json({ message: 'Authenticated', role: 'cooperate', user: req.user });
//     }

//     // Ensure role matches the route
//     // if (req.originalUrl.includes('/api/cooperate') && role !== 'cooperate') {
//     //   return res.status(403).json({ 
//     //     message: 'Forbidden: Cooperate access required', 
//     //   });
//     // }

//     if (req.originalUrl.includes('/api/agents') && role !== 'agent') {
//       return res.status(403).json({ 
//         message: 'Forbidden: Agent access required', 
//       });
//     }

//     next();
//   } catch (error) {
//     console.error('Token verification error:', error.message);
//     return res.status(401).json({ 
//       message: 'Invalid or expired token', 
//     });
//   }
// };

// module.exports = verifyToken;



// const jwt = require('jsonwebtoken');
// const { Cooperate } = require('../models/Cooperate');
// const { Agents } = require('../models/Agents');
// const { decryptPassword } = require('../utils/Utils');

// const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';

// const verifyToken = async (req, res, next) => {
//   const token = req.cookies.accessToken; // Read from httpOnly cookie
//   if (!token) {
//     return res.status(401).json({ 
//       message: 'Authentication required', 
//       redirect: `http://191.168.1.9:5445/${req.originalUrl.includes('/api/cooperate') ? 'cooperate' : 'agent'}/login` 
//     });
//   }

//   try {
//     const decoded = jwt.verify(token, JWT_SECRET);
//     if (!decoded.id || !['agent', 'cooperate'].includes(decoded.role)) {
//       return res.status(401).json({ 
//         message: 'Invalid token payload', 
//         redirect: `http://191.168.1.9:5445/${req.originalUrl.includes('/api/cooperate') ? 'cooperate' : 'agent'}/login` 
//       });
//     }

//     let user;
//     let role = decoded.role;

//     // Query based on role
//     if (role === 'agent') {
//       user = await Agents.findOne({ 
//         where: { 
//           id: decoded.id, 
//           isApproved: true, 
//           isLoginAvailable: 1 
//         } 
//       });
//       if (!user) {
//         return res.status(401).json({ 
//           message: 'Agent not found or not approved', 
//           redirect: 'http://localhost:5445/agent/login' 
//         });
//       }
//     } else if (role === 'cooperate') {
//       user = await Cooperate.findOne({ where: { id: decoded.id } });
//       if (!user) {
//         return res.status(401).json({ 
//           message: 'Cooperate not found', 
//           redirect: 'http://localhost:5445/cooperate/login' 
//         });
//       }
//     }

//     // Decrypt sensitive fields if needed (e.g., password for validation)
//     // Note: Password decryption is typically not needed in verification, but included for consistency
//     if (user.password) {
//       user.password = decryptPassword(user.password); // Decrypt password if stored encrypted
//     }

//     // Attach user data to request
//     req.user = {
//       role,
//       id: user.id,
//       username: user.username,
//       email: user.email,
//       ...(role === 'agent' && { 
//         orgName: user.orgName, 
//         contactPersonName: user.contactPersonName, 
//         agentUniqueKey: user.agentUniqueKey, 
//         orgLogo: user.orgLogo 
//       })
//     };

//     // Handle verification endpoints
//     if (req.method === 'GET' && req.originalUrl === '/api/agents/verify' && role === 'agent') {
//       return res.status(200).json({ message: 'Authenticated', role: 'agent', user: req.user });
//     }
//     if (req.method === 'GET' && req.originalUrl === '/api/cooperate/verify' && role === 'cooperate') {
//       return res.status(200).json({ message: 'Authenticated', role: 'cooperate', user: req.user });
//     }

//     // Ensure role matches the route
//     if (req.originalUrl.includes('/api/cooperate') && role !== 'cooperate') {
//       return res.status(403).json({ 
//         message: 'Forbidden: Cooperate access required', 
//         redirect: 'http://localhost:5445/agent/login' 
//       });
//     }
//     if (req.originalUrl.includes('/api/agents') && role !== 'agent') {
//       return res.status(403).json({ 
//         message: 'Forbidden: Agent access required', 
//         redirect: 'http://localhost:5445/cooperate/login' 
//       });
//     }

//     next();
//   } catch (error) {
//     console.error('Token verification error:', error.message);
//     return res.status(401).json({ 
//       message: 'Invalid or expired token', 
//       redirect: `http://localhost:5445/${req.originalUrl.includes('/api/cooperate') ? 'cooperate' : 'agent'}/login` 
//     });
//   }
// };

// module.exports = verifyToken;