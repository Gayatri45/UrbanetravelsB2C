// const express = require('express');
// const cors = require('cors');
// const cookieParser = require('cookie-parser');
// const agentRoutes = require('./routes/agentroutes');
// const hotelRoutes = require('./Hotels/Hotelapp');
// const visaRoutes = require('./Visa/Visaapp'); // Consolidated visa routes// Sequelize MySQL connection
// const bodyParser = require("body-parser");
// const fileUpload = require("express-fileupload");
// const path = require("path");
// // const galieoapiroutes = require('./routes/galieoapiroutes');
// const galieoApiRoutes = require('./routes/galieoapiroutes');

// const app = express();

// // CORS configuration
// app.use(
//   cors({
//     origin: ['http://localhost:5174', 'http://localhost:5445','http://localhost:5173', 'http://192.168.1.55:5445', 'http://192.168.1.55:5445'],
//     credentials: false,
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization', 'x-agent-unique-key'],
//   })
// );
// app.use(express.json({ limit: '50mb' })); // Default limit for non-multipart
// app.use(express.urlencoded({ limit: '50mb', extended: true }));
// app.use(fileUpload({
//   limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
//   abortOnLimit: true,
//   createParentPath: true, // Create directories if they don't exist
// }));// For handling multipart/form-data
// app.use(cookieParser());

// // Serve static files
// app.use('/upload', express.static(path.join(__dirname, 'upload')));
// app.use('/public', express.static(path.join(__dirname, 'public')));

// // Routes
// app.use('/api/agents', agentRoutes); // Agent routes (includes /verify with verifyToken)
// app.use('/', galieoApiRoutes); // Visa routes (includes /visa, /applications, /razorpay)
// app.use('/', hotelRoutes); // Hotel routes
// app.use('/', visaRoutes); // Visa routes (includes /visa, /applications, /razorpay)
// // app.use('/api', galieoApiRoutes);

// // Health check
// app.get('/health', (req, res) => res.status(200).json({ status: 'OK' }));


// module.exports = app;


const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const agentRoutes = require('./routes/agentroutes');
const hotelRoutes = require('./Hotels/Hotelapp');
const visaRoutes = require('./Visa/Visaapp'); // Consolidated visa routes
const bodyParser = require("body-parser");
const CooperateRoutes = require('./routes/CooperateRoutes');
const fileUpload = require("express-fileupload");
const path = require("path");
const FlightBookingRoute = require('./Flights/routes/FlightBookingRoute')
const galieoapiroutes = require('./routes/galieoapiroutes');
const app = express();

// CORS configuration
app.use(
  cors({
    origin: ['http://localhost:5174', 'http://localhost:5445',  'http://192.168.1.55:5445' ,'http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '50mb' })); // Default limit for non-multipart
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(fileUpload({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  abortOnLimit: true,
  createParentPath: true, // Create directories if they don't exist
}));
app.use(cookieParser());

// Serve static files
app.use('/upload', express.static(path.join(__dirname, 'upload')));
app.use('/public', express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/agents', agentRoutes);
app.use('/api/cooperate', CooperateRoutes);
app.use('/api', galieoapiroutes);  
app.use('/api', FlightBookingRoute);
app.use('/api', hotelRoutes); // Hotel routes
app.use('/api', visaRoutes); 

// Health check
app.get('/health', (req, res) => res.status(200).json({ status: 'OK' }));

// app.listen(3000, () => {
//   console.log("Server running on port 3000");
// });

module.exports = app;