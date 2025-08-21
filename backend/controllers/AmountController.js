const { Agents } = require('../models/Agents');
const { AgentRegistrations } = require('../models/AgentRegistrations');

const addAgentAmount = async (req, res) => {
  try {
    const { agentId, amount } = req.body;

    if (!agentId || !amount) {
      return res.status(400).json({ message: 'agentId and amount are required' });
    }

    // Parse amount as a float and round to avoid decimal precision issues
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 0) {
      return res.status(400).json({ message: 'Amount must be a valid non-negative number' });
    }

    // Ensure amount is treated as whole INR
    const sanitizedAmount = Math.round(parsedAmount); // Round to nearest integer

    const agentReg = await AgentRegistrations.findByPk(agentId);
    if (!agentReg) {
      return res.status(404).json({ message: 'Agent not found in AgentRegistrations' });
    }

    const agent = await Agents.findOne({ where: { agentId, agentUniqueKey: agentReg.agentUniqueKey } }); // Changed from id to agentId
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found in Agents' });
    }

    // Add the new amount (in INR) to the existing amount
    const currentAmount = agent.amount ? parseFloat(agent.amount) : 0; // Ensure current amount is a number
    const newAmount = currentAmount + sanitizedAmount;
    await agentReg.update({ amount: newAmount });
    await agent.update({ amount: newAmount });

    res.status(200).json({
      message: 'Amount added successfully',
      agent: {
        agentId: agent.agentId, // Changed from id to agentId
        orgName: agent.orgName,
        email: agent.email,
        amount: newAmount, // Returned as whole INR
      },
    });
  } catch (error) {
    console.error('Error adding agent amount:', error.message);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ message: 'Validation error', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
    }
    res.status(500).json({ message: 'Server error during amount update' });
  }
};

const getAgentAmount = async (req, res) => {
  try {
    const { agentId } = req.params;

    const agent = await Agents.findByPk(agentId, {
      attributes: ['agentId', 'orgName', 'email', 'amount'], // Changed from id to agentId
    });
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    const amount = agent.amount ? parseFloat(agent.amount) : 0; // Ensure amount is a number
    res.status(200).json({
      message: 'Agent amount retrieved successfully',
      agent: {
        agentId: agent.agentId, // Changed from id to agentId
        orgName: agent.orgName,
        email: agent.email,
        amount: amount, // Returned as whole INR
      },
    });
  } catch (error) {
    console.error('Error fetching agent amount:', error.message);
    res.status(500).json({ message: 'Server error fetching agent amount' });
  }
};

module.exports = { addAgentAmount, getAgentAmount };

// const {  Agents } = require('../models/Agents');
// const { AgentRegistrations } = require('../models/AgentRegistrations');

// const addAgentAmount = async (req, res) => {
//   try {
//     const { agentId, amount } = req.body;

//     if (!agentId || !amount) {
//       return res.status(400).json({ message: 'agentId and amount are required' });
//     }

//     // Parse amount as a float and round to avoid decimal precision issues
//     const parsedAmount = parseFloat(amount);
//     if (isNaN(parsedAmount) || parsedAmount < 0) {
//       return res.status(400).json({ message: 'Amount must be a valid non-negative number' });
//     }

//     // Ensure amount is treated as whole INR
//     const sanitizedAmount = Math.round(parsedAmount); // Round to nearest integer

//     const agentReg = await AgentRegistrations.findByPk(agentId);
//     if (!agentReg) {
//       return res.status(404).json({ message: 'Agent not found in AgentRegistrations' });
//     }

//     const agent = await Agents.findOne({ where: { id: agentId, agentUniqueKey: agentReg.agentUniqueKey } });
//     if (!agent) {
//       return res.status(404).json({ message: 'Agent not found in Agents' });
//     }

//     // Add the new amount (in INR) to the existing amount
//     const currentAmount = agent.amount ? parseFloat(agent.amount) : 0; // Ensure current amount is a number
//     const newAmount = currentAmount + sanitizedAmount;
//     await agentReg.update({ amount: newAmount });
//     await agent.update({ amount: newAmount });

//     res.status(200).json({
//       message: 'Amount added successfully',
//       agent: {
//         id: agent.id,
//         orgName: agent.orgName,
//         email: agent.email,
//         amount: newAmount, // Returned as whole INR
//       },
//     });
//   } catch (error) {
//     console.error('Error adding agent amount:', error.message);
//     if (error.name === 'SequelizeValidationError') {
//       return res.status(400).json({ message: 'Validation error', errors: error.errors.map(e => ({ field: e.path, message: e.message })) });
//     }
//     res.status(500).json({ message: 'Server error during amount update' });
//   }
// };

// const getAgentAmount = async (req, res) => {
//   try {
//     const { agentId } = req.params;

//     const agent = await Agents.findByPk(agentId, {
//       attributes: ['id', 'orgName', 'email', 'amount'],
//     });
//     if (!agent) {
//       return res.status(404).json({ message: 'Agent not found' });
//     }

//     const amount = agent.amount ? parseFloat(agent.amount) : 0; // Ensure amount is a number
//     res.status(200).json({
//       message: 'Agent amount retrieved successfully',
//       agent: {
//         id: agent.id,
//         orgName: agent.orgName,
//         email: agent.email,
//         amount: amount, // Returned as whole INR
//       },
//     });
//   } catch (error) {
//     console.error('Error fetching agent amount:', error.message);
//     res.status(500).json({ message: 'Server error fetching agent amount' });
//   }
// };

// module.exports = { addAgentAmount, getAgentAmount };