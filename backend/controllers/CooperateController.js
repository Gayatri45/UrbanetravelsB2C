const { adminsequelize } = require('../config/db');
const { agentsequelize } = require('../config/agentdb');

// const { Cooperate, B2BCooperate, CooperateProduction, B2BCooperateProduction, CooperateProject, B2BCooperateProject, CooperateProductionStaffs, B2BCooperateProductionStaffs } = require('../models/Cooperate');
const { Staff, CorperateProduction, CorperateProject, CorperateProductionStaffs, GST } = require('../models/Cooperate');

const { decryptPassword } = require('../utils/Utils');
const jwt = require('jsonwebtoken');
const { SearchRequest } = require('../models/SearchRequest');
const { FlightBooking } = require('../models/FlightBooking');

const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';

// const login = async (req, res) => {
//   const { username, password } = req.body;
//   try {
//     if (!username || !password) {
//       return res.status(400).json({ 
//         error: 'Username and password are required',
//       });
//     }
//     console.log("username ", username);

//     const [staff] = await Promise.all([
//       Staff.findOne({ where: { username } }),
//       // B2BCooperate.findOne({ where: { username } })
//     ]);

//     if (!staff) {
//       return res.status(401).json({ 
//         error: 'Invalid username or password',
//       });
//     }

//     const decryptedPassword = decryptPassword(staff?.password);
//     if (password !== decryptedPassword) {
//       return res.status(401).json({ 
//         error: 'Invalid username or password',
//       });
//     }

//     if (staff && !staff.staffId) {
//       console.warn(`Cooperate ID mismatch: adminurbane=${staff.staffId}, agenturbane=${staff.staffId}`);
//       return res.status(500).json({ error: 'Data inconsistency detected' });
//     }

//     const user = staff;
//     const accessToken = jwt.sign({ staffId: user.staffId, role: 'staff' }, JWT_SECRET, { expiresIn: '1h' });

//     res.cookie('accessToken', accessToken, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
//       maxAge: 60 * 60 * 1000, // 1 hour
//       path: '/',
//     });

//     console.log('Cookie set: accessToken=', accessToken);

//     console.log(user)
//     return res.status(200).json({
//       message: 'Login successful',
//       Staff: { staffId: user.staffId, staffUniqueKey: user.staffUniqueKey,  name: user.name, email: user.email, role: 'staff' } // user.cooperateUniqueKey,
//     });
//   } catch (error) {
//     console.error('Login error:', error);
//     return res.status(500).json({ 
//       error: 'Internal server error',
//     });
//   }
// };

