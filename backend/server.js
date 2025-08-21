const express = require('express');
const cors = require('cors');
const axios = require('axios');
const xml2js = require('xml2js');
require('dotenv').config();
const app = require('./app'); // Express app
const { adminsequelize } = require('./config/db'); // First DB connection
const { agentsequelize } = require('./config/agentdb'); // Second DB c nnection

const PORT = process.env.PORT;

const City = require('./models/City');
const Airport = require('./models/Airports');
const CityAirport = require('./models/CityAirport');
const Equipment = require('./models/Equipments');
const Country = require('./models/Country');

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Sync both databases and start the server
// async function startServer() {
//   try {
//     await sequelize.sync({ alter: true });
//     console.log('✅ Primary database synced');

//     await agentsequelize.sync({ alter: true });
//     console.log('✅ Agent database synced');

//     app.listen(PORT, () => {
//       console.log(`🚀 Server running on port ${PORT}`);
//     });

//   } catch (err) {
//     console.error('❌ Failed to sync databases:', err);
//   }
// }

// startServer();

// async function saveCitiesToDB(cities) {
//   for (const c of cities) {
//     await City.upsert({
//       code: c.Code,
//       name: c.Name,
//       countryCode: c.CountryCode || null,
//     });
//   }
//   console.log('✅ Cities saved to database');
// }

async function saveCitiesToDB(cities) {
  if (!Array.isArray(cities) || cities.length === 0) return;

  const cityData = cities.map(c => ({
    code: c?.Code,
    name: c?.Name,
    countryCode: c?.CountryCode || null,
    stateCode: c?.StateCode || null, // <-- Include this field
  }));
  await City.bulkCreate(cityData, {
    updateOnDuplicate: ['name', 'countryCode', 'stateCode'], // <-- also update this field
  });

  console.log('✅ Cities saved to database');
}

async function saveAirportsToDB(airports) {

  for (const a of airports) {
    await Airport.upsert({
      code: a.Code,
      name: a.Name,
      cityCode: a.CityCode || null,
      countryCode: a.CountryCode || null,
    });
  }
  console.log('✅ Airports saved to database');
}

async function saveEquipmentToDB(equipments) {

  for (const e of equipments) {
    await Equipment.upsert({
      code: e.Code,
      description: e.Description,
    });
  }
  console.log('✅ Equipments saved to database');
}

async function saveCityAirportCombined(cities, airports) {
  if (!Array.isArray(cities) || !Array.isArray(airports)) return;

  const mergedData = [];

  for (const city of cities) {
    const airport = airports.find(a => a.Code === city.code || a.Code === city.Code);

    if (airport) {
      mergedData.push({
        code: city.code || city.Code,
        cityName: city.name || city.Name,
        airportName: airport.name || airport.Name,
        countryCode: city.countryCode || city.CountryCode,
        stateCode: city.stateCode || city.StateCode || null,
      });
    }    

    const matchingAirports = airports.filter(
      a => a.Code === city.code || a.Code === city.Code
    );

    if (matchingAirports.length > 0) {
      for (const airport of matchingAirports) {
        mergedData.push({
          code: city.code || city.Code,
          cityName: city.name || city.Name,
          airportName: airport.name || airport.Name,
          countryCode: city.countryCode || city.CountryCode,
          stateCode: city.stateCode || city.StateCode || null,
        });
      }
    }
  }
  if (mergedData.length > 0) {
    await CityAirport.bulkCreate(mergedData, {
      updateOnDuplicate: ['cityName', 'airportName', 'countryCode', 'stateCode'],
    });

    console.log(`✅ Saved ${mergedData.length} combined city-airport rows.`);
  } else {
    console.log("⚠️ No city-airport pairs found to merge.");
  }
}

async function saveCountriesToDB(countries) {
  for (const c of countries) {
    await Country.upsert({
      code: c.Code,
      name: c.Name,
      currencyCode: c.CurrencyCode
    });
  }
  console.log('✅ Countries saved to database');
}

