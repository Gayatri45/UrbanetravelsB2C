// // const express = require('express');
// // const cors = require('cors');
// // const cookieParser = require('cookie-parser');
// // const agentRoutes = require('./routes/agentroutes');
// // const hotelRoutes = require('./Hotels/Hotelapp');
// // const visaRoutes = require('./Visa/Visaapp'); // Consolidated visa routes// Sequelize MySQL connection
// // const bodyParser = require("body-parser");
// // const fileUpload = require("express-fileupload");
// // const path = require("path");
// // // const galieoapiroutes = require('./routes/galieoapiroutes');
// // const galieoApiRoutes = require('./routes/galieoapiroutes');

// // const app = express();

// // // CORS configuration
// // app.use(
// //   cors({
// //     origin: ['http://localhost:5174', 'http://localhost:5445','http://localhost:5173', 'http://192.168.1.31:5445', 'http://192.168.1.31:5445'],
// //     credentials: false,
// //     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
// //     allowedHeaders: ['Content-Type', 'Authorization', 'x-agent-unique-key'],
// //   })
// // );
// // app.use(express.json({ limit: '50mb' })); // Default limit for non-multipart
// // app.use(express.urlencoded({ limit: '50mb', extended: true }));
// // app.use(fileUpload({
// //   limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
// //   abortOnLimit: true,
// //   createParentPath: true, // Create directories if they don't exist
// // }));// For handling multipart/form-data
// // app.use(cookieParser());

// // // Serve static files
// // app.use('/upload', express.static(path.join(__dirname, 'upload')));
// // app.use('/public', express.static(path.join(__dirname, 'public')));

// // // Routes
// // app.use('/api/agents', agentRoutes); // Agent routes (includes /verify with verifyToken)
// // app.use('/', galieoApiRoutes); // Visa routes (includes /visa, /applications, /razorpay)
// // app.use('/', hotelRoutes); // Hotel routes
// // app.use('/', visaRoutes); // Visa routes (includes /visa, /applications, /razorpay)
// // // app.use('/api', galieoApiRoutes);

// // // Health check
// // app.get('/health', (req, res) => res.status(200).json({ status: 'OK' }));


// // module.exports = app;

// // const multer = require("multer");
// const express = require('express');
// const cors = require('cors');
// const cookieParser = require('cookie-parser');
// const agentRoutes = require('./routes/agentroutes');
// const hotelRoutes = require('./Hotels/Hotelapp');
// const visaRoutes = require('./Visa/Visaapp'); // Consolidated visa routes
// const bodyParser = require("body-parser");
// const CooperateRoutes = require('./routes/CooperateRoutes');
// const fileUpload = require("express-fileupload");
// // const path = require("path");
// const FlightBookingRoute = require('./Flights/routes/FlightBookingRoute')
// const galieoapiroutes = require('./routes/galieoapiroutes');
// const app = express();

// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// // CORS configuration
// app.use(
//   cors({
//     origin: ['http://localhost:5174', 'http://localhost:5445',  'http://192.168.1.31:5445' ,'http://localhost:5173'],
//     credentials: true,
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization'],
//   })
// );

// // Make sure ~/Documents/uploads exists
// const uploadPath = path.join(process.env.HOME || process.env.USERPROFILE, "Documents/uploads");
// console.log("uploadPath ",uploadPath)
// if (!fs.existsSync(uploadPath)) {
//   fs.mkdirSync(uploadPath, { recursive: true });
// }

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadPath); // Save in Documents/uploads
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + "_" + file.originalname); // Unique filename
//   },
// });

// const upload = multer({ storage });
// // Upload route
// app.post("/api/upload", upload.single("image"), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ success: false, message: "No file uploaded" });
//   }
//   console.log("Path ", req.file)
//   // Return metadata + full local path
//   res.json({
//     success: true,
//     path: req.file.path, // absolute path in Documents/uploads
//     filename: req.file.filename,
//     mimetype: req.file.mimetype,
//     size: req.file.size,
//   });
// });

// app.use(express.json({ limit: '50mb' })); // Default limit for non-multipart
// app.use(express.urlencoded({ limit: '50mb', extended: true }));