const login = async (req, res) => {
  const { username, password } = req.body;
  try {
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const staff = await Staff.findOne({ where: { username } });
    if (!staff) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const decryptedPassword = decryptPassword(staff.password);
    if (password !== decryptedPassword) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const payload = { staffId: staff.staffId, role: "staff" };

    // ✅ Short-lived access token (1h)
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });

    // ✅ Long-lived refresh token (7d)
    const refreshToken = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

    // Set access token cookie
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      maxAge: 60 * 60 * 1000, // 1h
      path: "/",
    });

    // Set refresh token cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: "/",
    });

    console.log("Login successful, tokens issued");

    return res.status(200).json({
      message: "Login successful",
      Staff: {
        staffId: staff.staffId,
        staffUniqueKey: staff.staffUniqueKey,
        name: staff.name,
        email: staff.email,
        role: "staff",
      },
      accessToken,  // send to frontend if you want to store in memory
      refreshToken, // send to frontend if you want to call refresh manually
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const refreshAccessToken = (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return res.status(401).json({ message: "Refresh token missing" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const payload = { staffId: decoded.staffId, role: decoded.role };

    // New access token
    const newAccessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
      maxAge: 60 * 60 * 1000, // 1h
      path: "/",
    });

    return res.json({ accessToken: newAccessToken });
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired refresh token" });
  }
};

const getProductionsByCooperate = async (req, res) => {
  try {
    const staffUniqueKey = req.query.staffUniqueKey || req.body.staffUniqueKey;
    console.log(`Received staffUniqueKey: ${staffUniqueKey}`);

    if (!staffUniqueKey) {
      console.error('No staffUniqueKey provided');
      return res.status(400).json({ 
        error: 'Cooperate Unique Key is required',
      });
    }

    const staff = await Staff.findOne({ where: { staffUniqueKey } });
    if (!staff) {
      console.error(`Invalid staffUniqueKey: ${staffUniqueKey}`);
      return res.status(404).json({ 
        error: 'Staff not found',
      });
    }

    console.log("cooperate ",staff)

    console.log(`Fetching productions for staffUniqueKey: ${staffUniqueKey}`);

    const [cooperateProductionStaffs] = await Promise.all([
      CorperateProductionStaffs.findAll({ where: { staffId: staff.staffId } }),
      // B2BCooperateProductionStaffs.findAll({ where: { cooperateId: cooperate.id } })
    ]);    

    const productionIds = cooperateProductionStaffs.map(ps => ps.productionId);
    // const b2bProductionIds = b2bCooperateProductionStaffs.map(ps => ps.productionId);

    console.log(`Production IDs: ${productionIds}`);

    if (productionIds.length === 0) {
      return res.status(200).json([]);
    }

    // if (productionIds.sort().join() !== b2bProductionIds.sort().join()) {
    //   console.warn('Production IDs mismatch between adminurbane and agenturbane');
    // }

    const productions = await CorperateProduction.findAll({
      where: { productionId: productionIds },
      include: [
        {
          model: Staff,
          as: 'StaffMembers',
          through: { attributes: [] },
          attributes: ['staffId', 'staffUniqueKey', 'name', 'email', 'phone'],
        },
        {
          model: CorperateProject,
          as: 'Projects',
          attributes: ['corperateProjectId', 'name', 'imageUrl', 'whatsappGroupLink','productionId'],
        },
        {
          model: GST,
          as: 'GSTDetails',
          attributes: ['gstId', 'gstNumber', 'gstCompanyName', 'gstAddress','gstArea', 'gstCity', 'gstPostalCode', 'gstEmail', 'gstPhoneNumber','productionId', 'productionName'],
        },
      ],
    });

    const formattedProductions = productions.map(prod => ({
      productionId: prod.productionId,
      productionName: prod.productionName,
      gstNo: prod.gstNo,
      phone: prod.phone,
      email: prod.email,
      ownerName: prod.ownerName,
      StaffMembers: prod.StaffMembers.map(c => c.name),
      staffUniqueKeys: prod.StaffMembers.map(c => c.staffUniqueKey),
      StaffMembers: prod.StaffMembers,
      Projects: prod.Projects,
      GST: prod.GSTDetails
    }));

    return res.status(200).json(formattedProductions);
  } catch (error) {
    console.error('Get productions error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const getUrbaneGST = async (req, res) => {
  try {    
    const gstDetails = await GST.findOne({ where: { gstId: 2 } }); // 👈 add await
    if (!gstDetails) {
      return res.status(404).json({ error: 'GST details not found' });
    }
    console.log("gstDetails:", gstDetails.toJSON()); // .toJSON() for clean object logging
    return res.status(200).json({ gstDetails });
  } catch (error) {
    console.error('Get GST error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const createProjectByCooperate = async (req, res) => {
  const { name, imageUrl, productionId, staffUniqueKey } = req.body;
  try {
    if (!name || !productionId || !staffUniqueKey) {
      return res.status(400).json({ error: 'Name, productionId, and staffUniqueKey are required' });
    }
    if (name.length < 3) {
      return res.status(400).json({ error: 'Project name must be at least 3 characters' });
    }
    if (imageUrl && !imageUrl.match(/^https?:\/\/[^\s$.?#].[^\s]*$/)) {
      return res.status(400).json({ error: 'Invalid image URL format' });
    }

    const staff = await Staff.findOne({ where: { staffUniqueKey } });
    if (!staff) {
      return res.status(404).json({ error: 'staff not found' });
    }

    const production = await Promise.all([
      CorperateProduction.findByPk(productionId)
    ]);

    if (!production) {
      return res.status(404).json({ error: 'Production not found' });
    }

    const cooperateProductionStaff = await Promise.all([
      CorperateProductionStaffs.findOne({ where: { productionId, staffId: staff.staffId } })
    ]);

    if (!cooperateProductionStaff) {
      return res.status(403).json({ error: 'Not authorized to add projects to this production' });
    }

    let project;
    await agentsequelize.transaction(async (t1) => {
        project = await CorperateProject.create({ name, imageUrl, productionId }, { transaction: t1 });
    });

    console.log(`Created project: ${project.name} with ID: ${project.corperateProjectId} for production ID: ${productionId} by cooperateUniqueKey: ${staffUniqueKey}`);
    return res.status(201).json({ message: 'Project created successfully', project });
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const updateProjectByCooperate = async (req, res) => {
  const { id } = req.params;
  const { name, imageUrl, productionId, staffUniqueKey } = req.body;
  try {
    if (!name || !productionId || !staffUniqueKey) {
      return res.status(400).json({ error: 'Name, productionId, and staffUniqueKey are required' });
    }
    if (name.length < 3) {
      return res.status(400).json({ error: 'Project name must be at least 3 characters' });
    }
    if (imageUrl && !imageUrl.match(/^https?:\/\/[^\s$.?#].[^\s]*$/)) {
      return res.status(400).json({ error: 'Invalid image URL format' });
    }

    const staff = await Staff.findOne({ where: { staffUniqueKey } });
    if (!staff) {
      return res.status(404).json({ error: 'Cooperate not found' });
    }

    const project = await CorperateProject.findByPk(id);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const cooperateProductionStaff = await Promise.all([
      CorperateProductionStaffs.findOne({ where: { productionId: project.productionId, staffId: staff.staffId } }),
    ]);

    if (!cooperateProductionStaff) {
      return res.status(403).json({ error: 'Not authorized to update this project' });
    }

    await agentsequelize.transaction(async (t2) => {
      await project.update({ name, imageUrl, productionId }, { transaction: t2 });
    });

    console.log(`Updated project: ${project.name} with ID: ${id} for production ID: ${productionId} by cooperateUniqueKey: ${staffUniqueKey}`);
    return res.status(200).json({ message: 'Project updated successfully', project });
  } catch (error) {
    console.error('Update project error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// const getProjectsByProductionId = async (req, res) => {
//   try {
//     const { productionId, staffUniqueKey } = req.query;

//     console.log(productionId)
//     console.log(staffUniqueKey)
//     if (!productionId || !staffUniqueKey) {
//       return res.status(400).json({ error: 'productionId and staffUniqueKey are required' });
//     }

//     const staff = await Staff.findOne({ where: { staffUniqueKey } });
//     if (!staff) {
//       return res.status(404).json({ error: 'staff not found' });
//     }

//     const production = await Promise.all([
//       CorperateProduction.findByPk(productionId, {
//         attributes: ['productionId', 'productionName'],
//         include: [
//           {
//             model: CorperateProject,
//             as: 'Projects',
//             attributes: ['corperateProjectId', 'name', 'imageUrl', 'productionId', 'createdAt', 'updatedAt'],
//           },
//         ],
//       }),    
//     ]);
//     // const productions = await CorperateProduction.findOne({ where: {productionId: production?.productionId}})    

//     if (!production) {
//       console.log(`Production not found for ID: ${productionId}`);
//       return res.status(404).json({ error: 'Production not found' });
//     }

//     const cooperateProductionStaff = await Promise.all([
//       CorperateProductionStaffs.findOne({ where: { productionId, staffId: staff.staffId } }),
//       // B2BCooperateProductionStaffs.findOne({ where: { productionId, cooperateId: cooperate.id } })
//     ]);

//     if (!cooperateProductionStaff) {
//       return res.status(403).json({ error: 'Not authorized to view projects for this production' });
//     }

//     // if (production.Projects.length !== b2bProduction.Projects.length) {
//     //   console.warn('Projects count mismatch between adminurbane and agenturbane');
//     // }

//         //   },
//     console.log("production ", production)
//     // console.log(`Fetched ${production.Projects.length} projects for production ID: ${productionId} from cooperateUniqueKey: ${staffUniqueKey}`);
//     return res.status(200).json({
//       productionName: production.productionName,
//       Projects: production.Projects,
//     });
//   } catch (error) {
//     console.error('Get projects error:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };

const getProjectsByProductionId = async (req, res) => {
  try {
    const { productionId, staffUniqueKey } = req.query;

    console.log("productionId:", productionId);
    console.log("staffUniqueKey:", staffUniqueKey);

    if (!productionId || !staffUniqueKey) {
      return res.status(400).json({ error: "productionId and staffUniqueKey are required" });
    }

    // Find staff
    const staff = await Staff.findOne({ where: { staffUniqueKey } });
    if (!staff) {
      return res.status(404).json({ error: "Staff not found" });
    }

    // ✅ Don’t wrap this in Promise.all, it returns a single object
    const production = await CorperateProduction.findByPk(productionId, {
      attributes: ["productionId", "productionName"],
      include: [
        {
          model: CorperateProject,
          as: "Projects",
          attributes: [
            "corperateProjectId",
            "name",
            "imageUrl",
            "productionId",
            "createdAt",
            "updatedAt",
          ],
        },
      ],
    });

    if (!production) {
      console.log(`Production not found for ID: ${productionId}`);
      return res.status(404).json({ error: "Production not found" });
    }

    // Check staff authorization
    const cooperateProductionStaff = await CorperateProductionStaffs.findOne({
      where: { productionId, staffId: staff.staffId },
    });

    if (!cooperateProductionStaff) {
      return res
        .status(403)
        .json({ error: "Not authorized to view projects for this production" });
    }

    // ✅ Now production is an object, not array
    console.log("Fetched production:", production.productionName);

    return res.status(200).json({
      productionName: production.productionName,
      Projects: production.Projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const getProjects = async (req, res) => {
  try {
    const { staffUniqueKey } = req.query;

    if (!staffUniqueKey) {
      return res.status(400).json({ error: 'staffUniqueKey are required' });
    }

    const  Projects = await CorperateProject.findAll();
    console.log("Projects : ", Projects)

    // const productions = await CorperateProduction.findOne({ where: {productionId: Projects[0]?.productionId}})    

    if (!Projects) {
      console.log(`Projects not found `);
      return res.status(404).json({ error: 'Projects not found' });
    }
    return res.status(200).json({
      Projects: Projects,
    });
  } catch (error) {
    console.error('Get projects error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteCooperate = async (req, res) => {
  try {
    const { id } = req.params;
    const cooperate = await Cooperate.findByPk(id);
    if (!cooperate) {
      return res.status(404).json({ error: 'Cooperate not found' });
    }

    const b2bCooperate = await B2BCooperate.findByPk(id);
    if (!b2bCooperate) {
      return res.status(404).json({ error: 'Cooperate not found in agenturbane' });
    }

    const cooperateProductionStaffs = await CooperateProductionStaffs.findAll({ where: { cooperateId: id } });
    const productionIds = cooperateProductionStaffs.map(ps => ps.productionId);

    for (const productionId of productionIds) {
      const production = await CooperateProduction.findByPk(productionId);
      if (production) {
        const currentCooperateIds = Array.isArray(production.cooperateIds) ? production.cooperateIds : [];
        const currentCooperateNames = Array.isArray(production.cooperateIds) ? (await Cooperate.findAll({
          where: { id: currentCooperateIds },
          attributes: ['name'],
        })).map(c => c.name) : [];
        const updatedCooperateNames = currentCooperateNames.filter((_, index) => currentCooperateIds[index] !== parseInt(id));
        const updatedCooperateIds = currentCooperateIds.filter(cid => cid !== parseInt(id));

        await adminsequelize.transaction(async (t1) => {
          await agentsequelize.transaction(async (t2) => {
            await production.update({
              cooperateIds: updatedCooperateIds,
            }, { transaction: t1 });

            const b2bProduction = await B2BCooperateProduction.findByPk(productionId);
            if (b2bProduction) {
              await b2bProduction.update({
                cooperateIds: updatedCooperateIds,
              }, { transaction: t2 });
            }
          });
        });
      }
    }

    await CooperateProductionStaffs.destroy({ where: { cooperateId: id } });
    await B2BCooperateProductionStaffs.destroy({ where: { cooperateId: id } });

    await adminsequelize.transaction(async (t1) => {
      await agentsequelize.transaction(async (t2) => {
        await cooperate.destroy({ transaction: t1 });
        await b2bCooperate.destroy({ transaction: t2 });
      });
    });

    res.status(200).json({ message: 'Cooperate deleted successfully' });
  } catch (error) {
    console.error('Error deleting cooperate:', error.message, error.stack);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const project = await CooperateProject.findByPk(id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const b2bProject = await B2BCooperateProject.findByPk(id);
    if (!b2bProject) {
      return res.status(404).json({ error: 'Project not found in agenturbane' });
    }

    await adminsequelize.transaction(async (t1) => {
      await agentsequelize.transaction(async (t2) => {
        await project.destroy({ transaction: t1 });
        await b2bProject.destroy({ transaction: t2 });
      });
    });

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error.message, error.stack);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

// const assignProject = async (req, res) => {
//   try {
//     const { projectDetails, searchRequestId } = req.body;

//     if (!projectDetails || !searchRequestId) {
//       return res.status(400).json({ error: 'Project details and searchRequestId are required' });
//     }

//     const searchRequest = await SearchRequest.findOne({ where: { searchRequestId: searchRequestId}});
//     console.log("searchRequest : ", searchRequest)
//     if (!searchRequest) {
//       console.log(`searchRequest not found `);
//       return res.status(404).json({ error: 'searchRequest not found' });
//     }
//     const updateSearchRequest = await searchRequest.update({ ProjectId: projectDetails?.corperateProjectId, ProductionId: projectDetails?.productionId});

//     const flightBooking = await FlightBooking.findOne({ where: {searchRequestId: searchRequestId}});
//     console.log("flightBooking ",flightBooking)
//     const updateFlightBooking =  await flightBooking.update({ ProjectId: projectDetails?.corperateProjectId, ProductionId: projectDetails?.productionId });

//     return res.status(200).json({
//       flightBooking: updateFlightBooking,
//       searchRequest: updateSearchRequest
//     });
//   } catch (error) {
//     console.error('Get projects error:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };

const assignProject = async (req, res) => {
  try {
    const { projectDetails, searchRequestId } = req.body;

    if (!projectDetails || !searchRequestId) {
      return res.status(400).json({ error: "Project details and searchRequestId are required" });
    }

    // ✅ Find searchRequest
    const searchRequest = await SearchRequest.findOne({
      where: { searchRequestId },
    });
    console.log(searchRequest)
    console.log(searchRequest?.ProductionId)
    console.log(searchRequest?.ProjectId)

    if (!searchRequest) {
      return res.status(404).json({ error: "searchRequest not found" });
    }
    if(searchRequest?.ProductionId && searchRequest?.ProjectId){
      console.log("Project Id : ",searchRequest?.ProjectId)
      return res.status(200).json({ message: "Project is Already Assign" });
    }

    // ✅ Update SearchRequest
    const updateSearchRequest = await searchRequest.update({
      ProjectId: projectDetails?.corperateProjectId,
      ProductionId: projectDetails?.productionId,
    });

    // ✅ Find flightBooking
    const flightBooking = await FlightBooking.findOne({
      where: { searchRequestId },
    });

    let updateFlightBooking = null;
    if (flightBooking) {
      updateFlightBooking = await flightBooking.update({
        ProjectId: projectDetails?.corperateProjectId,
        ProductionId: projectDetails?.productionId,
      });
    }

    return res.status(200).json({
      searchRequest: updateSearchRequest,
      flightBooking: updateFlightBooking,
      message: "Project Assigned Successfully !",
    });
  } catch (error) {
    console.error("Assign project error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  login,
  getProductionsByCooperate,
  getUrbaneGST,
  createProjectByCooperate,
  updateProjectByCooperate,
  getProjectsByProductionId,
  getProjects,
  deleteCooperate,
  assignProject,
  deleteProject
};

// const { sequelize, b2bsequelize } = require('../config/db');
// const { Cooperate, B2BCooperate, CooperateProduction, B2BCooperateProduction, CooperateProject, B2BCooperateProject, CooperateProductionStaffs, B2BCooperateProductionStaffs } = require('../models/index');
// const { decryptPassword } = require('../utils/Utils');
// const jwt = require('jsonwebtoken');

// const JWT_SECRET = process.env.JWT_SECRET || 'urbane_travels_jwt_secret_2025';

// const login = async (req, res) => {
//   const { username, password } = req.body;
//   try {
//     if (!username || !password) {
//       return res.status(400).json({ 
//         error: 'Username and password are required',
//         redirect: 'http://localhost:5248/agents/cooperate' 
//       });
//     }

//     const [cooperate, b2bCooperate] = await Promise.all([
//       Cooperate.findOne({ where: { username } }),
//       B2BCooperate.findOne({ where: { username } })
//     ]);

//     if (!cooperate && !b2bCooperate) {
//       return res.status(401).json({ 
//         error: 'Invalid username or password',
//         redirect: 'http://localhost:5248/agents/cooperate' 
//       });
//     }

//     const decryptedPassword = decryptPassword(cooperate?.password || b2bCooperate?.password);
//     if (password !== decryptedPassword) {
//       return res.status(401).json({ 
//         error: 'Invalid username or password',
//         redirect: 'http://localhost:5248/agents/cooperate' 
//       });
//     }

//     if (cooperate && b2bCooperate && cooperate.id !== b2bCooperate.id) {
//       console.warn(`Cooperate ID mismatch: adminurbane=${cooperate.id}, agenturbane=${b2bCooperate.id}`);
//       return res.status(500).json({ error: 'Data inconsistency detected' });
//     }

//     const user = cooperate || b2bCooperate;
//     const accessToken = jwt.sign({ id: user.id, role: 'cooperate' }, JWT_SECRET, { expiresIn: '1h' });

//     res.cookie('accessToken', accessToken, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'none',
//       maxAge: 60 * 60 * 1000, // 1 hour
//       path: '/',
//     });

//     console.log('Cookie set: accessToken=', accessToken);

//     return res.status(200).json({
//       message: 'Login successful',
//       cooperate: { id: user.id, id: user.id, name: user.name, email: user.email, role: 'cooperate' }
//     });
//   } catch (error) {
//     console.error('Login error:', error);
//     return res.status(500).json({ 
//       error: 'Internal server error',
//       redirect: 'http://localhost:5248/agents/cooperate' 
//     });
//   }
// };

// const getProductionsByCooperate = async (req, res) => {
//   try {
//     if (!req.cooperate || !req.cooperate.id) {
//       console.error('Authentication failed: req.cooperate is undefined or missing id');
//       return res.status(401).json({ 
//         error: 'Authentication required',
//         redirect: 'http://localhost:5248/agents/cooperate' 
//       });
//     }

//     const id = req.cooperate.id;
//     console.log(`Fetching productions for id: ${id}`);

//     const [cooperateProductionStaffs, b2bCooperateProductionStaffs] = await Promise.all([
//       CooperateProductionStaffs.findAll({ where: { id } }),
//       B2BCooperateProductionStaffs.findAll({ where: { id } })
//     ]);

//     const productionIds = cooperateProductionStaffs.map(ps => ps.productionId);
//     const b2bProductionIds = b2bCooperateProductionStaffs.map(ps => ps.productionId);

//     console.log(`Production IDs: ${productionIds}, B2B Production IDs: ${b2bProductionIds}`);

//     if (productionIds.length === 0 || b2bProductionIds.length === 0) {
//       return res.status(200).json([]);
//     }

//     if (productionIds.sort().join() !== b2bProductionIds.sort().join()) {
//       console.warn('Production IDs mismatch between adminurbane and agenturbane');
//     }

//     const productions = await CooperateProduction.findAll({
//       where: { id: productionIds },
//       include: [
//         {
//           model: Cooperate,
//           as: 'CooperateMembers',
//           through: { attributes: [] },
//           attributes: ['id', 'id', 'name', 'email', 'phone'],
//         },
//         {
//           model: CooperateProject,
//           as: 'Projects',
//           attributes: ['id', 'name', 'imageUrl'],
//         },
//       ],
//     });

//     const formattedProductions = productions.map(prod => ({
//       id: prod.id,
//       productionName: prod.productionName,
//       gstNo: prod.gstNo,
//       phone: prod.phone,
//       email: prod.email,
//       ownerName: prod.ownerName,
//       cooperateMembers: prod.CooperateMembers.map(c => c.name),
//       ids: prod.CooperateMembers.map(c => c.id),
//       CooperateMembers: prod.CooperateMembers,
//       Projects: prod.Projects,
//     }));

//     return res.status(200).json(formattedProductions);
//   } catch (error) {
//     console.error('Get productions error:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };

// const createProjectByCooperate = async (req, res) => {
//   const { name, imageUrl, productionId } = req.body;
//   try {
//     if (!name || !productionId) {
//       return res.status(400).json({ error: 'Name and productionId are required' });
//     }
//     if (name.length < 3) {
//       return res.status(400).json({ error: 'Project name must be at least 3 characters' });
//     }
//     if (imageUrl && !imageUrl.match(/^https?:\/\/[^\s$.?#].[^\s]*$/)) {
//       return res.status(400).json({ error: 'Invalid image URL format' });
//     }

//     if (!req.cooperate || !req.cooperate.id) {
//       return res.status(401).json({ 
//         error: 'Authentication required',
//         redirect: 'http://localhost:5248/agents/cooperate' 
//       });
//     }

//     const id = req.cooperate.id;

//     const [production, b2bProduction] = await Promise.all([
//       CooperateProduction.findByPk(productionId),
//       B2BCooperateProduction.findByPk(productionId)
//     ]);

//     if (!production || !b2bProduction) {
//       return res.status(404).json({ error: 'Production not found' });
//     }

//     const [cooperateProductionStaff, b2bCooperateProductionStaff] = await Promise.all([
//       CooperateProductionStaffs.findOne({ where: { productionId, id } }),
//       B2BCooperateProductionStaffs.findOne({ where: { productionId, id } })
//     ]);

//     if (!cooperateProductionStaff || !b2bCooperateProductionStaff) {
//       return res.status(403).json({ error: 'Not authorized to add projects to this production' });
//     }

//     let project, b2bProject;
//     await sequelize.transaction(async (t1) => {
//       await b2bsequelize.transaction(async (t2) => {
//         project = await CooperateProject.create({ name, imageUrl, productionId }, { transaction: t1 });
//         b2bProject = await B2BCooperateProject.create({ id: project.id, name, imageUrl, productionId }, { transaction: t2 });
//       });
//     });

//     return res.status(201).json({ message: 'Project created successfully', project });
//   } catch (error) {
//     console.error('Create project error:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };

// const updateProjectByCooperate = async (req, res) => {
//   const { id } = req.params;
//   const { name, imageUrl, productionId } = req.body;
//   try {
//     if (!name || !productionId) {
//       return res.status(400).json({ error: 'Name and productionId are required' });
//     }
//     if (name.length < 3) {
//       return res.status(400).json({ error: 'Project name must be at least 3 characters' });
//     }
//     if (imageUrl && !imageUrl.match(/^https?:\/\/[^\s$.?#].[^\s]*$/)) {
//       return res.status(400).json({ error: 'Invalid image URL format' });
//     }

//     if (!req.cooperate || !req.cooperate.id) {
//       return res.status(401).json({ 
//         error: 'Authentication required',
//         redirect: 'http://localhost:5248/agents/cooperate' 
//       });
//     }

//     const id = req.cooperate.id;

//     const [project, b2bProject] = await Promise.all([
//       CooperateProject.findByPk(id),
//       B2BCooperateProject.findByPk(id)
//     ]);

//     if (!project || !b2bProject) {
//       return res.status(404).json({ error: 'Project not found' });
//     }

//     const [cooperateProductionStaff, b2bCooperateProductionStaff] = await Promise.all([
//       CooperateProductionStaffs.findOne({ where: { productionId: project.productionId, id } }),
//       B2BCooperateProductionStaffs.findOne({ where: { productionId: b2bProject.productionId, id } })
//     ]);

//     if (!cooperateProductionStaff || !b2bCooperateProductionStaff) {
//       return res.status(403).json({ error: 'Not authorized to update this project' });
//     }

//     await sequelize.transaction(async (t1) => {
//       await b2bsequelize.transaction(async (t2) => {
//         await project.update({ name, imageUrl, productionId }, { transaction: t1 });
//         await b2bProject.update({ name, imageUrl, productionId }, { transaction: t2 });
//       });
//     });

//     return res.status(200).json({ message: 'Project updated successfully', project });
//   } catch (error) {
//     console.error('Update project error:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };

// const getProjects = async (req, res) => {
//   try {
//     const { productionId } = req.query;
//     if (!productionId) {
//       return res.status(400).json({ error: 'productionId is required' });
//     }

//     if (!req.cooperate || !req.cooperate.id) {
//       return res.status(401).json({ 
//         error: 'Authentication required',
//         redirect: 'http://localhost:5248/agents/cooperate' 
//       });
//     }

//     const id = req.cooperate.id;

//     const [production, b2bProduction] = await Promise.all([
//       CooperateProduction.findByPk(productionId, {
//         attributes: ['id', 'productionName'],
//         include: [
//           {
//             model: CooperateProject,
//             as: 'Projects',
//             attributes: ['id', 'name', 'imageUrl', 'createdAt', 'updatedAt'],
//           },
//         ],
//       }),
//       B2BCooperateProduction.findByPk(productionId, {
//         attributes: ['id', 'productionName'],
//         include: [
//           {
//             model: B2BCooperateProject,
//             as: 'Projects',
//             attributes: ['id', 'name', 'imageUrl', 'createdAt', 'updatedAt'],
//           },
//         ],
//       })
//     ]);

//     if (!production || !b2bProduction) {
//       return res.status(404).json({ error: 'Production not found' });
//     }

//     const [cooperateProductionStaff, b2bCooperateProductionStaff] = await Promise.all([
//       CooperateProductionStaffs.findOne({ where: { productionId, id } }),
//       B2BCooperateProductionStaffs.findOne({ where: { productionId, id } })
//     ]);

//     if (!cooperateProductionStaff || !b2bCooperateProductionStaff) {
//       return res.status(403).json({ error: 'Not authorized to view projects for this production' });
//     }

//     if (production.Projects.length !== b2bProduction.Projects.length) {
//       console.warn('Projects count mismatch between adminurbane and agenturbane');
//     }

//     return res.status(200).json({
//       productionName: production.productionName,
//       Projects: production.Projects,
//     });
//   } catch (error) {
//     console.error('Get projects error:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// };

// module.exports = {
//   login,
//   getProductionsByCooperate,
//   createProjectByCooperate,
//   updateProjectByCooperate,
//   getProjects
// };