// Retry wrapper
async function saveCityAirportCombined(cities, airports) {
  if (!Array.isArray(cities) || !Array.isArray(airports)) return;

  const mergedData = [];
  const matchedCityCodes = new Set();
  const matchedAirportCodes = new Set();

  for (const city of cities) {
    const cityCode = city.code || city.Code;
    const matchingAirports = airports.filter(
      a => a.Code === cityCode
    );

    if (matchingAirports.length > 0) {
      for (const airport of matchingAirports) {
        mergedData.push({
          code: cityCode,
          cityName: city.name || city.Name,
          airportName: airport.name || airport.Name,
          countryCode: city.countryCode || city.CountryCode,
          stateCode: city.stateCode || city.StateCode || null,
        });
        matchedCityCodes.add(cityCode);
        matchedAirportCodes.add(airport.Code);
      }
    }
  }

  // Add unmatched cities
  for (const city of cities) {
    const cityCode = city.code || city.Code;
    if (!matchedCityCodes.has(cityCode)) {
      mergedData.push({
        code: cityCode,
        cityName: city.name || city.Name,
        airportName: null,
        countryCode: city.countryCode || city.CountryCode,
        stateCode: city.stateCode || city.StateCode || null,
      });
    }
  }

  // Add unmatched airports
  for (const airport of airports) {
    const airportCode = airport.Code;
    if (!matchedAirportCodes.has(airportCode)) {
      mergedData.push({
        code: airportCode,
        cityName: null,
        airportName: airport.name || airport.Name,
        countryCode: airport.CountryCode || null,
        stateCode: airport.StateCode || null,
      });
    }
  }

  // Save to DB
  if (mergedData.length > 0) {
    await CityAirport.bulkCreate(mergedData, {
      updateOnDuplicate: ['cityName', 'airportName', 'countryCode', 'stateCode'],
    });

    console.log(`✅ Saved ${mergedData.length} total rows (matched + unmatched).`);
  } else {
    console.log("⚠️ No data to save.");
  }
}

async function withRetry(fn, name, retries = 3, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      await fn();
      return;
    } catch (err) {
      console.error(`❌ ${name} attempt ${i + 1} failed:`, err.message);
      if (i < retries - 1) {
        console.log(`🔁 Retrying ${name} in ${delay / 1000}s...`);
        await new Promise(res => setTimeout(res, delay));
      }
    }
  }
  console.error(`❌ ${name} failed after ${retries} attempts`);
}

// Fetch cities
async function fetchInitialAirportCityData() {
  console.log('🔄 Fetching cities...');
  const res = await axios.get(`http://localhost:${PORT}/api/airportscity`);
  const cities =res.data?.cities || [];
  global.cachedCityAirports = cities
  console.log('✅ Cached cities:', global.cachedCityAirports.length);
  await saveCitiesToDB(cities); // Save to DB
}

// Fetch airports
async function fetchInitialAirportData() {
  console.log('🔄 Fetching airports...');
  const res = await axios.get(`http://localhost:${PORT}/api/airports`);
  const airports = res.data?.airports || [];
  global.cachedAirports = airports
  console.log('✅ Cached airports:', global.cachedAirports.length);
  await saveAirportsToDB(airports); // Save to DB
}

// Fetch equipment
async function fetchInitialEquipmentData() {
  console.log('🔄 Fetching Equipments...');
  const res = await axios.get(`http://localhost:${PORT}/api/equipment`);
  const equipments = res.data?.equipments || [];
  global.cachedEquipments = equipments
  console.log('✅ Cached Equipment:', global.cachedEquipments.length);
  await saveEquipmentToDB(equipments); // Save to DB
}

// Fetch countries
async function fetchInitialCountriesData() {
  console.log('🔄 Fetching Countries...');
  const res = await axios.get(`http://localhost:${PORT}/api/country`);
  const countries = res.data?.countries || [];
  global.cachedCountries = countries
  console.log('✅ Cached countries:', global.cachedCountries.length);
  await saveCountriesToDB(countries); // Save to DB
}

