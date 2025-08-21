const { VisaCountry, VisaType } = require('../../models/Visa');
const { Op } = require('sequelize');

const VisaController = {
  // VisaCountry: Get All
  async getAllCountries(req, res) {
    try {
      const countries = await VisaCountry.findAll({
        where: { status: { [Op.ne]: 'INACTIVE' } },
        attributes: ['id', 'name', 'code', 'image', 'status'],
      });
      return res.status(200).json(countries);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  },

  // VisaType: Get All
  async getAllVisaTypes(req, res) {
    try {
      const visaTypes = await VisaType.findAll({
        where: { status: { [Op.ne]: 'INACTIVE' } },
        attributes: ['id', 'countryId', 'typeOfVisa', 'applicationFees', 'createdAt', 'updatedAt'],
        include: [{ model: VisaCountry, as: 'VisaCountry', attributes: ['id', 'name', 'code', 'image'] }],
      });
      return res.status(200).json(visaTypes);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  },
};

module.exports = VisaController;