// // app.use(fileUpload({
// //   limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
// //   abortOnLimit: true,
// //   createParentPath: true, // Create directories if they don't exist
// // }));
// app.use(cookieParser());

// // Serve static files
// // app.use('/upload', express.static(path.join(__dirname, 'upload')));
// // app.use('/public', express.static(path.join(__dirname, 'public')));
// // // ✅ correct (plural, matches multer destination)
// // app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // Routes
// app.use('/api/agents', agentRoutes);
// app.use('/api/cooperate', CooperateRoutes);
// app.use('/api', galieoapiroutes);  
// app.use('/api', FlightBookingRoute);
// app.use('/api', hotelRoutes); // Hotel routes
// app.use('/api', visaRoutes); 

// // ✅ Keep multer config
// // const storage = multer.diskStorage({
// //   destination: (req, file, cb) => {
// //     cb(null, "uploads/"); // make sure 'uploads' exists
// //   },
// //   filename: (req, file, cb) => {
// //     cb(null, Date.now() + path.extname(file.originalname));
// //   },
// // });

// // const upload = multer({ storage });

// // app.post("/api/upload", upload.single("image"), (req, res) => {
// //   if (!req.file) {
// //     return res.status(400).json({ success: false, message: "No file uploaded" });
// //   }

// //   res.json({
// //     success: true,
// //     file: {
// //       filename: req.file.filename,
// //       mimetype: req.file.mimetype,
// //       size: req.file.size,
// //       path: `/uploads/${req.file.filename}`,
// //     },
// //   });
// // });

// // Health check
// app.get('/health', (req, res) => res.status(200).json({ status: 'OK' }));

// // app.listen(3000, () => {
// //   console.log("Server running on port 3000");
// // });

// module.exports = app;




// server.js / app.js
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { Sequelize } = require("sequelize");

// Routes
const agentRoutes = require("./routes/agentroutes");
const hotelRoutes = require("./Hotels/Hotelapp");
const visaRoutes = require("./Visa/Visaapp");
const CooperateRoutes = require("./routes/CooperateRoutes");
const FlightBookingRoute = require("./Flights/routes/FlightBookingRoute");
const galieoapiroutes = require("./routes/galieoapiroutes");
const { FlightBooking } = require("./models/FlightBooking");
const { SearchRequest } = require("./models/SearchRequest");
// const { Op } = require("sequelize");
const { Op, literal } = require("sequelize");

SearchRequest.findOne({
  where: literal(`JSON_CONTAINS(gdsLocatorCodes, '"D62NJ8"')`)
});

const app = express();
// const fileUpload = require('express-fileupload');
// app.use(fileUpload()); // Must be before your routes

/* -------------------------------
   📌 Middleware Setup
---------------------------------*/

// CORS config
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5445",
      "http://192.168.1.31:5445",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Cookie parser
app.use(cookieParser());

// Body parser
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));