// Start server
async function startServer() {
  try {
    await adminsequelize.sync();
    console.log('✅ Primary DB synced');
    await agentsequelize.sync();
    console.log('✅ Agent DB synced');
    const server = app.listen(PORT, async () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      // After server starts, fetch data
      // await withRetry(fetchInitialAirportCityData, 'City Airport Fetch');
      // await withRetry(fetchInitialAirportData, 'Airport Fetch');
      // await saveCityAirportCombined(global.cachedCityAirports, global.cachedAirports);
      // await withRetry(fetchInitialEquipmentData, 'Equipment Fetch');
      // await withRetry(fetchInitialCountriesData, 'Country Fetch');
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
  }    
}

startServer();

const TRAVELPORT_USERNAME = "TP57303431";
const TRAVELPORT_PASSWORD = "x0bgYDp6";
const TRAVELPORT_APP_KEY = "pp-iMQ2LE5ENerYzmEdUCi6Ph7i3Tt4QjeSpptkZ3q1";
const TRAVELPORT_APP_SECRET = "03f1a513392ccb775609e43de3613854a6cbb49c9f00c7a8f78853108f71ce86";
const TRAVELPORT_ACCESS_GROUP = "95B39AC5-1649-4DAE-A44D-1172532B62A9";
const TRAVELPORT_PCC = "8R3Z";
const TRAVELPORT_OAUTH_URL = "https://oauth.pp.travelport.com/oauth/oauth20/token";
const TRAVELPORT_BASE_URL = "https://api.pp.travelport.com/11/";

// Store access token
let accessToken = null;
let tokenExpiration = null;

// Function to refresh OAuth token
const refreshToken = async () => {
  console.log("Backend: Refreshing Travelport OAuth token");
  try {
    const authHeader = Buffer.from(`${TRAVELPORT_APP_KEY}:${TRAVELPORT_APP_SECRET}`).toString("base64");
    const response = await axios.post(
      TRAVELPORT_OAUTH_URL,
      new URLSearchParams({
        grant_type: "client_credentials",
        username: TRAVELPORT_USERNAME,
        password: TRAVELPORT_PASSWORD,
      }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${authHeader}`,
        },
        timeout: 30000,
      }
    );

    accessToken = response.data.access_token;
    tokenExpiration = Date.now() + response.data.expires_in * 1000;
    console.log("Backend: OAuth token refreshed:", accessToken.substring(0, 20) + "...");
    return accessToken;
  } catch (error) {
    console.error("Backend: Token refresh error:", error.message);
    throw error;
  }
};

// OAuth Authentication Endpoint
app.get("/api/exchange/authenticate", async (req, res) => {
  console.log("Backend: Starting Travelport OAuth authentication");
  try {
    const token = await refreshToken();
    res.json({
      status: "success",
      message: "Authentication successful",
      tokenPreview: token.substring(0, 20) + "...",
    });
  } catch (error) {
    const errorDetails = {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data || null,
    };
    console.error("Backend: Authentication error:", JSON.stringify(errorDetails, null, 2));
    res.status(500).json({
      status: "error",
      error: "Authentication failed",
      details: errorDetails,
    });
  }
});

// Eligibility Check Endpoint
app.get("/api/exchange/eligibility/:value", async (req, res) => {
  const { value } = req.params;
  const { type } = req.query; // 'ticket' or 'locator'
  console.log(`Backend: Checking eligibility for ${type} ${value}`);

  if (!type || !["ticket", "locator"].includes(type)) {
    return res.status(400).json({
      status: "error",
      error: "Invalid or missing type parameter. Use 'ticket' or 'locator'.",
    });
  }

  if (!accessToken || Date.now() >= tokenExpiration) {
    console.log("Backend: Access token missing or expired, refreshing...");
    try {
      await refreshToken();
    } catch (error) {
      const errorDetails = {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data || null,
      };
      console.error("Backend: Token refresh error during eligibility check:", JSON.stringify(errorDetails, null, 2));
      return res.status(401).json({
        status: "error",
        error: "Authentication required",
        details: errorDetails,
      });
    }
  }

  try {
    const traceId = `trace-${Date.now()}`;
    const queryParam = type === "ticket" ? `Ticket=${value}` : `Locator=${value}`;
    // const response = await axios.get(
    //   `${TRAVELPORT_BASE_URL}eligibility/ticketchangeeligibilities?${queryParam}`,
    //   {
    //     [type === "ticket" ? "ticketNumber" : "locator"]: value,
    //     pointOfSale: {
    //       pseudoCityCode: TRAVELPORT_PCC,
    //     },
    //   },
    //   {
    //     headers: {
    //       Authorization: `Bearer ${accessToken}`,
    //       "Content-Type": "application/json",
    //       Accept: "application/json",
    //       XAUTH_TRAVELPORT_ACCESSGROUP: TRAVELPORT_ACCESS_GROUP,
    //       traceId: traceId,
    //     },
    //     timeout: 30000,
    //   }
    // );

    console.log("Making POST request to eligibility API with:");
      console.log("Headers:", {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        XAUTH_TRAVELPORT_ACCESSGROUP: TRAVELPORT_ACCESS_GROUP,
        traceId: traceId,
      });
      console.log("Body:", {
        [type === "ticket" ? "ticketNumber" : "locator"]: value,
        pointOfSale: {
          pseudoCityCode: TRAVELPORT_PCC,
        },
      });

    const response = await axios.get(
      `${TRAVELPORT_BASE_URL}eligibility/ticketchangeeligibilities?recordLocator=BXQK4X&pcc=8R3Z`, // adjust param names if needed
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          Accept: "application/json",
          XAUTH_TRAVELPORT_ACCESSGROUP: TRAVELPORT_ACCESS_GROUP,
          traceId: traceId,
        },
        timeout: 30000,
      }
    );

    console.log("Eligibility response:",response.data);
    console.log("Backend: Eligibility response:", JSON.stringify(response.data, null, 2));

    const isEligible = response.data.eligibility?.status === "Eligible";
    res.json({
      status: "success",
      isEligible: isEligible,
      data: response.data.eligibility || {},
    });
  } catch (error) {
    const errorDetails = {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data || null,
    };

    console.log(errorDetails);
    console.error("Backend: Eligibility check error:", JSON.stringify(errorDetails, null, 2));
    res.status(500).json({
      status: "error",
      error: "Eligibility check failed",
      details: errorDetails,
    });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  console.log("Backend: Health check requested");
  res.json({ status: "Backend server is running" });
});

const fs = require('fs');
const path = require('path');
const { trace } = require('console');

// Create a writable stream for logging
const logStream = fs.createWriteStream(
  path.join(__dirname, 'logs', 'xmlLogs.txt'),
  { flags: 'a' },
);

// Ensure the logs directory exists
if (!fs.existsSync(path.join(__dirname, 'logs'))) {
  fs.mkdirSync(path.join(__dirname, 'logs'));
}

// Override console.log
const originalLog = console.log;
console.log = function (...args) {
  // Write to console
  originalLog.apply(console, args);

  // Join log arguments and write to file
  const logMessage =
    args
      .map((arg) =>
        typeof arg === 'string' ? arg : JSON.stringify(arg, null, 2),
      )
      .join(' ') + '\n';
  logStream.write(logMessage);
};

// app.listen(2511, () => {
//   console.log('Server running on port 2511');
// }); 

{/* <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
               xmlns:univ="http://www.travelport.com/schema/universal_v52_0"
                 xmlns:com="http://www.travelport.com/schema/common_v52_0">
        <soapenv:Header/>
        <soapenv:Body>
          <univ:UniversalRecordCancelReq Version="2" TraceId="${traceId}" TargetBranch="${UAPI_BRANCH_CODE}">
            <com:BillingPointOfSaleInfo OriginApplication="UAPI" />
            <univ:UniversalRecordLocatorCode>${supplierLocatorCode}</univ:UniversalRecordLocatorCode>
          </univ:UniversalRecordCancelReq>
        </soapenv:Body>
      </soapenv:Envelope> */}      
      
    //   <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
    //               xmlns:univ="http://www.travelport.com/schema/universal_v52_0"
    //               xmlns:com="http://www.travelport.com/schema/common_v52_0">
    //     <soapenv:Header/>
    //   <soapenv:Body>
    //     <univ:UniversalRecordCancelReq UniversalRecordLocatorCode="${supplierLocatorCode}" Version="2" TraceId="${traceId}" TargetBranch="${UAPI_BRANCH_CODE}">
    //       <com:BillingPointOfSaleInfo OriginApplication="UAPI" />
    //     </univ:UniversalRecordCancelReq>
    //   </soapenv:Body>
    // </soapenv:Envelope>
// const optionalServicesXML = optionalServices?.['air:OptionalService'].map((optionalService)=>{
//   return `
// <air:OptionalService Type="${optionalService.Type}" TotalPrice="${optionalService.TotalPrice}"
// SupplierCode="${optionalService.SupplierCode}" CreateDate="${optionalService.CreateDate}"
// ServiceStatus="Offered" SequenceNumber="${optionalService.SequenceNumber}" ServiceSubCode="${optionalService.ServiceSubCode}"
// SSRCode="${optionalService.SSRCode}" IssuanceReason="${optionalService.IssuanceReason}" Key="${optionalService.Key}"
// AssessIndicator="MileageOrCurrency" InclusiveOfTax="${optionalService.InclusiveOfTax}"
// InterlineSettlementAllowed="${optionalService.InterlineSettlementAllowed}"
// GeographySpecification="${optionalService.GeographySpecification}"
// Source="${optionalService.Source}" ViewableOnly="${optionalService.ViewableOnly}" ProviderCode="1G"
// Quantity="${optionalService.Quantity}" BasePrice="${optionalService.BasePrice}"
// ApproximateTotalPrice="${optionalService.TotalPrice}" ApproximateBasePrice="${optionalService.BasePrice}"
// Taxes="${optionalService.Taxes}" IsRepriceRequired="${optionalService.IsRepriceRequired}">
//     <com:ServiceData BookingTravelerRef="${optionalService?.['common_v52_0:ServiceData'].BookingTravelerRef}"
//     AirSegmentRef="${optionalService?.['common_v52_0:ServiceData'].AirSegmentRef}" TravelerType="ADT" Data="${selectedSeats[0]?.seatNumber}"/>
//     <com:ServiceInfo>
//       <com:Description>${optionalService?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description']}</com:Description>
//     </com:ServiceInfo>
//     <com:Remark>${optionalService.SupplierCode} ${segment.FlightNumber} - ${optionalService.TotalPrice} PER PASSENGER ${optionalService?.['air:BrandingInfo'].CommercialName}</com:Remark>
//     <air:TaxInfo Category="${optionalService?.['air:TaxInfo']?.Category}" Amount="${optionalService?.['air:TaxInfo']?.Amount}"
//     Key="${optionalService?.['air:TaxInfo']?.Key}" />
//     <air:EMD FulfillmentType="${optionalService?.['air:EMD']?.FulfillmentType}" AssociatedItem="${optionalService?.['air:EMD']?.AssociatedItem}"
//     RefundReissueIndicator="${optionalService?.['air:EMD']?.RefundReissueIndicator}" Commissionable="${optionalService?.['air:EMD']?.Commissionable}"
//     Booking="${optionalService?.['air:EMD']?.Booking}"
//      FulfillmentTypeDescription="${optionalService?.['air:EMD']?.FulfillmentTypeDescription}" />
//     <air:AdditionalInfo Category="S7" />
//     <air:FeeApplication Code="${optionalService?.['air:FeeApplication']?.Code}">${optionalService?.['air:FeeApplication']?._}</air:FeeApplication>
//     <air:BrandingInfo Key="${optionalService?.['air:BrandingInfo']?.Key}"
//     CommercialName="${optionalService?.['air:BrandingInfo']?.CommercialName}">
//       <air:Title Type="${optionalService?.['air:BrandingInfo']?.['air:Title']?.Type}"
//       LanguageCode="${optionalService?.['air:BrandingInfo']?.['air:Title']?.LanguageCode}">${optionalService?.['air:BrandingInfo']?.['air:Title']?._}</air:Title>
//       <air:AirSegmentRef Key="${optionalService?.['air:BrandingInfo']?.['air:AirSegmentRef']?.Key}" />
//     </air:BrandingInfo>
//   </air:OptionalService>`
// });


  // const searchRequestXML = `
    //  <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
    //   <soap:Body>
    //     <air:LowFareSearchReq xmlns:com="http://www.travelport.com/schema/common_v52_0" 
    //     xmlns:air="http://www.travelport.com/schema/air_v52_0" AuthorizedBy="MNM" SolutionResult="false" 
    //     TraceId="${traceId}" TargetBranch="${UAPI_BRANCH_CODE}">
    //     <BillingPointOfSaleInfo xmlns="http://www.travelport.com/schema/common_v52_0" OriginApplication="UAPI"/>
    //     <air:SearchAirLeg>
    //         <air:SearchOrigin><com:CityOrAirport Code="${origin}" /></air:SearchOrigin>
    //         <air:SearchDestination><com:CityOrAirport Code="${destination}" /></air:SearchDestination>
    //         <air:SearchDepTime PreferredTime="${departureDate}" />
    //       </air:SearchAirLeg>
    //       ${returnDate ? `<air:SearchAirLeg>
    //         <air:SearchOrigin><com:CityOrAirport Code="${destination}" /></air:SearchOrigin>
    //         <air:SearchDestination><com:CityOrAirport Code="${origin}" /></air:SearchDestination>
    //         <air:SearchDepTime PreferredTime="${returnDate}" />
    //       </air:SearchAirLeg>` : ''
    //       }        
    //     <air:AirSearchModifiers FaresIndicator="AllFares" ETicketability="Yes">
    //       <air:PreferredProviders><com:Provider Code="1G"/></air:PreferredProviders>           
    //     </air:AirSearchModifiers>       
    //     ${generatePassengerXML(adults, infants, children)}    
    //     <air:AirPricingModifiers FaresIndicator="AllFares" ETicketability="Yes"> </air:AirPricingModifiers>
    //     </air:LowFareSearchReq>
    //   </soap:Body>
    //   </soap:Envelope>  
    // `;
          
  // const airPricingInfos = pricingInfosOutbound?.['air:AirPricingInfo']
  //     .filter(pricingInfo => pricingInfo?.['air:PassengerType']?.Code === 'ADT') // Only ADT
  //     .map((pricingInfo) => {
  //   const bookingTravelerRef = ADTBookingTravelerRef; // Only ADT will pass, so we can use this directly

  //   return `<air:AirPricingInfo AirPricingInfoGroup="10001" Key="${pricingInfo.Key}"  TotalPrice="${pricingInfo.TotalPrice}" BasePrice="${pricingInfo.BasePrice}" 
  //       ApproximateTotalPrice="${pricingInfo.ApproximateTotalPrice}" ApproximateBasePrice="${pricingInfo.ApproximateBasePrice}" 
  //       ApproximateTaxes="${pricingInfo.ApproximateTaxes}" Taxes="${pricingInfo.Taxes}" LatestTicketingTime="${pricingInfo.LatestTicketingTime}" 
  //       PricingMethod="${pricingInfo.PricingMethod}" IncludesVAT="${pricingInfo.IncludesVAT}" ETicketability="${pricingInfo.ETicketability}" 
  //       PlatingCarrier="${pricingInfo.PlatingCarrier}" ProviderCode="1G">            
  //         ${(Array.isArray(pricingInfo?.['air:FareInfo']) 
  //         ? pricingInfo['air:FareInfo'] 
  //         : [pricingInfo?.['air:FareInfo']]
  //         ).map(fareInfo => {
  //         // Endorsements
  //         let endorsementXML = '';
  //         const endorsement = fareInfo?.['common_v52_0:Endorsement'];
  //         if (Array.isArray(endorsement)) {
  //           endorsementXML = endorsement.map(e => `<common_v52_0:Endorsement Value="${e.Value}" />`).join('');
  //         } else if (endorsement?.Value) {
  //           endorsementXML = `<common_v52_0:Endorsement Value="${endorsement.Value}" />`;
  //         }
  //         // Brand
  //         const brandObj = fareInfo?.['air:Brand'] || {};
  //         const brandFound = brandObj.BrandFound;
  //         const upSellBrandFound = brandObj.UpSellBrandFound;
  //         let brand = '';
  //         if (brandFound && upSellBrandFound) {
  //           brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandFound="${upSellBrandFound}"/>`;
  //         } else if (brandFound && !upSellBrandFound) {
  //           brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
  //         } else if (!brandFound && upSellBrandFound) {
  //           brand = `<air:Brand Key="${brandObj.Key}" UpSellBrandFound="${upSellBrandFound}" BrandID="${brandObj.BrandID}"/>`;
  //         } else {
  //           brand = `<air:Brand Key="${brandObj.Key}" BrandID="${brandObj.BrandID}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
  //         }
  //         return `
  //           <air:FareInfo Key="${fareInfo.Key}" FareBasis="${fareInfo.FareBasis}" PassengerTypeCode="${fareInfo.PassengerTypeCode}" 
  //             Origin="${fareInfo.Origin}" Destination="${fareInfo.Destination}" EffectiveDate="${fareInfo.EffectiveDate}" DepartureDate="${fareInfo.DepartureDate}" 
  //             Amount="${fareInfo.Amount}" NegotiatedFare="${fareInfo.NegotiatedFare}" NotValidBefore="${fareInfo.NotValidBefore || ''}" 
  //             NotValidAfter="${fareInfo.NotValidAfter || ''}" TaxAmount="${fareInfo.TaxAmount}">              
  //             ${endorsementXML}
  //             <air:FareRuleKey FareInfoRef="${fareInfo?.['air:FareRuleKey']?.FareInfoRef}" ProviderCode="1G">
  //               ${fareInfo?.['air:FareRuleKey']?._}
  //             </air:FareRuleKey>
  //             ${brand}
  //           </air:FareInfo>`;
  //         }).join('')
  //       }
  //       ${(Array.isArray(pricingInfo?.['air:BookingInfo']) 
  //           ? pricingInfo['air:BookingInfo'] 
  //           : [pricingInfo?.['air:BookingInfo']]
  //         ).map(bookingInfo => 
  //           `<air:BookingInfo BookingCode="${bookingInfo.BookingCode}" CabinClass="${bookingInfo.CabinClass}" FareInfoRef="${bookingInfo.FareInfoRef}" SegmentRef="${bookingInfo.SegmentRef}" HostTokenRef="${bookingInfo.HostTokenRef}"/>`
  //         ).join('')
  //       }
  //       ${(Array.isArray(pricingInfo?.['air:TaxInfo']) 
  //           ? pricingInfo['air:TaxInfo'] 
  //           : [pricingInfo?.['air:TaxInfo']]
  //         ).map(taxInfo => 
  //           `<air:TaxInfo Category="${taxInfo.Category}" Amount="${taxInfo.Amount}" Key="${taxInfo.Key}"/>`
  //         ).join('')
  //       }
  //       <air:FareCalc>${pricingInfo?.['air:FareCalc']}</air:FareCalc>
  //       <air:PassengerType Code="${pricingInfo?.['air:PassengerType']?.Code}" BookingTravelerRef="${bookingTravelerRef}"/>
  //       <air:AirPricingModifiers ETicketability="${pricingInfo?.ETicketability}" FaresIndicator="AllFares"/>
  //     </air:AirPricingInfo>`;
  // });

  // const airPricingInfosReturn = pricingInfosReturn?.['air:AirPricingInfo']
  //   ?.filter(pricingInfo => pricingInfo?.['air:PassengerType']?.Code === 'ADT') // Only ADT
  //   .map((pricingInfo) => {
  //     const bookingTravelerRef = ADTBookingTravelerRef;
  //     return `<air:AirPricingInfo AirPricingInfoGroup="10002" Key="${pricingInfo.Key}" TotalPrice="${pricingInfo.TotalPrice}" BasePrice="${pricingInfo.BasePrice}"
  //       ApproximateTotalPrice="${pricingInfo.ApproximateTotalPrice}" ApproximateBasePrice="${pricingInfo.ApproximateBasePrice}"
  //       ApproximateTaxes="${pricingInfo.ApproximateTaxes}" Taxes="${pricingInfo.Taxes}" LatestTicketingTime="${pricingInfo.LatestTicketingTime}"
  //       PricingMethod="${pricingInfo.PricingMethod}" IncludesVAT="${pricingInfo.IncludesVAT}" ETicketability="${pricingInfo.ETicketability}"
  //       PlatingCarrier="${pricingInfo.PlatingCarrier}" ProviderCode="1G">
  //       ${(Array.isArray(pricingInfo?.['air:FareInfo']) ? pricingInfo['air:FareInfo'] : [pricingInfo?.['air:FareInfo']])
  //         .map(fareInfo => {
  //           let endorsementXML = '';
  //           const endorsement = fareInfo?.['common_v52_0:Endorsement'];
  //           if (Array.isArray(endorsement)) {
  //             endorsementXML = endorsement.map(e => `<common_v52_0:Endorsement Value="${e.Value}" />`).join('');
  //           } else if (endorsement?.Value) {
  //             endorsementXML = `<common_v52_0:Endorsement Value="${endorsement.Value}" />`;
  //           }

  //           const brandObj = fareInfo?.['air:Brand'] || {};
  //           const brandFound = brandObj.BrandFound;
  //           const upSellBrandFound = brandObj.UpSellBrandFound;
  //           let brand = '';
  //           if (brandFound && upSellBrandFound) {
  //             brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandFound="${upSellBrandFound}"/>`;
  //           } else if (brandFound && !upSellBrandFound) {
  //             brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
  //           } else if (!brandFound && upSellBrandFound) {
  //             brand = `<air:Brand Key="${brandObj.Key}" UpSellBrandFound="${upSellBrandFound}" BrandID="${brandObj.BrandID}"/>`;
  //           } else {
  //             brand = `<air:Brand Key="${brandObj.Key}" BrandID="${brandObj.BrandID}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
  //           }

  //           return `
  //             <air:FareInfo Key="${fareInfo.Key}" FareBasis="${fareInfo.FareBasis}" PassengerTypeCode="${fareInfo.PassengerTypeCode}"
  //               Origin="${fareInfo.Origin}" Destination="${fareInfo.Destination}" EffectiveDate="${fareInfo.EffectiveDate}"
  //               DepartureDate="${fareInfo.DepartureDate}" Amount="${fareInfo.Amount}" NegotiatedFare="${fareInfo.NegotiatedFare}"
  //               NotValidBefore="${fareInfo.NotValidBefore || ''}" NotValidAfter="${fareInfo.NotValidAfter || ''}" TaxAmount="${fareInfo.TaxAmount}">
  //               ${endorsementXML}
  //               <air:FareRuleKey FareInfoRef="${fareInfo?.['air:FareRuleKey']?.FareInfoRef}" ProviderCode="1G">${fareInfo?.['air:FareRuleKey']?._}</air:FareRuleKey>
  //               ${brand}
  //             </air:FareInfo>`;
  //         }).join('')}
  //       ${(Array.isArray(pricingInfo?.['air:BookingInfo']) 
  //         ? pricingInfo['air:BookingInfo'] 
  //         : [pricingInfo?.['air:BookingInfo']])
  //         .map(bookingInfo => 
  //           `<air:BookingInfo BookingCode="${bookingInfo.BookingCode}" CabinClass="${bookingInfo.CabinClass}" FareInfoRef="${bookingInfo.FareInfoRef}" SegmentRef="${bookingInfo.SegmentRef}" HostTokenRef="${bookingInfo.HostTokenRef}"/>`
  //         ).join('')}
  //       ${(Array.isArray(pricingInfo?.['air:TaxInfo']) 
  //         ? pricingInfo['air:TaxInfo'] 
  //         : [pricingInfo?.['air:TaxInfo']])
  //         .map(taxInfo => 
  //           `<air:TaxInfo Category="${taxInfo.Category}" Amount="${taxInfo.Amount}" Key="${taxInfo.Key}"/>`
  //         ).join('')}
  //       <air:FareCalc>${pricingInfo?.['air:FareCalc']}</air:FareCalc>
  //       <air:PassengerType Code="ADT" BookingTravelerRef="${bookingTravelerRef}"/>
  //       <air:AirPricingModifiers ETicketability="${pricingInfo?.ETicketability}" FaresIndicator="AllFares"></air:AirPricingModifiers>
  //     </air:AirPricingInfo>`;
  //  });
