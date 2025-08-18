const { sequelize, Visas } = require('./config/db');
require('dotenv').config();

const seedVisas = async () => {
  try {
    // Connect to the database
    await sequelize.authenticate();
    console.log('✅ MySQL adminurbane connection established.');

    // Delete existing visas
    console.log('Deleting existing visas...');
    await Visas.destroy({ where: {} });

    // Visa data to seed
    const visas = [
      {
        country: 'Egypt',
        priceRange: '₹15,000 - ₹25,000',
        status: 'Active',
        image: 'https://images.pexels.com/photos/71241/pexels-photo-71241.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        title: 'Egypt Visa',
        subtitle: 'Discover ancient wonders in Egypt',
        typesOfVisa: ['Tourist Visa', 'Business Visa'],
        validity: ['6 months', '1 year', '2 years', '6 years', '10 years'],
      },
      {
        country: 'UK',
        priceRange: '₹25,000 - ₹50,000',
        status: 'Active',
        image: 'https://images.pexels.com/photos/163037/london-street-phone-cabin-163037.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        title: 'UK Visa',
        subtitle: 'Study or explore the UK',
        typesOfVisa: ['Tourist Visa', 'Student Visa', 'Business Visa'],
        validity: ['6 months', '1 year', '2 years', '6 years', '10 years'],
      },
      {
        country: 'USA',
        priceRange: '₹30,000 - ₹60,000',
        status: 'Active',
        image: 'https://images.pexels.com/photos/356844/pexels-photo-356844.jpeg',
        title: 'USA Visa',
        subtitle: 'Work or travel to the USA',
        typesOfVisa: ['Tourist Visa', 'Work Visa', 'Student Visa'],
        validity: ['6 months', '1 year', '2 years', '6 years', '10 years'],
      },
    ];

    // Insert visa data
    await Visas.bulkCreate(visas);
    console.log('Visa data seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error.message);
    process.exit(1);
  }
};

seedVisas();