/* -------------------------------
   📌 File Upload Setup (Multer)
---------------------------------*/
const uploadPath = path.join(
  process.env.HOME || process.env.USERPROFILE,
  "Documents/uploads"
);
app.use("/uploads", express.static(uploadPath));
// Ensure upload dir exists
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`),
});

const upload = multer({ storage });

/* -------------------------------
   🖼 Old API (image uploads)
---------------------------------*/
// app.post("/api/upload", upload.single("image"), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ success: false, message: "No file uploaded" });
//   }

//   res.json({
//     success: true,
//     path: req.file.path, // absolute path in Documents/uploads
//     filename: req.file.filename,
//     mimetype: req.file.mimetype,
//     size: req.file.size,
//   });
// });

app.post("/api/upload", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }

  const { locatorCode, searchId } = req.body; // ✅ send this from frontend
  const fileUrl = `http://192.168.1.31:3000/uploads/${req.file.filename}`;

  console.log("locatorCode ", locatorCode)
  try {
    // Update the record in FlightBooking
        // Update the record in FlightBooking
    if (locatorCode && searchId) {
      const request = await SearchRequest.findOne({
        where: { searchRequestId: searchId },
      });
      // console.log("request ", request)

      if (!request) return;

      const locatorCodes = request.locatorCodes || []
      const gdsLocatorCodes = request.gdsLocatorCodes || []

      console.log("locatorCodes ", locatorCodes)

      // Find index of locatorCode in locatorCodes
      const index = locatorCodes.findIndex(code => code === locatorCode)

      if (index === -1) {
        console.log("No matching locator code found")
        return
      }

      const matchedlocatorCodes = locatorCodes[index]
      console.log("locatorCodes ", matchedlocatorCodes)

      // Now search using the correct GDS locator
      const searchRequest = await SearchRequest.findOne({
        where: literal(`JSON_CONTAINS(locatorCodes, '"${matchedlocatorCodes}"')`)
      });
      // console.log("searchRequest ", searchRequest)

      if (searchRequest) {
        // Update SearchRequest with uploaded image URL
        await searchRequest.update({ UploadImageDocumentUrl: fileUrl });

        // Get all related FlightBookings
        const flightBooking = await FlightBooking.findOne({
          where: { searchRequestId: searchRequest.searchRequestId, LocatorCode: matchedlocatorCodes},
        });

        // Update each FlightBooking with same image URL
        // for (const booking of flightBookings) {
         const fb = await flightBooking.update({ UploadImageDocumentUrl: fileUrl });
        // }
      }
    }
    else if (locatorCode) {
      const searchRequest = await SearchRequest.findOne({
        where: literal(`JSON_CONTAINS(gdsLocatorCodes, '"${locatorCode}"')`)
      });
      
      if (searchRequest) {
        // Update SearchRequest with uploaded image URL
        await searchRequest.update({ UploadImageDocumentUrl: fileUrl });

        // 2️⃣ Get all related FlightBookings
        const flightBookings = await FlightBooking.findAll({
          where: { searchRequestId: searchRequest.searchRequestId },
        });

        // 3️⃣ Update each FlightBooking with the same image URL
        for (const booking of flightBookings) {
          await booking.update({ UploadImageDocumentUrl: fileUrl });
        }
      }
    }

    res.json({
      success: true,
      url: fileUrl,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
  } catch (err) {
    console.error("DB update error:", err);
    res.status(500).json({ success: false, message: "Failed to save image in DB" });
  }
});

/* -------------------------------
   📄 New API (PDF uploads)
---------------------------------*/
app.post("/api/upload-pdf", upload.single("pdf"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }

  res.json({
    success: true,
    path: `/uploads/${req.file.filename}`, // relative path for frontend access
    filename: req.file.filename,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });
});

/* -------------------------------
   📂 Serve uploads statically
---------------------------------*/
app.use("/uploads", express.static(uploadPath));


/* -------------------------------
   📌 Routes
---------------------------------*/
app.use("/api/agents", agentRoutes);
app.use("/api/corporate", CooperateRoutes);
app.use("/api", galieoapiroutes);
app.use("/api", FlightBookingRoute);
app.use("/api", hotelRoutes);
app.use("/api", visaRoutes);

/* -------------------------------
   📌 Health Check
---------------------------------*/
app.get("/health", (req, res) => res.status(200).json({ status: "OK" }));

/* -------------------------------
   📌 Export App (for server.js)
---------------------------------*/
module.exports = app;



// /* -------------------------------
//    📌 File Upload Setup (Multer)
// ---------------------------------*/
// const uploadPath = path.join(
//   process.env.HOME || process.env.USERPROFILE,
//   "Documents/uploads"
// );

// if (!fs.existsSync(uploadPath)) {
//   fs.mkdirSync(uploadPath, { recursive: true });
// }

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, uploadPath),
//   filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`),
// });

// const upload = multer({ storage });

// // Upload route
// app.post("/api/upload", upload.single("image"), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ success: false, message: "No file uploaded" });
//   }

//   res.json({
//     success: true,
//     path: req.file.path, // absolute path in Documents/uploads
//     filename: req.file.filename,
//     mimetype: req.file.mimetype,
//     size: req.file.size,
//   });
// });

// // New API
// router.post("/upload-pdf", upload.single("pdf"), (req, res) => {
//   if (!req.file) {
//     return res.status(400).json({ success: false, message: "No file uploaded" });
//   }

//   res.json({
//     success: true,
//     path: `/uploads/${req.file.filename}`,
//     filename: req.file.filename,
//     mimetype: req.file.mimetype,
//     size: req.file.size,
//   });
// });

