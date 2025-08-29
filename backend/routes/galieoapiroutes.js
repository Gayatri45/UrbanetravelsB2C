require('dotenv').config();
const nodemailer = require('nodemailer');
const express = require('express');
const router = express.Router();
const axios = require('axios');
const xml2js = require('xml2js');
const moment = require('moment');
const { Op } = require('sequelize'); 
const { Sequelize } = require('sequelize');

const City = require('../models/City'); // Adjust the path if needed
const Airport = require('../models/Airports');
const CityAirport = require('../models/CityAirport');
const Equipment = require('../models/Equipments');
const { SearchRequest } = require('../models/SearchRequest');
// const { AirPricingInfo, AirSegment, BookingTraveler } = require('../models/PNRs');
// const { b2bsequelize } = require('../config/db');
const { agentsequelize } = require('../config/agentdb');
const { Agents } = require('../models/Agents');
// const { PNR } = require('../models/PNR');
// const { BookingTraveler } = require('../models/BookingTraveler');
const { AirSegment } = require('../models/AirSegment');
const { AirPricingInfo } = require('../models/AirPricingInfo');
// const SearchRequest = require('../models/SearchRequest');

const { generateRandomCode, generateRandomKey, generateCustomKey, removeINR, toNumber, removeMillisecondsFromDateTime, 
    generatePassengerXML, generatePassengerBookingRef, processFlightSegments, getBookingClassCodes } = require('../utils/services');
const SectorDetails = require('../models/sectorDetails');
const { FlightBooking } = require('../models/FlightBooking');
const { FlightTravelers } = require('../models/FlightTravelers');
const { SSRs } = require('../models/SSRs');
const { BookingInfo } = require('../models/BookingInfo');
const { PassengerType } = require('../models/PassengerType');
const FareInfo = require('../models/FareInfo');
const { TaxInfo } = require('../models/TaxInfo');
const { TravelersSSRs } = require('../models/TravelersSSRs');
const BaggageAllowance = require('../models/BaggageAllowance');
const Endorsement = require('../models/Endorsement');
const Brand = require('../models/Brand');
const BrandText = require('../models/BrandText');
const BrandTitle = require('../models/BrandTitle');
const { AirFreeSeatsAssigment } = require('../models/AirFreeSeatsAssigment');
const Country = require('../models/Country');
const OptionalService = require('../models/OptionalService');
const OptionalServices = require('../models/OptionalServices');
const OptionalServicesTotal = require('../models/OptionalServicesTotal');
const EMD = require('../models/EMD');
const { login } = require('../controllers/CooperateController');

if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
  console.error('Missing GMAIL_USER or GMAIL_PASS in .env file');
  throw new Error('Email configuration missing');
}

// Configure transporter with Gmail service
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER, // Ensure this is set in .env (e.g., your-email@gmail.com)
    pass: process.env.GMAIL_PASS, // Ensure this is an App Password from Google
  },
  logger: true, // Enable logging for debugging
  debug: true, // Show debug output
});

// Helper function to send email with AirCreateReservationRsp data
const generatePNREmailTemplate = (airCreateReservationRsp, agentInfo) => {
  const universalRecord = airCreateReservationRsp['universal:UniversalRecord'];
  const airReservation = universalRecord['air:AirReservation'];
  const providerReservationInfo = universalRecord['universal:ProviderReservationInfo'];
  const supplierLocator = airReservation?.['common_v52_0:SupplierLocator'];
  const airSegments = Array.isArray(airReservation?.['air:AirSegment'])
    ? airReservation['air:AirSegment']
    : [airReservation?.['air:AirSegment']].filter(Boolean);
  const airPricingInfos = Array.isArray(airReservation?.['air:AirPricingInfo'])
    ? airReservation['air:AirPricingInfo']
    : [airReservation?.['air:AirPricingInfo']].filter(Boolean);
  const bookingTravelers = Array.isArray(universalRecord['common_v52_0:BookingTraveler'])
    ? universalRecord['common_v52_0:BookingTraveler']
    : [universalRecord['common_v52_0:BookingTraveler']].filter(Boolean);

  const agentName = agentInfo?.agentName || 'N/A';
  const agentId = agentInfo?.agentId || 'N/A';

  const travelerRows = bookingTravelers.map(traveler => {
    const name = traveler['common_v52_0:BookingTravelerName'] || {};
    const phone = Array.isArray(traveler['common_v52_0:PhoneNumber'])
      ? traveler['common_v52_0:PhoneNumber'][0]
      : traveler['common_v52_0:PhoneNumber'] || {};
    const email = Array.isArray(traveler['common_v52_0:Email'])
      ? traveler['common_v52_0:Email'][0]
      : traveler['common_v52_0:Email'] || {};
    const address = Array.isArray(traveler['common_v52_0:Address'])
      ? traveler['common_v52_0:Address'][0]
      : traveler['common_v52_0:Address'] || {};

    const addressLine = [
      address['common_v52_0:AddressName'] || 'N/A',
      address['common_v52_0:Street'] || 'N/A',
      address['common_v52_0:City'] || 'N/A',
      address['common_v52_0:State'] || 'N/A',
      address['common_v52_0:PostalCode'] || 'N/A',
      address['common_v52_0:Country'] || 'N/A'
    ].filter(field => field !== 'N/A').join(', ');

    return `
      <tr>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${traveler.TravelerType || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${name.Prefix || ''} ${name.First || ''} ${name.Last || ''}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${phone.Number || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${email.EmailID || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${addressLine}</td>
      </tr>
    `;
  }).join('');

  const segmentRows = airSegments.map(segment => {
    const departureTime = segment?.DepartureTime
      ? moment(segment?.DepartureTime).format('DD MMM YYYY, hh:mm A z')
      : 'N/A';
    const arrivalTime = segment?.ArrivalTime
      ? moment(segment?.ArrivalTime).format('DD MMM YYYY, hh:mm A z')
      : 'N/A';

    return `
      <tr>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment?.Carrier || 'N/A'} ${segment?.FlightNumber || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment?.Origin || 'N/A'} to ${segment?.Destination || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${departureTime}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${arrivalTime}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment?.CabinClass || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${segment['air:FlightDetails']?.OriginTerminal || 'N/A'} / ${segment['air:FlightDetails']?.DestinationTerminal || 'N/A'}</td>
      </tr>
    `;
  }).join('');

  const pricingRows = airPricingInfos.map(pricing => `
      <tr>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.TotalPrice || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.BasePrice || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.Taxes || 'N/A'}</td>
        <td style="border: 1px solid #E5E7EB; padding: 12px; font-size: 14px; color: #4B5563;">${pricing.Refundable || 'N/A'}</td>
      </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>PNR Submission - Urbane Travels</title>
      <style>
        body { margin: 0; padding: 0; font-family: Verdana, Arial, sans-serif; background-color: #FFF7ED; line-height: 1.6; }
        .container { max-width: 800px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .header { padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-top-left-radius: 12px; border-top-right-radius: 12px; }
        .header img { max-width: 160px; height: auto; display: block; margin: 0 auto; }
        .content { padding: 20px; }
        .content h1 { font-size: 26px; color: #F97316; margin: 0 0 20px; text-align: center; font-weight: 600; }
        .content h2 { font-size: 20px; color: #F97316; margin: 20px 0 10px; font-weight: 600; }
        .content p { font-size: 16px; color: #4B5563; line-height: 1.6; margin: 0 0 20px; }
        .highlight { color: #F97316; font-weight: bold; }
        .info-box { background-color: #FFF7ED; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .info-box .label { font-size: 14px; color: #F97316; font-weight: 600; margin-bottom: 5px; }
        .info-box .value { font-size: 16px; color: #4B5563; font-weight: 500; }
        .table-container { margin: 20px 0; }
        .table-container table { width: 100%; border-collapse: collapse; }
        .table-container th { background-color: #FFF7ED; color: #F97316; font-weight: 600; font-size: 14px; padding: 12px; border: 1px solid #E5E7EB; text-align: left; }
        .table-container td { font-size: 14px; color: #4B5563; padding: 12px; border: 1px solid #E5E7EB; }
        .footer { padding: 20px; text-align: center; background: linear-gradient(135deg, #F97316, #F59E0B); border-bottom-left-radius: 12px; border-bottom-right-radius: 12px; }
        .footer p { font-size: 12px; color: #ffffff; margin: 0; line-height: 1.5; }
        .footer a { color: #FFF7ED; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://urbanetravels.com/assets/logo-B5NpkEZW.png" alt="Urbane Travels Logo">
        </div>
        <div class="content">
          <h1>PNR Submission</h1>
          <p>Dear Urbane Travels Agent Team,</p>
          <p>I, <span class="highlight">${agentName}</span> (Agent ID: <span class="highlight">${agentId}</span>), have successfully submitted the following PNR for flight booking. Please review the details below for processing.</p>
          <div class="info-box">
            <div class="label">PNR Locator Code</div>
            <div class="value">${universalRecord.LocatorCode || 'N/A'}</div>
          </div>
          <div class="info-box">
            <div class="label">GDS Code</div>
            <div class="value">${providerReservationInfo?.LocatorCode || 'N/A'}</div>
          </div>
          <div class="info-box">
            <div class="label">AIR PNR</div>
            <div class="value">${supplierLocator?.SupplierLocatorCode || 'N/A'}</div>
          </div>
          <h2>Traveler Details</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                ${travelerRows || '<tr><td colspan="5" style="text-align: center; padding: 12px;">No traveler data available</td></tr>'}
              </tbody>
            </table>
          </div>
          <h2>Flight Details</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Cabin Class</th>
                  <th>Terminals (Origin/Destination)</th>
                </tr>
              </thead>
              <tbody>
                ${segmentRows || '<tr><td colspan="6" style="text-align: center; padding: 12px;">No flight data available</td></tr>'}
              </tbody>
            </table>
          </div>
          <h2>Pricing Details</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Total Price</th>
                  <th>Base Price</th>
                  <th>Taxes</th>
                  <th>Refundable</th>
                </tr>
              </thead>
              <tbody>
                ${pricingRows || '<tr><td colspan="4" style="text-align: center; padding: 12px;">No pricing data available</td></tr>'}
              </tbody>
            </table>
          </div>
          <p>Please process the above PNR at your earliest convenience. For any clarifications, I can be reached via the agent portal.</p>
          <p>Regards,<br><strong class="highlight">${agentName}</strong><br>Agent ID: ${agentId}</p>
        </div>
        <div class="footer">
          <p>Urbane Travels © ${new Date().getFullYear()} | <a href="https://www.urbanetravels.com">www.urbanetravels.com</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Email sending function with enhanced debugging
const sendReservationEmail = async (airCreateReservationRsp, rawResponseData, passengerDetails, agentInfo) => {
  logInfo('Attempting to send reservation email', {
    agentInfo,
    hasUniversalRecord: !!airCreateReservationRsp['universal:UniversalRecord'],
    hasPassengerEmail: !!passengerDetails?.contact?.email,
  });

  try {
    // Validate inputs
    if (!rawResponseData) {
      throw new Error('Missing raw response data for email');
    }
    if (!airCreateReservationRsp) {
      throw new Error('Missing AirCreateReservationRsp in response');
    }
    if (!airCreateReservationRsp['universal:UniversalRecord']) {
      throw new Error('Missing UniversalRecord in AirCreateReservationRsp');
    }
    if (!passengerDetails?.contact?.email) {
      throw new Error('Missing recipient email in passenger details');
    }
    if (!agentInfo?.agentId || !agentInfo?.agentName) {
      throw new Error('Missing agent information (agentId or agentName)');
    }

    // Generate email HTML
    const emailHtml = generatePNREmailTemplate(airCreateReservationRsp, agentInfo);
    logInfo('Email HTML generated', { emailHtmlLength: emailHtml.length });

    // Email options
    const mailOptions = {
      from: `"Urbane Travels" <${process.env.GMAIL_USER}>`,
      to: 'pankajsbisht88@gmail.com',
      subject: `PNR Submission - ${airCreateReservationRsp['universal:UniversalRecord'].LocatorCode || 'N/A'} by ${agentInfo.agentName}`,
      html: emailHtml,
    };

    // Verify transporter
    try {
      await transporter.verify();
      logInfo('Email transporter verified successfully');
    } catch (verifyError) {
      throw new Error(`Transporter verification failed: ${verifyError.message}`);
    }

    // Send email
    const info = await transporter.sendMail(mailOptions);
    logInfo('PNR submission email sent', { messageId: info.messageId });
    return info;
  } catch (error) {
    logError('Failed to send PNR submission email', {
      message: error.message,
      stack: error.stack,
      code: error.code,
      agentInfo,
      passengerEmail: passengerDetails?.contact?.email,
    });
    throw error;
  }
};

// Optional: Setup for XML parsing if needed
const parser = new xml2js.Parser({
  explicitArray: false,
  ignoreAttrs: false,
  mergeAttrs: true,
});

router.get('/', (req, res) => {
  res.send('API is running...');
});

router.get('/equipment', async (req, res) => {
  try {
    // 1. Get all equipment data
    const equipmentXML = ` <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:util="http://www.travelport.com/schema/util_v48_0"
        xmlns:com="http://www.travelport.com/schema/common_v48_0">
        <soapenv:Header/>
        <soapenv:Body>
          <util:ReferenceDataSearchReq AuthorizedBy="user" TargetBranch="${process.env.UAPI_BRANCH_CODE}">
            <com:BillingPointOfSaleInfo OriginApplication="UAPI"/>
            <util:ReferenceDataSearchItem Type="Equipment"/>
          </util:ReferenceDataSearchReq>
        </soapenv:Body>
      </soapenv:Envelope>`;

      console.log(equipmentXML)

    const equipmentResponse = await axios.post(process.env.REFERENCE_ENDPOINT, equipmentXML, {
      headers: {
        'Content-Type': 'text/xml',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        SOAPAction: 'http://www.travelport.com/service/util_v48_0/ReferenceDataSearchReq',
      },
      responseType: 'text',
    });

    console.log(equipmentResponse.data)
    const equipmentParsed = await parser.parseStringPromise(equipmentResponse.data);    
    // console.log("equipmentParsed", equipmentParsed)
    const equipments = equipmentParsed?.['SOAP:Envelope']?.['SOAP:Body']?.['util:ReferenceDataSearchRsp']?.['util:Equipment'] || [];
    console.log(equipments)
    res.json({
      equipments: equipments,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
});

router.get('/getEquipment', async (req, res) => {
  const input = req.query.equipment;

  if (!input) {
    return res.status(400).json({ error: 'Input is required (equipment)' });
  }
  // console.log(input)
  try {
    // Using Sequelize's `findAll` with a WHERE clause
    const matched = await Equipment.findAll({
      where: {
        code: input // or { [Op.like]: `%${input}%` } if partial match is needed
      }
    });

    // console.log(matched)

    if (matched.length === 0) {
      // console.log("❌ No matches found.");
      return res.status(404).json({ message: 'No matches found' });
    }

    const data = matched.map(item => item.get({ plain: true }));
    const uniqueEquipmentCodes = [...new Set(data.map(item => item.code))];

    // console.log(`✅ Found ${matched.length} matched results for input: '${input}'`);
    return res.json({
      matchedEquipmentCodes: uniqueEquipmentCodes,
      fullData: data
    });

  } catch (error) {
    console.error('❌ Error in /getEquipment:', error.message);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

router.get('/country', async (req, res) => {
  try {
    // 1. Get all equipment data
    const countryXML = ` <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:util="http://www.travelport.com/schema/util_v48_0"
        xmlns:com="http://www.travelport.com/schema/common_v48_0">
        <soapenv:Header/>
        <soapenv:Body>
          <util:ReferenceDataSearchReq AuthorizedBy="user" TargetBranch="${process.env.UAPI_BRANCH_CODE}">
            <com:BillingPointOfSaleInfo OriginApplication="UAPI"/>
            <util:ReferenceDataSearchItem Type="Country"/>
          </util:ReferenceDataSearchReq>
        </soapenv:Body>
      </soapenv:Envelope>`;

    console.log(countryXML)

    const countrytResponse = await axios.post(process.env.REFERENCE_ENDPOINT, countryXML, {
      headers: {
        'Content-Type': 'text/xml',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        SOAPAction: 'http://www.travelport.com/service/util_v48_0/ReferenceDataSearchReq',
      },
      responseType: 'text',
    });

    console.log(countrytResponse.data)
    const countryParsed = await parser.parseStringPromise(countrytResponse.data);    
    // console.log("equipmentParsed", equipmentParsed)
    const countries = countryParsed?.['SOAP:Envelope']?.['SOAP:Body']?.['util:ReferenceDataSearchRsp']?.['util:Country'] || [];
    console.log(countries)
    res.json({
      countries: countries,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
});

router.get('/getCountries', async (req, res) => {
  try {
    // Get all countries from the database
    const countries = await Country.findAll();

    if (!countries || countries.length === 0) {
      return res.status(404).json({ message: 'Country not found' });
    }
    return res.json({ countries });
  } catch (error) {
    console.error('❌ Error in /getCountries:', error.message);
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/getCountryByCode', async (req, res) => {
  try {
    const { code } = req.params;
    // const code = req.query.code;

    console.log("country code ",code)

    // Find a country by code (assuming you have a "code" field in your Country schema)
    const country = await Country.findOne({where: {code: code.toUpperCase()} });
    console.log(country)

    if (!country) {
      return res.status(404).json({ message: `Country not found for code: ${code}` });
    }
    return res.json({ country });
  } catch (error) {
    console.error('❌ Error in /getCountryByCode:', error.message);
    return res.status(500).json({
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/airportscity', async (req, res) => {

  try {
    // 1. Get all city data
    const cityXML = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:util="http://www.travelport.com/schema/util_v48_0"
        xmlns:com="http://www.travelport.com/schema/common_v48_0">
        <soapenv:Header/>
        <soapenv:Body>
          <util:ReferenceDataSearchReq AuthorizedBy="user" TargetBranch="${process.env.UAPI_BRANCH_CODE}">
            <com:BillingPointOfSaleInfo OriginApplication="UAPI"/>
            <util:ReferenceDataSearchItem Type="City"/>
          </util:ReferenceDataSearchReq>
        </soapenv:Body>
      </soapenv:Envelope>`;

      console.log(cityXML)

    const cityResponse = await axios.post(process.env.REFERENCE_ENDPOINT, cityXML, {
      headers: {
        'Content-Type': 'text/xml',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        SOAPAction: 'http://www.travelport.com/service/util_v48_0/ReferenceDataSearchReq',
      },
      responseType: 'text',
    });

    console.log(cityResponse.data)
    const cityParsed = await parser.parseStringPromise(cityResponse.data);    
    // console.log("cityParsed", cityParsed)
    const cities = cityParsed?.['SOAP:Envelope']?.['SOAP:Body']?.['util:ReferenceDataSearchRsp']?.['util:City'] || [];
    // console.log(cities)
    res.json({
      cities: cities,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
});

router.get('/airports', async (req, res) => {

  try {
    // 2. Fetch all airports
    const airportXML = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
        xmlns:util="http://www.travelport.com/schema/util_v48_0"
        xmlns:com="http://www.travelport.com/schema/common_v48_0">
        <soapenv:Header/>
        <soapenv:Body>
          <util:ReferenceDataSearchReq AuthorizedBy="user" TargetBranch="${process.env.UAPI_BRANCH_CODE}">
            <com:BillingPointOfSaleInfo OriginApplication="UAPI"/>
            <util:ReferenceDataSearchItem Type="Airport"/>
          </util:ReferenceDataSearchReq>
        </soapenv:Body>
      </soapenv:Envelope>`;

    console.log(airportXML)
    const airportResponse = await axios.post(process.env.REFERENCE_ENDPOINT, airportXML, {
      headers: {
        'Content-Type': 'text/xml',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        SOAPAction: 'http://www.travelport.com/service/util_v48_0/ReferenceDataSearchReq',
      },
      responseType: 'text',
    });

    console.log(airportResponse.data)
    const airportParsed = await parser.parseStringPromise(airportResponse.data);
    const airports = airportParsed?.['SOAP:Envelope']?.['SOAP:Body']?.['util:ReferenceDataSearchRsp']?.['util:Airport'] || [];
    res.json({
      airports: airports,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
});

// Fetch cities from DB
router.get('/db-cities', async (req, res) => {
  try {
    const cities = await City.findAll();
    console.log(cities)
    res.json({ cities });
  } catch (err) {
    console.error('❌ Error fetching cities:', err);
    res.status(500).json({ error: 'Failed to fetch cities' });
  }
});

// Fetch airports from DB
router.get('/db-airports', async (req, res) => {
  try {
    const airports = await Airport.findAll();
    res.json({ airports });
  } catch (err) {
    console.error('❌ Error fetching airports:', err);
    res.status(500).json({ error: 'Failed to fetch airports' });
  }
});

router.get('/airports-by-citys', async (req, res) => {
  const cityName = req.query.city?.toLowerCase();

  if (!cityName) {
    return res.status(400).json({ error: 'City name is required' });
  }

  try {
     const cities = await City.findAll();

      // Convert each Sequelize model instance to plain JSON
      const cityData = cities.map(city => city.get({ plain: true }));

      // Normalize user input
      const normalizedInput = cityName?.toLowerCase() || "";

      console.log("Search Input:", normalizedInput);

      // Match cities that include the input in name or code
      const matchedCities = cityData.filter(c =>
        c?.name?.toLowerCase().includes(normalizedInput) ||
        c?.code?.toLowerCase().includes(normalizedInput)
      );

      if (!matchedCities || matchedCities.length === 0) {
        return res.status(404).json({ error: 'City not found' });
      }

    // console.log(matchedCities)
    const airports = await Airport.findAll();
    const airportsData = airports.map(city => city.get({ plain: true }));

    // console.log(airportsData); // ✅ This is plain JSON  
   
    const cityCodes = matchedCities.map(c => c.Code);
    const uniqueCityCodes = [...new Set(cityCodes)]; // Remove duplicate

    // ✅ Filter airports by multiple city codes
    const matchedAirports = airportsData
      .filter(a => uniqueCityCodes.includes(a?.CityCode))
      .map(a => ({
        code: a?.Code,
        name: a?.Name,
        country: a?.CountryCode,
        cityCode: a?.CityCode,
      }));

      // console.log(matchedAirports)

    res.json({
      matchedCityCodes: uniqueCityCodes,
      airports: matchedAirports,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
});

// router.get('/airports-by-city', async (req, res) => {
//   const cityName = req.query.city?.toLowerCase();

//   if (!cityName) {
//     return res.status(400).json({ error: 'City name is required' });
//   }

//   try {
//     // 1. Fetch cities and convert to plain JSON
//     const cities = await City.findAll();
//     const cityData = cities.map(city => city.get({ plain: true }));

//     const normalizedInput = cityName.toLowerCase();
//     // console.log("🔍 Search Input:", normalizedInput);

//     // 2. Match cities by name or code
//     const matchedCities = cityData.filter(c =>
//       c?.name?.toLowerCase().includes(normalizedInput) ||
//       c?.code?.toLowerCase().includes(normalizedInput)
//     );

//     if (matchedCities.length === 0) {
//       return res.status(404).json({ error: 'City not found' });
//     }

//     // 3. Extract unique city codes
//     const cityCodes = matchedCities.map(c => c.code);
//     const uniqueCityCodes = [...new Set(cityCodes)];

//     // 4. Fetch airports and filter by matched city codes
//     const airports = await Airport.findAll();
//     const airportData = airports.map(a => a.get({ plain: true }));

//     const matchedAirports = airportData
//       .filter(a => uniqueCityCodes.includes(a?.cityCode))
//       .map(a => ({
//         code: a.code,
//         name: a.name,
//         country: a.countryCode,
//         cityCode: a.cityCode,
//         stateCode: a.stateCode || null,
//       }));

//     console.log("✅ Matched Airports:", matchedAirports.length);

//     return res.json({
//       matchedCityCodes: uniqueCityCodes,
//       airports: matchedAirports,
//     });
//   } catch (error) {
//     console.error('❌ Error in /airports-by-city:', error.message);
//     return res.status(500).json({ error: 'Something went wrong', details: error.message });
//   }
// });

// router.get('/airports-by-city', async (req, res) => {
//   const input = req.query.city?.toLowerCase();

//   if (!input) {
//     return res.status(400).json({ error: 'City or airport code is required' });
//   }

//   try {
//     // 1. Fetch all airports once
//     const airports = await Airport.findAll();
//     const airportData = airports.map(a => a.get({ plain: true }));

//     // console.log(airportData)

//     // 2. Try to match input with airport code or name
//     const directMatch = airportData.filter(a =>
//       a?.code?.toLowerCase().includes(input) 
//     );

//     console.log(directMatch)

//     if (directMatch.length > 0) {
//       const filteredAirports = filterOneAirportPerCity(directMatch);
//       console.log("✅ Found via Airport Match:", filteredAirports.length);

//       return res.json({
//         matchedCityCodes: [...new Set(filteredAirports.map(a => a.cityCode))],
//         airports: filteredAirports,
//       });
//     }

//     // 3. Fallback: Search cities if no direct airport match
//     const cities = await City.findAll();
//     const cityData = cities.map(c => c.get({ plain: true }));

//     const matchedCities = cityData.filter(c =>
//       c?.name?.toLowerCase().includes(input) ||
//       c?.code?.toLowerCase().includes(input) || 
//       c?.cityCode?.toLowerCase().includes(input)
//     );

//     if (matchedCities.length === 0) {
//       return res.status(404).json({ error: 'No matching city or airport found' });
//     }

//     console.log(matchedCities)

//     const uniqueCityCodes = [...new Set(matchedCities.map(c => c.code))];

//     const matchedCityAirports = airportData.filter(a =>
//       uniqueCityCodes.includes(a.cityCode)
//     );

//     const filteredAirports = filterOneAirportPerCity(matchedCityAirports);

//     console.log("✅ Found via City Match:", filteredAirports.length);

//     return res.json({
//       matchedCityCodes: uniqueCityCodes,
//       airports: filteredAirports,
//     });
//   } catch (error) {
//     console.error('❌ Error in /airports-by-city:', error.message);
//     return res.status(500).json({ error: 'Something went wrong', details: error.message });
//   }
// });

// 🔧 Helper to pick only one airport per cityCode

router.get('/airports-by-city', async (req, res) => {
  const input = req.query.city?.toLowerCase();

  if (!input) {
    return res.status(400).json({ error: 'City or airport code is required' });
  }

  try {
    const airports = await Airport.findAll();
    const airportData = airports.map(a => a.get({ plain: true }));

    const directMatch = airportData.filter(a =>
      a?.code?.toLowerCase().includes(input) 
    );

    // console.log(directMatch)

    if (directMatch.length > 0) {
      const filteredAirports = filterOneAirportPerCity(directMatch);
      console.log("✅ Found via Airport Match:", filteredAirports.length);

      return res.json({
        matchedCityCodes: [...new Set(filteredAirports.map(a => a.cityCode))],
        airports: filteredAirports,
      });
    }

    // Get cities
    const cities = await City.findAll();
    const cityData = cities.map(c => c.get({ plain: true }));

    const matchedCities = cityData.filter(c =>
      c?.name?.toLowerCase().includes(input) ||
      c?.code?.toLowerCase().includes(input) 
    );

    // console.log(matchedCities)
    // Collect city codes from matched cities
    const cityCodesFromCities = matchedCities.map(c => c.code);

    // console.log(cityCodesFromCities)
    // 1. Also check if any airport has name or city match
    const airportCityCodeMatches = airportData
      .filter(a => 
        a?.name?.toLowerCase().includes(input) || 
        a?.cityCode?.toLowerCase().includes(input)
      )
      .map(a => a.code)
      .filter(code => code); // filters out null/undefined/empty

    // console.log(airportCityCodeMatches);

    // 2. Combine all matched city codes (after filtering)
    const allMatchedCityCodes = [...new Set([
      ...cityCodesFromCities.filter(code => code), // optional: in case cities also contain null
      ...airportCityCodeMatches
    ])];

    // console.log(allMatchedCityCodes)

    // Filter airports by these city codes
    const matchedCityAirports = airportData.filter(a =>
      allMatchedCityCodes.includes(a.code) ||
      allMatchedCityCodes.includes(a.cityCode)
    );

    // console.log(matchedCityAirports)
    // const filteredAirports = filterOneAirportPerCity(matchedCityAirports);

    console.log("✅ Found via City Match:", matchedCityAirports.length);

    return res.json({
      matchedCityCodes: allMatchedCityCodes,
      airports: matchedCityAirports,
    });

  } catch (error) {
    console.error('❌ Error in /airports-by-city:', error.message);
    return res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
});

// router.get('/city-airports', async (req, res) => {
//   const input = req.query.city?.toLowerCase();

//   if (!input) {
//     return res.status(400).json({ error: 'Input is required (city or airport code/name)' });
//   }

//   try {
//     const cityAirports = await CityAirport.findAll();
//     const data = cityAirports.map(item => item.get({ plain: true }));

//     let isMatched = false;
//     // Match by code (airport or city), city name, or airport name
//     let matched = null;
    
//     matched = data.filter(item =>
//       item?.code?.toLowerCase().includes(input) 
//     );
    
//     if(!matched){
//         isMatched = true;
//     }
//     if(!isMatched){
//        matched = data.filter(item =>
//           item?.cityName?.toLowerCase().includes(input) ||
//           item?.airportName?.toLowerCase().includes(input)
//         );
//     }
   
//     console.log(matched)
//     if (matched.length === 0) {
//       console.log("❌ No matches found.");
//       return res.status(404).json({ message: 'No matches found' });
//     }

//     const uniqueCityCodes = [...new Set(matched.map(item => item.code))];

//     console.log(`✅ Found ${matched.length} matched results for input: '${input}'`);

//     return res.json({
//       matchedCityCodes: uniqueCityCodes,
//       cityAirports: matched,
//     });

//   } catch (error) {
//     console.error('❌ Error in /city-airports-by-input:', error.message);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

router.get('/city-airports', async (req, res) => {
  const input = req.query.city?.toLowerCase();

  if (!input) {
    return res.status(400).json({ error: 'Input is required (city or airport code/name)' });
  }

  try {
    const cityAirports = await CityAirport.findAll();
    const data = cityAirports.map(item => item.get({ plain: true }));

    let matched = data.filter(item =>
      item?.code?.toLowerCase().includes(input)
    );
    // If no matches by code, check by cityName or airportName
    if (matched.length === 0) {
      matched = data.filter(item =>
        item?.cityName?.toLowerCase().includes(input) ||
        item?.airportName?.toLowerCase().includes(input)
      );
    }
    if (matched.length === 0) {
      console.log("❌ No matches found.");
      return res.status(404).json({ message: 'No matches found' });
    }

    const uniqueCityCodes = [...new Set(matched.map(item => item.code))];
    console.log(`✅ Found ${matched.length} matched results for input: '${input}'`);
    return res.json({
      matchedCityCodes: uniqueCityCodes,
      cityAirports: matched,
    });

  } catch (error) {
    console.error('❌ Error in /city-airports:', error.message);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

function filterOneAirportPerCity(airports) {
  const seenCityCodes = new Set();
  const filtered = [];

  for (const a of airports) {
    if (!seenCityCodes.has(a.cityCode)) {
      filtered.push({
        code: a.code,
        name: a.name,
        country: a.countryCode,
        cityCode: a.cityCode,
        stateCode: a.stateCode || null,
      });
      seenCityCodes.add(a.cityCode);
    }
  }

  return filtered;
}

router.post('/search-flights', async (req, res) => {
  try {
    const { origin, destination, departureDate, returnDate, adults, children, infants, bookingClass, tripType, multiCity, originAirport, destinationAirport, isInternationalTrip} = req.body;
    console.log('Received Search Request:', req.body);
    const traceId = `TRACE_${Date.now()}`;   
    // Determine if the flight is international
    // const isInternationalTrip = originAirport?.country !== 'IN' || destinationAirport?.country !== 'IN';
    // console.log(isInternationalTrip);
    let searchLegsXML = '';
    if (tripType === 'multi-city' && Array.isArray(multiCity)) {
      // Generate multiple air legs for multi-city trips
      searchLegsXML = multiCity.map(segment => {
        return `<air:SearchAirLeg>
            <air:SearchOrigin><com:CityOrAirport Code="${segment?.origin}" /></air:SearchOrigin>
            <air:SearchDestination><com:CityOrAirport Code="${segment?.destination}" /></air:SearchDestination>
            <air:SearchDepTime PreferredTime="${segment?.departureDate}" />
            <air:AirLegModifiers>
             <air:PreferredCabins>
              <com:CabinClass Type="${bookingClass}"/>
            </air:PreferredCabins>
            </air:AirLegModifiers>
          </air:SearchAirLeg>`;
      }).join('');
    } else {
      // One-way or round-trip
      searchLegsXML = `<air:SearchAirLeg>
          <air:SearchOrigin><com:CityOrAirport Code="${origin}" /></air:SearchOrigin>
          <air:SearchDestination><com:CityOrAirport Code="${destination}" /></air:SearchDestination>
          <air:SearchDepTime PreferredTime="${departureDate}" />
           <air:AirLegModifiers>
             <air:PreferredCabins>
              <com:CabinClass Type="${bookingClass}"/>
            </air:PreferredCabins>          
            </air:AirLegModifiers>
        </air:SearchAirLeg>`;

      if (tripType === 'round-trip' && returnDate && isInternationalTrip) {
        searchLegsXML += `<air:SearchAirLeg>
            <air:SearchOrigin><com:CityOrAirport Code="${destination}" /></air:SearchOrigin>
            <air:SearchDestination><com:CityOrAirport Code="${origin}" /></air:SearchDestination>
            <air:SearchDepTime PreferredTime="${returnDate}" />
             <air:AirLegModifiers>
             <air:PreferredCabins>
              <com:CabinClass Type="${bookingClass}"/>
            </air:PreferredCabins>
            </air:AirLegModifiers>
          </air:SearchAirLeg> `;
      }
    }
    // Final XML
    const searchRequestXML = `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
        <soap:Body>
          <air:LowFareSearchReq 
            xmlns:com="http://www.travelport.com/schema/common_v52_0"
            xmlns:air="http://www.travelport.com/schema/air_v52_0"
            AuthorizedBy="UrbaneTravels" SolutionResult="false"
            TraceId="${traceId}" TargetBranch="${process.env.UAPI_BRANCH_CODE}">
            <BillingPointOfSaleInfo xmlns="http://www.travelport.com/schema/common_v52_0" OriginApplication="UAPI"/>
            ${searchLegsXML}
            <air:AirSearchModifiers ETicketability="Yes">
              <air:PreferredProviders>
                <com:Provider Code="1G"/>
              </air:PreferredProviders>
            <PermittedCabins xmlns="http://www.travelport.com/schema/air_v52_0">
              <CabinClass Type="${bookingClass}" xmlns="http://www.travelport.com/schema/common_v52_0"/>
            </PermittedCabins>
            </air:AirSearchModifiers>
            ${generatePassengerXML(adults, infants, children)}
            <air:AirPricingModifiers ETicketability="Yes"/>
          </air:LowFareSearchReq>
        </soap:Body>
      </soap:Envelope>`;               
    // <com:Provider Code="ACH"/>
    console.log('Search XML Request:', searchRequestXML); // <com:Provider Code="ACH"/> FaresIndicator="PublicFaresOnly" 
    const response = await axios.post(process.env.UAPI_URL, searchRequestXML, {
      headers: {
        'Content-Type': 'application/soap+xml;charset=UTF-8',
        SOAPAction:
          'http://www.travelport.com/service/air_v52_0/LowFareSearchReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        Connection: 'Keep-Alive',
        'Accept-Encoding': 'gzip',
      },
      responseType: 'text',
    });
    console.log('Search Raw Response:', response.data);
    parser.parseString(response.data, (err, result) => {
      // console.log(pricingSolutions);
      function normalizeArray(item) {
        return Array.isArray(item) ? item : item ? [item] : [];
      }
      if (err) {
        console.error('Error parsing XML:', err);
        return res.status(500).json({ error: 'Failed to parse XML response' });
      }
      const envelope = result['SOAP:Envelope'] || result['soapenv:Envelope'];
      if (!envelope)
        return res.status(500).json({ error: 'No Envelope found in response' });
      const body = envelope['SOAP:Body'] || envelope['soapenv:Body'];
      if (!body)
        return res.status(500).json({ error: 'No Body found in response' });
      const lowFareSearchRsp = body['air:LowFareSearchRsp'];
      if (!lowFareSearchRsp) {
        return res.status(404).json({
          traceId: traceId || null,
          lowFareSearchRsp: [],
          updatedPricingSolutions: [],
        });
      }
      const airSegmentList = lowFareSearchRsp['air:AirSegmentList']?.['air:AirSegment'];

      const flights = [];
      if (airSegmentList) {
        const segments = Array.isArray(airSegmentList)
          ? airSegmentList
          : [airSegmentList];
        // console.log(segments);
        segments.forEach((segment) => {
          flights.push({
            Key: segment?.Key,
            Group: segment?.Group || '0',
            Carrier: segment?.Carrier,
            FlightNumber: segment?.FlightNumber,
            Origin: segment?.Origin,
            Destination: segment?.Destination,
            DepartureTime: segment?.DepartureTime,
            ArrivalTime: segment?.ArrivalTime,
            FlightTime: segment?.FlightTime || '0',
            Distance: segment?.Distance || '0',
            ETicketability: segment?.ETicketability || 'Yes',
            Equipment: segment?.Equipment || 'UNK', // Include Equipment from response or default to 'UNK'
            ChangeOfPlane: segment?.ChangeOfPlane || 'false',
            ParticipantLevel: segment?.ParticipantLevel || 'Secure Sell',
            LinkAvailability: segment?.LinkAvailability || 'true',
            PolledAvailabilityOption:
              segment?.PolledAvailabilityOption ||
              'Cached status used. Polled avail exists',
            OptionalServicesIndicator:
              segment?.OptionalServicesIndicator || 'false',
            AvailabilitySource: segment?.AvailabilitySource || 'P',
            AvailabilityDisplayType:
              segment?.AvailabilityDisplayType || 'Fare Shop/Optimal Shop',
            ProviderCode: segment?.['air:AirAvailInfo']?.ProviderCode,
            FlightDetailsRef: segment?.['air:FlightDetailsRef']?.Key,
          });
        });
      }
      // console.log(flights);
      // Group flights into outbound (Group 0) and return (Group 1)
      const outboundFlights = flights.filter((f) => f.Group === '0');
      const returnFlights = flights.filter((f) => f.Group === '1');
      // console.log(outboundFlights);
      // Process outbound and return trips
      const trip = [];
      // Process outbound flights
      const outboundTrips = [];
      let currentOutboundTrip = [];
      outboundFlights.forEach((flight, index) => {
        if (index === 0 || currentOutboundTrip.length === 0) {
          currentOutboundTrip = [flight];
        } else if (
          currentOutboundTrip[currentOutboundTrip.length - 1].Destination === flight.Origin
        ) {
          currentOutboundTrip.push(flight);
        } else {
          outboundTrips.push(
            processFlightSegments(currentOutboundTrip, origin, destination),
          );
          currentOutboundTrip = [flight];
        }
      });
      if (currentOutboundTrip.length > 0) {
        outboundTrips.push(
          processFlightSegments(currentOutboundTrip, origin, destination),
        );
      }
      trip.push(...outboundTrips);
      // Process return flights
      if (returnDate) {
        const returnTrips = [];
        let currentReturnTrip = [];
        returnFlights.forEach((flight, index) => {
          if (index === 0 || currentReturnTrip.length === 0) {
            currentReturnTrip = [flight];
          } else if (
            currentReturnTrip[currentReturnTrip.length - 1].Destination === flight.Origin
          ) {
            currentReturnTrip.push(flight);
          } else {
            returnTrips.push(
              processFlightSegments(currentReturnTrip, destination, origin),
            );
            currentReturnTrip = [flight];
          }
        });
        if (currentReturnTrip.length > 0) {
          returnTrips.push(
            processFlightSegments(currentReturnTrip, destination, origin),
          );
        }
        trip.push(...returnTrips);
      }

      let updatedPricingSolutions = null;
      if(isInternationalTrip){
        const pricingSolutions = normalizeArray(lowFareSearchRsp['air:AirPricingSolution'] || lowFareSearchRsp['air:AirPricePointList']?.['air:AirPricePoint']) || [];
        const airSegments = lowFareSearchRsp['air:AirSegmentList']?.['air:AirSegment'] || [];
        const flightDetails = lowFareSearchRsp['air:FlightDetailsList']?.['air:FlightDetails'] || [];
        const fareInfoDetails = lowFareSearchRsp['air:FareInfoList']?.['air:FareInfo'] || [];
        const hostTokenList = lowFareSearchRsp['air:HostTokenList']?.['common_v52_0:HostToken']    

        // Create lookup maps for airSegments, fareInfoDetails, and flightDetails
        const createLookupMaps = (segments, fareInfos, flightDetails, hostTokenList) => {
          const segmentMap = new Map();
          const fareInfoMap = new Map();
          const flightDetailsMap = new Map();
          const hostTokenListMap = new Map();

          normalizeArray(segments).forEach((segment) => {
            if (segment?.Key) {
              segmentMap.set(segment?.Key, segment);
            }
          });

          normalizeArray(fareInfos).forEach((fareInfo) => {
            if (fareInfo?.Key) {
              fareInfoMap.set(fareInfo.Key, fareInfo);
            }
          });

          normalizeArray(flightDetails).forEach((flight) => {
            if (flight?.Key) {
              flightDetailsMap.set(flight.Key, flight);
            }
          });

          if(Array.isArray(hostTokenList)){
            normalizeArray(hostTokenList).forEach((token) => {
              if (token?.Key) hostTokenListMap.set(token.Key, token);
            });
          }     

          return { segmentMap, fareInfoMap, flightDetailsMap, hostTokenListMap};
        };
        // Process pricing solutions and attach segment, fare, and flight details
        const processPricingSolutions = (pricingSolutions, airSegments, fareInfoDetails, flightDetails, hostTokenList) => {
          const { segmentMap, fareInfoMap, flightDetailsMap, hostTokenListMap } = createLookupMaps(airSegments, fareInfoDetails, flightDetails, hostTokenList);

          return normalizeArray(pricingSolutions).map((pricePoint) => {
            const pricingInfos = normalizeArray(pricePoint?.['air:AirPricingInfo']);

            pricingInfos.forEach((pricingInfo) => {
              const flightOptions = normalizeArray(pricingInfo?.['air:FlightOptionsList']?.['air:FlightOption']);

              flightOptions.forEach((flightOption) => {
                const options = normalizeArray(flightOption?.['air:Option']);

                options.forEach((option) => {
                  const bookingInfos = normalizeArray(option?.['air:BookingInfo']);

                  bookingInfos.forEach((bookingInfo) => {
                    // Attach segment details
                    const segmentRefKey = bookingInfo?.SegmentRef;
                    if (segmentRefKey) {
            const segment = segmentMap.get(segmentRefKey);
            if (segment) {
              bookingInfo.segmentDetails = segment;
            } else {
              console.warn(`No segment found for SegmentRef: ${segmentRefKey}`);
            }
                    } else {
            console.warn(`Missing SegmentRef in bookingInfo:`, bookingInfo);
                    }

                    const HostTokenRefKey = bookingInfo?.HostTokenRef;
                    if (HostTokenRefKey) {
            const hostToken = hostTokenListMap.get(HostTokenRefKey);
              if (hostToken) {
                bookingInfo.hostTokenDetails = hostToken;
              } else {
                console.warn(`No segment found for SegmentRef: ${HostTokenRefKey}`);
              }
                    }

                    // Attach fare info details
                    const fareInfoRefKey = bookingInfo?.FareInfoRef;
                    if (fareInfoRefKey) {
            const fareInfo = fareInfoMap.get(fareInfoRefKey);
            if (fareInfo) {
              bookingInfo.fareInfoDetails = fareInfo;
            } else {
              console.warn(`No fare info found for FareInfoRef: ${fareInfoRefKey}`);
            }
                    } else {
            console.warn(`Missing FareInfoRef in bookingInfo:`, bookingInfo);
                    }

                    // Attach flight details
                    const flightDetailsKey = bookingInfo?.segmentDetails?.['air:FlightDetailsRef']?.Key;
                    if (flightDetailsKey) {
            const flight = flightDetailsMap.get(flightDetailsKey);
            if (flight) {
              bookingInfo.segmentDetails['air:FlightDetailsRef'].FlightDetail = flight;
            } else {
              console.warn(`No flight details found for FlightDetailsRef: ${flightDetailsKey}`);
            }
                    } else if (bookingInfo?.segmentDetails) {
            console.warn(`Missing FlightDetailsRef in segment: ${segmentRefKey}`);
                    }
                  });
                });
              });
            });

            return pricePoint;
          });
        };
       
        // Main execution
        updatedPricingSolutions = processPricingSolutions(pricingSolutions, airSegments, fareInfoDetails, flightDetails, hostTokenList);      
      }else{
        const pricingSolutions = normalizeArray(lowFareSearchRsp['air:AirPricingSolution'] || lowFareSearchRsp['air:AirPricePointList']?.['air:AirPricePoint']) || [];
        const airSegments = lowFareSearchRsp['air:AirSegmentList']?.['air:AirSegment'] || [];
        const flightDetails = lowFareSearchRsp['air:FlightDetailsList']?.['air:FlightDetails'] || [];
        const fareInfoDetails = lowFareSearchRsp['air:FareInfoList']?.['air:FareInfo'] || [];    
        const hostTokenList = lowFareSearchRsp['air:HostTokenList']?.['common_v52_0:HostToken']    
      
          // Create lookup maps for airSegments, fareInfoDetails, and flightDetails
          const createLookupMaps = (segments, fareInfos, flightDetails, hostTokenList) => {
            const segmentMap = new Map();
            const fareInfoMap = new Map();
            const flightDetailsMap = new Map();
            const hostTokenListMap = new Map();

            normalizeArray(segments).forEach((segment) => {
              if (segment?.Key) segmentMap.set(segment?.Key, segment);
            });

            normalizeArray(fareInfos).forEach((fareInfo) => {
              if (fareInfo?.Key) fareInfoMap.set(fareInfo.Key, fareInfo);
            });

            normalizeArray(flightDetails).forEach((flight) => {
              if (flight?.Key) flightDetailsMap.set(flight.Key, flight);
            });

            if(Array.isArray(hostTokenList)){
              normalizeArray(hostTokenList).forEach((token) => {
                if (token?.Key) hostTokenListMap.set(token.Key, token);
              });
            }           

            return { segmentMap, fareInfoMap, flightDetailsMap, hostTokenListMap };
          };

          const splitPricingPointByOptions = (pricingPoint) => {
            const pricingInfos = normalizeArray(pricingPoint?.['air:AirPricingInfo']);

            // Extract flightOptions and count how many options each has
            const flightOptionsByInfo = pricingInfos.map((pricingInfo) =>
              normalizeArray(pricingInfo?.['air:FlightOptionsList']?.['air:FlightOption'])
            );

            // Assumption: All flightOptions contain 1 element, and all have the same number of air:Option items
            const optionCounts = flightOptionsByInfo.map((fos) =>
              normalizeArray(fos[0]?.['air:Option']).length
            );

            const maxOptions = Math.max(...optionCounts);
            const result = [];

            for (let i = 0; i < maxOptions; i++) {
              const clonedPricePoint = structuredClone(pricingPoint);
              const newPricingInfos = [];

              pricingInfos.forEach((pricingInfo, index) => {
                const clonedPricingInfo = structuredClone(pricingInfo);
                const flightOptions = normalizeArray(clonedPricingInfo?.['air:FlightOptionsList']?.['air:FlightOption']);
                const flightOption = structuredClone(flightOptions[0]); // assume 1 per pricingInfo

                const allOptions = normalizeArray(flightOption['air:Option']);
                const selectedOption = allOptions[i];

                if (!selectedOption) return; // skip if out of bounds

                flightOption['air:Option'] = [selectedOption];
                clonedPricingInfo['air:FlightOptionsList']['air:FlightOption'] = [flightOption];
                newPricingInfos.push(clonedPricingInfo);
              });

              clonedPricePoint['air:AirPricingInfo'] = newPricingInfos;
              result.push(clonedPricePoint);
            }

            return result;
          };

          // Process pricing solutions and enrich bookingInfos with segment/fare/flight
          const processPricingSolutions = (pricingSolutions, airSegments, fareInfoDetails, flightDetails, hostTokenList) => {
            const { segmentMap, fareInfoMap, flightDetailsMap, hostTokenListMap } = createLookupMaps(airSegments, fareInfoDetails, flightDetails, hostTokenList);

            const expandedPricePoints = [];

            normalizeArray(pricingSolutions).forEach((pricePoint) => {
              const splitPoints = splitPricingPointByOptions(pricePoint);

              splitPoints.forEach((splitPoint) => {
                const pricingInfos = normalizeArray(splitPoint?.['air:AirPricingInfo']);

                pricingInfos.forEach((pricingInfo) => {
                  const flightOptions = normalizeArray(pricingInfo?.['air:FlightOptionsList']?.['air:FlightOption']);

                  flightOptions.forEach((flightOption) => {
                    const options = normalizeArray(flightOption?.['air:Option']);

                    options.forEach((option) => {
            const bookingInfos = normalizeArray(option?.['air:BookingInfo']);

            bookingInfos.forEach((bookingInfo) => {
              const segmentRefKey = bookingInfo?.SegmentRef;
              if (segmentRefKey) {
                const segment = segmentMap.get(segmentRefKey);
                if (segment) {
                  bookingInfo.segmentDetails = segment;
                } else {
                  console.warn(`No segment found for SegmentRef: ${segmentRefKey}`);
                }
              }

              const HostTokenRefKey = bookingInfo?.HostTokenRef;
              if (HostTokenRefKey) {
                const hostToken = hostTokenListMap.get(HostTokenRefKey);
                if (hostToken) {
                  bookingInfo.hostTokenDetails = hostToken;
                } else {
                  console.warn(`No segment found for SegmentRef: ${HostTokenRefKey}`);
                }
              }

              const fareInfoRefKey = bookingInfo?.FareInfoRef;
              if (fareInfoRefKey) {
                const fareInfo = fareInfoMap.get(fareInfoRefKey);
                if (fareInfo) {
                  bookingInfo.fareInfoDetails = fareInfo;
                } else {
                  console.warn(`No fare info found for FareInfoRef: ${fareInfoRefKey}`);
                }
              }

              const flightDetailsKey = bookingInfo?.segmentDetails?.['air:FlightDetailsRef']?.Key;
              if (flightDetailsKey) {
                const flight = flightDetailsMap.get(flightDetailsKey);
                if (flight) {
                  bookingInfo.segmentDetails['air:FlightDetailsRef'].FlightDetail = flight;
                } else {
                  console.warn(`No flight details found for FlightDetailsRef: ${flightDetailsKey}`);
                }
              } else if (bookingInfo?.segmentDetails) {
                console.warn(`Missing FlightDetailsRef in segment: ${segmentRefKey}`);
              }
            });
                    });
                  });
                });
                expandedPricePoints.push(splitPoint);
              });
            });
            return expandedPricePoints;
          };

          // Main execution
          updatedPricingSolutions = processPricingSolutions(
            pricingSolutions,
            airSegments,
            fareInfoDetails,
            flightDetails,
            hostTokenList
          );
      }    
      const pricingSolutions = normalizeArray(lowFareSearchRsp['air:AirPricingSolution'] || lowFareSearchRsp['air:AirPricePointList']?.['air:AirPricePoint']) || [];
      const airSegments = lowFareSearchRsp['air:AirSegmentList']?.['air:AirSegment'] || [];
      
      function getSegmentRefs(pricingInfo) {
        let refs = [];

        if (pricingInfo?.['air:FlightOptionsList']?.['air:FlightOption']) {
          const flightOptions = normalizeArray(pricingInfo['air:FlightOptionsList']['air:FlightOption']);
          flightOptions.forEach(option => {
            const subOptions = normalizeArray(option['air:Option']);
            subOptions.forEach(subOption => {
              const bookingInfos = normalizeArray(subOption['air:BookingInfo']);
              const segmentPair = bookingInfos.map(bi => bi.SegmentRef);
              if (segmentPair.length > 0) {
                refs.push(segmentPair);
              }
            });
          });
        }
        return refs;
      }
      // Wrapper to get all segmentRefs from array of pricingInfos
      function getAllSegmentRefs(pricingInfos) {
        let allRefs = [];
        pricingInfos.forEach(info => {
          allRefs = allRefs.concat(getSegmentRefs(info));
        });
        return allRefs;
      }
      function arraysEqual(a, b) {
        return (
          Array.isArray(a) &&
          Array.isArray(b) &&
          a.length === b.length &&
          a.every((val, index) => val === b[index])
        );
      }    
      function findMatchingBookings(pricingInfos, segmentRefs) {
        for (const pricingInfo of pricingInfos) {
          const flightOptions = normalizeArray(pricingInfo?.['air:FlightOptionsList']?.['air:FlightOption']);
          for (const option of flightOptions) {
            const subOptions = normalizeArray(option['air:Option']);
            for (const subOption of subOptions) {
              const bookingInfos = normalizeArray(subOption['air:BookingInfo']);
              const allRefs = bookingInfos.map(bi => bi.SegmentRef);
              if (arraysEqual(allRefs, segmentRefs)) {
                return bookingInfos;
              }
            }
          }
        }
        return null;
      }        
      function getSegmentDetails(segmentRefs, airSegments) {
        // Ensure airSegments is always an array
        const segmentsArray = Array.isArray(airSegments) ? airSegments : [airSegments];

        // Ensure segmentRefs is always an array
        const refsArray = Array.isArray(segmentRefs) ? segmentRefs : [segmentRefs];

        return refsArray.map((ref) => {
          return (
            segmentsArray.find((segment) => segment?.Key === ref) || {
              segmentNotFound: ref,
            }
          );
        });
      }
      const pricingOptions = [];
      pricingSolutions.forEach((pricePoint, index) => {
        const pricingInfos = normalizeArray(pricePoint?.['air:AirPricingInfo']);

        if (!pricingInfos.length) {
          console.log(`No pricing info found at index ${index}`);
          return;
        }
        // Separate pricingInfo by passenger types
        const adultInfos = pricingInfos.filter(info =>
          normalizeArray(info['air:PassengerType']).some(p => p.Code === 'ADT')
        );

        const childInfos = pricingInfos.filter(info =>
          normalizeArray(info['air:PassengerType']).some(p => p.Code === 'CNN')
        );

        const infantInfos = pricingInfos.filter(info =>
          normalizeArray(info['air:PassengerType']).some(p => p.Code === 'INF')
        );

        if (!adultInfos.length) {
          console.log(`Missing ADT data in AirPricePoint index ${index}`);
          return;
        }

        // Get segmentRefs for all types
        const adultRefs = getAllSegmentRefs(adultInfos);
        const childRefs = getAllSegmentRefs(childInfos);
        const infantRefs = getAllSegmentRefs(infantInfos);

        const matchedSegmentPairs = adultRefs.filter(adultPair =>
          (childRefs.length === 0 || childRefs.some(childPair => arraysEqual(adultPair, childPair))) &&
          (infantRefs.length === 0 || infantRefs.some(infantPair => arraysEqual(adultPair, infantPair)))
        );

        const combinedBookingInfos = matchedSegmentPairs.map(pair => ({
          segmentRefs: pair,
          segmentDetails: getSegmentDetails(pair, airSegments),
          pricingInfoDetails: pricingInfos,
          adult: findMatchingBookings(adultInfos, pair),
          child: findMatchingBookings(childInfos, pair),
          infant: findMatchingBookings(infantInfos, pair),
          pricePoint: pricePoint
        }));

        pricingOptions.push(...combinedBookingInfos);
      });
        // trip: trip.length > 0 ? trip : null,
        // flights: flights,
        // pricingOptions: pricingOptions,
      res.json({
        traceId,
        lowFareSearchRsp: lowFareSearchRsp,
        updatedPricingSolutions,
      });
    });
  } catch (error) {
    console.error('Search Error:', {
      message: error.message,
      response: error.response?.data,
    });
    res.status(500).json({error: error.response?.data?.match(/<faultstring>(.*?)<\/faultstring>/)?.[1] || 'Failed to fetch flights'});
  }
});

// router.post('/price-flight', async (req, res) => { 
//   try {
//     const { flights, cabinClass, adults, children, infants, traceId, bookingInfo } = req.body;  

//     // Validate input
//     if (!flights || !Array.isArray(flights) || flights.length === 0) {
//       return res.status(400).json({ error: 'Missing or invalid flight details' });
//     }
//     // Step 1: Group flights by their Group
//     const groupFlightsMap = flights.reduce((acc, flight) => {
//       const group = flight.Group || '0';
//       if (!acc[group]) acc[group] = [];
//       acc[group].push(flight);
//       return acc;
//     }, {});

//     const bookingInfos = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
//     const HostTokenRef = bookingInfos ? bookingInfos[0]?.HostTokenRef : null
//     let airSegments = "";
//     let priceRequestXML = "";
//     // console.log(bookingInfo)
//     // console.log(HostTokenRef)
//     if(HostTokenRef){
//       const segmentPricingModifiers = bookingInfos
//         .map((info) => {
//           return `<air:AirSegmentPricingModifiers AirSegmentRef="${info?.segmentDetails?.Key}" FareBasisCode="${info?.fareInfoDetails?.FareBasis}" />`;
//         })
//         .join('');
//       // Generate air segments XML
//       const CodeshareInfo = flights?.['air:CodeshareInfo']
//       airSegments = flights.map((flight, index) => {
//         const distanceAttr = flight.Distance && flight.Distance !== '0' ? `Distance="${flight.Distance}"`: '';
//         const group = flight.Group || '0';
//         const groupFlights = groupFlightsMap[group];
//         const currentIndexInGroup = groupFlights.findIndex((f) => f.Key === flight.Key);
//         const isNotLastInGroup = currentIndexInGroup !== groupFlights.length - 1;
//         return `<air:AirSegment Key="${flight.Key}" Group="${flight.Group || '0'}" Carrier="${flight.Carrier || '6E'}" FlightNumber="${flight.FlightNumber}" 
//             Origin="${flight.Origin}" Destination="${flight.Destination}" DepartureTime="${flight.DepartureTime}" ArrivalTime="${flight.ArrivalTime}" 
//             FlightTime="${flight.FlightTime}" Equipment="${flight.Equipment || '320'}" Status="HK" SupplierCode="${flight.SupplierCode}" 
//             ChangeOfPlane="${flight.ChangeOfPlane || 'false'}" OptionalServicesIndicator="${flight.OptionalServicesIndicator || 'true'}" 
//             APISRequirementsRef="${flight.APISRequirementsRef}" ClassOfService="X" ProviderCode="${flight?.['air:AirAvailInfo']?.ProviderCode}" ParticipantLevel="${flight.ParticipantLevel || 'Secure Sell'}"
//             LinkAvailability="${flight.LinkAvailability || 'true'}" PolledAvailabilityOption="${flight.PolledAvailabilityOption || 'Polled avail used'}" AvailabilitySource="${flight.AvailabilitySource || 'S'}"
//             AvailabilityDisplayType="${flight.AvailabilityDisplayType || 'Fare Shop/Optimal Shop'}" HostTokenRef="${HostTokenRef}">
// 					<air:CodeshareInfo OperatingCarrier="${flight?.['air:CodeshareInfo']?.OperatingCarrier}" OperatingFlightNumber="${flight?.['air:CodeshareInfo']?.OperatingFlightNumber}">${flight?.['air:CodeshareInfo']?._}</air:CodeshareInfo>
// 					<air:AirAvailInfo ProviderCode="${flight?.['air:AirAvailInfo']?.ProviderCode}"/>
// 					${isNotLastInGroup ? '<air:Connection/>' : ''}
// 				</air:AirSegment>`;
//       }).join('');

//       const hostTokens = bookingInfos?.map((info) =>{
//         return `<com:HostToken Key="${info?.hostTokenDetails?.Key}">${info?.hostTokenDetails?._}</com:HostToken>`
//       }).join('');
   
//       priceRequestXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
//         xmlns:ses="http://www.travelport.com/soa/common/security/SessionContext_v1" 
//         xmlns:air="http://www.travelport.com/schema/air_v52_0" 
//         xmlns:com="http://www.travelport.com/schema/common_v52_0">
//         <soapenv:Body>
//           <air:AirPriceReq xmlns:air="http://www.travelport.com/schema/air_v52_0" 
//           xmlns:common="http://www.travelport.com/schema/common_v52_0" AuthorizedBy="UrbaneTravels" CheckOBFees="All" 
//           TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" FareRuleType="long">
//           <common:BillingPointOfSaleInfo OriginApplication="UAPI" 
//           xmlns:common="http://www.travelport.com/schema/common_v52_0"/>
//           <air:AirItinerary>
//               ${airSegments}   
//               ${hostTokens}     
//           </air:AirItinerary>     
//             ${generatePassengerXML(adults, infants, children)}  
//             <air:AirPricingCommand>
//               ${segmentPricingModifiers}             
//             </air:AirPricingCommand>                     
//           </air:AirPriceReq>
//         </soapenv:Body>
//       </soapenv:Envelope>`;
//     }else{
//       // Generate air segments XML
//       airSegments = flights.map((flight, index) => {
//         const distanceAttr = flight.Distance && flight.Distance !== '0' ? `Distance="${flight.Distance}"`: '';
//         const group = flight.Group || '0';
//         const groupFlights = groupFlightsMap[group];
//         const currentIndexInGroup = groupFlights.findIndex((f) => f.Key === flight.Key);
//         const isNotLastInGroup = currentIndexInGroup !== groupFlights.length - 1;
//         return `<air:AirSegment
//             Key="${flight.Key}" Group="${flight.Group || '0'}" Carrier="${flight.Carrier || 'AI'}" BookingCode="${flight.BookingCode}"
//             FlightNumber="${flight.FlightNumber || '000'}" Origin="${flight.Origin}" Destination="${flight.Destination}"
//             DepartureTime="${flight.DepartureTime}" ArrivalTime="${flight.ArrivalTime}" FlightTime="${flight.FlightTime}"
//             ${distanceAttr} ETicketability="${flight.ETicketability || 'Yes'}" Equipment="${flight.Equipment || 'UNK'}"
//             ChangeOfPlane="${flight.ChangeOfPlane || 'false'}" ParticipantLevel="${flight.ParticipantLevel || 'Secure Sell'}"
//             LinkAvailability="${flight.LinkAvailability || 'true'}" 
//             PolledAvailabilityOption="${flight.PolledAvailabilityOption || 'Polled avail used'}"
//             OptionalServicesIndicator="${flight.OptionalServicesIndicator || 'false'}"
//             AvailabilitySource="${flight.AvailabilitySource || 'S'}"
//             AvailabilityDisplayType="${flight.AvailabilityDisplayType || 'Fare Shop/Optimal Shop'}" ProviderCode="1G"
//           > ${isNotLastInGroup ? '<air:Connection/>' : ''}
//           </air:AirSegment>`;
//       }).join('');

//       priceRequestXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
//             xmlns:ses="http://www.travelport.com/soa/common/security/SessionContext_v1"
//             xmlns:com="http://www.travelport.com/schema/common_v52_0"
//              xmlns:air="http://www.travelport.com/schema/air_v52_0" xmlns:com="http://www.travelport.com/schema/common_v52_0"> <soapenv:Body>
//             <air:AirPriceReq AuthorizedBy="UrbaneTravels" CheckOBFees="All" TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" FareRuleType="long">              
//               <com:BillingPointOfSaleInfo OriginApplication="UAPI" />
//               <air:AirItinerary>
//                 ${airSegments}
//               </air:AirItinerary>
//               <air:AirPricingModifiers ETicketability="Yes" FaresIndicator="AllFares">
//                 <air:PermittedCabins>
//                   <com:CabinClass Type="${cabinClass}" />
//                 </air:PermittedCabins>
//                 <air:BrandModifiers>
//                   <air:FareFamilyDisplay ModifierType="FareFamily" />
//                 </air:BrandModifiers>              
//               </air:AirPricingModifiers>
//               ${generatePassengerXML(adults, infants, children)}
//             </air:AirPriceReq>
//           </soapenv:Body>
//         </soapenv:Envelope>`;        
//     }   
//     console.log(priceRequestXML);

//     // Debug the raw request
//     const requestConfig = {
//       headers: {
//         'Content-Type': 'application/soap+xml;charset=UTF-8',
//         SOAPAction: 'http://www.travelport.com/service/air_v52_0/AirPriceReq',
//         Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
//         Connection: 'Keep-Alive',
//         'Accept-Encoding': 'gzip',
//       },
//       responseType: 'text',
//     };    
//     // Make the SOAP request to Travelport API
//     const response = await axios.post(process.env.UAPI_URL, priceRequestXML, requestConfig);
//     console.log('Price Raw Response:', response.data);
//     // Parse the XML response
//     parser.parseString(response.data, (err, result) => {
//       if (err) {
//         console.error('Error parsing XML:', err);
//         return res.status(500).json({
//             error: 'Failed to parse XML response',
//             details: err.message,
//           });
//       }
//       const envelope = result['SOAP:Envelope'] || result['soapenv:Envelope'];
//       if (!envelope) {
//         console.error('No Envelope found in response:', result);
//         return res.status(500).json({ error: 'No Envelope found in response' });
//       }
//       const body = envelope['SOAP:Body'] || envelope['soapenv:Body'];
//       if (!body) {
//         console.error('No Body found in response:', envelope);
//         return res.status(500).json({ error: 'No Body found in response' });
//       }
//       const fault = body['SOAP:Fault'] || body['soapenv:Fault'];
//       if (fault) {
//         console.error('Fault in response:', fault);
//         const faultMessage = fault.faultstring || 'Unknown error from provider';
//         return res.status(400).json({
//             error: faultMessage,
//             details: fault.detail || 'No additional details',
//           });
//       }
//       const airPriceRsp = body['air:AirPriceRsp'];
//       if (!airPriceRsp) {
//         console.error('No pricing data returned:', body);
//         return res.status(400).json({ error: 'No pricing data returned' });
//       }
//       // console.log(airPriceRsp['air:AirItinerary']);
//       const airPriceResult = airPriceRsp['air:AirPriceResult'];
//       if (!airPriceResult) {
//         console.error('No pricing result found:', airPriceRsp);
//         return res.status(400).json({ error: 'No pricing result found' });
//       }
//       const pricingSolution = airPriceResult['air:AirPricingSolution'];
//       if (!pricingSolution) {
//         console.error('No pricing solution found:', airPriceResult);
//         return res.status(400).json({ error: 'No pricing solution found' });
//       }
//       const pricingArray = Array.isArray(pricingSolution) ? pricingSolution : [pricingSolution];

//       // console.log(airPriceResult);
//       // console.log("Sending pricing response:", pricingArray);
//       res.status(200).json({
//         pricing: pricingArray,
//         airItinerary: airPriceRsp['air:AirItinerary'],
//         traceId: traceId || `TRACE_${Date.now()}`,
//       });
//     });
//   } catch (error) {
//     console.error('Price Error:', {
//       message: error.message,
//       response: error.response?.data || 'No response data',
//       status: error.response?.status,
//       headers: error.response?.headers,
//       config: error.config,
//     });

//     // Extract fault string from SOAP response if available
//     let errorMessage = 'Failed to fetch pricing';
//     if (error.response?.data) {
//       const match = error.response.data.match(
//         /<faultstring>(.*?)<\/faultstring>/,
//       );
//       if (match && match[1]) {
//         errorMessage = match[1];
//       }
//     }

//     res.status(error.response?.status || 500).json({
//       error: errorMessage,
//       details: error.response?.data || 'No additional details',
//     });
//   }
// });

router.post('/price-flight', async (req, res) => { 
  try {
    const { flights, cabinClass, adults, children, infants, traceId } = req.body;  

    // Validate input
    if (!flights || !Array.isArray(flights) || flights.length === 0) {
      return res.status(400).json({ error: 'Missing or invalid flight details' });
    }
    // Step 1: Group flights by their Group
    const groupFlightsMap = flights.reduce((acc, flight) => {
      const group = flight.Group || '0';
      if (!acc[group]) acc[group] = [];
      acc[group].push(flight);
      return acc;
    }, {});

    // Generate air segments XML
    const airSegments = flights.map((flight, index) => {
        const distanceAttr = flight.Distance && flight.Distance !== '0' ? `Distance="${flight.Distance}"`: '';
        const group = flight.Group || '0';
        const groupFlights = groupFlightsMap[group];
        const currentIndexInGroup = groupFlights.findIndex((f) => f.Key === flight.Key);
        const isNotLastInGroup = currentIndexInGroup !== groupFlights.length - 1;

        return `<air:AirSegment
            Key="${flight.Key}" Group="${flight.Group || '0'}" Carrier="${flight.Carrier || 'AI'}"
            FlightNumber="${flight.FlightNumber || '000'}" Origin="${flight.Origin}" Destination="${flight.Destination}"
            DepartureTime="${flight.DepartureTime}" ArrivalTime="${flight.ArrivalTime}" FlightTime="${flight.FlightTime}"
            ${distanceAttr} ETicketability="${flight.ETicketability || 'Yes'}" Equipment="${flight.Equipment || 'UNK'}"
            ChangeOfPlane="${flight.ChangeOfPlane || 'false'}" ParticipantLevel="${flight.ParticipantLevel || 'Secure Sell'}"
            LinkAvailability="${flight.LinkAvailability || 'true'}" 
            PolledAvailabilityOption="${flight.PolledAvailabilityOption || 'Polled avail used'}"
            OptionalServicesIndicator="${flight.OptionalServicesIndicator || 'false'}"
            AvailabilitySource="${flight.AvailabilitySource || 'S'}"
            AvailabilityDisplayType="${flight.AvailabilityDisplayType || 'Fare Shop/Optimal Shop'}" ProviderCode="1G"
          > ${isNotLastInGroup ? '<air:Connection/>' : ''}
          </air:AirSegment>`;
      }).join('');
   
    // const priceRequestXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
    //   xmlns:ses="http://www.travelport.com/soa/common/security/SessionContext_v1" 
    //   xmlns:air="http://www.travelport.com/schema/air_v52_0" 
    //   xmlns:com="http://www.travelport.com/schema/common_v52_0">
    //   <soapenv:Body>
    //     <air:AirPriceReq xmlns:air="http://www.travelport.com/schema/air_v52_0" 
    //     xmlns:common="http://www.travelport.com/schema/common_v52_0" AuthorizedBy="MNM" CheckOBFees="All" 
    //     TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" FareRuleType="long">
    //     <common:BillingPointOfSaleInfo OriginApplication="UAPI" 
    //     xmlns:common="http://www.travelport.com/schema/common_v52_0"/>
    //     <air:AirItinerary>
    //         ${airSegments}        
    //     </air:AirItinerary>                
    //       <air:AirPricingModifiers ETicketability="Yes" FaresIndicator="AllFares"> 
    //         <air:BrandModifiers>
    //           <air:FareFamilyDisplay ModifierType="FareFamily" />
    //         </air:BrandModifiers>
    //       <air:PreferredCabins>
    //         <com:CabinClass Type="${cabinClass}"/>
    //       </air:PreferredCabins>
    //     </air:AirPricingModifiers>
    //       ${generatePassengerXML(adults, infants, children)}               
    //     </air:AirPriceReq>
    //   </soapenv:Body>
    // </soapenv:Envelope>`;

    const priceRequestXML = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                xmlns:ses="http://www.travelport.com/soa/common/security/SessionContext_v1"
                xmlns:air="http://www.travelport.com/schema/air_v52_0"
                xmlns:com="http://www.travelport.com/schema/common_v52_0">
          <soapenv:Body>
            <air:AirPriceReq AuthorizedBy="MNM"
                  CheckOBFees="All"
                  TargetBranch="${process.env.UAPI_BRANCH_CODE}"
                  TraceId="${traceId}"
                  FareRuleType="long">              
              <com:BillingPointOfSaleInfo OriginApplication="UAPI" />
              <air:AirItinerary>
                ${airSegments}
              </air:AirItinerary>
              <air:AirPricingModifiers ETicketability="Yes" FaresIndicator="AllFares">
                <air:PermittedCabins>
                  <com:CabinClass Type="${cabinClass}" />
                </air:PermittedCabins>
                <air:BrandModifiers>
                  <air:FareFamilyDisplay ModifierType="FareFamily" />
                </air:BrandModifiers>              
              </air:AirPricingModifiers>
              ${generatePassengerXML(adults, infants, children)}
            </air:AirPriceReq>
          </soapenv:Body>
        </soapenv:Envelope>`;

    console.log(priceRequestXML);

    // Debug the raw request
    const requestConfig = {
      headers: {
        'Content-Type': 'application/soap+xml;charset=UTF-8',
        SOAPAction: 'http://www.travelport.com/service/air_v52_0/AirPriceReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        Connection: 'Keep-Alive',
        'Accept-Encoding': 'gzip',
      },
      responseType: 'text',
    };    
    // Make the SOAP request to Travelport API
    const response = await axios.post(process.env.UAPI_URL, priceRequestXML, requestConfig);
    console.log('Price Raw Response:', response.data);
    // Parse the XML response
    parser.parseString(response.data, (err, result) => {
      if (err) {
        console.error('Error parsing XML:', err);
        return res.status(500).json({
            error: 'Failed to parse XML response',
            details: err.message,
          });
      }
      const envelope = result['SOAP:Envelope'] || result['soapenv:Envelope'];
      if (!envelope) {
        console.error('No Envelope found in response:', result);
        return res.status(500).json({ error: 'No Envelope found in response' });
      }
      const body = envelope['SOAP:Body'] || envelope['soapenv:Body'];
      if (!body) {
        console.error('No Body found in response:', envelope);
        return res.status(500).json({ error: 'No Body found in response' });
      }
      const fault = body['SOAP:Fault'] || body['soapenv:Fault'];
      if (fault) {
        console.error('Fault in response:', fault);
        const faultMessage = fault.faultstring || 'Unknown error from provider';
        return res.status(400).json({
            error: faultMessage,
            details: fault.detail || 'No additional details',
          });
      }
      const airPriceRsp = body['air:AirPriceRsp'];
      if (!airPriceRsp) {
        console.error('No pricing data returned:', body);
        return res.status(400).json({ error: 'No pricing data returned' });
      }
      // console.log(airPriceRsp['air:AirItinerary']);
      const airPriceResult = airPriceRsp['air:AirPriceResult'];
      if (!airPriceResult) {
        console.error('No pricing result found:', airPriceRsp);
        return res.status(400).json({ error: 'No pricing result found' });
      }
      const pricingSolution = airPriceResult['air:AirPricingSolution'];
      if (!pricingSolution) {
        console.error('No pricing solution found:', airPriceResult);
        return res.status(400).json({ error: 'No pricing solution found' });
      }
      const pricingArray = Array.isArray(pricingSolution) ? pricingSolution : [pricingSolution];

      // console.log(airPriceResult);
      // console.log("Sending pricing response:", pricingArray);
      res.status(200).json({
        pricing: pricingArray,
        airItinerary: airPriceRsp['air:AirItinerary'],
        traceId: traceId || `TRACE_${Date.now()}`,
      });
    });
  } catch (error) {
    console.error('Price Error:', {
      message: error.message,
      response: error.response?.data || 'No response data',
      status: error.response?.status,
      headers: error.response?.headers,
      config: error.config,
    });

    // Extract fault string from SOAP response if available
    let errorMessage = 'Failed to fetch pricing';
    if (error.response?.data) {
      const match = error.response.data.match(
        /<faultstring>(.*?)<\/faultstring>/,
      );
      if (match && match[1]) {
        errorMessage = match[1];
      }
    }

    res.status(error.response?.status || 500).json({
      error: errorMessage,
      details: error.response?.data || 'No additional details',
    });
  }
});

function getPassengerTypeAndGender(title) {
  title = title.toLowerCase();

  if (["mr", "sir"].includes(title)) return { type: "ADT", gender: "M" };
  if (["mrs", "ms", "madam", "miss"].includes(title)) return { type: "ADT", gender: "F" };
  if (["master", "mstr"].includes(title)) return { type: "CHD", gender: "M" };
  if (["miss"].includes(title)) return { type: "CHD", gender: "F" };
  if (["baby", "inf"].includes(title)) return { type: "INF", gender: "X" };

  return { type: "ADT", gender: "X" }; // Default fallback
}

function formatEmailForCTCE(email) {
  if (!email || typeof email !== 'string') return '';

  // Convert to uppercase
  const upperEmail = email.trim().toUpperCase();

  // Split into username and domain
  const [username, domain] = upperEmail.split('@');

  if (!username || !domain) return '';

  // Replace dot (.) in username with slash (/) — optional based on GDS rules
  const formattedUsername = username.replace(/\./g, '/');

  // Remove any trailing dot from domain and format
  const formattedDomain = domain.replace(/\./g, '/');

  return `${formattedUsername}//${formattedDomain}`;
}

// router.post('/saveSearchRequest', async (req, res) => {
//   try {
//     const { agentInfo, ...requestData } = req.body;
//     // console.log(requestData)
//     // Basic validation
//     if (!agentInfo || !agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
//       return res.status(400).json({ error: 'Missing agentInfo data' });
//     }
//     if(requestData?.searchRequest?.tripType != "multi-city"){
//       if (!requestData?.searchRequest?.origin || !requestData?.searchRequest?.destination || !requestData?.searchRequest?.departureDate) {
//         return res.status(400).json({ error: 'Missing essential search parameters' });
//       }
//     }else{
//       if (!requestData?.searchRequest?.multiCity) {
//         return res.status(400).json({ error: 'Missing essential search parameters' });
//       }
//     }
//     // Save into SearchRequest table
//     // const savedSearch = await SearchRequest.create({
//     //   agentId: agentInfo.agentId,
//     //   agentUniqueKey: agentInfo.agentUniqueKey,
//     //   orgName: agentInfo.orgName,
//     //   origin: requestData?.searchRequest?.origin,
//     //   destination: requestData?.searchRequest?.destination,
//     //   originAirport: JSON.stringify(requestData?.searchRequest?.originAirport),
//     //   destinationAirport: JSON.stringify(requestData?.searchRequest?.destinationAirport),
//     //   departureDate: requestData?.searchRequest?.departureDate,
//     //   returnDate: requestData?.searchRequest?.returnDate,
//     //   adults: requestData?.searchRequest?.adults,
//     //   children: requestData?.searchRequest?.children,
//     //   infants: requestData?.searchRequest?.infants,
//     //   // directOnly: requestData?.searchRequest?.directOnly,
//     //   // connecting: requestData?.searchRequest?.connecting,
//     //   bookingClass: requestData?.searchRequest?.bookingClass,
//     //   tripType: requestData?.searchRequest?.tripType,
//     //   isInternationalTrip: requestData?.searchRequest?.isInternationalTrip,
//       // multiCity: requestData?.searchRequest?.tripType !== 'multi-city' 
//       //   ? null 
//       //   : JSON.stringify(requestData?.searchRequest?.multiCity)
//     // });

//     // Example save logic


//     // async function saveSearchRequest(agentInfo, requestData) {
//     const savedSearch = await SearchRequest.create({
//       agentId: agentInfo.agentId,
//       agentUniqueKey: agentInfo.agentUniqueKey,
//       orgName: agentInfo.orgName,
//       adults: requestData.searchRequest.adults,
//       children: requestData.searchRequest.children,
//       infants: requestData.searchRequest.infants,
//       bookingClass: requestData.searchRequest.bookingClass,
//       tripType: requestData.searchRequest.tripType,
//       isInternationalTrip: requestData.searchRequest.isInternationalTrip,
//       multiCity: requestData?.searchRequest?.tripType !== 'multi-city' 
//         ? null 
//         : JSON.stringify(requestData?.searchRequest?.multiCity)
//     });
//     // Save sector details and capture IDs
//     if (Array.isArray(requestData.sectorList)) {
//       const sectorData = requestData.sectorList.map(sector => ({
//         searchRequestId: savedSearch.searchRequestId,
//         origin: sector.origin,
//         destination: sector.destination,
//         originAirport: JSON.stringify(sector.originAirport),
//         destinationAirport: JSON.stringify(sector.destinationAirport),
//         departureDate: sector.departureDate,
//         returnDate: sector.returnDate
//       }));
//       const sectorIds = [];
//       // console.log("sectorData",sectorData);
//       // Create and get inserted rows
//       // const createdSectors = await SectorDetails.bulkCreate(sectorData, { returning: true });
//       for (const sector of sectorData) {
//         // sectorData.map(async (sector)  =>{
//           const createdSector = await SectorDetails.create(sector);
//           // console.log(createdSector)
//           // console.log("createdSector",createdSector)
//           sectorIds.push(createdSector.sectorDetailsId);        
//         // })
//       }     
//       // Extract IDs
//       // const sectorIds = createdSectors.map(s => s.id);
//       // Save IDs into SearchRequest
//       // console.log(sectorIds)
//       await savedSearch.update({
//         sectorDetailsIds: sectorIds
//       });      
//     }
//     // console.log(savedSearch)
//         // return savedSearch;
//       // }
//     return res.status(201).json({
//       message: 'Search request saved successfully',
//       searchId: savedSearch.searchRequestId,
//     });
//   } catch (error) {
//     console.error('❌ Error in /saveSearchRequest:', error.message);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

router.post("/saveSearchRequest", async (req, res) => {
  try {
    const { agentInfo, corporateInfo, ...requestData } = req.body;

    // Basic validation for requester identity
    if (!agentInfo && !corporateInfo) {
      return res.status(400).json({ error: "Missing agentInfo or corporateInfo" });
    }

    if (agentInfo) {
      if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
        return res.status(400).json({ error: "Incomplete agentInfo data" });
      }
    }

    if (corporateInfo) {
      if (!corporateInfo.corporateId || !corporateInfo.cooperateUniqueKey || !corporateInfo.email) {
        return res.status(400).json({ error: "Incomplete corporateInfo data" });
      }
    }

    // Validate essential search parameters
    const search = requestData?.searchRequest;
    if (!search) {
      return res.status(400).json({ error: "Missing searchRequest data" });
    }

    if (search.tripType !== "multi-city") {
      if (!search.origin || !search.destination || !search.departureDate) {
        return res.status(400).json({ error: "Missing essential search parameters for trip" });
      }
    } else {
      if (!Array.isArray(search.multiCity)) {
        return res.status(400).json({ error: "Missing multiCity details for multi-city trip" });
      }
    }

    // ✅ Save into SearchRequest
    const savedSearch = await SearchRequest.create({
      agentId: agentInfo?.agentId || null,
      agentUniqueKey: agentInfo?.agentUniqueKey || null,
      orgName: agentInfo?.orgName || null,
      corporateId: corporateInfo?.corporateId || null,
      corporateUniqueKey: corporateInfo?.cooperateUniqueKey || null,

      adults: search.adults,
      children: search.children,
      infants: search.infants,
      bookingClass: search.bookingClass,
      tripType: search.tripType,
      isInternationalTrip: search.isInternationalTrip,
      multiCity: search.tripType !== "multi-city" ? null : JSON.stringify(search.multiCity),
    });

    // ✅ Save sector details if provided
    if (Array.isArray(requestData.sectorList) && requestData.sectorList.length > 0) {
      const sectorIds = [];

      for (const sector of requestData.sectorList) {
        const createdSector = await SectorDetails.create({
          searchRequestId: savedSearch.searchRequestId,
          origin: sector.origin,
          destination: sector.destination,
          originAirport: JSON.stringify(sector.originAirport),
          destinationAirport: JSON.stringify(sector.destinationAirport),
          departureDate: sector.departureDate,
          returnDate: sector.returnDate || null,
        });

        sectorIds.push(createdSector.sectorDetailsId);
      }

      // Update SearchRequest with sectorIds
      await savedSearch.update({ sectorDetailsIds: sectorIds });
    }

    return res.status(201).json({
      message: "Search request saved successfully",
      searchId: savedSearch.searchRequestId,
    });
  } catch (error) {
    console.error("❌ Error in /saveSearchRequest:", error);
    return res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
});

const formatToAirlineDate = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  
  // month names in 3-letter airline format
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const month = months[d.getMonth()];
  
  const year = String(d.getFullYear()).slice(-2); // last two digits
  return `${day}${month}${year}`;
};

const getTwoMonthsAgoDate = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 2);
  return formatToAirlineDate(d);
};

const getFourYearsAgoDate = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 4);
  return formatToAirlineDate(d);
};

router.post('/create-reservation', async (req, res) => {
  try {
    const {adults, children, infants, pricingSolution, traceId, passengerDetails, airItinerary, tripType, selectedSeats, searchId} = req.body;
    // console.log("Request for the Create Reservation :", req.body)
    if (!pricingSolution ||!traceId ||!passengerDetails ||!airItinerary || !tripType) {
      const missingFields = [];
      // if (!flights) missingFields.push('flights');      
      if (!pricingSolution) missingFields.push('pricingSolution');
      if (!traceId) missingFields.push('Trace Id');
      if (!passengerDetails) missingFields.push('passengerDetails');
      if (!airItinerary) missingFields.push('AirItinerary');
      if (!tripType) missingFields.push('tripType');
      logError('Missing required fields in request body', { missingFields });
      return res.status(400).json({ error: 'Missing required fields', details: missingFields });
    }

    if( adults <= 0 || children < 0 || infants < 0){
      if (!adults) missingFields.push('Adults');
      if (!children) missingFields.push('children');
      if (!infants) missingFields.push('infants');
      logError('Missing required fields in request body', { missingFields });
      return res.status(400).json({ error: 'Missing required fields', details: missingFields });
    }

    const ADTBookingTravelerRef = generateCustomKey();
    const INFBookingTravelerRef = generateCustomKey();
    const CNNBookingTravelerRef = generateCustomKey();

    let AirCreateReservationRsp = null;

      if(tripType === "multi-city"){
      const segmentRefKeys = [];
      let carrier = '';
      const airSegments = airItinerary.map((flight, index) => {
            segmentRefKeys.push(flight.Key);
            carrier = flight.Carrier;
            const isLastOfGroup = index === airItinerary.length - 1 || airItinerary[index + 1].Group !== flight.Group;          
              return ` <air:AirSegment Key="${flight.Key}" Group="${flight.Group}" Carrier="${flight.Carrier}" FlightNumber="${flight.FlightNumber}" ProviderCode="1G" Origin="${flight.Origin}" Destination="${flight.Destination}" DepartureTime="${flight.DepartureTime}" ArrivalTime="${flight.ArrivalTime}" 
              FlightTime="${flight.FlightTime}" TravelTime="${flight.TravelTime}" Distance="${flight.Distance}" ClassOfService="${flight.ClassOfService}" Equipment="${flight.Equipment}" ChangeOfPlane="${flight.ChangeOfPlane}" OptionalServicesIndicator="${flight.OptionalServicesIndicator}" AvailabilitySource="${flight.AvailabilitySource}" 
              ParticipantLevel="${flight.ParticipantLevel}" LinkAvailability="${flight.LinkAvailability || true}" PolledAvailabilityOption="${flight.PolledAvailabilityOption}" AvailabilityDisplayType="${flight.AvailabilityDisplayType}">
              <air:CodeshareInfo OperatingCarrier="${flight?.['air:CodeshareInfo']?.OperatingCarrier}">${flight?.['air:CodeshareInfo']?._}</air:CodeshareInfo>
              <air:FlightDetails Key="${flight?.['air:FlightDetails']?.Key}" Origin="${flight?.['air:FlightDetails']?.Origin}" Destination="${flight?.['air:FlightDetails']?.Destination}" DepartureTime="${flight?.['air:FlightDetails']?.DepartureTime}" 
              ArrivalTime="${flight?.['air:FlightDetails']?.ArrivalTime}" FlightTime="${flight?.['air:FlightDetails']?.FlightTime}" TravelTime="${flight?.['air:FlightDetails']?.TravelTime}" Distance="${flight?.['air:FlightDetails']?.Distance}"/>
              ${!isLastOfGroup ? '<air:Connection/>' : ''}</air:AirSegment>`
            }).join("");

      const { ADTRefs, INFRefs, CNNRefs } = generatePassengerBookingRef(
        passengerDetails.adults.length,
        passengerDetails.infants.length,
        passengerDetails.children.length
      );
   
      // const bookingTravelerss = [
      //   // Adults
      //   ...passengerDetails.adults.map((adult, index) => {
        
      //     if (
      //       !adult.firstName || !adult.lastName) {
      //       logError('Invalid adult passenger data', { adult, index });
      //       throw new Error(`Invalid adult passenger data at index ${index}`);
      //     }
      //     return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${ADTRefs[index]}">
      //           <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix="${adult.title}"/>
      //           <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234567/IN/${adult.dob}/M/10AUG25/${adult.lastName}/${adult.firstName}"/>
      //           <common_v52_0:SSR Key="36${index+6}" Type="CTCM" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.phone}" />
      //           <common_v52_0:SSR Key="3${index+8}${index+7}" Type="CTCE" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.email.replace('@', '//')}" />
      //           <common_v52_0:Address>
      //           <common_v52_0:AddressName>OFFICE</common_v52_0:AddressName>
      //           <common_v52_0:Street>URBANE TRAVELS, DLF PHASE-2</common_v52_0:Street>
      //           <common_v52_0:City>GURUGRAM</common_v52_0:City>
      //           <common_v52_0:State>HARYANA</common_v52_0:State>
      //           <common_v52_0:PostalCode>122002</common_v52_0:PostalCode>
      //           <common_v52_0:Country>IN</common_v52_0:Country>
      //           </common_v52_0:Address>
      //         </common_v52_0:BookingTraveler>`;
      //   }),
      //   // Infants
      //   ...passengerDetails.infants.map((infant, index) => {
       
      //     if (
      //       !infant.firstName || !infant.lastName || !infant.dob ) {
      //       logError('Invalid infant passenger data', { infant, index });
      //       throw new Error(`Invalid infant passenger data at index ${index}`);
      //     }
      //     return `<common_v52_0:BookingTraveler TravelerType="INF" Key="${INFRefs[index]}">
      //           <common_v52_0:BookingTravelerName First="${infant.firstName}" Last="${infant.lastName}" Prefix="MSTR"/>
      //           <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234898/IN/${infant.dob}/MI/10AUG25/${infant.lastName}/${infant.firstName}"/>
      //           <common_v52_0:NameRemark>
      //           <common_v52_0:RemarkData>${infant.dob}</common_v52_0:RemarkData>
      //           </common_v52_0:NameRemark>
      //       </common_v52_0:BookingTraveler>`;
      //   }),
      //   // Children Gender="${child.gender}"
      //   ...passengerDetails.children.map((child, index) => {
         
      //     if (
      //       !child.firstName || !child.lastName) {
      //       logError('Invalid child passenger data', { child, index });
      //       throw new Error(`Invalid child passenger data at index ${index}`);
      //     }
      //     return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${CNNRefs[index]}">
      //           <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix="MSTR"/>
      //           <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234877/IN/26AUG14/M/10AUG25/${child.lastName}/${child.firstName}"/>
      //           <common_v52_0:NameRemark>
      //           <common_v52_0:RemarkData>P-C10 DOB26AUG14</common_v52_0:RemarkData>
      //           </common_v52_0:NameRemark>
      //         </common_v52_0:BookingTraveler>`;
      //   }),
      // ].join('');

       // Generate Booking Travelers with validation          
      //  const bookingTravelers = [
      //   // Adults
      //   ...passengerDetails.adults.map((adult, index) => {
        
      //     if (
      //       !adult.firstName || !adult.lastName) {
      //       logError('Invalid adult passenger data', { adult, index });
      //       throw new Error(`Invalid adult passenger data at index ${index}`);
      //     }

      //     const getGender = getPassengerTypeAndGender(adult.title)
      //     const gender = getGender.gender

      //     return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${ADTRefs[index]}">
      //           <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix=" ${adult.title} "/>
      //           <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${adult.nationality ? adult.nationality : "IN"}/P${adult.passportNumber ? adult.passportNumber : '0'}/IN/${adult.dob}/${gender}/${adult.expiryDate? adult.expiryDate : ''}/${adult.lastName}/${adult.firstName}"/>
      //           <common_v52_0:SSR Key="36${index+6}" Type="CTCM" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.phone}" />
      //           <common_v52_0:SSR Key="3${index+8}${index+7}" Type="CTCE" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.email.replace('@', '//')}" />
      //           <common_v52_0:Address>
      //           <common_v52_0:AddressName>URBANE TRAVEL LLP</common_v52_0:AddressName>
      //           <common_v52_0:Street>BASEMENT N 2/8 DLF PHASE II GURUGRAM Gurgaon</common_v52_0:Street>
      //           <common_v52_0:City>GURUGRAM</common_v52_0:City>
      //           <common_v52_0:State>HARYANA</common_v52_0:State>
      //           <common_v52_0:PostalCode>122002</common_v52_0:PostalCode>
      //           <common_v52_0:Country>IN</common_v52_0:Country>             
      //           </common_v52_0:Address>                
      //         </common_v52_0:BookingTraveler>`;
      //   }),
      //   // Infants
      //   ...passengerDetails.infants.map((infant, index) => {
       
      //     if (
      //       !infant.firstName || !infant.lastName || !infant.dob ) {
      //       logError('Invalid infant passenger data', { infant, index });
      //       throw new Error(`Invalid infant passenger data at index ${index}`);
      //     }
          
      //     const getGender = getPassengerTypeAndGender("inf")
      //     const gender = getGender.gender

      //     return `<common_v52_0:BookingTraveler TravelerType="INF" Key="${INFRefs[index]}"> 
      //           <common_v52_0:BookingTravelerName First="${infant.firstName}" Last="${infant.lastName}" Prefix=" ${infant.title} "/>
      //           <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${infant.nationality ? infant.nationality : "IN"}/P${infant.passportNumber ? infant.passportNumber : '0'}/IN/${infant.dob}/MI/${infant.expiryDate? infant.expiryDate : ''}/${infant.lastName}/${infant.firstName}"/>
      //           <common_v52_0:NameRemark>
      //           <common_v52_0:RemarkData>${infant.dob}</common_v52_0:RemarkData>
      //           </common_v52_0:NameRemark>
      //       </common_v52_0:BookingTraveler>`;
      //   }),
      //   // Children Gender="${child.gender}"
      //   ...passengerDetails.children.map((child, index) => {
         
      //     if (
      //       !child.firstName || !child.lastName) {
      //       logError('Invalid child passenger data', { child, index });
      //       throw new Error(`Invalid child passenger data at index ${index}`);
      //     }

      //     const getGender = getPassengerTypeAndGender(child.title)
      //     const gender = getGender.gender

      //     return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${CNNRefs[index]}">
      //           <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix=" ${child.title} "/>
      //           <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${child.nationality ? child.nationality : IN}/P${child.passportNumber ? child.passportNumber : '0'}/IN/${child.dob}/${gender}/${child.expiryDate? child.expiryDate : ''}/${child.lastName}/${child.firstName}"/>
      //           <common_v52_0:NameRemark>
      //           <common_v52_0:RemarkData>P-C10 DOB${child.dob}</common_v52_0:RemarkData>
      //           </common_v52_0:NameRemark>
      //         </common_v52_0:BookingTraveler>`;
      //   }),
      // ].join('');

      const selectedSeatsArray = Object.values(selectedSeats);

      let adultRefKey = []
      let childRefKey = []
      let infantRefKey = []
      selectedSeatsArray.flatMap((segmentSeats) =>
            segmentSeats
            .filter((seat) => !seat.paid)
            .map((seat) => {
              const segmentRef = seat?.segmentInfo?.segment?.Key;
              airItinerarys.map((flight) =>{
                if(flight.Key === segmentRef){
                  if(seat.passengerType === "ADT"){
            adultRefKey.push(seat.passengerKey)
                  }else if(seat.passengerType === "CNN"){
                    childRefKey.push(seat.passengerKey)
                  }else if(seat.passengerType === "INF"){
                    infantRefKey.push(seat.passengerKey)
                  }
                }
              })
              
          }))

      // Generate Booking Travelers with validation
      const bookingTravelers = [
        // Adults
        ...passengerDetails.adults.map((adult, index) => {        
          if (
            !adult.firstName || !adult.lastName) {
            logError('Invalid adult passenger data', { adult, index });
            throw new Error(`Invalid adult passenger data at index ${index}`);
          }

          const getGender = getPassengerTypeAndGender(adult.title)
          const gender = getGender.gender   
          
          const title = (adult.title).trim();
          // console.log(title)

          const gstSSRs = passengerDetails.contact.gstNumber ? 
              `<common_v52_0:SSR Key="1" Type="GSTA" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstAddress}/${passengerDetails.contact.gstArea}/${passengerDetails.contact.gstCity}/${passengerDetails.contact.gstPostalCode}"/>
              <common_v52_0:SSR Key="2" Type="GSTN" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstNumber}/${passengerDetails.contact.gstAddress}"/>
              <common_v52_0:SSR Key="3" Type="GSTP" Carrier="${carrier}" Status="NN" FreeText="IND/91${passengerDetails.contact.gstPhoneNumber}"/>
              <common_v52_0:SSR Key="4" Type="GSTE" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstEmail.replace('@', '//')}"/>` : '';

          const ffSSR = adult.frequentFlyerNo ? `<common_v52_0:SSR Key="0F" Type="FQTV" Status="HK" Carrier="${carrier}" FreeText="${carrier}${adult.frequentFlyerNo}${adult.lastName}/${adult.firstName}${title}"/>` : '';

          const email = adult.email? `<common_v52_0:Email EmailID="${adult.email}" Type="Email"/>` : '';
          const phoneNo = adult.phone? `<common_v52_0:PhoneNumber Number="${adult.phone}" Type="Mobile"/>` : '';

          return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${adultRefKey[index]? adultRefKey[index]: ADTRefs[index]}">
                <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix=" ${adult.title} "/>              
                ${phoneNo}
                ${email}
                ${gstSSRs}
                ${ffSSR}
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${adult.nationality ? adult.nationality : "IN"}/P${adult.passportNumber ? adult.passportNumber : '0'}/IN/${adult.dob}/${gender}/${adult.expiryDate? adult.expiryDate : ''}/${adult.lastName}/${adult.firstName}"/>
                <common_v52_0:SSR Key="36${index+6}" Type="CTCM" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.phone}" />
                <common_v52_0:SSR Key="3${index+8}${index+7}" Type="CTCE" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.email.replace('@', '//')}" />
                <common_v52_0:Address>
                <common_v52_0:AddressName>URBANE TRAVEL LLP</common_v52_0:AddressName>
                <common_v52_0:Street>BASEMENT N 2/8 DLF PHASE II GURUGRAM Gurgaon</common_v52_0:Street>
                <common_v52_0:City>GURUGRAM</common_v52_0:City>
                <common_v52_0:State>HARYANA</common_v52_0:State>
                <common_v52_0:PostalCode>122002</common_v52_0:PostalCode>
                <common_v52_0:Country>IN</common_v52_0:Country>             
                </common_v52_0:Address>                
              </common_v52_0:BookingTraveler>`;
        }),

          //  <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
          //       <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
          //       <common_v52_0:SSR Key='0F' Type='FQTV' Status='HK' Carrier='${carrier}' FreeText='${carrier}${adult.frequentFlyerNo}-${adult.lastName}/${adult.firstName}${title}'/>
               
        // Infants
        ...passengerDetails.infants.map((infant, index) => {
       
          if (
            !infant.firstName || !infant.lastName || !infant.dob ) {
            logError('Invalid infant passenger data', { infant, index });
            throw new Error(`Invalid infant passenger data at index ${index}`);
          }
          
          const getGender = getPassengerTypeAndGender("inf")
          const gender = getGender.gender

          return `<common_v52_0:BookingTraveler TravelerType="INF" Key="${infantRefKey[index]? infantRefKey[index]: INFRefs[index]}">
                <common_v52_0:BookingTravelerName First="${infant.firstName}" Last="${infant.lastName}" Prefix=" ${infant.title} "/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${infant.nationality ? infant.nationality : "IN"}/P${infant.passportNumber ? infant.passportNumber : '0'}/IN/${infant.dob ? infant.dob : getTwoMonthsAgoDate()}/MI/${infant.expiryDate? infant.expiryDate : ''}/${infant.lastName}/${infant.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>${infant.dob ? infant.dob : getTwoMonthsAgoDate()}</common_v52_0:RemarkData>
                </common_v52_0:NameRemark>
            </common_v52_0:BookingTraveler>`;
        }),
        // Children Gender="${child.gender}"
        ...passengerDetails.children.map((child, index) => {
         
          if (
            !child.firstName || !child.lastName) {
            logError('Invalid child passenger data', { child, index });
            throw new Error(`Invalid child passenger data at index ${index}`);
          }

          const getGender = getPassengerTypeAndGender(child.title)
          const gender = getGender.gender

          return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${childRefKey[index]? childRefKey[index]: CNNRefs[index]}">
                <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix=" ${child.title} "/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${child.nationality ? child.nationality : IN}/P${child.passportNumber ? child.passportNumber : '0'}/IN/${child.dob ? child.dob : getFourYearsAgoDate()}/${gender}/${child.expiryDate? child.expiryDate : ''}/${child.lastName}/${child.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>P-C10 DOB${child.dob ? child.dob : getFourYearsAgoDate()}</common_v52_0:RemarkData>
                </common_v52_0:NameRemark>
              </common_v52_0:BookingTraveler>`;
        }),
      ].join('');

      // <common_v52_0:DeliveryInfo>
        //           <common_v52_0:ShippingCode>GSTIN: 06AAGFU7535C1Z8</common_v52_0:ShippingCode>
        //           <common_v52_0:Street>BASEMENT N 2/8 DLF PHASE II GURUGRAM Gurgaon</common_v52_0:Street>
        //           <common_v52_0:City>GURUGRAM</common_v52_0:City>
        //           <common_v52_0:State>HARYANA</common_v52_0:State>
        //           <common_v52_0:PostalCode>122002</common_v52_0:PostalCode>
        //           <common_v52_0:Country>IN</common_v52_0:Country>  
        //         </common_v52_0:DeliveryInfo>
    // const freeSeatAssignments = selectedSeatsArray.flatMap((segmentSeats) =>
    //     segmentSeats
    //       .filter((seat) => !seat.paid)
    //       .map((seat) => {
    //         const segmentRef = seat?.segmentInfo?.segment?.Key;

    //         const matchedFlight = airItinerarys.find((flight) => flight.Key === segmentRef);

    //         if (matchedFlight) {
    //           return `<air:SpecificSeatAssignment 
    //             xmlns="http://www.travelport.com/schema/air_v42_0"
    //             BookingTravelerRef="${seat?.passengerKey}"
    //             SegmentRef="${segmentRef}"
    //             SeatId="${seat.seatNumber}"/>`;
    //         }
    //         return null; // If no matched flight, return null
    //       })
    //       .filter(Boolean) // Remove nulls from the resulting array
    //   );
            
      const freeSeatAssignments = selectedSeatsArray.flatMap((segmentSeats) =>
        segmentSeats
          .filter((seat) => !seat.paid)
          .map((seat) => {
            const segmentRef = seat?.segmentInfo?.segment?.Key;

            const matchedFlight = airItinerarys.find((flight) => flight.Key === segmentRef);
            if (matchedFlight) {
              return `<air:SpecificSeatAssignment BookingTravelerRef="${seat?.passengerKey}"
                SegmentRef="${segmentRef}" SeatId="${seat.seatNumber}" />`;
            }
            return null;
          })
          .filter(Boolean)
      );

      // Join as string (no commas) 
              // <SpecificSeatAssignment xmlns="http://www.travelport.com/schema/air_v52_0" BookingTravelerRef="${seat?.passengerKey}" SegmentRef="${segmentRef}" SeatId="${seat.seatNumber}"/>`;
            
      const seatAssignmentXML = freeSeatAssignments.join(' ');
        // const seatAssignmentXML = freeSeatAssignments.join('').replace(/\s{2,}/g, '');
      console.log(seatAssignmentXML)       

      const pricing = {
        ApproximateBasePrice:
          'INR' +
          pricingSolution.reduce(
            (sum, item) => sum + toNumber(item?.ApproximateBasePrice),
            0
          ),
        ApproximateTaxes:
          'INR' +
          pricingSolution.reduce(
            (sum, item) => sum + toNumber(item?.ApproximateTaxes),
            0
          ),
        ApproximateTotalPrice:
          'INR' +
          pricingSolution.reduce(
            (sum, item) => sum + toNumber(item?.ApproximateTotalPrice),
            0
          ),
        BasePrice:
          'INR' +
          pricingSolution.reduce(
            (sum, item) => sum + toNumber(item?.ApproximateBasePrice),
            0
          ),
        Fees:
          'INR' +
          pricingSolution.reduce((sum, item) => sum + toNumber(item?.Fees), 0),
        QuoteDate: pricingSolution[0]?.QuoteDate,
        Taxes:
          'INR' +
          pricingSolution.reduce((sum, item) => sum + toNumber(item?.Taxes), 0),
        TotalPrice:
          'INR' +
          pricingSolution.reduce(
            (sum, item) => sum + toNumber(item?.TotalPrice),
            0
          ),
        Key: pricingSolution[pricingSolution.length - 1]?.Key,
      };

      let airPricingInfos = []; // initialize as an array
      if (pricingSolution.length > 2) {
        pricingSolution.forEach((solution, index) => {
          const airPricingInfosData = solution?.['air:AirPricingInfo'];
          const pricingInfos = (Array.isArray(airPricingInfosData) ? airPricingInfosData : [airPricingInfosData]).map((pricingInfo) => {
            const bookingTravelerRef = pricingInfo?.['air:PassengerType']?.Code === 'ADT' 
              ? ADTBookingTravelerRef : pricingInfo?.['air:PassengerType']?.Code === 'INF' ? INFBookingTravelerRef : CNNBookingTravelerRef;
            return `<air:AirPricingInfo AirPricingInfoGroup="${1000 + index}" Key="${pricingInfo.Key}"  TotalPrice="${pricingInfo.TotalPrice}" BasePrice="${pricingInfo.BasePrice}" 
              ApproximateTotalPrice="${pricingInfo.ApproximateTotalPrice}" ApproximateBasePrice="${pricingInfo.ApproximateBasePrice}" 
              ApproximateTaxes="${pricingInfo.ApproximateTaxes}" Taxes="${pricingInfo.Taxes}" LatestTicketingTime="${pricingInfo.LatestTicketingTime}" 
              PricingMethod="${pricingInfo.PricingMethod}" IncludesVAT="${pricingInfo.IncludesVAT}" ETicketability="${pricingInfo.ETicketability}" 
              PlatingCarrier="${pricingInfo.PlatingCarrier}" ProviderCode="1G">            
                ${(Array.isArray(pricingInfo?.['air:FareInfo']) 
                ? pricingInfo['air:FareInfo'] 
                : [pricingInfo?.['air:FareInfo']]
                ).map(fareInfo => {
                // Endorsements
                let endorsementXML = '';
                const endorsement = fareInfo?.['common_v52_0:Endorsement'];
                if (Array.isArray(endorsement)) {
                  endorsementXML = endorsement.map(e => `<common_v52_0:Endorsement Value="${e.Value}" />`).join('');
                } else if (endorsement?.Value) {
                  endorsementXML = `<common_v52_0:Endorsement Value="${endorsement.Value}" />`;
                }
                // Brand
                // const brandObj = fareInfo?.['air:Brand'] || {};
                // const brandFound = brandObj.BrandFound;
                // const upSellBrandFound = brandObj.UpSellBrandFound;
                // let brand = '';
                // if (brandFound && upSellBrandFound) {
                //   brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandFound="${upSellBrandFound}"/>`;
                // } else if (brandFound && !brandObj.UpSellBrandFound) {
                //   brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID ? brandObj.UpSellBrandID : ''}"/>`;
                // } else if (!brandFound && upSellBrandFound) {
                //   brand = `<air:Brand Key="${brandObj.Key}" UpSellBrandFound="${upSellBrandFound}" BrandID="${brandObj.BrandID}"/>`;
                // } else {
                //   brand = `<air:Brand Key="${brandObj.Key}" BrandID="${brandObj.BrandID}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
                // }

                 // --- Brand ---
                const brandObj = fareInfo?.['air:Brand'] || {};
                const attrs = [];
                if (brandObj.Key) attrs.push(`Key="${brandObj.Key}"`);
                if (brandObj.BrandFound) attrs.push(`BrandFound="${brandObj.BrandFound}"`);
                if (brandObj.UpSellBrandFound) attrs.push(`UpSellBrandFound="${brandObj.UpSellBrandFound}"`);
                if (brandObj.BrandID) attrs.push(`BrandID="${brandObj.BrandID}"`);
                if (brandObj.BrandTier) attrs.push(`BrandTier="${brandObj.BrandTier}"`);
                if (brandObj.UpSellBrandID) attrs.push(`UpSellBrandID="${brandObj.UpSellBrandID}"`);
                if (brandObj.Carrier) attrs.push(`Carrier="${brandObj.Carrier}"`);
                if (brandObj.Name) attrs.push(`Name="${brandObj.Name}"`);

                let brandXML = '';
                if (attrs.length > 0) {
                  brandXML = `<air:Brand ${attrs.join(' ')}>`;            
                  // Optional: air:Title
                  const titles = brandObj['air:Title']
                  if (Array.isArray(titles)) {
                    brandXML += titles.map((title) => `<air:Title Type="${title?.Type}">${title?._}</air:Title>`).join('');;              
                  }else if(titles){
                    brandXML += `<air:Title Type="${titles?.Type}">${titles?._}</air:Title>`;
                  }
                  // Optional: air:Text
                  const text = brandObj['air:Text'];
                  if (Array.isArray(text)) {
                    brandXML += text.map(t => `<air:Text Type="${t?.Type}">${t?._}</air:Text>`).join('');
                  } else if (text) {
                    brandXML += `<air:Text Type="${text?.Type}">${text?._}</air:Text>`;
                  }
                  // Optional: air:OptionalServices
                  // const optServices = brandObj['air:OptionalServices'];
                  // if (Array.isArray(optServices)) {
                  //   brandXML += optServices.map(os => `<air:OptionalServices>${os}</air:OptionalServices>`).join('');
                  // } else if (optServices) {
                  //   brandXML += `<air:OptionalServices>${optServices}</air:OptionalServices>`;
                  // }
                  brandXML += `</air:Brand>`;
                }

                return `
                  <air:FareInfo Key="${fareInfo.Key}" FareBasis="${fareInfo.FareBasis}" PassengerTypeCode="${fareInfo.PassengerTypeCode}" 
                    Origin="${fareInfo.Origin}" Destination="${fareInfo.Destination}" EffectiveDate="${fareInfo.EffectiveDate}" DepartureDate="${fareInfo.DepartureDate}" 
                    Amount="${fareInfo.Amount}" NegotiatedFare="${fareInfo.NegotiatedFare}" NotValidBefore="${fareInfo.NotValidBefore || ''}" 
                    NotValidAfter="${fareInfo.NotValidAfter || ''}" TaxAmount="${fareInfo.TaxAmount}">              
                    ${endorsementXML}
                    <air:FareRuleKey FareInfoRef="${fareInfo?.['air:FareRuleKey']?.FareInfoRef}" ProviderCode="1G">
            ${fareInfo?.['air:FareRuleKey']?._}
                    </air:FareRuleKey>
                    ${brandXML}
                  </air:FareInfo>`;
                }).join('')
              }
              ${(Array.isArray(pricingInfo?.['air:BookingInfo']) 
                  ? pricingInfo['air:BookingInfo'] 
                  : [pricingInfo?.['air:BookingInfo']]
                ).map(bookingInfo => 
                  `<air:BookingInfo BookingCode="${bookingInfo.BookingCode}" CabinClass="${bookingInfo.CabinClass}" FareInfoRef="${bookingInfo.FareInfoRef}" SegmentRef="${bookingInfo.SegmentRef}" HostTokenRef="${bookingInfo.HostTokenRef}"/>`
                ).join('')
              }
              ${(Array.isArray(pricingInfo?.['air:TaxInfo']) 
                  ? pricingInfo['air:TaxInfo'] 
                  : [pricingInfo?.['air:TaxInfo']]
                ).map(taxInfo => 
                  `<air:TaxInfo Category="${taxInfo.Category}" Amount="${taxInfo.Amount}" Key="${taxInfo.Key}"/>`
                ).join('')
              }
              <air:FareCalc>${pricingInfo?.['air:FareCalc']}</air:FareCalc>
              
              ${(Array.isArray(pricingInfo?.['air:PassengerType']) ? pricingInfo['air:PassengerType'] : [pricingInfo?.['air:PassengerType']])
                .filter(Boolean)
                .map((pax, index) => ` <air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? adultRefKey[index]? adultRefKey[index]: ADTRefs[index] :
                  pax.Code === 'INF' ? infantRefKey[index]? infantRefKey[index]: INFRefs[index] : childRefKey[index]? childRefKey[index]: CNNRefs[index]}" />`).join("")}
              <air:AirPricingModifiers ETicketability="${pricingInfo?.ETicketability}" FaresIndicator="AllFares"/>
            </air:AirPricingInfo>`;
          });
          // Append all generated pricingInfos<air:PassengerType Code="${pricingInfo?.['air:PassengerType']?.Code}" BookingTravelerRef="${bookingTravelerRef}"/>
          airPricingInfos = airPricingInfos.concat(pricingInfos);
        });
      }
      const airPricingInfoXML = airPricingInfos.join('');

      const fareNotesXml = pricingSolution ?.flatMap(ps => ps?.['air:FareNote'] ? (Array.isArray(ps['air:FareNote']) ? ps['air:FareNote'] : [ps['air:FareNote']]) : []).map(fn => `<air:FareNote Key="${fn.Key}">${fn._}</air:FareNote>`).join("");

      const reservationRequestXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
            <soapenv:Header/><soapenv:Body>
            <univ:AirCreateReservationReq xmlns:univ="http://www.travelport.com/schema/universal_v52_0" 
            xmlns:air="http://www.travelport.com/schema/air_v52_0" xmlns:com="http://www.travelport.com/schema/common_v52_0" 
            xmlns:common="http://www.travelport.com/schema/common_v52_0" xmlns:common_v52_0="http://www.travelport.com/schema/common_v52_0" 
            xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" AuthorizedBy="UrbaneTravels" RetainReservation="Both" 
            TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" RestrictWaitlist="true">
              <common_v52_0:BillingPointOfSaleInfo OriginApplication="UAPI"/>
              ${bookingTravelers}
              <common_v52_0:ContinuityCheckOverride>true</common_v52_0:ContinuityCheckOverride>
              <common_v52_0:AgencyContactInfo>
                <common_v52_0:PhoneNumber CountryCode="91" AreaCode="080" Number="46615790" Location="BLR" Type="Agency"/>
              </common_v52_0:AgencyContactInfo>
              <common_v52_0:EmailNotification Recipients="All"/>
              <common_v52_0:FormOfPayment Type="Cash">       
              </common_v52_0:FormOfPayment>
                <air:AirPricingSolution Key="${pricing.Key}" TotalPrice="${pricing.TotalPrice}" BasePrice="${pricing.BasePrice}" 
                  ApproximateTotalPrice="${pricing.ApproximateTotalPrice}" ApproximateBasePrice="${pricing.ApproximateBasePrice}" Taxes="${pricing.Taxes}" 
                  Fees="${pricing.Fees}" ApproximateTaxes="${pricing.ApproximateTaxes}" QuoteDate="${pricing.QuoteDate}">
                  ${airSegments}
                  ${airPricingInfoXML}                
                  ${fareNotesXml}
                  ${pricingSolution
                    ?.flatMap(ps => ps?.['common_v52_0:HostToken'] || [])
                    .map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`)
                    .join("")}
                </air:AirPricingSolution>
              <common_v52_0:ActionStatus Type="ACTIVE" TicketDate="T*" ProviderCode="1G"/>
                ${seatAssignmentXML ? seatAssignmentXML : ''}
            </univ:AirCreateReservationReq>
            </soapenv:Body>
        </soapenv:Envelope>`;
            
      // console.log(reservationRequestXML);
      const response = await axios.post(process.env.UAPI_URL, reservationRequestXML, {
        headers: {
          'Content-Type': 'application/soap+xml;charset=UTF-8',
          SOAPAction: 'http://www.travelport.com/service/air_v52_0/AirCreateReservationReq',
          Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        },
        responseType: 'text',
      });
      // console.log(response.data);
      parser.parseString(response.data, (err, result) => {
        if (err) {
          logError("Failed to parse Travelport XML response", { error: err.message, response: response.data });
          return res.status(500).json({ error: "Failed to parse XML response from Travelport", details: err.message });
        }

        const body = result["SOAP:Envelope"]["SOAP:Body"];

        // console.log(body);
        if (!body) {
          logError("No SOAP body in response", { response: result });
          return res.status(500).json({ error: "Invalid SOAP response: No body found" });
        }

        const fault = body["SOAP:Fault"];
        if (fault) {
          logError("Travelport API returned a fault", { faultCode: fault.faultcode, faultString: fault.faultstring, details: fault.detail });
          // console.log();
          const details = body["SOAP:Fault"].detail;
          // console.log(details?.['air:AvailabilityErrorInfo']);
          return res.status(400).json({ error: fault.faultstring, details: fault.detail });
        }

        AirCreateReservationRsp = body["universal:AirCreateReservationRsp"];
        const reservationRsp = AirCreateReservationRsp['universal:UniversalRecord'];

        // console.log(body);
        // console.log(reservationRsp['air:AirReservation'].LocatorCode);
        if (!reservationRsp) {
          logError("No UniversalRecord in response", { body });
          return res.status(500).json({ error: "No reservation data returned from Travelport" });
        }
        // console.log(AirCreateReservationRsp);
        // logInfo("Reservation created successfully", { locatorCode: reservationRsp.LocatorCode });

        // logInfo("Reservation created successfully", { locatorCode: reservationRsp });
        res.status(200).json({ 
          // airReservationLocatorCode: reservationRsp['air:AirReservation'].LocatorCode,
          searchId: searchId,
          AirCreateReservationRsp: AirCreateReservationRsp
        });
      });
      }else if(tripType === "round-trip" || tripType === "one-way"){                
        const airItinerarys = Array.isArray(airItinerary) ? airItinerary : airItinerary ? [airItinerary] : [];
        const segmentRefKeys = [];
        let carrier = null;
        const airSegments = airItinerarys.map((flight, index) => {
          segmentRefKeys.push(flight.Key);
          carrier = flight.Carrier;        
          // Clean fallback values
          const linkAvailability = flight.LinkAvailability === undefined || flight.LinkAvailability === null || flight.LinkAvailability === "" 
              || flight.LinkAvailability === "undefined" ? "true" : flight.LinkAvailability;

          const isLastOfGroup = index === airItinerarys.length - 1 || airItinerarys[index + 1].Group !== flight.Group;
          // Clean nested structures
          const codeshare = flight["air:CodeshareInfo"] || {};
          const flightDetails = flight["air:FlightDetails"] || {};
          return `<air:AirSegment Key="${flight.Key || ""}" Group="${flight.Group || "0"}" Carrier="${flight.Carrier || ""}" FlightNumber="${flight.FlightNumber || ""}" 
            ProviderCode="1G" Origin="${flight.Origin || ""}" Destination="${flight.Destination || ""}" DepartureTime="${flight.DepartureTime || ""}" 
            ArrivalTime="${flight.ArrivalTime || ""}" FlightTime="${flight.FlightTime || ""}" TravelTime="${flight.TravelTime || ""}" Distance="${flight.Distance || ""}" 
            ClassOfService="${flight.ClassOfService || ""}" Equipment="${flight.Equipment || ""}" ChangeOfPlane="${flight.ChangeOfPlane || "false"}" 
            OptionalServicesIndicator="${flight.OptionalServicesIndicator || "false"}" AvailabilitySource="${flight.AvailabilitySource || ""}" 
            ParticipantLevel="${flight.ParticipantLevel || ""}" LinkAvailability="${linkAvailability}" 
            PolledAvailabilityOption="${flight.PolledAvailabilityOption || ""}" AvailabilityDisplayType="${flight.AvailabilityDisplayType || ""}">          
            <air:CodeshareInfo OperatingCarrier="${codeshare.OperatingCarrier || ""}">${codeshare._ || ""}</air:CodeshareInfo>          
            <air:FlightDetails Key="${flightDetails.Key || ""}" Origin="${flightDetails.Origin || ""}" Destination="${flightDetails.Destination || ""}" 
              DepartureTime="${flightDetails.DepartureTime || ""}" ArrivalTime="${flightDetails.ArrivalTime || ""}" FlightTime="${flightDetails.FlightTime || ""}" 
              TravelTime="${flightDetails.TravelTime || ""}" Distance="${flightDetails.Distance || ""}" />          
            ${!isLastOfGroup ? "<air:Connection/>" : ""}
          </air:AirSegment>`;
        }).join("");

        // Generate traveler refs
        const { ADTRefs, INFRefs, CNNRefs } = generatePassengerBookingRef(passengerDetails?.adults?.length || 0, passengerDetails?.infants?.length || 0, passengerDetails?.children?.length || 0);
        const selectedSeatsArray = Object.values(selectedSeats);
        // console.log(selectedSeats)
        // console.log(airItinerarys)
        // console.log(selectedSeatsArray)
        let adultRefKey = []
        let childRefKey = []
        let infantRefKey = []
        selectedSeatsArray.flatMap((segmentSeats) => segmentSeats.filter((seat) => !seat.paid).map((seat) => {
                // console.log(seat)
            const segmentRef = seat?.segmentInfo?.segment?.Key;
            airItinerarys.map((flight) =>{
              if(flight.Key === segmentRef){
                if(seat.passengerType === "ADT"){
                  adultRefKey.push(seat.passengerKey)
                }else if(seat.passengerType === "CNN"){
                  childRefKey.push(seat.passengerKey)
                }else if(seat.passengerType === "INF"){
                infantRefKey.push(seat.passengerKey)
              }
              }
            })              
        }))

        // Generate Booking Travelers with validation
        const bookingTravelers = [
          // Adults
          ...passengerDetails.adults.map((adult, index) => {        
            if (
              !adult.firstName || !adult.lastName) {
              logError('Invalid adult passenger data', { adult, index });
              throw new Error(`Invalid adult passenger data at index ${index}`);
            }
            const getGender = getPassengerTypeAndGender(adult.title)
            const gender = getGender.gender          
            // console.log(adultRefKey[index])
            // console.log(passengerDetails)
            const title = (adult.title).trim();
            // console.log(title)

            const gstSSRs = passengerDetails.contact.gstNumber ? 
                `<common_v52_0:SSR Key="1" Type="GSTA" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstAddress}/${passengerDetails.contact.gstArea}/${passengerDetails.contact.gstCity}/${passengerDetails.contact.gstPostalCode}"/>
                <common_v52_0:SSR Key="2" Type="GSTN" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstNumber}/${passengerDetails.contact.gstAddress}"/>
                <common_v52_0:SSR Key="3" Type="GSTP" Carrier="${carrier}" Status="NN" FreeText="IND/91${passengerDetails.contact.gstPhoneNumber}"/>
                <common_v52_0:SSR Key="4" Type="GSTE" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstEmail.replace('@', '//')}"/>` : '';

            const ffSSR = adult.frequentFlyerNo ? `<common_v52_0:SSR Key="0F" Type="FQTV" Status="HK" Carrier="${carrier}" FreeText="${carrier}${adult.frequentFlyerNo}${adult.lastName}/${adult.firstName}${title}"/>` : '';

            const email = adult.email? `<common_v52_0:Email EmailID="${adult.email}" Type="Email"/>` : '';
            const phoneNo = adult.phone? `<common_v52_0:PhoneNumber Number="${adult.phone}" Type="Mobile"/>` : '';
            
            return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${adultRefKey[index]? adultRefKey[index]: ADTRefs[index]}">
                  <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix=" ${adult.title}"/>    
                  ${phoneNo}
                  ${email}  
                  ${gstSSRs}        
                  ${ffSSR}
                  <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${adult.nationality ? adult.nationality : "IN"}/P${adult.passportNumber ? adult.passportNumber : '0'}/IN/${adult.dob? adult.dob : "01JAN94"}/${gender}${adult.expiryDate? "/"+adult.expiryDate : ''}/${adult.lastName}/${adult.firstName}"/>
                  <common_v52_0:SSR Key="36${index+6}" Type="CTCM" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.phone}" />
                  <common_v52_0:SSR Key="3${index+8}${index+7}" Type="CTCE" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.email.replace('@', '//')}" />
                  <common_v52_0:Address>
                  <common_v52_0:AddressName>URBANE TRAVEL LLP</common_v52_0:AddressName>
                  <common_v52_0:Street>BASEMENT N 2/8 DLF PHASE II GURUGRAM Gurgaon</common_v52_0:Street>
                  <common_v52_0:City>GURUGRAM</common_v52_0:City>
                  <common_v52_0:State>HARYANA</common_v52_0:State>
                  <common_v52_0:PostalCode>122002</common_v52_0:PostalCode>
                  <common_v52_0:Country>IN</common_v52_0:Country>             
                  </common_v52_0:Address>                
                </common_v52_0:BookingTraveler>`;
          }),
          //  <common_v52_0:SSR Key="1" Type="GSTA" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstAddress}/${passengerDetails.contact.gstArea}/${passengerDetails.contact.gstCity}/${passengerDetails.contact.gstPostalCode}"/>
          // <common_v52_0:SSR Key="2" Type="GSTN" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstNumber}"/>
          //  <common_v52_0:SSR Key="3" Type="GSTP" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstPhoneNumber}"/>
          //  <common_v52_0:SSR Key="4" Type="GSTE" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstEmail.replace('@', '//')}"/>  
          // <common_v52_0:SSR Key="0F" Type="FQTV" Status="HK" Carrier="${carrier}" FreeText="${carrier}${adult.frequentFlyerNo}${adult.lastName}/${adult.firstName}${title}"/>
          // <com:SSR Carrier="${carrier}" Key="2" Text="GSTN IND/${passengerDetails.contact.gstNumber}"/>
          // <com:LoyaltyCard SupplierType="Air" CardNumber="11973NNNN" SupplierCode="UK" Key="1" />
          // Infants 
          ...passengerDetails.infants.map((infant, index) => {       
            if (
              !infant.firstName || !infant.lastName ) {
              logError('Invalid infant passenger data', { infant, index });
              throw new Error(`Invalid infant passenger data at index ${index}`);
            }          
            const getGender = getPassengerTypeAndGender("inf")
            const gender = getGender.gender
            return `<common_v52_0:BookingTraveler TravelerType="INF" Key="${infantRefKey[index]? infantRefKey[index]: INFRefs[index]}">
                  <common_v52_0:BookingTravelerName First="${infant.firstName}" Last="${infant.lastName}" Prefix=" ${infant.title} "/>
                  <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                  <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                  <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${infant.nationality ? infant.nationality : "IN"}/P${infant.passportNumber ? infant.passportNumber : '0'}/IN/${infant.dob ? infant.dob : getTwoMonthsAgoDate()}/MI/${infant.expiryDate? infant.expiryDate : ''}/${infant.lastName}/${infant.firstName}"/>       
                  <common_v52_0:NameRemark>
                    <common_v52_0:RemarkData>${infant.dob ? infant.dob : getTwoMonthsAgoDate()}</common_v52_0:RemarkData>
                  </common_v52_0:NameRemark>
                </common_v52_0:BookingTraveler>`;
          }),
          
          // Children Gender="${child.gender}"
          ...passengerDetails.children.map((child, index) => {         
            if (
              !child.firstName || !child.lastName) {
              logError('Invalid child passenger data', { child, index });
              throw new Error(`Invalid child passenger data at index ${index}`);
            }
            const getGender = getPassengerTypeAndGender(child.title)
            const gender = getGender.gender
            return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${childRefKey[index]? childRefKey[index]: CNNRefs[index]}">
                  <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix=" ${child.title} "/>
                  <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                  <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                  <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${child.nationality ? child.nationality : "IN"}/P${child.passportNumber ? child.passportNumber : '0'}/IN/${child.dob ? child.dob : getFourYearsAgoDate()}/${gender}/${child.expiryDate? child.expiryDate : ''}/${child.lastName}/${child.firstName}"/>
                  <common_v52_0:NameRemark>
                  <common_v52_0:RemarkData>P-C10 DOB${child.dob ? child.dob : getFourYearsAgoDate()}</common_v52_0:RemarkData>
                  </common_v52_0:NameRemark>
                </common_v52_0:BookingTraveler>`;
          }),
        ].join('');

        // <common_v52_0:DeliveryInfo>
        //           <common_v52_0:ShippingCode>GSTIN: 06AAGFU7535C1Z8</common_v52_0:ShippingCode>
        //           <common_v52_0:Street>BASEMENT N 2/8 DLF PHASE II GURUGRAM Gurgaon</common_v52_0:Street>
        //           <common_v52_0:City>GURUGRAM</common_v52_0:City>
        //           <common_v52_0:State>HARYANA</common_v52_0:State>
        //           <common_v52_0:PostalCode>122002</common_v52_0:PostalCode>
        //           <common_v52_0:Country>IN</common_v52_0:Country>  
        //         </common_v52_0:DeliveryInfo>
      // const freeSeatAssignments = selectedSeatsArray.flatMap((segmentSeats) =>
      //     segmentSeats
      //       .filter((seat) => !seat.paid)
      //       .map((seat) => {
      //         const segmentRef = seat?.segmentInfo?.segment?.Key;

      //         const matchedFlight = airItinerarys.find((flight) => flight.Key === segmentRef);

      //         if (matchedFlight) {
      //           return `<air:SpecificSeatAssignment 
      //             xmlns="http://www.travelport.com/schema/air_v42_0"
      //             BookingTravelerRef="${seat?.passengerKey}"
      //             SegmentRef="${segmentRef}"
      //             SeatId="${seat.seatNumber}"/>`;
      //         }
      //         return null; // If no matched flight, return null
      //       })
      //       .filter(Boolean) // Remove nulls from the resulting array
      //   );
              
        const freeSeatAssignments = selectedSeatsArray.flatMap((segmentSeats) => segmentSeats.filter((seat) => !seat.paid).map((seat) => {
              const segmentRef = seat?.segmentInfo?.segment?.Key;
              const matchedFlight = airItinerarys.find((flight) => flight.Key === segmentRef);
              if (matchedFlight) {
                return `<air:SpecificSeatAssignment BookingTravelerRef="${seat?.passengerKey}" SegmentRef="${segmentRef}" SeatId="${seat.seatNumber}"/>`;
              }
              return null;
            }).filter(Boolean)
        );

        // Join as string (no commas)  <SpecificSeatAssignment xmlns="http://www.travelport.com/schema/air_v52_0" BookingTravelerRef="${seat?.passengerKey}" SegmentRef="${segmentRef}" SeatId="${seat.seatNumber}"/>`;            
        const seatAssignmentXML = freeSeatAssignments.join(' ');               
        const pricings = Array.isArray(pricingSolution) ? pricingSolution : [pricingSolution];
        const hasSecondPricing = pricings.length > 1;

        // console.log(pricings)
        function sumPrices(key) {
          return toNumber(pricings[0][key]) + (hasSecondPricing ? toNumber(pricings[1][key]) : 0);
        }

        const pricing = {
          ApproximateBasePrice: "INR" + sumPrices("ApproximateBasePrice"),
          ApproximateTaxes: "INR" + sumPrices("ApproximateTaxes"),
          ApproximateTotalPrice: "INR" + sumPrices("ApproximateTotalPrice"),
          BasePrice: "INR" + sumPrices("BasePrice"),
          Fees: "INR" + sumPrices("Fees"),
          QuoteDate: pricings[0].QuoteDate,
          Taxes: "INR" + sumPrices("Taxes"),
          TotalPrice: "INR" + sumPrices("TotalPrice"),
          Key: pricings[0].Key,
        };
        
        // Generate AirPricingSolution with validation ${segmentRefKeys[i]}
        if (!pricing.TotalPrice || !pricing.BasePrice || !pricing.Taxes) {
          logError("Invalid pricing solution data", { pricing });
          throw new Error("Invalid pricing solution data");
        }

        // function generateFareInfoXML(info) {
        //   const fareInfoList = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'] : [info?.['air:FareInfo']];
        //   if (!fareInfoList || fareInfoList.length === 0 || !fareInfoList[0]) return ''; // Return empty if no FareInfo
        //     return  fareInfoList.map(fareInfo => {
        //       // Endorsements
        //       let endorsementXML = '';
        //       const endorsement = fareInfo?.['common_v52_0:Endorsement'];
        //       if (Array.isArray(endorsement)) {
        //         endorsementXML = endorsement.map(e => `<common_v52_0:Endorsement Value="${e.Value}" />`).join('');
        //       } else if (endorsement?.Value) {
        //         endorsementXML = `<common_v52_0:Endorsement Value="${endorsement.Value}" />`;
        //       }
        //       // Brand
        //       const brandObj = fareInfo?.['air:Brand'] || {};
        //       const brandFound = brandObj.BrandFound;
        //       const upSellBrandFound = brandObj.UpSellBrandFound;
        //       let brand = '';
        //       if (brandFound && upSellBrandFound) {
        //         brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandFound="${upSellBrandFound}"/>`;
        //       } else if (brandFound && !brandObj.UpSellBrandFound) {
        //         brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID ? brandObj.UpSellBrandID : ''}"/>`;
        //       } else if (!brandFound && upSellBrandFound) {
        //         brand = `<air:Brand Key="${brandObj.Key}" UpSellBrandFound="${upSellBrandFound}" BrandID="${brandObj.BrandID}"/>`;
        //       } else {
        //         brand = `<air:Brand Key="${brandObj.Key}" BrandID="${brandObj.BrandID}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
        //       }
        //       return `<air:FareInfo Key="${fareInfo.Key}" FareBasis="${fareInfo.FareBasis}" PassengerTypeCode="${fareInfo.PassengerTypeCode}" 
        //         Origin="${fareInfo.Origin}" Destination="${fareInfo.Destination}" EffectiveDate="${fareInfo.EffectiveDate}" DepartureDate="${fareInfo.DepartureDate}" 
        //         Amount="${fareInfo.Amount}" NegotiatedFare="${fareInfo.NegotiatedFare}" NotValidBefore="${fareInfo.NotValidBefore || fareInfo.DepartureDate}" 
        //         NotValidAfter="${fareInfo.NotValidAfter || fareInfo.DepartureDate}" TaxAmount="${fareInfo.TaxAmount}">
        //         ${endorsementXML}
        //         <air:FareRuleKey FareInfoRef="${fareInfo?.['air:FareRuleKey']?.FareInfoRef}" ProviderCode="1G">${fareInfo?.['air:FareRuleKey']?._}</air:FareRuleKey>
        //         ${brand}
        //         </air:FareInfo>`;
        //     }).join('')
        // }

        function generateFareInfoXML(info) {
          const fareInfoList = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'] : [info?.['air:FareInfo']];
          if (!fareInfoList || fareInfoList.length === 0 || !fareInfoList[0]) return '';

          return fareInfoList.map(fareInfo => {
            // --- Endorsements ---
            let endorsementXML = '';
            const endorsement = fareInfo?.['common_v52_0:Endorsement'];
            if (Array.isArray(endorsement)) {
              endorsementXML = endorsement.map(e => `<common_v52_0:Endorsement Value="${e.Value}" />`).join('');
            } else if (endorsement?.Value) {
              endorsementXML = `<common_v52_0:Endorsement Value="${endorsement.Value}" />`;
            }
            // --- Brand ---
            const brandObj = fareInfo?.['air:Brand'] || {};
            const attrs = [];
            if (brandObj.Key) attrs.push(`Key="${brandObj.Key}"`);
            if (brandObj.BrandFound) attrs.push(`BrandFound="${brandObj.BrandFound}"`);
            if (brandObj.UpSellBrandFound) attrs.push(`UpSellBrandFound="${brandObj.UpSellBrandFound}"`);
            if (brandObj.BrandID) attrs.push(`BrandID="${brandObj.BrandID}"`);
            if (brandObj.BrandTier) attrs.push(`BrandTier="${brandObj.BrandTier}"`);
            if (brandObj.UpSellBrandID) attrs.push(`UpSellBrandID="${brandObj.UpSellBrandID}"`);
            if (brandObj.Carrier) attrs.push(`Carrier="${brandObj.Carrier}"`);
            if (brandObj.Name) attrs.push(`Name="${brandObj.Name}"`);

            let brandXML = '';
            if (attrs.length > 0) {
              brandXML = `<air:Brand ${attrs.join(' ')}>`;            
              // Optional: air:Title
              const titles = brandObj['air:Title']
              if (Array.isArray(titles)) {
                brandXML += titles.map((title) => `<air:Title Type="${title?.Type}">${title?._}</air:Title>`).join('');;              
              }else if(titles){
                brandXML += `<air:Title Type="${titles?.Type}">${titles?._}</air:Title>`;
              }
              // Optional: air:Text
              const text = brandObj['air:Text'];
              if (Array.isArray(text)) {
                brandXML += text.map(t => `<air:Text Type="${t?.Type}">${t?._}</air:Text>`).join('');
              } else if (text) {
                brandXML += `<air:Text Type="${text?.Type}">${text?._}</air:Text>`;
              }
              // Optional: air:OptionalServices
              // const optServices = brandObj['air:OptionalServices'];
              // if (Array.isArray(optServices)) {
              //   brandXML += optServices.map(os => `<air:OptionalServices>${os}</air:OptionalServices>`).join('');
              // } else if (optServices) {
              //   brandXML += `<air:OptionalServices>${optServices}</air:OptionalServices>`;
              // }
              brandXML += `</air:Brand>`;
            }
            // --- FareRuleKey ---
            const fareRuleKey = fareInfo?.['air:FareRuleKey'];
            const fareRuleKeyXML = fareRuleKey ? `<air:FareRuleKey FareInfoRef="${fareRuleKey?.FareInfoRef}" ProviderCode="1G">${fareRuleKey?._}</air:FareRuleKey>` : '';

            // --- Return final XML ---
            return `<air:FareInfo Key="${fareInfo.Key}" FareBasis="${fareInfo.FareBasis}" PassengerTypeCode="${fareInfo.PassengerTypeCode}"  Origin="${fareInfo.Origin}" Destination="${fareInfo.Destination}" 
                EffectiveDate="${fareInfo.EffectiveDate}" DepartureDate="${fareInfo.DepartureDate}" Amount="${fareInfo.Amount}" NegotiatedFare="${fareInfo.NegotiatedFare}"
                NotValidBefore="${fareInfo.NotValidBefore || fareInfo.DepartureDate}" NotValidAfter="${fareInfo.NotValidAfter || fareInfo.DepartureDate}" TaxAmount="${fareInfo.TaxAmount}">
                ${endorsementXML}
                ${fareRuleKeyXML}
                ${brandXML}
              </air:FareInfo>`;
          }).join('');
        }

        const airPricingInfosData = pricings[0]?.['air:AirPricingInfo'];
        const airPricingInfos = (Array.isArray(airPricingInfosData) ? airPricingInfosData : [airPricingInfosData]).map(info => `
          <air:AirPricingInfo AirPricingInfoGroup="10000" Key="${info.Key}" TotalPrice="${info.TotalPrice}" 
          BasePrice="${info.BasePrice}"
          ApproximateTotalPrice="${info.TotalPrice}" ApproximateBasePrice="${info.BasePrice}"
          ApproximateTaxes="${info.Taxes}" Taxes="${info.Taxes}" LatestTicketingTime="${info.LatestTicketingTime}"
          PricingMethod="${info.PricingMethod}" IncludesVAT="false" ETicketability="true"
          PlatingCarrier="${info.PlatingCarrier}" ProviderCode="1G">              
          ${generateFareInfoXML(info)}                
          ${(Array.isArray(info?.['air:BookingInfo']) ? info['air:BookingInfo'] : [info?.['air:BookingInfo']]).map((bi, i) => `
          <air:BookingInfo BookingCode="${bi.BookingCode}" CabinClass="${bi.CabinClass}" FareInfoRef="${bi.FareInfoRef}" SegmentRef="${segmentRefKeys[i]}" HostTokenRef="${bi.HostTokenRef}" />`).join("")}             
          ${(Array.isArray(info?.['air:TaxInfo']) ? info?.['air:TaxInfo'] : [info?.['air:TaxInfo']]).map(tax => `
          <air:TaxInfo Category="${tax.Category}" Amount="${tax.Amount}" Key="${tax.Key}" />`).join("")}    
          <air:FareCalc>${info?.['air:FareCalc']}</air:FareCalc>        
          ${(Array.isArray(info?.['air:PassengerType']) ? info['air:PassengerType'] : [info?.['air:PassengerType']]).filter(Boolean).map((pax, index) => ` 
          <air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? adultRefKey[index]? adultRefKey[index]: ADTRefs[index] :
          pax.Code === 'INF' ? infantRefKey[index]? infantRefKey[index]: INFRefs[index] : childRefKey[index]? childRefKey[index]: CNNRefs[index]}" />`).join("")}
          <air:AirPricingModifiers ETicketability="true" FaresIndicator="AllFares" />
          </air:AirPricingInfo>
        `).join("");

        let airPricingInfosreturn = "";
        if (pricings[1]) {
          const airPricingInfosReturnData = pricings[1]?.['air:AirPricingInfo'];
          airPricingInfosreturn = (Array.isArray(airPricingInfosReturnData) ? airPricingInfosReturnData : [airPricingInfosReturnData]).map(info => `
          <air:AirPricingInfo AirPricingInfoGroup="10001" Key="${info.Key}" TotalPrice="${info.TotalPrice}" BasePrice="${info.BasePrice}" ApproximateTotalPrice="${info.TotalPrice}" ApproximateBasePrice="${info.BasePrice}"
          ApproximateTaxes="${info.Taxes}" Taxes="${info.Taxes}" LatestTicketingTime="${info.LatestTicketingTime}" PricingMethod="${info.PricingMethod}" IncludesVAT="false" ETicketability="true"
          PlatingCarrier="${info.PlatingCarrier}" ProviderCode="1G">                 
          ${generateFareInfoXML(info)}                   
          ${(Array.isArray(info?.['air:BookingInfo']) ? info['air:BookingInfo'] : [info?.['air:BookingInfo']]).map((bi, i) => `
          <air:BookingInfo BookingCode="${bi.BookingCode}" CabinClass="${bi.CabinClass}" FareInfoRef="${bi.FareInfoRef}" SegmentRef="${segmentRefKeys[i]}" HostTokenRef="${bi.HostTokenRef}" /> `).join("")}          
          ${(Array.isArray(info?.['air:TaxInfo']) ? info?.['air:TaxInfo'] : [info?.['air:TaxInfo']]).map(tax => `
          <air:TaxInfo Category="${tax.Category}" Amount="${tax.Amount}" Key="${tax.Key}" /> `).join("")}    
          <air:FareCalc>${info?.['air:FareCalc']}</air:FareCalc>                
          ${(Array.isArray(info?.['air:PassengerType']) ? info['air:PassengerType'] : [info?.['air:PassengerType']]).filter(Boolean).map((pax, index) => `
          <air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? adultRefKey[index]? adultRefKey[index]: ADTRefs[index] : pax.Code === 'INF' ? infantRefKey[index]? infantRefKey[index]: INFRefs[index] : childRefKey[index]? childRefKey[index]: CNNRefs[index]}" />`).join("")}             
          <air:AirPricingModifiers ETicketability="true" FaresIndicator="AllFares" />
          </air:AirPricingInfo>
        `).join("");
        }

        // const fareNote = pricingSolution?.[1]?.['air:FareNote'].map(fn => `<air:FareNote Key="${fn.Key}">${fn._}</air:FareNote>`).join("");
        const fareNotesRaw = pricingSolution?.[1]?.['air:FareNote'];
        const fareNote = fareNotesRaw ? (Array.isArray(fareNotesRaw) ? fareNotesRaw : [fareNotesRaw]).map(fn => `<air:FareNote Key="${fn.Key}">${fn._}</air:FareNote>`).join("") : "";

        // const HostToken = pricingSolution?.[0]?.['common_v52_0:HostToken'].map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("");
        const HostTokenData = pricingSolution?.['common_v52_0:HostToken'];
        const HostToken = (Array.isArray(HostTokenData) ? HostTokenData : [HostTokenData]).filter(Boolean).map(ht => `
        <common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("");

        // const HostTokenReturn = pricingSolution?.[1]?.['common_v52_0:HostToken'].map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("");
        const HostTokenReturnData = pricingSolution?.[1]?.['common_v52_0:HostToken'];
        const HostTokenReturn = HostTokenReturnData ? (Array.isArray(HostTokenReturnData) ? HostTokenReturnData : [HostTokenReturnData]).filter(Boolean).map(ht => `
        <common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("") : "";
        
        //  <com:GeneralRemark Category="Invoice" Type="General">
        //     <com:RemarkData>GSTIN: 06AAGFU7535C1Z8</com:RemarkData>
        //   </com:GeneralRemark> 

        const airPricingSolutionXML = `<air:AirPricingSolution Key="${pricing.Key || 'APS1'}" TotalPrice="${pricing.TotalPrice}" BasePrice="${pricing.BasePrice}"
          ApproximateTotalPrice="${pricing.TotalPrice}" ApproximateBasePrice="${pricing.BasePrice}" Taxes="${pricing.Taxes}" Fees="${pricing.Fees}" ApproximateTaxes="${pricing.Taxes}"
          QuoteDate="${pricing.QuoteDate}">              
          ${airSegments}      
          ${airPricingInfos}
          ${airPricingInfosreturn}      
          ${fareNote}
          ${HostToken}
        </air:AirPricingSolution>`;  
        
        const reservationRequestXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
          <soapenv:Header/><soapenv:Body>
          <univ:AirCreateReservationReq xmlns:univ="http://www.travelport.com/schema/universal_v52_0" 
          xmlns:air="http://www.travelport.com/schema/air_v52_0" xmlns:com="http://www.travelport.com/schema/common_v52_0"
          xmlns:common="http://www.travelport.com/schema/common_v52_0" xmlns:common_v52_0="http://www.travelport.com/schema/common_v52_0" 
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" AuthorizedBy="UrbaneTravels" RetainReservation="both" 
          TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" RestrictWaitlist="false">
          <common_v52_0:BillingPointOfSaleInfo OriginApplication="UAPI"/>
          ${bookingTravelers}                 
          <common_v52_0:ContinuityCheckOverride>true</common_v52_0:ContinuityCheckOverride>
          <common_v52_0:AgencyContactInfo>
          <common_v52_0:PhoneNumber CountryCode="91" AreaCode="080" Number="46615790" Location="BLR" Type="Agency"/>
          </common_v52_0:AgencyContactInfo>                    
          <common_v52_0:FormOfPayment Type="Cash"></common_v52_0:FormOfPayment>    
          ${airPricingSolutionXML}   
          <common_v52_0:ActionStatus Type="ACTIVE" TicketDate="T*" ProviderCode="1G"/>
          ${seatAssignmentXML ? seatAssignmentXML : ''}
          </univ:AirCreateReservationReq>
          </soapenv:Body>
        </soapenv:Envelope>`;

        // <common_v52_0:FormOfPayment Type="Cash"></common_v52_0:FormOfPayment>    
        // <common_v52_0:EmailNotification Recipients="All"/>    
        //  <common_v52_0:FormOfPayment Type="Credit"> 
        //   <com:CreditCard BankCountryCode="IN" BankName="HDFC" CVV="123" ExpDate="2029-09" 
        //     Name="Test Travelport" Number="4111111111111111" Type="VI"/>
        //   </common_v52_0:FormOfPayment>

        // console.log(reservationRequestXML);      
        logInfo("Sending reservation request to Travelport", { traceId: traceId || "Generated" });      
        const response = await axios.post(process.env.UAPI_URL, reservationRequestXML, {
          headers: {"Content-Type": "application/soap+xml;charset=UTF-8",
            "SOAPAction": "http://www.travelport.com/service/air_v52_0/AirCreateReservationReq",
            "Authorization": `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString("base64")}`,},
            responseType: "text",
        });          
        // console.log(response.data);      
        parser.parseString(response.data, async (err, result) => {
          if (err) {
            logError("Failed to parse Travelport XML response", { error: err.message, response: response.data });
            return res.status(500).json({ error: "Failed to parse XML response from Travelport", details: err.message });
          }
          const body = result["SOAP:Envelope"]["SOAP:Body"];      
          if (!body) {
            logError("No SOAP body in response", { response: result });
            return res.status(500).json({ error: "Invalid SOAP response: No body found" });
          }      
          const fault = body["SOAP:Fault"];
          if (fault) {
            logError("Travelport API returned a fault", { faultCode: fault.faultcode, faultString: fault.faultstring, details: fault.detail });            
            const details = body["SOAP:Fault"].detail;              
            return res.status(400).json({ error: fault.faultstring, details: fault.detail });
          }
          // const AirCreateReservationRsp = body["universal:AirCreateReservationRsp"];
          // const reservationRsp = AirCreateReservationRsp['universal:UniversalRecord'];
          
          // res.status(200).json({ 
          //   reservation: reservationRsp,
          //   airReservationLocatorCode: reservationRsp['air:AirReservation'].LocatorCode,
          //   AirCreateReservationRsp: AirCreateReservationRsp
          // });

          AirCreateReservationRsp = body['universal:AirCreateReservationRsp'];
          if (!AirCreateReservationRsp) {
            logError('No AirCreateReservationRsp in response', { body });
            return res.status(500).json({ error: 'No reservation data returned from Travelport' });
          }
          console.log(AirCreateReservationRsp)
          const reservationRsp = AirCreateReservationRsp['universal:UniversalRecord'];
            
          if (!reservationRsp) {
          logError("No UniversalRecord in response", { body });
          return res.status(500).json({ error: "No reservation data returned from Travelport" });
          }
          const airReservation = reservationRsp?.['air:AirReservation'];
          if (!reservationRsp || !airReservation) {
            logError('No UniversalRecord or AirReservation in response', { body });
            return res.status(500).json({ error: 'No reservation data returned from Travelport' });
          }        
          res.status(200).json({
            // airReservationLocatorCode: airReservation?.LocatorCode,
            searchId: searchId,
            AirCreateReservationRsp,
          });       
        });        
      }       
  
        // if (tripType === 'round-trip' && searchParams.isInternationalTrip === false) {
        //   const timeWindow = 2 * 60 * 1000; // 2 minutes
        //   const searchRequests = await SearchRequest.findAll({
        //     where: {
        //       agentId: agentInfo.agentId,
        //       tripType: 'round-trip',
        //       isInternationalTrip: false,
        //       origin: searchParams.origin,
        //       destination: searchParams.destination,
        //       departureDate: searchParams.departureDate,
        //       returnDate: searchParams.returnDate || null,
        //       adults: searchParams.adults || 0,
        //       children: searchParams.children || 0,
        //       infants: searchParams.infants || 0,
        //       directOnly: searchParams.directOnly || false,
        //       connecting: searchParams.connecting || true,
        //       bookingClass: searchParams.bookingClass || 'Economy',
        //       createdAt: {
        //         [Op.gte]: new Date(Date.now() - timeWindow),
        //       },
        //     },
        //   });

        //   if (searchRequests.length > 0) {
        //     searchRequest = searchRequests[0]; // Reuse the first matching RequestLog
        //     logInfo('Reusing existing RequestLog for round-trip, non-international trip', {
        //       searchRequest: searchId,
        //       agentId: agentInfo.agentId,
        //       searchParams,
        //     });
        //   }
        // }

        // Create new RequestLog if none was found
        // if (!requestLog) {
        //   requestLog = await RequestLog.create({
        //     agentId: agentInfo.agentId,
        //     agentUniqueKey: agentInfo.agentUniqueKey,
        //     orgName: agentInfo.agentName,
        //     origin: searchParams.tripType === 'multi-city' ? null : searchParams.origin,
        //     destination: searchParams.tripType === 'multi-city' ? null : searchParams.destination,
        //     originCode: searchParams.tripType === 'multi-city' ? null : searchParams.originAirport?.code,
        //     destinationCode: searchParams.tripType === 'multi-city' ? null : searchParams.destinationAirport?.code,
        //     departureDate: searchParams.tripType === 'multi-city' ? null : searchParams.departureDate,
        //     returnDate: searchParams.returnDate || null,
        //     adults: searchParams.adults || 0,
        //     children: searchParams.children || 0,
        //     infants: searchParams.infants || 0,
        //     directOnly: searchParams.directOnly || false,
        //     connecting: searchParams.connecting || true,
        //     bookingClass: searchParams.bookingClass || 'Economy',
        //     multiCity: searchParams.tripType === 'multi-city' ? searchParams.multiCity : null,
        //     tripType: searchParams.tripType,
        //     isInternationalTrip: searchParams.isInternationalTrip || false,
        //   });
        //   logInfo('Created new RequestLog', { requestLogId: requestLog.id, agentId: agentInfo.agentId, searchParams });
        // }


        // Save reservation data in a transaction
              
       {/* (async () => {
          try {
            // Verify agent exists
            const agent = await Agents.findOne({ where: { id: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey } });
            if (!agent) {
              logError('Agent not found in database', { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey });
              return res.status(404).json({ error: 'Agent not found in database' });
            }

            await agentsequelize.transaction(async (t) => {
              // Create PNR
              const pnr = await PNR.create(
                {
                  agentId: agentInfo.agentId,
                  agentUniqueKey: agentInfo.agentUniqueKey,
                  agentName: agentInfo.agentName,
                  // requestLogId: requestLog.id,
                  searchRequestId: searchId,
                  TraceId: AirCreateReservationRsp?.TraceId || '',
                  TransactionId: AirCreateReservationRsp?.TransactionId || '',
                  ResponseTime: AirCreateReservationRsp?.ResponseTime || '',
                  ResponseMessage: Array.isArray(AirCreateReservationRsp?.['common_v52_0:ResponseMessage'])
                    ? AirCreateReservationRsp['common_v52_0:ResponseMessage']
                    : [AirCreateReservationRsp?.['common_v52_0:ResponseMessage']].filter(Boolean)[0] || null,
                  Version: reservationRsp?.Version || '',
                  Status: reservationRsp?.Status || '',
                  ActionStatus: Array.isArray(reservationRsp?.['common_v52_0:ActionStatus'])
                    ? reservationRsp['common_v52_0:ActionStatus']
                    : [reservationRsp?.['common_v52_0:ActionStatus']].filter(Boolean)[0] || null,
                  ProviderReservationInfo: Array.isArray(reservationRsp?.['universal:ProviderReservationInfo'])
                    ? reservationRsp['universal:ProviderReservationInfo']
                    : [reservationRsp?.['universal:ProviderReservationInfo']].filter(Boolean)[0] || null,
                  GeneralRemark: Array.isArray(reservationRsp?.['common_v52_0:GeneralRemark'])
                    ? reservationRsp['common_v52_0:GeneralRemark']
                    : [reservationRsp?.['common_v52_0:GeneralRemark']].filter(Boolean) || null,
                  AgencyInfo: Array.isArray(reservationRsp?.['common_v52_0:AgencyInfo'])
                    ? reservationRsp['common_v52_0:AgencyInfo']
                    : [reservationRsp?.['common_v52_0:AgencyInfo']].filter(Boolean)[0] || null,
                  AgencyContactInfo: Array.isArray(reservationRsp?.['common_v52_0:AgencyContactInfo'])
                    ? reservationRsp['common_v52_0:AgencyContactInfo']
                    : [reservationRsp?.['common_v52_0:AgencyContactInfo']].filter(Boolean)[0] || null,
                  FormOfPayment: Array.isArray(reservationRsp?.['common_v52_0:FormOfPayment'])
                    ? reservationRsp['common_v52_0:FormOfPayment']
                    : [reservationRsp?.['common_v52_0:FormOfPayment']].filter(Boolean)[0] || null,
                  LocatorCode: airReservation?.LocatorCode || '',
                  createdAt: new Date(),
                  updatedAt: new Date(),
                },
                { transaction: t }
              );
              console.log('PNR created:', pnr.id);

              // Save BookingTraveler
              const bookingTravelers = Array.isArray(reservationRsp['common_v52_0:BookingTraveler'])
                ? reservationRsp['common_v52_0:BookingTraveler']
                : [reservationRsp['common_v52_0:BookingTraveler']].filter(Boolean);
              if (!bookingTravelers.length) {
                throw new Error('No BookingTraveler data found in response');
              }
              for (const traveler of bookingTravelers) {
                console.log('BookingTraveler Input Data:', {
                  Key: traveler.Key || '',
                  TravelerType: traveler.TravelerType || '',
                  agentId: agentInfo.agentId,
                  agentUniqueKey: agentInfo.agentUniqueKey,
                });
                await BookingTraveler.create(
                  {
                    pnrId: pnr.id,
                    agentId: agentInfo.agentId,
                    agentUniqueKey: agentInfo.agentUniqueKey,
                    Key: traveler.Key || '',
                    TravelerType: traveler.TravelerType || '',
                    BookingTravelerName: traveler['common_v52_0:BookingTravelerName'] || null,
                    PhoneNumber: Array.isArray(traveler['common_v52_0:PhoneNumber'])
            ? traveler['common_v52_0:PhoneNumber']
            : [traveler['common_v52_0:PhoneNumber']].filter(Boolean)[0] || null,
                    Email: Array.isArray(traveler['common_v52_0:Email'])
            ? traveler['common_v52_0:Email']
            : [traveler['common_v52_0:Email']].filter(Boolean)[0] || null,
                    SSR: Array.isArray(traveler['common_v52_0:SSR'])
            ? traveler['common_v52_0:SSR']
            : [traveler['common_v52_0:SSR']].filter(Boolean) || null,
                    Address: Array.isArray(traveler['common_v52_0:Address'])
            ? traveler['common_v52_0:Address']
            : [traveler['common_v52_0:Address']].filter(Boolean)[0] || null,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                  },
                  { transaction: t }
                );
              }
              console.log('BookingTravelers saved:', bookingTravelers.length);

              // Save AirSegment
              const airSegmentsData = Array.isArray(airReservation['air:AirSegment'])
                ? airReservation['air:AirSegment']
                : [airReservation['air:AirSegment']].filter(Boolean);
              if (!airSegmentsData.length) {
                throw new Error('No AirSegment data found in response');
              }
              for (const segment of airSegmentsData) {
                console.log('AirSegment Input Data:', {
                  Key: segment?.Key || '',
                  Group: segment?.Group || '',
                  Carrier: segment?.Carrier || '',
                  FlightNumber: segment?.FlightNumber || '',
                  ProviderCode: segment?.ProviderCode || '',
                  Origin: segment?.Origin || '',
                  Destination: segment?.Destination || '',
                  DepartureTime: segment?.DepartureTime || '',
                  ArrivalTime: segment?.ArrivalTime || '',
                  agentId: agentInfo.agentId,
                  agentUniqueKey: agentInfo.agentUniqueKey,
                });
                await Airsegment?.create(
                  {
                    pnrId: pnr.id,
                    agentId: agentInfo.agentId,
                    agentUniqueKey: agentInfo.agentUniqueKey,
                    Key: segment?.Key || '',
                    Group: segment?.Group || '',
                    Carrier: segment?.Carrier || '',
                    CabinClass: segment?.CabinClass || null,
                    FlightNumber: segment?.FlightNumber || '',
                    ProviderCode: segment?.ProviderCode || '',
                    Origin: segment?.Origin || '',
                    Destination: segment?.Destination || '',
                    DepartureTime: segment?.DepartureTime || '',
                    ArrivalTime: segment?.ArrivalTime || '',
                    TravelTime: segment?.TravelTime || null,
                    Distance: segment?.Distance || null,
                    ClassOfService: segment?.ClassOfService || null,
                    ETicketability: segment?.ETicketability || null,
                    Equipment: segment?.Equipment || null,
                    Status: segment?.Status || null,
                    ChangeOfPlane: segment?.ChangeOfPlane || null,
                    GuaranteedPaymentCarrier: segment?.GuaranteedPaymentCarrier || null,
                    ProviderReservationInfoRef: segment?.ProviderReservationInfoRef || null,
                    TravelOrder: segment?.TravelOrder || null,
                    ProviderSegmentOrder: segment?.ProviderSegmentOrder || null,
                    OptionalServicesIndicator: segment?.OptionalServicesIndicator || null,
                    AvailabilitySource: segment?.AvailabilitySource || null,
                    ParticipantLevel: segment?.ParticipantLevel || null,
                    LinkAvailability: segment?.LinkAvailability || null,
                    FlightDetails: Array.isArray(segment['air:FlightDetails'])
            ? segment['air:FlightDetails']
            : [segment['air:FlightDetails']].filter(Boolean)[0] || null,
                    SellMessage: Array.isArray(segment['common_v52_0:SellMessage'])
            ? segment['common_v52_0:SellMessage']
            : [segment['common_v52_0:SellMessage']].filter(Boolean)[0] || null,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                  },
                  { transaction: t }
                );
              }
              console.log('AirSegments saved:', airSegmentsData.length);

              // Save AirPricingInfo (optional)
              const airPricingInfos = Array.isArray(airReservation['air:AirPricingInfo'])
                ? airReservation['air:AirPricingInfo']
                : [airReservation['air:AirPricingInfo']].filter(Boolean);
              if (airPricingInfos.length > 0) {
                for (const pricingInfo of airPricingInfos) {
                  console.log('AirPricingInfo Input Data:', {
                    Key: pricingInfo.Key || '',
                    TotalPrice: pricingInfo.TotalPrice || '',
                    BasePrice: pricingInfo.BasePrice || '',
                    agentId: agentInfo.agentId,
                    agentUniqueKey: agentInfo.agentUniqueKey,
                  });
                  await AirPricingInfo.create(
                    {
            pnrId: pnr.id,
            agentId: agentInfo.agentId,
            agentUniqueKey: agentInfo.agentUniqueKey,
            Key: pricingInfo.Key || '',
            TotalPrice: pricingInfo.TotalPrice || '',
            BasePrice: pricingInfo.BasePrice || '',
            ApproximateTotalPrice: pricingInfo.ApproximateTotalPrice || null,
            ApproximateBasePrice: pricingInfo.ApproximateBasePrice || null,
            Taxes: pricingInfo.Taxes || null,
            LatestTicketingTime: pricingInfo.LatestTicketingTime || null,
            TrueLastDateToTicket: pricingInfo.TrueLastDateToTicket || null,
            PricingMethod: pricingInfo.PricingMethod || null,
            Refundable: pricingInfo.Refundable || null,
            Exchangeable: pricingInfo.Exchangeable || null,
            IncludesVAT: pricingInfo.IncludesVAT || null,
            ETicketability: pricingInfo.ETicketability || null,
            PlatingCarrier: pricingInfo.PlatingCarrier || null,
            ProviderCode: pricingInfo.ProviderCode || null,
            ProviderReservationInfoRef: pricingInfo.ProviderReservationInfoRef || null,
            AirPricingInfoGroup: pricingInfo.AirPricingInfoGroup || null,
            PricingType: pricingInfo.PricingType || null,
            FareCalculationInd: pricingInfo.FareCalculationInd || null,
            FareInfo: Array.isArray(pricingInfo['air:FareInfo'])
              ? pricingInfo['air:FareInfo']
              : [pricingInfo['air:FareInfo']].filter(Boolean)[0] || null,
            BookingInfo: Array.isArray(pricingInfo['air:BookingInfo'])
              ? pricingInfo['air:BookingInfo']
              : [pricingInfo['air:BookingInfo']].filter(Boolean)[0] || null,
            TaxInfo: Array.isArray(pricingInfo['air:TaxInfo'])
              ? pricingInfo['air:TaxInfo']
              : [pricingInfo['air:TaxInfo']].filter(Boolean)[0] || null,
            FareCalc: pricingInfo['air:FareCalc'] || null,
            PassengerType: Array.isArray(pricingInfo['air:PassengerType'])
              ? pricingInfo['air:PassengerType']
              : [pricingInfo['air:PassengerType']].filter(Boolean)[0] || null,
            BookingTravelerRef: Array.isArray(pricingInfo['common_v52_0:BookingTravelerRef'])
              ? pricingInfo['common_v52_0:BookingTravelerRef']
              : [pricingInfo['common_v52_0:BookingTravelerRef']].filter(Boolean)[0] || null,
            ChangePenalty: pricingInfo['air:ChangePenalty'] || null,
            CancelPenalty: pricingInfo['air:CancelPenalty'] || null,
            AirPricingModifiers: pricingInfo['air:AirPricingModifiers'] || null,
            TicketingModifiersRef: pricingInfo['air:TicketingModifiersRef'] || null,
            createdAt: new Date(),
            updatedAt: new Date(),
                    },
                    { transaction: t }
                  );
                }
                console.log('AirPricingInfos saved:', airPricingInfos.length);
              } else {
                logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
              }

              // Send email
              try {
                sendReservationEmail(AirCreateReservationRsp, result, passengerDetails, agentInfo);
                logInfo('Email sending initiated', { agentInfo, pnr: airReservation?.LocatorCode });
              } catch (emailError) {
                logError('Email sending failed, continuing with response', {
                  error: emailError.message,
                  stack: emailError.stack,
                  agentInfo,
                });
              }

              // // Update RequestLog with PNR ID
              // await searchRequest.update({ pnrId: pnr.id }, { transaction: t });

              // res.status(200).json({
              //   reservation: reservationRsp,
              //   airReservationLocatorCode: airReservation?.LocatorCode,
              //   searchId: searchId,
              //   AirCreateReservationRsp,
              // });

              // Update RequestLog with PNR ID
              const searchRequest = await SearchRequest.findOne({
                where: { id: searchId },
                transaction: t
              });

              if (!searchRequest) {
                throw new Error(`SearchRequest not found for id: ${searchId}`);
              }

              await searchRequest.update({ pnrId: pnr.id }, { transaction: t });        
            });
          } catch (error) {
            console.error('Transaction error:', error.message, error.stack);
            logError('Failed to save reservation data', { error: error.message, stack: error.stack });
            return res.status(500).json({ error: 'Failed to save reservation data', details: error.message });
          }
        })(); */}

  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', { status, error: errorData, stack: error.stack,
    });
    res.status(status).json({ error: 'Reservation creation failed', details: errorData });
  }
});

router.post('/saveCreateReservation', async (req, res) => {
    const t = await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED });
    try {
      const { agentInfo, corporateInfo, ...requestData } = req.body;
      const searchId = requestData?.searchId;
      const AirCreateReservationRsp = requestData?.AirCreateReservationRsp;

      // 1. Validate requester (must be either Agent or Corporate)
      if (!agentInfo && !corporateInfo) {
        return res.status(400).json({ error: 'Missing agentInfo or corporateInfo in request' });
      }
      // Basic validation
      let requester = {
        agentId: null,
        agentUniqueKey: null,
        corporateId: null,
        corporateUniqueKey: null,
        orgName: null,
        email: null
      };

      if (agentInfo) {
        // validate agent
        const agent = await Agents.findOne({
          where: { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey },
          transaction: t
        });
        if (!agent) {
          return res.status(404).json({ error: 'Agent not found in database' });
        }

        requester = {
          ...requester,
          agentId: agent.agentId,
          agentUniqueKey: agent.agentUniqueKey,
          orgName: agent.orgName
        };
      } else if (corporateInfo) {
        requester = {
          ...requester,
          corporateId: corporateInfo.corporateId,
          corporateUniqueKey: corporateInfo.cooperateUniqueKey,
          email: corporateInfo.email,
          orgName: "URBANE TRAVELS LLP"
        };
      }

      console.log("requester ", requester)
          
      // Verify agent exists
            // const agent = await Agents.findOne({ where: { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey } });
            // console.log("agent ",agent)
            // if (!agent) {
            //   logError('Agent not found in database', { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey });
            //   // return res.status(404).json({ error: 'Agent not found in database' });
            // }
            // console.log("AirCreateReservationRsp ", AirCreateReservationRsp)
            // await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async (t) => {

                // Create Flight Booking
      const flightBooking = await FlightBooking.create({
        // agentId: agent.agentId,
        // agentUniqueKey: agent.agentUniqueKey,
        // orgName: agent.orgName,
        ...requester,
        searchRequestId: searchId,
        TraceId: AirCreateReservationRsp?.TraceId || '',
        TransactionId: AirCreateReservationRsp?.TransactionId || '',
        ResponseTime: AirCreateReservationRsp?.ResponseTime || '',
        ResponseMessage: Array.isArray(AirCreateReservationRsp?.['common_v52_0:ResponseMessage'])
         ? AirCreateReservationRsp['common_v52_0:ResponseMessage']
         : [AirCreateReservationRsp?.['common_v52_0:ResponseMessage']].filter(Boolean)[0] || null,
        Version: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
        Status: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
        ActionStatus: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus'])
         ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:ActionStatus']
         : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus']].filter(Boolean)[0] || null,
        ProviderReservationInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo'])
         ? AirCreateReservationRsp?.['universal:UniversalRecord']['universal:ProviderReservationInfo']
         : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo']].filter(Boolean)[0] || null,
        GeneralRemark: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:GeneralRemark'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:GeneralRemark']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:GeneralRemark']].filter(Boolean) || null,
        AgencyInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyInfo'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:AgencyInfo']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyInfo']].filter(Boolean)[0] || null,
        AgencyContactInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyContactInfo'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:AgencyContactInfo']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyContactInfo']].filter(Boolean)[0] || null,
        FormOfPayment: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:FormOfPayment'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:FormOfPayment']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:FormOfPayment']].filter(Boolean)[0] || null,
        LocatorCode: AirCreateReservationRsp?.['universal:UniversalRecord']?.LocatorCode || '',
        createdAt: new Date(),
        updatedAt: new Date(),
        }, { transaction: t });                  

      console.log("flightBooking Response ",flightBooking);
      // ===== Booking Travelers SAVED DATA WITH SSR START =============== //
      // Save BookingTraveler
      const travelerIds = [];              
      const bookingTravelers = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler'])
        ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler']
        : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler']].filter(Boolean);
      if (!bookingTravelers.length) {
        throw new Error('No BookingTraveler data found in response', {bookingTravelers: bookingTravelers});
      }
      for (const traveler of bookingTravelers) {               
        const travelers = await FlightTravelers.create({
          flightBookingId: flightBooking.flightBookingId,
          // agentId: agentInfo.agentId,
          // agentUniqueKey: agentInfo.agentUniqueKey,
          ...requester,
          Key: traveler.Key || '',
          TravelerType: traveler.TravelerType || '',
          Prefix: traveler?.['common_v52_0:BookingTravelerName']?.Prefix || '',
          FirstName: traveler?.['common_v52_0:BookingTravelerName']?.First || '',
          LastName: traveler?.['common_v52_0:BookingTravelerName']?.Last || '',
          PhoneNumber: Array.isArray(traveler['common_v52_0:PhoneNumber'])
            ? traveler['common_v52_0:PhoneNumber']
            : [traveler['common_v52_0:PhoneNumber']] || null,
          EmailID: Array.isArray(traveler['common_v52_0:Email'])
            ? traveler['common_v52_0:Email']
            : [traveler['common_v52_0:Email']] || null,
          AddressName: traveler['common_v52_0:Address']?.['common_v52_0:AddressName'] || '',
          // ? traveler['common_v52_0:Address']?.['common_v52_0:AddressName']
          // : [traveler['common_v52_0:Address']?.['common_v52_0:AddressName']].filter(Boolean)[0] || null,
          City: traveler['common_v52_0:Address']?.['common_v52_0:City'] || '',
          Country: traveler['common_v52_0:Address']?.['common_v52_0:Country'] || '',
          PostalCode: traveler['common_v52_0:Address']?.['common_v52_0:PostalCode'] || '',
          State: traveler['common_v52_0:Address']?.['common_v52_0:State'] || '',
          Street: traveler['common_v52_0:Address']?.['common_v52_0:Street'] || '',
          ProviderReservationInfoRef: traveler['common_v52_0:Address']?.['common_v52_0:ProviderReservationInfoRef']?.Key || '',            
        }, { transaction: t });

        console.log("travelers ", travelers)
        //========= Traveler SSRs SAVED DATA START =====//
        const travelerSSRsIds = [];
        //Save Travelers SSRs of Booking Traveler
        const travelerSSRsDetails = Array.isArray(traveler?.['common_v52_0:SSR'])
          ? traveler?.['common_v52_0:SSR']
          : [traveler?.['common_v52_0:SSR']].filter(Boolean);
        if (travelerSSRsDetails.length > 0) {
          for (const SSR of travelerSSRsDetails) {                
            const travelerSSR = await TravelersSSRs.create({
              fightTravelersId: travelers.fightTravelersId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,
              ...requester,
              Key: SSR?.Key || '',                   
              Carrier: SSR?.Carrier || '',
              ElStat: SSR?.ElStat || '',
              FreeText: SSR?.FreeText || '',
              ProviderReservationInfoRef: SSR?.ProviderReservationInfoRef || '',
              Status: SSR?.Status || '',
              Type: SSR?.Type || '',          
            }, { transaction: t });  
            console.log("travelerSSR ", travelerSSR)               
            travelerSSRsIds.push(travelerSSR.travelersSSRsId);
          }
        } else {
          logInfo('No travelerSSRsDetails data found in response, skipping creation', { travelerSSRsDetails: travelerSSRsDetails });
        }    
        // await travelers.update({ status: 'confirmed' },); 
        //========= Traveler SSRs SAVED DATA END ===== //
        //========= Air Free Seats Assignment SAVED DATA START =====//
        const FreeSeatsAssignmentIds = [];
        //Save Travelers SSRs of Booking Traveler
        const airFreeSeatAssigments = Array.isArray(traveler?.['common_v52_0:AirSeatAssignment'])
          ? traveler?.['common_v52_0:AirSeatAssignment']
          : [traveler?.['common_v52_0:AirSeatAssignment']].filter(Boolean);
        if (airFreeSeatAssigments.length > 0) {
          for (const seat of airFreeSeatAssigments) {                
            const seatAssignment = await AirFreeSeatsAssigment.create({
              fightTravelersId: travelers.fightTravelersId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,
              ...requester,
              Key: seat?.Key || '',                   
              Seat: seat?.Seat || '',
              ElStat: seat?.ElStat || '',
              SegmentRef: seat?.SegmentRef || '',
              FlightDetailsRef: seat?.FlightDetailsRef || '',
              Status: seat?.Status || '',      
            }, { transaction: t });  
            console.log("seatAssignment ", seatAssignment)               
            FreeSeatsAssignmentIds.push(seatAssignment.freeSeatAssignmentId);
          }
        } else {
          logInfo('No airFreeSeatAssigments data found in response, skipping creation', { airFreeSeatAssigments: airFreeSeatAssigments });
        }    
        await travelers.update({ freeSeatAssignmentIds : FreeSeatsAssignmentIds , travelerSSRIds: travelerSSRsIds }, { transaction: t }); 
        //========= Air Free Seats Assignment SAVED DATA END ===== //            
        travelerIds.push(travelers.fightTravelersId);
      }            
      // ===== Booking Travelers SAVED DATA WITH SSR END =============== //

      // ===== AIR SEGMENT SAVED DATA START =============== //
      const airSegmentIds = [];
      // Save AirSegment
      const airSegmentsData = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment'])
        ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment']
        : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment']].filter(Boolean);
      if (!airSegmentsData.length) {
        throw new Error('No AirSegment data found in response', {airSegmentsData: airSegmentsData});
      }
      // console.log("requester air Segment : ",requester)
      for (const segment of airSegmentsData) {               
        const airSegment =  await AirSegment.create({
          flightBookingId: flightBooking.flightBookingId,
          // agentId: agentInfo.agentId,
          // agentUniqueKey: agentInfo.agentUniqueKey,
          ...requester,
          Key: segment?.Key || '',
          Group: segment?.Group || '',
          MarriageGroup: segment?.MarriageGroup || '',
          Carrier: segment?.Carrier || '',
          CabinClass: segment?.CabinClass || null,
          FlightNumber: segment?.FlightNumber || '',
          ProviderCode: segment?.ProviderCode || '',
          Origin: segment?.Origin || '',
          Destination: segment?.Destination || '',
          DepartureTime: segment?.DepartureTime || '',
          ArrivalTime: segment?.ArrivalTime || '',
          TravelTime: segment?.TravelTime || null,
          Distance: segment?.Distance || null,
          ClassOfService: segment?.ClassOfService || null,
          ETicketability: segment?.ETicketability || null,
          Equipment: segment?.['air:FlightDetails']?.Equipment || null,
          ElStat: segment?.ElStat || null,
          Status: segment?.Status || null,
          AutomatedCheckin: segment?.['air:FlightDetails'].AutomatedCheckin || null,
          ChangeOfPlane: segment?.ChangeOfPlane || null,
          GuaranteedPaymentCarrier: segment?.GuaranteedPaymentCarrier || null,
          ProviderReservationInfoRef: segment?.ProviderReservationInfoRef || null,
          PolledAvailabilityOption: segment?.PolledAvailabilityOption || null,
          TravelOrder: segment?.TravelOrder || null,
          ProviderSegmentOrder: segment?.ProviderSegmentOrder || null,
          OptionalServicesIndicator: segment?.OptionalServicesIndicator || null,
          AvailabilitySource: segment?.AvailabilitySource || null,
          ParticipantLevel: segment?.ParticipantLevel || null,
          LinkAvailability: segment?.LinkAvailability || null,      
          airConnection: segment?.['air:Connection'] || null,          
          DestinationTerminal: segment?.['air:FlightDetails']?.DestinationTerminal,
          FlightTime: segment?.['air:FlightDetails']?.FlightTime,
          FlightDetailsElStat: segment?.['air:FlightDetails']?.ElStat,
          OriginTerminal:  segment?.['air:FlightDetails']?.OriginTerminal,
          TravelTime: segment?.['air:FlightDetails']?.TravelTime,
          SellMessage: Array.isArray(segment['common_v52_0:SellMessage'])
          ? segment['common_v52_0:SellMessage']
          : [segment['common_v52_0:SellMessage']].filter(Boolean)[0] || null,
        }, { transaction: t });
        console.log("airSegment ", airSegment);
        airSegmentIds.push(airSegment.segmentId);
      }
      // ===== AIR SEGMENT SAVED DATA END =============== //

      // ===== SSRs SAVED DATA START =============== //
      const SSRsIds = [];
      //Save SSRs of Universal Record
      const SSRsDetails = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR'])
      ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR']
      : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR']].filter(Boolean);
      
      if (SSRsDetails.length > 0) {
        console.log("SSRsDetails ", SSRsDetails)
        for (const SSR of SSRsDetails) {               
          console.log("SSR ", SSR)
          const ssr = await SSRs.create({
            flightBookingId: flightBooking.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey,
            ...requester,
            Key: SSR?.Key || '',                   
            Carrier: SSR?.Carrier || '',
            ElStat: SSR?.ElStat || '',
            FreeText: SSR?.FreeText || '',
            ProviderReservationInfoRef: SSR?.ProviderReservationInfoRef || '',
            Status: SSR?.Status || '',
            Type: SSR?.Type || '',          
          }, { transaction: t });  
          console.log("ssr ", ssr)
          SSRsIds.push(ssr.ssrsId);
        }
      } else {
        logInfo('No SSRsDetails data found in response, skipping creation', { SSRsDetails: SSRsDetails });
      }
      // ===== SSRs SAVED DATA END =============== //

      // ===== AIR PRICING INFO SAVED DATA WITH BOOKING INFO FARE INFO TAX INFO PASSENGER TYPE START =============== //
      const airPricingInfoIds = [];
      // Save AirPricingInfo 
      const airPricingInfos = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo'])
        ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo']
        : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo']].filter(Boolean);

      if (airPricingInfos.length > 0) {
        for (const pricingInfo of airPricingInfos) {                 
          const airPricingInfo = await AirPricingInfo.create({
            flightBookingId: flightBooking.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey,
            ...requester,
            Key: pricingInfo?.Key || '',
            TotalPrice: pricingInfo?.TotalPrice || '',
            BasePrice: pricingInfo?.BasePrice || '',
            ApproximateTotalPrice: pricingInfo?.ApproximateTotalPrice || null,
            ApproximateBasePrice: pricingInfo?.ApproximateBasePrice || null,
            Taxes: pricingInfo?.Taxes || null,
            LatestTicketingTime: pricingInfo?.LatestTicketingTime || null,
            TrueLastDateToTicket: pricingInfo?.TrueLastDateToTicket || null,
            PricingMethod: pricingInfo?.PricingMethod || null,
            Refundable: pricingInfo?.Refundable || null,
            Exchangeable: pricingInfo?.Exchangeable || null,
            IncludesVAT: pricingInfo?.IncludesVAT || null,
            ETicketability: pricingInfo?.ETicketability || null,
            PlatingCarrier: pricingInfo?.PlatingCarrier || null,
            ElStat: pricingInfo?.PlatingCarrier || null,
            ProviderCode: pricingInfo?.ProviderCode || null,
            ProviderReservationInfoRef: pricingInfo?.ProviderReservationInfoRef || null,
            AirPricingInfoGroup: pricingInfo?.AirPricingInfoGroup || null,
            PricingType: pricingInfo?.PricingType || null,
            FareCalculationInd: pricingInfo?.FareCalculationInd || null,         
            FareCalc: pricingInfo?.['air:FareCalc'] || null,         
            BookingTravelerRef: Array.isArray(pricingInfo?.['common_v52_0:BookingTravelerRef'])
            ? pricingInfo?.['common_v52_0:BookingTravelerRef']
            : [pricingInfo?.['common_v52_0:BookingTravelerRef']].filter(Boolean)[0] || null,
            ChangePenalty: pricingInfo?.['air:ChangePenalty'] || null,
            CancelPenalty: pricingInfo?.['air:CancelPenalty'] || null,
            AirPricingModifiers: pricingInfo?.['air:AirPricingModifiers'] || null,
            TicketingModifiersRef: pricingInfo?.['air:TicketingModifiersRef'] || null,
          },{ transaction: t } );

          console.log("airPricingInfo ", airPricingInfo)
          //============= BOOKING INFO OF THE PRINCING INFO SAVED START ==================//
          const bookingInfosId = []
          // Save Booking Info of AirPrincingInfo 
          const BookingInfos = Array.isArray(pricingInfo?.['air:BookingInfo'])
            ? pricingInfo?.['air:BookingInfo']
            : [pricingInfo?.['air:BookingInfo']].filter(Boolean);
          if (BookingInfos.length > 0) {
            for (const bookingInfo of BookingInfos) {                 
              const booking = await BookingInfo.create({
                airPricingInfoId: airPricingInfo?.airPricingInfoId,
                // agentId: agentInfo?.agentId,
                // agentUniqueKey: agentInfo?.agentUniqueKey,
                ...requester,
                BookingCode: bookingInfo?.BookingCode || '',
                CabinClass: bookingInfo?.CabinClass || '',
                FareInfoRef: bookingInfo?.FareInfoRef || '',
                SegmentRef: bookingInfo?.SegmentRef || null,                   
              },{ transaction: t });
              console.log("booking ", booking)
              bookingInfosId.push(booking.bookingInfoId);
            }  
            await airPricingInfo.update({ BookingInfoIds: bookingInfosId }, { transaction: t }); 
          } else {
            logInfo('No BookingInfos data found in response, skipping creation', { BookingInfos: BookingInfos });
          }
          //============= BOOKING INFO OF THE PRINCING INFO SAVED END ==================//  
                    
          //============= Passenger Type OF THE PRINCING INFO SAVED START ==================//
          const passengerTypeIds = [];
          // Save Passenger Type of AirPrincingInfo 
          const passengerTypes = Array.isArray(pricingInfo?.['air:PassengerType']) ? pricingInfo?.['air:PassengerType'] : [pricingInfo?.['air:PassengerType']].filter(Boolean);
          if (passengerTypes.length > 0) {
            for (const passengerType of passengerTypes) {                 
              const passenger = await PassengerType.create({
                airPricingInfoId: airPricingInfo.airPricingInfoId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,
                ...requester,
                Age: passengerType.Age || '',
                Code: passengerType.Code || '',
                BookingTravelerRef: passengerType.BookingTravelerRef || '',
                FareGuaranteeInfo: passengerType?.['air:FareGuaranteeInfo'] || null,                   
              },{ transaction: t });

              console.log("passenger ", passenger)
              passengerTypeIds.push(passenger.passengerTypeId);
            }
            await airPricingInfo.update({ PassengerTypeIds: passengerTypeIds },{ transaction: t }); 
          } else {
            logInfo('No passengerTypes data found in response, skipping creation', { passengerTypes: passengerTypes });
          }
          //============= Passenger Type OF THE PRINCING INFO SAVED END ==================//

          //============= TAX INFO OF THE PRINCING INFO SAVED START ==================//
          const taxInfoIds = [];
          // Save Taxes Info of AirPrincingInfo 
          const taxesInfos = Array.isArray(pricingInfo?.['air:TaxInfo']) ? pricingInfo?.['air:TaxInfo'] : [pricingInfo?.['air:TaxInfo']].filter(Boolean);
          if (taxesInfos.length > 0) {
            // for (const taxInfo of taxesInfos) {                
            //   console.log('taxInfo', taxInfo)
            //   const tax = await TaxInfo.create({
            //     airPricingInfoId: airPricingInfo.airPricingInfoId,
            //     // agentId: agentInfo.agentId,                    
            //     // agentUniqueKey: agentInfo.agentUniqueKey,
            //     ...requester,
            //     key: taxInfo?.Key,
            //     amount: taxInfo?.Amount ? String(taxInfo.Amount) : '0',   // never empty
            //     category: taxInfo?.Category || 'TAX',                     // default category             
            //   },{ transaction: t });

            //   console.log("TaxInfo saved ", tax)     
            //   taxInfoIds.push(tax.taxInfoId);
            // }            
            // await airPricingInfo.update({ TaxInfoIds: taxInfoIds }, { transaction: t }); 

            for (const taxInfo of taxesInfos) {
              console.log('taxInfo', taxInfo);
              // Clean amount: always a string, default '0'
              const amountValue = taxInfo?.Amount ? String(taxInfo.Amount) : '0';
              // Build data with only allowed model fields
              const taxData = {
                airPricingInfoId: airPricingInfo.airPricingInfoId,
                agentId: requester.agentId,
                agentUniqueKey: requester.agentUniqueKey,
                corporateId: requester.corporateId,
                corporateUniqueKey: requester.corporateUniqueKey,
                category: taxInfo?.Category || 'TAX',
                amount: amountValue,
                key: taxInfo?.Key, // must be unique
              };

              console.log("taxData ", taxData)
              try {
                const tax = await TaxInfo.create(taxData, { transaction: t });
                console.log("✅ TaxInfo saved ", tax.taxInfoId);
                taxInfoIds.push(tax.taxInfoId);
              } catch (err) {
                console.error("❌ Failed to save TaxInfo", err.message);
                // Optional: skip duplicates gracefully
                if (err.name === 'SequelizeUniqueConstraintError') {
                  console.warn("Duplicate tax key skipped:", taxInfo?.Key);
                } else {
                  throw err; // rethrow other errors
                }
              }
            }
            // update AirPricingInfo with tax ids
            await airPricingInfo.update({ TaxInfoIds: taxInfoIds }, { transaction: t });
          } else {
            logInfo('No taxesInfos data found in response, skipping creation', { taxesInfos: taxesInfos });
          }
          //============= TAX INFO OF THE PRINCING INFO SAVED END ==================//

          //============= FARE INFO OF THE PRINCING INFO SAVED START ==================//
          const fareInfoIds = [];
          // Save Fare Info of AirPrincingInfo 
          const fareInfos = Array.isArray(pricingInfo?.['air:FareInfo'])
          ? pricingInfo?.['air:FareInfo']
          : [pricingInfo?.['air:FareInfo']].filter(Boolean);
          if (fareInfos.length > 0) {
            for (const fareInfo of fareInfos) {                
              const fareInfos = await FareInfo.create({
                airPricingInfoId: airPricingInfo.airPricingInfoId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,
                ...requester,
                Key: fareInfo?.Key,
                FareBasis: fareInfo?.FareBasis || '',
                PassengerTypeCode: fareInfo?.PassengerTypeCode || '',
                Origin: fareInfo?.Origin || '',
                Destination: fareInfo?.Destination || '',
                EffectiveDate: fareInfo?.EffectiveDate || '',
                NotValidBefore: fareInfo?.NotValidBefore || 0,
                NotValidAfter: fareInfo?.NotValidAfter || 0,
                PseudoCityCode: fareInfo?.PseudoCityCode || '',
                ElStat: fareInfo?.ElStat || '',
                // BaggageAllowanceIds: fareInfo?.['air:BaggageAllowance'] || null,    
                // EndorsementIds: fareInfo?.['common_v52_0:Endorsement'] || null,               
                // BrandId: fareInfo?.['air:Brand'] || null,               
              },{ transaction: t });
              console.log("fareInfos ", fareInfos)
              //============= BAGGAGE ALLOWANCE OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
              // Save Baggage Allowance of Fare Info of AirPrincingInfo 
              const baggageAllowanceIds = [];
              const baggageAllowances = Array.isArray(fareInfo?.['air:BaggageAllowance'])
                ? fareInfo?.['air:BaggageAllowance']
                : [fareInfo?.['air:BaggageAllowance']].filter(Boolean);
                if (baggageAllowances.length > 0) {
                  for (const baggageAllowance of baggageAllowances) {               
                  const BaggageAllowances =  await BaggageAllowance.create({
                    fareInfoId: fareInfos?.fareInfoId,
                    // agentId: agentInfo.agentId,
                    // agentUniqueKey: agentInfo.agentUniqueKey,
                    ...requester,
                    MaxWeightValue: baggageAllowance?.['air:MaxWeight']?.Value,
                    MaxWeightUnit: baggageAllowance?.['air:MaxWeight']?.Unit || '',             
                  }, { transaction: t });

                  console.log("BaggageAllowances ", BaggageAllowances)
                  baggageAllowanceIds.push(BaggageAllowances.baggageAllowanceId);
                  }
                  await fareInfos.update({ BaggageAllowanceIds: baggageAllowanceIds }, { transaction: t }); 
                } else {
                  logInfo('No baggageAllowanceIds data found in response, skipping creation', { baggageAllowanceIds: baggageAllowanceIds});
                }
                //============= BAGGAGE ALLOWANCE OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

                //============= ENDORSEMENT OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
                // Save Endorsment of Fare Info of AirPrincingInfo 
                const endorsementIds = [];
                const endorsements = Array.isArray(fareInfo?.['common_v52_0:Endorsement'])
                  ? fareInfo?.['common_v52_0:Endorsement']
                  : [fareInfo?.['common_v52_0:Endorsement']].filter(Boolean);
                if (endorsements.length > 0) {
                  for (const endorsement of endorsements) {                 
                  const Endorsemet = await Endorsement.create({
                    fareInfoId: fareInfos?.fareInfoId,
                    // agentId: agentInfo.agentId,
                    // agentUniqueKey: agentInfo.agentUniqueKey,
                    ...requester,
                    Value: endorsement?.Value,              
                  },{ transaction: t });
                  console.log("Endorsemet ", Endorsemet)
                  endorsementIds.push(Endorsemet.endorsementId);
                  }
                  await fareInfos.update({ EndorsementIds: endorsementIds }, { transaction: t }); 
                } else {
                  logInfo('No endorsements data found in response, skipping creation', {endorsements:endorsements });
                }
                //============= ENDORSEMENT OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

                //============= BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
                const brandIds = []
                // Save Brand of Fare Info of AirPrincingInfo 
                const brands = Array.isArray(fareInfo?.['air:Brand']) ? fareInfo?.['air:Brand'] : [fareInfo?.['air:Brand']].filter(Boolean);
                if (brands.length > 0) {
                for (const brand of brands) {                 
                  const resBrand = await Brand.create({
                    fareInfoId: fareInfos?.fareInfoId,
                    // agentId: agentInfo.agentId,
                    // agentUniqueKey: agentInfo.agentUniqueKey,
                    ...requester,
                    Key: brand?.Key,
                    BrandID: brand?.BrandID || '',    
                    Name: brand?.Name || '',             
                    Carrier: brand?.Carrier || '',             
                    BrandTier: brand?.BrandTier || '',             
                    // BrandTextIds: brands?.Unit || '',             
                    // BrandTitleIds: brands?.Unit || '',             
                  }, { transaction: t });
                  console.log("resBrand ", resBrand)
                  //============= BRAND TEXTS OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
                  // Save Brand Text of Brand of Fare Info of AirPrincingInfo 
                  const brandTextIds = [];
                  const brandTexts = Array.isArray(brand?.['air:Text']) ? brand?.['air:Text'] : [brand?.['air:Text']].filter(Boolean);
                  if (brandTexts.length > 0) {
                    for (const brandText of brandTexts) {                
                      const Brandtext = await BrandText.create({
                        fareBrandId: resBrand?.fareBrandId,
                        // agentId: agentInfo.agentId,
                        // agentUniqueKey: agentInfo.agentUniqueKey,
                          ...requester,
                        text: brandText?._,
                        Type: brandText?.Type || '',                
                        },{ transaction: t });
                        console.log("Brandtext ", Brandtext)
                      brandTextIds.push(Brandtext.brandTextId);
                    }
                    await resBrand.update({ BrandTextIds: brandTextIds }, { transaction: t }); 
                  } else {
                    logInfo('No brandTexts data found in response, skipping creation', { brandTexts: brandTexts });
                  }
                  //============= BRAND TEXTS OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

                  //============= BRAND TITLES OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
                  // Save Brand Title of Brand of Fare Info of AirPrincingInfo 
                  const brandTitleIds = [];
                  const brandTitles = Array.isArray(brand?.['air:Title']) ? brand?.['air:Title'] : [brand?.['air:Title']].filter(Boolean);
                  if (brandTitles.length > 0) {
                    for (const brandTitle of brandTitles) {                
                      const Brandtitles = await BrandTitle.create({
                        fareBrandId: resBrand?.fareBrandId,
                        // agentId: agentInfo.agentId,
                        // agentUniqueKey: agentInfo.agentUniqueKey,
                          ...requester,
                        text: brandTitle?._,
                        Type: brandTitle?.Type || '',                
                    }, { transaction: t });
                    console.log("Brandtitles ", Brandtitles)
                    brandTitleIds.push(Brandtitles.brandTitleId);
                    }
                    await resBrand.update({ BrandTitleIds: brandTitleIds }, { transaction: t }); 
                  } else {
                    logInfo('No resBrand data found in response, skipping creation', { resBrand: resBrand });
                  }
                  //============= BRAND TITLES OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//
                  brandIds.push(resBrand.fareBrandId);             
                }
                  await fareInfos.update({ BrandId: brandIds }, { transaction: t }); 
                  fareInfoIds.push(fareInfos.fareInfoId);                
                } else {
                  logInfo('No fareInfos data found in response, skipping creation', { fareInfos: fareInfos });
                }
                //============= BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//                
            }
            await airPricingInfo.update({ FareInfoIds: fareInfoIds }, { transaction: t }); 
          } else {
            logInfo('No AirPricingInfo data found in response, skipping creation', { airPricingInfo: airPricingInfo });
          }
          //============= FARE INFO OF THE PRINCING INFO SAVED END ==================//
          airPricingInfoIds.push(airPricingInfo.airPricingInfoId);               
        }
      } else {
        logInfo('No AirPricingInfo data found in response, skipping creation', { airPricingInfos: airPricingInfos });
      }

    let OptionalServicesId = null;
    await flightBooking.update({ FlightTravelersIds: travelerIds, AirSegmentIds: airSegmentIds, SSRsIds: SSRsIds, AirPricingInfoId: airPricingInfoIds, OptionalServicesId: OptionalServicesId, }, { transaction: t });          
    await t.commit();
              
    res.status(200).json({
      flightBookingId: flightBooking.flightBookingId,
      searchId:searchId,
      message: 'Create Reservation saved successfully',
    }); 
              // Send email
              // try {
              //   sendReservationEmail(AirCreateReservationRsp, result, passengerDetails, agentInfo);
              //   logInfo('Email sending initiated', { agentInfo, pnr: airReservation?.LocatorCode });
              // } catch (emailError) {
              //   logError('Email sending failed, continuing with response', {
              //     error: emailError.message,
              //     stack: emailError.stack,
              //     agentInfo,
              //   });
              // }

              // // Update RequestLog with PNR ID
              // await searchRequest.update({ pnrId: pnr.id }, { transaction: t });

              // res.status(200).json({
              //   reservation: reservationRsp,
              //   airReservationLocatorCode: airReservation?.LocatorCode,
              //   searchId: searchId,
              //   AirCreateReservationRsp,
              // });

              // Update RequestLog with PNR ID
              
              // const searchRequest = await SearchRequest.findOne({
              //   where: { searchRequestId: searchId },
              //   transaction: t
              // });
              // if (!searchRequest) {
              //   throw new Error(`SearchRequest not found for id: ${searchId}`);
              // }
              // await searchRequest.update({ flightBookingIds: flightBooking.flightBookingId}, { transaction: t });        
                  
         
        // })(); 
  } catch (error) {
    console.error('❌ Error in /saveSearchRequest:', error.message);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// router.post('/saveCreateReservation', async (req, res) => {
//   const t = await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED });

//   try {
//     const { agentInfo, corporateInfo, ...requestData } = req.body;
//     const searchId = requestData?.searchId;
//     const AirCreateReservationRsp = requestData?.AirCreateReservationRsp;

//     // 1. Validate requester (must be either Agent or Corporate)
//     if (!agentInfo && !corporateInfo) {
//       return res.status(400).json({ error: 'Missing agentInfo or corporateInfo in request' });
//     }

//     // Build common user identity
//     let requester = {};
//     if (agentInfo) {
//       if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
//         return res.status(400).json({ error: 'Incomplete agentInfo data' });
//       }

//       // Verify agent exists in DB
//       const agent = await Agents.findOne({
//         where: { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey },
//         transaction: t
//       });

//       if (!agent) {
//         logError('Agent not found in database', {
//           agentId: agentInfo.agentId,
//           agentUniqueKey: agentInfo.agentUniqueKey
//         });
//         return res.status(404).json({ error: 'Agent not found in database' });
//       }

//       requester = {
//         agentId: agent.agentId,
//         agentUniqueKey: agent.agentUniqueKey,
//         orgName: agent.orgName,
//       };
//     } else {
//       if (!corporateInfo.id || !corporateInfo.cooperateUniqueKey || !corporateInfo.email) {
//         return res.status(400).json({ error: 'Incomplete corporateInfo data' });
//       }

//       requester = {
//         corporateId: corporateInfo.id,
//         corporateUniqueKey: corporateInfo.cooperateUniqueKey,
//         email: corporateInfo.email,
//       };
//     }

//     // 2. Create Flight Booking
//     const flightBooking = await FlightBooking.create({
//       ...requester,
//       searchRequestId: searchId,
//       TraceId: AirCreateReservationRsp?.TraceId || '',
//       TransactionId: AirCreateReservationRsp?.TransactionId || '',
//       ResponseTime: AirCreateReservationRsp?.ResponseTime || '',
//       ResponseMessage: Array.isArray(AirCreateReservationRsp?.['common_v52_0:ResponseMessage'])
//         ? AirCreateReservationRsp['common_v52_0:ResponseMessage']
//         : [AirCreateReservationRsp?.['common_v52_0:ResponseMessage']].filter(Boolean)[0] || null,
//       Version: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
//       Status: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
//       ActionStatus: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus'])
//         ? AirCreateReservationRsp['universal:UniversalRecord']['common_v52_0:ActionStatus']
//         : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus']].filter(Boolean)[0] || null,
//       ProviderReservationInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo'])
//         ? AirCreateReservationRsp['universal:UniversalRecord']['universal:ProviderReservationInfo']
//         : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo']].filter(Boolean)[0] || null,
//       LocatorCode: AirCreateReservationRsp?.['universal:UniversalRecord']?.LocatorCode || '',
//       createdAt: new Date(),
//       updatedAt: new Date(),
//     }, { transaction: t });

//     // 3. Save Booking Travelers, SSRs, AirSegments, PricingInfo, etc. (⚠️ your existing logic goes here)  
//     // 👉 Everywhere you used `agentId` / `agentUniqueKey`, replace with `...requester`
//     // Example:
//     // await FlightTravelers.create({
//     //   flightBookingId: flightBooking.flightBookingId,
//     //   ...requester,
//     //   Key: traveler.Key || '',
//     //   ...
//     // }, { transaction: t });

//     // 4. Finalize transaction
//     await flightBooking.update(
//       { FlightTravelersIds: [], AirSegmentIds: [], SSRsIds: [], AirPricingInfoId: [] }, // replace with your collected IDs
//       { transaction: t }
//     );

//     await t.commit();

//     return res.status(200).json({
//       flightBookingId: flightBooking.flightBookingId,
//       searchId,
//       message: 'Create Reservation saved successfully',
//     });

//   } catch (error) {
//     await t.rollback();
//     console.error('❌ Error in /saveCreateReservation:', error.message, error.stack);
//     logError('Failed to save reservation data', { error: error.message, stack: error.stack });
//     return res.status(500).json({ error: 'Failed to save reservation data', details: error.message });
//   }
// });

router.post('/updateSearchRequest', async (req, res) => {
  try {
    const { agentInfo, corporateInfo, searchId, flightBookingIds, locatorCodes, airlineLocatorCodes, gdsLocatorCodes} = req.body;

    // Basic validation for requester identity
    if (!agentInfo && !corporateInfo) {
      return res.status(400).json({ error: "Missing agentInfo or corporateInfo" });
    }

    if (agentInfo) {
      if (!agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
        return res.status(400).json({ error: "Incomplete agentInfo data" });
      }
    }

    if (corporateInfo) {
      if (!corporateInfo.corporateId || !corporateInfo.cooperateUniqueKey || !corporateInfo.email) {
        return res.status(400).json({ error: "Incomplete corporateInfo data" });
      }
    }

    // const { agentInfo,  } = req.body;
    console.log(searchId)
    console.log(flightBookingIds)
    console.log(locatorCodes)
    console.log(airlineLocatorCodes)
    console.log(gdsLocatorCodes)
    // Basic validation
    // if (!agentInfo || !agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
    //   return res.status(400).json({ error: 'Missing agentInfo data' });
    // }
    console.log("retrivalORUpdateReqData ",flightBookingIds)
    await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async (t) => {
      if(searchId){
        const searchRequestResp = await SearchRequest.findOne({ where: { searchRequestId: searchId } });    
        if(Array.isArray(flightBookingIds)){          
          await searchRequestResp.update({
            flightBookingIds: flightBookingIds,
            locatorCodes: locatorCodes,
            airlineLocatorCodes: airlineLocatorCodes,
            gdsLocatorCodes: gdsLocatorCodes
          }, { transaction: t });
        }
      }
     });    
    return res.status(201).json({
      message: 'Search request Update successfully',
      searchId: searchId,
    });
  } catch (error) {
    console.error('❌ Error in /saveSearchRequest:', error.message);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

router.post('/updateCreateReservation', async (req, res) => {
  const t = await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED });
  try {
    const { agentInfo, corporateInfo, ...requestData } = req.body;
    const searchId = requestData?.searchId;
    // const AirCreateReservationRsp = requestData?.AirCreateReservationRsp;
    const retriveReqData = requestData?.retrivaldetails;
    // 1. Validate requester (must be either Agent or Corporate)
    if (!agentInfo && !corporateInfo) {
      return res.status(400).json({ error: 'Missing agentInfo or corporateInfo in request' });
    }
    // Basic validation
    let requester = {
      agentId: null,
      agentUniqueKey: null,
      corporateId: null,
      corporateUniqueKey: null,
      orgName: null,
      email: null
    };
    let request = {
      agentId: null,
      agentUniqueKey: null,
      corporateId: null,
      corporateUniqueKey: null
    };

    if (agentInfo) {
      // validate agent
      const agent = await Agents.findOne({
        where: { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey },
        transaction: t
      });
      if (!agent) {
        return res.status(404).json({ error: 'Agent not found in database' });
      }
      requester = {
        ...requester,
        agentId: agent.agentId,
        agentUniqueKey: agent.agentUniqueKey,
        orgName: agent.orgName
      };

      request = {
        ...request,
        agentId: agent.agentId,
        agentUniqueKey: agent.agentUniqueKey,
      }
    } else if (corporateInfo) {
      requester = {
        ...requester,
        corporateId: corporateInfo.corporateId,
        corporateUniqueKey: corporateInfo.cooperateUniqueKey,
        email: corporateInfo.email,
        orgName: "URBANE TRAVELS LLP"
      };
      request = {
        ...request,
        corporateId: corporateInfo.corporateId,
        corporateUniqueKey: corporateInfo.cooperateUniqueKey,
      }
    }
    try {
      // Verify agent exists
      // const agent = await Agents.findOne({ where: { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey } });
      // // console.log("agent ",agent)
      // if (!agent) {
      //   logError('Agent not found in database', { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey });
      //   // return res.status(404).json({ error: 'Agent not found in database' });
      // }
      // console.log("AirCreateReservationRsp ", AirCreateReservationRsp)
      // await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async (t) => {

      for(const details of retriveReqData){                  
        const AirCreateReservationRsp = details?.retrivalResponse?.UniversalRecordRetrieveRsp;            
        const flightBookingData = await FlightBooking.findOne({ where: { 
          flightBookingId: details?.flightBookingId, 
          LocatorCode: details?.locatorCodes, 
          searchRequestId: searchId,  
          // agentId: agentInfo.agentId, 
          // agentUniqueKey: agentInfo.agentUniqueKey
          ...request
        } });

        if(!flightBookingData){
          logInfo("No FlightBooking data find", flightBookingData)
        }
        // Create Flight Booking
        const flightBooking = await flightBookingData.update({
          flightBookingId: details?.flightBookingId,
          // agentId: agent.agentId,
          // agentUniqueKey: agent.agentUniqueKey,
          // orgName: agent.orgName,
          ...requester,
          searchRequestId: searchId,
          TraceId: AirCreateReservationRsp?.TraceId || '',
          TransactionId: AirCreateReservationRsp?.TransactionId || '',
          ResponseTime: AirCreateReservationRsp?.ResponseTime || '',
          ResponseMessage: Array.isArray(AirCreateReservationRsp?.['common_v52_0:ResponseMessage'])
            ? AirCreateReservationRsp['common_v52_0:ResponseMessage']
            : [AirCreateReservationRsp?.['common_v52_0:ResponseMessage']].filter(Boolean)[0] || null,
          Version: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
          Status: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
          ActionStatus: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus'])
            ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:ActionStatus']
            : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus']].filter(Boolean)[0] || null,
          ProviderReservationInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo'])
            ? AirCreateReservationRsp?.['universal:UniversalRecord']['universal:ProviderReservationInfo']
            : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo']].filter(Boolean)[0] || null,
          GeneralRemark: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:GeneralRemark'])
            ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:GeneralRemark']
            : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:GeneralRemark']].filter(Boolean) || null,
          AgencyInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyInfo'])
            ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:AgencyInfo']
            : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyInfo']].filter(Boolean)[0] || null,
          AgencyContactInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyContactInfo'])
            ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:AgencyContactInfo']
            : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyContactInfo']].filter(Boolean)[0] || null,
          FormOfPayment: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:FormOfPayment'])
            ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:FormOfPayment']
            : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:FormOfPayment']].filter(Boolean)[0] || null,
          LocatorCode: AirCreateReservationRsp?.['universal:UniversalRecord']?.LocatorCode || '',
          createdAt: new Date(),
          updatedAt: new Date(),
        }, { transaction: t });

        // console.log("flightBooking Response ",flightBooking);
        // ===== Booking Travelers SAVED DATA WITH SSR START =============== //
        const travelerIds = []; 
        const BookingTraveler = AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler'];
        const BookingTravelers = Array.isArray(BookingTraveler) ? BookingTraveler : [BookingTraveler].filter(Boolean);

        const travelers = await FlightTravelers.findAll({ where: { 
          flightBookingId: flightBookingData?.flightBookingId,
          // agentId: agentInfo.agentId,
          // agentUniqueKey: agentInfo.agentUniqueKey
          ...request,
        }, transaction: t });

        if (!travelers.length) {
          logInfo(`No BookingTraveler data found for flightBookingId ${flightBookingData?.flightBookingId}`);
        }

        for (const bt of travelers) {  
          const matchingTraveler = BookingTravelers.find(traveler => traveler?.Key === bt?.Key);              
          if (!matchingTraveler) continue;

          const updatedTraveler = await bt.update({
            fightTravelersId: bt?.fightTravelersId,
            flightBookingId: flightBooking.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey,
            ...request,
            Key: matchingTraveler.Key || '',
            TravelerType: matchingTraveler.TravelerType || '',
            Prefix: matchingTraveler?.['common_v52_0:BookingTravelerName']?.Prefix || '',
            FirstName: matchingTraveler?.['common_v52_0:BookingTravelerName']?.First || '',
            LastName: matchingTraveler?.['common_v52_0:BookingTravelerName']?.Last || '',
            PhoneNumber: Array.isArray(matchingTraveler['common_v52_0:PhoneNumber'])
              ? matchingTraveler['common_v52_0:PhoneNumber']
              : [matchingTraveler['common_v52_0:PhoneNumber']].filter(Boolean),
            EmailID: Array.isArray(matchingTraveler['common_v52_0:Email'])
              ? matchingTraveler['common_v52_0:Email']
              : [matchingTraveler['common_v52_0:Email']].filter(Boolean),
            AddressName: matchingTraveler['common_v52_0:Address']?.['common_v52_0:AddressName'] || '',
            City: matchingTraveler['common_v52_0:Address']?.['common_v52_0:City'] || '',
            Country: matchingTraveler['common_v52_0:Address']?.['common_v52_0:Country'] || '',
            PostalCode: matchingTraveler['common_v52_0:Address']?.['common_v52_0:PostalCode'] || '',
            State: matchingTraveler['common_v52_0:Address']?.['common_v52_0:State'] || '',
            Street: matchingTraveler['common_v52_0:Address']?.['common_v52_0:Street'] || '',
            ProviderReservationInfoRef: matchingTraveler['common_v52_0:Address']?.['common_v52_0:ProviderReservationInfoRef']?.Key || '',            
          }, { transaction: t });

          //========= Traveler SSRs SAVED DATA START =====//
          const travelerSSRIds = [];
          const travelerSSRs = await TravelersSSRs.findAll({ where: {
            fightTravelersId: updatedTraveler.fightTravelersId, 
            // agentId: agentInfo.agentId, 
            // agentUniqueKey: agentInfo.agentUniqueKey 
            ...request,
          }, transaction: t });

          const travelerSSRDetails = Array.isArray(matchingTraveler?.['common_v52_0:SSR']) ? matchingTraveler?.['common_v52_0:SSR'] : [matchingTraveler?.['common_v52_0:SSR']].filter(Boolean);

          if (travelerSSRDetails.length > 0) {
            for (const ssrRecord of travelerSSRs) {
              const matchedSSR = travelerSSRDetails.find(ssr => ssr?.Key === ssrRecord?.Key);
              if (!matchedSSR) continue;
              const updatedSSR = await ssrRecord.update({
                travelersSSRsId: ssrRecord.travelersSSRsId,
                fightTravelersId: updatedTraveler.fightTravelersId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,
                ...request,
                Key: matchedSSR?.Key || '',                   
                Carrier: matchedSSR?.Carrier || '',
                ElStat: matchedSSR?.ElStat || '',
                FreeText: matchedSSR?.FreeText || '',
                ProviderReservationInfoRef: matchedSSR?.ProviderReservationInfoRef || '',
                Status: matchedSSR?.Status || '',
                Type: matchedSSR?.Type || '',  
              }, { transaction: t });
              travelerSSRIds.push(updatedSSR.travelersSSRsId);
            }
          } else {
            logInfo('No travelerSSRsDetails found, skipping creation', { travelerSSRDetails });
          }    
          //========= Traveler SSRs SAVED DATA END ===== //

          //========= Air Free Seats Assignment SAVED DATA START =====//
          const freeSeatAssignmentIds = [];
          const seatAssignments = await AirFreeSeatsAssigment.findAll({ where: { fightTravelersId: updatedTraveler.fightTravelersId, 
            // agentId: agentInfo.agentId, 
            // agentUniqueKey: agentInfo.agentUniqueKey
            ...request,
           }, transaction: t });

          // console.log("seatAssignments ", seatAssignments)
          // console.log("matchingTraveler ", matchingTraveler)
          const airFreeSeatAssignments = Array.isArray(matchingTraveler?.['common_v52_0:AirSeatAssignment'])
          ? matchingTraveler?.['common_v52_0:AirSeatAssignment']
          : [matchingTraveler?.['common_v52_0:AirSeatAssignment']].filter(Boolean);

          if (airFreeSeatAssignments.length > 0) {
            for (const seatRecord of seatAssignments) {
              const matchedSeat = airFreeSeatAssignments.find(s => s?.Key === seatRecord?.Key);
              if (!matchedSeat) continue;
              const updatedSeat = await seatRecord.update({
                freeSeatAssignmentId: seatRecord?.freeSeatAssignmentId,
                fightTravelersId: updatedTraveler.fightTravelersId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,
                ...request,
                Key: matchedSeat?.Key || '',                   
                Seat: matchedSeat?.Seat || '',
                ElStat: matchedSeat?.ElStat || '',
                SegmentRef: matchedSeat?.SegmentRef || '',
                FlightDetailsRef: matchedSeat?.FlightDetailsRef || '',
                Status: matchedSeat?.Status || '',      
              }, { transaction: t });
              freeSeatAssignmentIds.push(updatedSeat.freeSeatAssignmentId);
            }
          } else {
            logInfo('No airFreeSeatAssignments found, skipping creation', { airFreeSeatAssignments });
          }    
          //========= Air Free Seats Assignment SAVED DATA END ===== //    
          await updatedTraveler.update({
            freeSeatAssignmentIds: freeSeatAssignmentIds,
            travelerSSRIds: travelerSSRIds
          }, { transaction: t });

          travelerIds.push(updatedTraveler.fightTravelersId);
        }            
        // ===== Booking Travelers SAVED DATA WITH SSR END =============== //

        // ===== AIR SEGMENT SAVED DATA START =============== //
        const airSegmentIds = [];
        // Save AirSegment
        const airSegmentsData = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment']].filter(Boolean);
             
        const segments = await AirSegment.findAll({ where: { 
          flightBookingId: flightBookingData?.flightBookingId,
          // agentId: agentInfo.agentId,
          // agentUniqueKey: agentInfo.agentUniqueKey
          ...request,
        }, transaction: t });
        if (!segments.length) {
          logInfo('No AirSegment data found in response', {airSegmentsData: airSegmentsData});
        }
        for (const segment of segments) {  
          const matchingSegment = airSegmentsData.find(seg => seg?.Key === segment?.Key);              
          if (!matchingSegment) continue;
          const airSegment =  await segment.update({
            segmentId: segment?.segmentId,
            flightBookingId: flightBooking.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey,
            ...request,
            Key: matchingSegment?.Key || '',
            Group: matchingSegment?.Group || '',
            MarriageGroup: matchingSegment?.MarriageGroup || '',
            Carrier: matchingSegment?.Carrier || '',
            CabinClass: matchingSegment?.CabinClass || null,
            FlightNumber: matchingSegment?.FlightNumber || '',
            ProviderCode: matchingSegment?.ProviderCode || '',
            Origin: matchingSegment?.Origin || '',
            Destination: matchingSegment?.Destination || '',
            DepartureTime: matchingSegment?.DepartureTime || '',
            ArrivalTime: matchingSegment?.ArrivalTime || '',
            TravelTime: matchingSegment?.TravelTime || null,
            Distance: matchingSegment?.Distance || null,
            ClassOfService: matchingSegment?.ClassOfService || null,
            ETicketability: matchingSegment?.ETicketability || null,
            Equipment: matchingSegment?.['air:FlightDetails']?.Equipment || null,
            ElStat: matchingSegment?.ElStat || null,
            Status: matchingSegment?.Status || null,
            AutomatedCheckin: matchingSegment?.['air:FlightDetails'].AutomatedCheckin || null,
            ChangeOfPlane: matchingSegment?.ChangeOfPlane || null,
            GuaranteedPaymentCarrier: matchingSegment?.GuaranteedPaymentCarrier || null,
            ProviderReservationInfoRef: matchingSegment?.ProviderReservationInfoRef || null,
            PolledAvailabilityOption: matchingSegment?.PolledAvailabilityOption || null,
            TravelOrder: matchingSegment?.TravelOrder || null,
            ProviderSegmentOrder: matchingSegment?.ProviderSegmentOrder || null,
            OptionalServicesIndicator: matchingSegment?.OptionalServicesIndicator || null,
            AvailabilitySource: matchingSegment?.AvailabilitySource || null,
            ParticipantLevel: matchingSegment?.ParticipantLevel || null,
            LinkAvailability: matchingSegment?.LinkAvailability || null,      
            airConnection: matchingSegment?.['air:Connection'] || null,          
            DestinationTerminal: matchingSegment?.['air:FlightDetails']?.DestinationTerminal,
            FlightTime: matchingSegment?.['air:FlightDetails']?.FlightTime,
            FlightDetailsElStat: matchingSegment?.['air:FlightDetails']?.ElStat,
            OriginTerminal:  matchingSegment?.['air:FlightDetails']?.OriginTerminal,
            TravelTime: matchingSegment?.['air:FlightDetails']?.TravelTime,
            SellMessage: Array.isArray(matchingSegment['common_v52_0:SellMessage'])
              ? matchingSegment['common_v52_0:SellMessage']
              : [matchingSegment['common_v52_0:SellMessage']].filter(Boolean)[0] || null,
          }, { transaction: t });
          airSegmentIds.push(airSegment.segmentId);
        }
        // ===== AIR SEGMENT SAVED DATA END =============== //

        // ===== OPTIONAL SERVICES SAVED DATA START =============== //
        const optionalServiceIds = [];
        let OptionalServicesId = null;
        // Save optional services
        const optionalServices = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalService'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalService']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalService']].filter(Boolean);                  
        console.log(optionalServices)
        const optionalServiceTotal = AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalServicesTotal'];

        const optServices = await OptionalServices.findOne({ where: { 
          flightBookingId: flightBookingData?.flightBookingId,
          // agentId: agentInfo.agentId,
          // agentUniqueKey: agentInfo.agentUniqueKey
          ...request,
        },transaction: t });
        console.log(optServices)
        OptionalServicesId = optServices?.optionalServicesId;
        if (!optServices) {
          logInfo('No OptionalServices data found in response', {optServices: optServices});
          if(!optionalServices.length){
            logInfo('No OptionalService data found in response', {optionalServices: optionalServices});
          }else{  
            //save optional Services 
            const OptionalServicesResp = await OptionalServices.create({
              flightBookingId: flightBooking.flightBookingId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,    
              ...request,
            }, { transaction: t })
            for (const services of optionalServices) {              
              const optionalService =  await OptionalService.create({
                optionalServicesId: OptionalServicesResp?.optionalServicesId,
                flightBookingId: flightBooking.flightBookingId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,    
                ...request,           
                Key: services?.Key || '',
                Type: services?.Type || '',
                TotalPrice: services?.TotalPrice || '',
                SupplierCode: services?.SupplierCode || '',
                ServiceStatus: services?.ServiceStatus || null,
                SequenceNumber: services?.SequenceNumber || '',
                ServiceSubCode: services?.ServiceSubCode || '',
                SSRCode: services?.SSRCode || '',
                IssuanceReason: services?.IssuanceReason || '',
                AssessIndicator: services?.AssessIndicator || '',
                InclusiveOfTax: services?.InclusiveOfTax || '',
                InterlineSettlementAllowed: services?.InterlineSettlementAllowed || null,
                GeographySpecification: services?.GeographySpecification || null,
                Source: services?.Source || null,
                ProviderCode: services?.ProviderCode || null,
                Quantity: services?.Quantity || null,
                BasePrice: services?.BasePrice || null,
                ApproximateTotalPrice: services?.ApproximateTotalPrice || null,
                ApproximateBasePrice: services?.ApproximateBasePrice || null,
                Taxes: services?.Taxes || null,
                PseudoCityCode: services?.PseudoCityCode || null,
                CreateDate: services?.CreateDate || null,               
                ServiceInfo: services?.['common_v52_0:ServiceInfo'] || null,
                AdditionalInfo: services?.['air:AdditionalInfo'] || null,
                ServiceData: services?.['common_v52_0:ServiceData'] || null,
                // EMD: services?.ProviderSegmentOrder || null,
                AirSegmentRef: services?.['common_v52_0:ServiceData']?.AirSegmentRef || null,
                BookingTravelerRef: services?.['common_v52_0:ServiceData']?.BookingTravelerRef || null,
                TravelerType: services?.['common_v52_0:ServiceData']?.TravelerType || null,
                SSRRef: services?.['common_v52_0:ServiceData']?.['common_v52_0:SSRRef']?.Key || null,      
              }, { transaction: t })

              console.log("Optional service saved ", optionalService)
              console.log("Optional Service Id service saved ",  optionalService?.optionalServiceId)
              console.log("OptionalServicesResp", OptionalServicesResp);
              console.log("flightBookingId", flightBooking.flightBookingId);

              const emd = await EMD.create({
                optionalServiceId: optionalService?.optionalServiceId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,   
                ...request,
                AssociatedItem: services?.['air:EMD']?.AssociatedItem,
                Booking: services?.['air:EMD']?.Booking,
                Commissionable: services?.['air:EMD']?.Commissionable,
                FulfillmentType: services?.['air:EMD']?.FulfillmentType,
                FulfillmentTypeDescription: services?.['air:EMD']?.FulfillmentTypeDescription,
                RefundReissueIndicator: services?.['air:EMD']?.RefundReissueIndicator,
              }, { transaction: t })

              console.log("Emd saved ",emd)
              await optionalService.update({ EMDId: emd?.emdId}, { transaction: t })
              optionalServiceIds.push(optionalService.optionalServiceId);
            }

            const optServiceTotal = await OptionalServicesTotal.create({
              optionalServicesId: OptionalServicesResp?.optionalServicesId,
              flightBookingId: flightBooking.flightBookingId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,  
              ...request,
              TotalPrice: optionalServiceTotal?.TotalPrice,
              BasePrice: optionalServiceTotal?.BasePrice,
              Taxes: optionalServiceTotal?.Taxes,
              ApproximateBasePrice: optionalServiceTotal?.ApproximateBasePrice,
              ApproximateTotalPrice: optionalServiceTotal?.ApproximateTotalPrice,
            }, { transaction: t })

            await OptionalServicesResp.update({
              optionalServicesId: OptionalServicesResp?.optionalServicesId,
              flightBookingId: flightBooking.flightBookingId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,   
              ...request,
              optionalServiceIds: optionalServiceIds,
              optionalServiceTotal: optServiceTotal?.optionalServicesTotalId,
            }, { transaction: t })  
            
            console.log("OptionalServicesResp ", OptionalServicesResp)
            OptionalServicesId = OptionalServicesResp?.optionalServicesId
          }
        }else{
          //update optional services
          const optService = await OptionalService.findAll({ where: { 
            optionalServicesId: optServices?.optionalServicesId,
            flightBookingId: flightBooking?.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey
            ...request,
          },transaction: t });

          for (const service of optService) {             
            const matchingService = optionalServices.find(s => s?.Key === service?.Key);             
            if (!matchingService) continue;

            const updateOptionalServices =  await service.update({
              optionalServiceId: service?.optionalServiceId,
              optionalServicesId: optServices?.optionalServicesId,
              flightBookingId: flightBooking.flightBookingId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,    
              ...request,            
              Key: matchingService?.Key || '',
              Type: matchingService?.Type || '',
              TotalPrice: matchingService?.TotalPrice || '',
              SupplierCode: matchingService?.SupplierCode || '',
              ServiceStatus: matchingService?.ServiceStatus || null,
              SequenceNumber: matchingService?.SequenceNumber || '',
              ServiceSubCode: matchingService?.ServiceSubCode || '',
              SSRCode: matchingService?.SSRCode || '',
              IssuanceReason: matchingService?.IssuanceReason || '',
              AssessIndicator: matchingService?.AssessIndicator || '',
              InclusiveOfTax: matchingService?.InclusiveOfTax || '',
              InterlineSettlementAllowed: matchingService?.InterlineSettlementAllowed || null,
              GeographySpecification: matchingService?.GeographySpecification || null,
              Source: matchingService?.Source || null,
              ProviderCode: matchingService?.ProviderCode || null,
              Quantity: matchingService?.Quantity || null,
              BasePrice: matchingService?.BasePrice || null,
              ApproximateTotalPrice: matchingService?.ApproximateTotalPrice || null,
              ApproximateBasePrice: matchingService?.ApproximateBasePrice || null,
              Taxes: matchingService?.Taxes || null,
              PseudoCityCode: matchingService?.PseudoCityCode || null,
              CreateDate: matchingService?.CreateDate || null,              
              ServiceInfo: matchingService?.['common_v52_0:ServiceInfo'] || null,
              AdditionalInfo: matchingService?.['air:AdditionalInfo'] || null,
              ServiceData: matchingService?.['common_v52_0:ServiceData'] || null,
              // EMD: matchingService?.ProviderSegmentOrder || null,
              AirSegmentRef: matchingService?.['common_v52_0:ServiceData']?.AirSegmentRef || null,
              BookingTravelerRef: matchingService?.['common_v52_0:ServiceData']?.BookingTravelerRef || null,
              TravelerType: matchingService?.['common_v52_0:ServiceData']?.TravelerType || null,
              SSRRef: matchingService?.['common_v52_0:ServiceData']?.['common_v52_0:SSRRef']?.Key || null,     
            }, { transaction: t });

            const getEmd = await EMD.findOne({ where:{
              emdId: service?.EMDId,
              optionalServiceId: service?.optionalServiceId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey
              ...request,
            },transaction: t })
             
            const udpateEmd = await getEmd.update({
              emdId: getEmd?.emdId,
              optionalServiceId: service?.optionalServiceId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,
              ...request,
              AssociatedItem: matchingService?.['air:EMD']?.AssociatedItem,
              Booking: matchingService?.['air:EMD']?.Booking,
              Commissionable: matchingService?.['air:EMD']?.Commissionable,
              FulfillmentType: matchingService?.['air:EMD']?.FulfillmentType,
              FulfillmentTypeDescription: matchingService?.['air:EMD']?.FulfillmentTypeDescription,
              RefundReissueIndicator: matchingService?.['air:EMD']?.RefundReissueIndicator,
            }, { transaction: t })

            await updateOptionalServices.update({ EMDId: udpateEmd?.emdId}, { transaction: t })
            optionalServiceIds.push(updateOptionalServices.optionalServiceId);
          }

          const getOptionalServiceTotal = await OptionalServicesTotal.findOne({ where: { 
            optionalServicesId: optServices?.optionalServicesId,
            flightBookingId: flightBooking?.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey
            ...request,
          },transaction: t });
                 
          if(getOptionalServiceTotal) {
            const updateOptServiceTotal = await getOptionalServiceTotal.update({
              optionalServicesTotalId: getOptionalServiceTotal?.optionalServicesTotalId,
              optionalServicesId: optServices?.optionalServicesId,
              flightBookingId: flightBooking.flightBookingId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,  
              ...request,
              TotalPrice: optionalServiceTotal?.TotalPrice,
              BasePrice: optionalServiceTotal?.BasePrice,
              Taxes: optionalServiceTotal?.Taxes,
              ApproximateBasePrice: optionalServiceTotal?.ApproximateBasePrice,
              ApproximateTotalPrice: optionalServiceTotal?.ApproximateTotalPrice,
            }, { transaction: t })
          
            await optServices.update({
              optionalServicesId: optServices?.optionalServicesId,
              flightBookingId: flightBooking.flightBookingId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,    
              ...request,
              optionalServiceIds: optionalServiceIds,
              optionalServiceTotal: updateOptServiceTotal?.optionalServicesTotalId,
            }, { transaction: t })                      
            OptionalServicesId = optServices?.optionalServicesId
          }              
        }                
        // ===== OPTIONAL SERVICES SAVED DATA END =============== //
        // ===== SSRs SAVED DATA START =============== //
        const SSRsIds = [];
        //Save SSRs of Universal Record
        const SSRsDetails = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR']].filter(Boolean);
          
        const ssrs = await SSRs.findAll({ where: { 
          flightBookingId: flightBookingData?.flightBookingId,
          // agentId: agentInfo.agentId,
          // agentUniqueKey: agentInfo.agentUniqueKey
          ...request,
        },transaction: t });
          
        if (!ssrs.length) {
          logInfo('No SSRS data found in response', {SSRsDetails: SSRsDetails});
        }
        for (const SSR of ssrs) {             
          const matchingSSR = SSRsDetails.find(ssr => ssr?.Key === SSR?.Key);              
          if (!matchingSSR) continue;
          const ssr = await SSR.update({
            ssrsId: SSR?.ssrsId,
            flightBookingId: flightBooking.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey,
            ...request,
            Key: matchingSSR?.Key || '',                   
            Carrier: matchingSSR?.Carrier || '',
            ElStat: matchingSSR?.ElStat || '',
            FreeText: matchingSSR?.FreeText || '',
            ProviderReservationInfoRef: matchingSSR?.ProviderReservationInfoRef || '',
            Status: matchingSSR?.Status || '',
            Type: matchingSSR?.Type || '',          
          }, { transaction: t });  
          SSRsIds.push(ssr.ssrsId);
        }               
        // ===== SSRs SAVED DATA END =============== //

        // ===== AIR PRICING INFO SAVED DATA WITH BOOKING INFO FARE INFO TAX INFO PASSENGER TYPE START =============== //
        const airPricingInfoIds = [];
        // Save AirPricingInfo 
        const airPricingInfos = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo'])
          ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo']
          : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo']].filter(Boolean);
        const airPricingInfo = await AirPricingInfo.findAll({ where: { 
          flightBookingId: flightBookingData?.flightBookingId,
          // agentId: agentInfo.agentId,
          // agentUniqueKey: agentInfo.agentUniqueKey
          ...request,
        }, transaction: t });
        if (!airPricingInfo.length) {
          logInfo('No airPricingInfo data found in response', {airPricingInfo: airPricingInfo});
        }
        for (const pricingInfo of airPricingInfo) {          
          const matchingInfo = airPricingInfos.find(info => info?.Key === pricingInfo?.Key);              
          if (!matchingInfo) continue;
          const updatePricingInfo = await pricingInfo.update({
            airPricingInfoId: pricingInfo?.airPricingInfoId,
            flightBookingId: flightBooking.flightBookingId,
            // agentId: agentInfo.agentId,
            // agentUniqueKey: agentInfo.agentUniqueKey,
            ...request,
            Key: matchingInfo?.Key || '',
            TotalPrice: matchingInfo?.TotalPrice || '',
            BasePrice: matchingInfo?.BasePrice || '',
            ApproximateTotalPrice: matchingInfo?.ApproximateTotalPrice || null,
            ApproximateBasePrice: matchingInfo?.ApproximateBasePrice || null,
            Taxes: matchingInfo?.Taxes || null,
            LatestTicketingTime: matchingInfo?.LatestTicketingTime || null,
            TrueLastDateToTicket: matchingInfo?.TrueLastDateToTicket || null,
            PricingMethod: matchingInfo?.PricingMethod || null,
            Refundable: matchingInfo?.Refundable || null,
            Exchangeable: matchingInfo?.Exchangeable || null,
            IncludesVAT: matchingInfo?.IncludesVAT || null,
            ETicketability: matchingInfo?.ETicketability || null,
            PlatingCarrier: matchingInfo?.PlatingCarrier || null,
            ElStat: matchingInfo?.PlatingCarrier || null,
            ProviderCode: matchingInfo?.ProviderCode || null,
            ProviderReservationInfoRef: matchingInfo?.ProviderReservationInfoRef || null,
            AirPricingInfoGroup: matchingInfo?.AirPricingInfoGroup || null,
            PricingType: matchingInfo?.PricingType || null,
            FareCalculationInd: matchingInfo?.FareCalculationInd || null,         
            FareCalc: matchingInfo?.['air:FareCalc'] || null,            
            BookingTravelerRef: Array.isArray(matchingInfo?.['common_v52_0:BookingTravelerRef'])
              ? matchingInfo?.['common_v52_0:BookingTravelerRef']
              : [matchingInfo?.['common_v52_0:BookingTravelerRef']].filter(Boolean)[0] || null,
            ChangePenalty: matchingInfo?.['air:ChangePenalty'] || null,
            CancelPenalty: matchingInfo?.['air:CancelPenalty'] || null,
            AirPricingModifiers: matchingInfo?.['air:AirPricingModifiers'] || null,
            TicketingModifiersRef: matchingInfo?.['air:TicketingModifiersRef'] || null,
          },{ transaction: t } );

          //============= BOOKING INFO OF THE PRINCING INFO SAVED START ==================//
          const bookingInfosId = []
          // Save Booking Info of AirPrincingInfo 
          const BookingInfos = Array.isArray(matchingInfo?.['air:BookingInfo']) ? matchingInfo?.['air:BookingInfo'] : [matchingInfo?.['air:BookingInfo']].filter(Boolean);
          const bookingInfos = await BookingInfo.findAll({ where: { 
            airPricingInfoId: updatePricingInfo.airPricingInfoId, 
            // agentId: agentInfo.agentId, 
            // agentUniqueKey: agentInfo.agentUniqueKey 
            ...request,
          }, transaction: t });
          if (!bookingInfos.length) {
            logInfo('No bookingInfos airPricingInfo data found in response', {bookingInfos: bookingInfos});
          }
          // if (BookingInfos.length > 0) {
          for (const bookingInfo of bookingInfos) {                 
            const matchingBookingInfo = BookingInfos.find(info => info?.Key === bookingInfo?.Key);              
            if (!matchingBookingInfo) continue;            
            const updateBooking = await bookingInfo.update({
              bookingInfoId: bookingInfo?.bookingInfoId,
              airPricingInfoId: updatePricingInfo?.airPricingInfoId,
              // agentId: agentInfo?.agentId,
              // agentUniqueKey: agentInfo?.agentUniqueKey,
              ...request,
              BookingCode: matchingBookingInfo?.BookingCode || '',
              CabinClass: matchingBookingInfo?.CabinClass || '',
              FareInfoRef: matchingBookingInfo?.FareInfoRef || '',
              SegmentRef: matchingBookingInfo?.SegmentRef || null,                   
            },{ transaction: t });
            bookingInfosId.push(updateBooking.bookingInfoId);
          }  
          await updatePricingInfo.update({ BookingInfoIds: bookingInfosId }, {transaction: t}); 
          // } else {
          //   logInfo('No BookingInfos data found in response, skipping creation', { BookingInfos: BookingInfos });
          // }
          //============= BOOKING INFO OF THE PRINCING INFO SAVED END ==================//  
            
          //============= Passenger Type OF THE PRINCING INFO SAVED START ==================//
          const passengerTypeIds = [];
          // Save Passenger Type of AirPrincingInfo 
          const passengerTypes = Array.isArray(matchingInfo?.['air:PassengerType']) ? matchingInfo?.['air:PassengerType'] : [matchingInfo?.['air:PassengerType']].filter(Boolean);
          const PassengerTypes = await PassengerType.findAll({ where: { 
            airPricingInfoId: updatePricingInfo.airPricingInfoId, 
            // agentId: agentInfo.agentId, 
            // agentUniqueKey: agentInfo.agentUniqueKey 
            ...request,
          }, transaction: t });
          if (!PassengerTypes.length) {
            logInfo('No PassengerTypes airPricingInfo data found in response', {PassengerTypes: PassengerTypes});
          }
          // if (passengerTypes.length > 0) {
          for (const passengerType of PassengerTypes) {
            const matchingPassengerType = passengerTypes.find(passenger => passenger?.Key === passengerType?.Key);              
            if (!matchingPassengerType) continue;   
            const upadatePassenger = await passengerType.update({
              passengerTypeId: passengerType?.passengerTypeId,
              airPricingInfoId: updatePricingInfo.airPricingInfoId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,
              ...request,
              Age: matchingPassengerType.Age || '',
              Code: matchingPassengerType.Code || '',
              BookingTravelerRef: matchingPassengerType.BookingTravelerRef || '',
              FareGuaranteeInfo: matchingPassengerType?.['air:FareGuaranteeInfo'] || null,                   
            },{ transaction: t });
            passengerTypeIds.push(upadatePassenger.passengerTypeId);
          }
          await updatePricingInfo.update({ PassengerTypeIds: passengerTypeIds }, {transaction: t}); 
          // } else {
          //   logInfo('No passengerTypes data found in response, skipping creation', { passengerTypes: passengerTypes });
          // }
          //============= Passenger Type OF THE PRINCING INFO SAVED END ==================//

          //============= TAX INFO OF THE PRINCING INFO SAVED START ==================//
          const taxInfoIds = [];
          // Save Taxes Info of AirPrincingInfo 
          const taxesInfos = Array.isArray(matchingInfo?.['air:TaxInfo']) ? matchingInfo?.['air:TaxInfo'] : [matchingInfo?.['air:TaxInfo']].filter(Boolean);

          const TaxInfos = await TaxInfo.findAll({ where: { 
            airPricingInfoId: updatePricingInfo.airPricingInfoId, 
            // agentId: agentInfo.agentId, 
            // agentUniqueKey: agentInfo.agentUniqueKey 
            ...request,
          }, transaction: t });
          if (!TaxInfos.length > 0) {
            logInfo('No TaxInfos airPricingInfo data found in response');              
          }
          // if (taxesInfos.length > 0) {
          for (const taxInfo of TaxInfos) {     
            const matchingTaxInfo = taxesInfos.find(tax => tax?.Key === taxInfo?.Key);              
            if (!matchingTaxInfo) continue;               
            const updateTax = await taxInfo.update({
              taxInfoId: taxInfo?.taxInfoId,
              airPricingInfoId: updatePricingInfo.airPricingInfoId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,
              ...request,
              key: matchingTaxInfo?.Key,
              amount: matchingTaxInfo?.Amount || '',
              category: matchingTaxInfo?.Category || '',                  
            },{ transaction: t });
            taxInfoIds.push(updateTax.taxInfoId);
          }
          await updatePricingInfo.update({ TaxInfoIds: taxInfoIds }, {transaction: t}); 
          // } else {
          //   logInfo('No taxesInfos data found in response, skipping creation', { taxesInfos: taxesInfos });
          // }
          //============= TAX INFO OF THE PRINCING INFO SAVED END ==================//
          //============= FARE INFO OF THE PRINCING INFO SAVED START ==================//
          const fareInfoIds = [];
          // Save Fare Info of AirPrincingInfo 
          const fareInfos = Array.isArray(matchingInfo?.['air:FareInfo']) ? matchingInfo?.['air:FareInfo'] : [matchingInfo?.['air:FareInfo']].filter(Boolean);
          const FareInfos = await FareInfo.findAll({ where: { 
            airPricingInfoId: updatePricingInfo.airPricingInfoId,
            // agentId: agentInfo.agentId, 
            // agentUniqueKey: agentInfo.agentUniqueKey 
            ...request,
          }, transaction: t });

          if (!FareInfos.length) {
            logInfo('No FareInfo airPricingInfo data found in response', {FareInfos: FareInfos});
          }                  
          // if (fareInfos.length > 0) {
          for (const fareInfo of FareInfos) {     
            const matchingFareInfo = fareInfos.find(fare => fare?.Key === fareInfo?.Key);              
            if (!matchingFareInfo) continue; 
            const updateFareInfos = await fareInfo.update({
              fareInfoId: fareInfo?.fareInfoId,
              airPricingInfoId: airPricingInfo.airPricingInfoId,
              // agentId: agentInfo.agentId,
              // agentUniqueKey: agentInfo.agentUniqueKey,
              ...request,
              Key: matchingFareInfo?.Key,
              FareBasis: matchingFareInfo?.FareBasis || '',
              PassengerTypeCode: matchingFareInfo?.PassengerTypeCode || '',
              Origin: matchingFareInfo?.Origin || '',
              Destination: matchingFareInfo?.Destination || '',
              EffectiveDate: matchingFareInfo?.EffectiveDate || '',
              NotValidBefore: matchingFareInfo?.NotValidBefore || 0,
              NotValidAfter: matchingFareInfo?.NotValidAfter || 0,
              PseudoCityCode: matchingFareInfo?.PseudoCityCode || '',
              ElStat: matchingFareInfo?.ElStat || '',
              // BaggageAllowanceIds: fareInfo?.['air:BaggageAllowance'] || null,    
              // EndorsementIds: fareInfo?.['common_v52_0:Endorsement'] || null,               
              // BrandId: fareInfo?.['air:Brand'] || null,                   
            },{ transaction: t });

            //============= BAGGAGE ALLOWANCE OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
            // Save Baggage Allowance of Fare Info of AirPrincingInfo 
            const baggageAllowanceIds = [];
            const baggageAllowances = Array.isArray(matchingFareInfo?.['air:BaggageAllowance']) ? matchingFareInfo?.['air:BaggageAllowance'] : [matchingFareInfo?.['air:BaggageAllowance']].filter(Boolean);
            const BaggageAllowances = await BaggageAllowance.findAll({ where: { fareInfoId: updateFareInfos.fareInfoId }, transaction: t });
            if (!BaggageAllowances.length) {
              logInfo('No BaggageAllowances FareInfo airPricingInfo data found in response', {BaggageAllowances: BaggageAllowances});
            }            
            // if (baggageAllowances.length > 0) {
            for (const baggageAllowance of BaggageAllowances) { 
              const matchingAllowance = baggageAllowances.find(allowance => allowance?.Key === baggageAllowance?.Key);              
              if (!matchingAllowance) continue;                 
              const updateBaggageAllowances =  await baggageAllowance.update({
                baggageAllowanceId: baggageAllowance?.baggageAllowanceId,
                fareInfoId: updateFareInfos?.fareInfoId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,
                ...request,
                MaxWeightValue: matchingAllowance?.['air:MaxWeight']?.Value,
                MaxWeightUnit: matchingAllowance?.['air:MaxWeight']?.Unit || '',             
              }, { transaction: t });
              baggageAllowanceIds.push(updateBaggageAllowances.baggageAllowanceId);
            }
            await updateFareInfos.update({ BaggageAllowanceIds: baggageAllowanceIds }, {transaction: t}); 
            // } else {
            //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
            // }
            //============= BAGGAGE ALLOWANCE OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

            //============= ENDORSEMENT OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
            // Save Endorsment of Fare Info of AirPrincingInfo 
            const endorsementIds = [];
            const endorsements = Array.isArray(matchingFareInfo?.['common_v52_0:Endorsement']) ? matchingFareInfo?.['common_v52_0:Endorsement'] : [matchingFareInfo?.['common_v52_0:Endorsement']].filter(Boolean);
            const Endorsements = await Endorsement.findAll({ where: { fareInfoId: updateFareInfos.fareInfoId }, transaction: t });

            if (!Endorsements.length) {
              logInfo('No Endorsements FareInfo airPricingInfo data found in response', {Endorsements: Endorsements});
            }    
            // if (endorsements.length > 0) {
            for (const endorsement of Endorsements) {    
              const matchingEndorsement = endorsements.find(endorse => endorse?.Key === endorsement?.Key);              
              if (!matchingEndorsement) continue;                
              const updateEndorsemet = await endorsement.update({
                endorsementId: endorsement?.endorsementId,
                fareInfoId: fareInfos?.fareInfoId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,
                ...request,
                Value: matchingEndorsement?.Value,                  
              },{ transaction: t });
              endorsementIds.push(updateEndorsemet.endorsementId);
            }
            await updateFareInfos.update({ EndorsementIds: endorsementIds }, {transaction: t}); 
            // } else {
            //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
            // }
            //============= ENDORSEMENT OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

            //============= BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
            const brandIds = []
            // Save Brand of Fare Info of AirPrincingInfo 
            const brands = Array.isArray(matchingFareInfo?.['air:Brand']) ? matchingFareInfo?.['air:Brand'] : [matchingFareInfo?.['air:Brand']].filter(Boolean);
            const Brands = await Brand.findAll({ where: { fareInfoId: updateFareInfos.fareInfoId }, transaction: t });
            if (!Brands.length) {
              logInfo('No Brands FareInfo airPricingInfo data found in response', {Brands: Brands});
            }    
            // if (brands.length > 0) {
            for (const brand of Brands) {  
              const matchingBrand = brands.find(b => b?.Key === brand?.Key);              
              if (!matchingBrand) continue;               
              const updateBrand = await brand.update({
                fareBrandId: brand?.fareBrandId,
                fareInfoId: fareInfos?.fareInfoId,
                // agentId: agentInfo.agentId,
                // agentUniqueKey: agentInfo.agentUniqueKey,
                ...request,
                Key: matchingBrand?.Key,
                BrandID: matchingBrand?.BrandID || '',    
                Name: matchingBrand?.Name || '',             
                Carrier: matchingBrand?.Carrier || '',             
                BrandTier: matchingBrand?.BrandTier || '',             
                // BrandTextIds: brands?.Unit || '',             
                // BrandTitleIds: brands?.Unit || '',             
              }, { transaction: t });
              //============= BRAND TEXTS OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
              // Save Brand Text of Brand of Fare Info of AirPrincingInfo 
              const brandTextIds = [];
              const brandTexts = Array.isArray(matchingBrand?.['air:Text']) ? matchingBrand?.['air:Text'] : [matchingBrand?.['air:Text']].filter(Boolean);
              const BrandTexts = await BrandText.findAll({ where: { fareBrandId: updateBrand.fareBrandId }, transaction: t });
              if (!BrandTexts.length) {
                logInfo('No BrandTexts Brands FareInfo airPricingInfo data found in response', {BrandTexts: BrandTexts});
              }  
            
              // if (brandTexts.length > 0) {
              for (const brandText of BrandTexts) {   
                const matchingBrandText = brandTexts.find(b => b?.Key === brandText?.Key);              
                if (!matchingBrandText) continue;   

                const updateBrandtext = await brandText.update({
                  brandTextId: brandText?.brandTextId,
                  fareBrandId: updateBrand?.fareBrandId,
                  // agentId: agentInfo.agentId,
                  // agentUniqueKey: agentInfo.agentUniqueKey,
                  ...request,
                  text: matchingBrandText?._,
                  Type: matchingBrandText?.Type || '',              
                },{ transaction: t });
                brandTextIds.push(updateBrandtext.brandTextId);
              }
              await updateBrand.update({ BrandTextIds: brandTextIds }, {transaction: t}); 
              // } else {
              //   logInfo('No brandTexts data found in response, skipping creation', { brandTexts: brandTexts });
              // }
              //============= BRAND TEXTS OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

              //============= BRAND TITLES OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
              // Save Brand Title of Brand of Fare Info of AirPrincingInfo 
              const brandTitleIds = [];
              const brandTitles = Array.isArray(matchingBrand?.['air:Title']) ? matchingBrand?.['air:Title'] : [matchingBrand?.['air:Title']].filter(Boolean);

              const BrandTitles = await BrandTitle.findAll({ where: { fareBrandId: updateBrand.fareBrandId }, transaction: t });

              if (!BrandTitles.length) {
                logInfo('No BrandTitles Brands FareInfo airPricingInfo data found in response', {BrandTitles: BrandTitles});
              }          
              // if (brandTitles.length > 0) {
              for (const brandTitle of BrandTitles) {      
                const matchingBrandTitles = brandTitles.find(b => b?.Key === brandTitle?.Key);              
                if (!matchingBrandTitles) continue;   
                const updateBrandtitles = await brandTitle.update({
                  fareBrandId: updateBrand?.fareBrandId,
                  // agentId: agentInfo.agentId,
                  // agentUniqueKey: agentInfo.agentUniqueKey,
                  ...request,
                  text: matchingBrandTitles?._,
                  Type: matchingBrandTitles?.Type || '',              
                }, { transaction: t });
                brandTitleIds.push(updateBrandtitles.brandTitleId);
              }
              await updateBrand.update({ BrandTitleIds: brandTitleIds }, {transaction: t}); 
              // } else {
              //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
              // }
              //============= BRAND TITLES OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//
              brandIds.push(updateBrand.fareBrandId);             
            }
            await updateFareInfos.update({ BrandId: brandIds },{transaction: t}); 
            fareInfoIds.push(updateFareInfos.fareInfoId);          
            // } else {
            //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
            // }
            //============= BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//              
          }
          await updatePricingInfo.update({ FareInfoIds: fareInfoIds }, {transaction: t}); 
          // } else {
          //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
          // }
          //============= FARE INFO OF THE PRINCING INFO SAVED END ==================//
          airPricingInfoIds.push(updatePricingInfo.airPricingInfoId);               
        }
           
        await flightBooking.update({ 
          FlightTravelersIds: travelerIds, AirSegmentIds: airSegmentIds,
          SSRsIds: SSRsIds, AirPricingInfoId: airPricingInfoIds,
          OptionalServicesId: OptionalServicesId,}, 
        {transaction: t}); 
        

      // Send email
      // try {
      //   sendReservationEmail(AirCreateReservationRsp, result, passengerDetails, agentInfo);
      //   logInfo('Email sending initiated', { agentInfo, pnr: airReservation?.LocatorCode });
      // } catch (emailError) {
      //   logError('Email sending failed, continuing with response', {
      //     error: emailError.message,
      //     stack: emailError.stack,
      //     agentInfo,
      //   });
      // }

      // // Update RequestLog with PNR ID
      // await searchRequest.update({ pnrId: pnr.id }, { transaction: t });

      // res.status(200).json({
      //   reservation: reservationRsp,
      //   airReservationLocatorCode: airReservation?.LocatorCode,
      //   searchId: searchId,
      //   AirCreateReservationRsp,
      // });

      // Update RequestLog with PNR ID
              
      // const searchRequest = await SearchRequest.findOne({
      //   where: { searchRequestId: searchId },
      //   transaction: t
      // });
      // if (!searchRequest) {
      //  logInfo(`SearchRequest not found for id: ${searchId}`);
      // }
      // await searchRequest.update({ flightBookingIds: flightBooking.flightBookingId}, { transaction: t });                     
      }
      res.status(200).json({
        searchId:searchId,
        message: 'Create Reservation Update successfully',
      }); 

      await t.commit();
            // });                  
    } catch (error) {
      console.error('Transaction error:', error.message, error.stack);
      // await t.rollback();
      logError('Failed to save reservation data', { error: error.message, stack: error.stack });
      return res.status(500).json({ error: 'Failed to save reservation data', details: error.message });
    }
  } catch (error) {
    console.error('❌ Error in /saveSearchRequest:', error.message);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// router.post('/updateCreateReservation', async (req, res) => {
//   const t = await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED });

//   try {
//     const { agentInfo, corporateInfo, ...requestData } = req.body;
//     const searchId = requestData?.searchId;
//     // const AirCreateReservationRsp = requestData?.AirCreateReservationRsp;
//     const retriveReqData = requestData?.retrivaldetails;

//     // 1. Validate requester (must be either Agent or Corporate)
//     if (!agentInfo && !corporateInfo) {
//       return res.status(400).json({ error: 'Missing agentInfo or corporateInfo in request' });
//     }
//     // Basic validation
//     let requester = {
//       agentId: null,
//       agentUniqueKey: null,
//       corporateId: null,
//       corporateUniqueKey: null,
//       orgName: null,
//       email: null
//     };

//     if (agentInfo) {
//       // validate agent
//       const agent = await Agents.findOne({
//         where: { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey },
//         transaction: t
//       });
//       if (!agent) {
//         return res.status(404).json({ error: 'Agent not found in database' });
//       }
//       requester = {
//         ...requester,
//         agentId: agent.agentId,
//         agentUniqueKey: agent.agentUniqueKey,
//         orgName: agent.orgName
//       };
//     } else if (corporateInfo) {
//       requester = {
//         ...requester,
//         corporateId: corporateInfo.corporateId,
//         corporateUniqueKey: corporateInfo.cooperateUniqueKey,
//         email: corporateInfo.email,
//         orgName: "URBANE TRAVELS LLP"
//       };
//     }
//     // const { agentInfo, ...requestData } = req.body;
//     // console.log("requestData. sasdf",requestData)

//     // const retrivalResponse = requestData?.retrivalResponse;
//     // console.log(retriveReqData)
//     // console.log(retrivalResponse)
//     // const searchId = requestData?.searchId;
//     // const retrivalORUpdateReqData = retriveReqData?.retrivalORUpdateReqData;
//     // const flightBookingIds = retriveReqData?.flightBookingIds;
//     // const locatorCodes = retriveReqData?.locatorCodes;
//     // const airlineLocatorCodes = retriveReqData?.airlineLocatorCodes;
//     // const gdsLocatorCodes = retriveReqData?.gdsLocatorCodes;

//     // Basic validation
//     // if (!agentInfo || !agentInfo.agentId || !agentInfo.agentUniqueKey || !agentInfo.orgName) {
//     //   return res.status(400).json({ error: 'Missing agentInfo data' });
//     // }
//         // (async () => {
//           try {
//             // Verify agent exists
//             const agent = await Agents.findOne({ where: { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey } });
//             // console.log("agent ",agent)
//             if (!agent) {
//               logError('Agent not found in database', { agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey });
//               // return res.status(404).json({ error: 'Agent not found in database' });
//             }
//             // console.log("AirCreateReservationRsp ", AirCreateReservationRsp)
//             // await agentsequelize.transaction({ isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async (t) => {

//               for(const details of retriveReqData){                  
//                 const AirCreateReservationRsp = details?.retrivalResponse?.UniversalRecordRetrieveRsp;            
//                 const flightBookingData = await FlightBooking.findOne({ where: { flightBookingId: details?.flightBookingId, LocatorCode: details?.locatorCodes, searchRequestId: searchId,  agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey} });

//                 if(!flightBookingData){
//                   logInfo("No FlightBooking data find", flightBookingData)
//                 }
//                 // Create Flight Booking
//                 const flightBooking = await flightBookingData.update({
//                     flightBookingId: details?.flightBookingId,
//                     agentId: agent.agentId,
//                     agentUniqueKey: agent.agentUniqueKey,
//                     orgName: agent.orgName,
//                     searchRequestId: searchId,
//                     TraceId: AirCreateReservationRsp?.TraceId || '',
//                     TransactionId: AirCreateReservationRsp?.TransactionId || '',
//                     ResponseTime: AirCreateReservationRsp?.ResponseTime || '',
//                     ResponseMessage: Array.isArray(AirCreateReservationRsp?.['common_v52_0:ResponseMessage'])
//             ? AirCreateReservationRsp['common_v52_0:ResponseMessage']
//             : [AirCreateReservationRsp?.['common_v52_0:ResponseMessage']].filter(Boolean)[0] || null,
//                     Version: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
//                     Status: AirCreateReservationRsp?.['universal:UniversalRecord']?.Version || '',
//                     ActionStatus: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus'])
//             ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:ActionStatus']
//             : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:ActionStatus']].filter(Boolean)[0] || null,
//                     ProviderReservationInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo'])
//             ? AirCreateReservationRsp?.['universal:UniversalRecord']['universal:ProviderReservationInfo']
//             : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['universal:ProviderReservationInfo']].filter(Boolean)[0] || null,
//                     GeneralRemark: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:GeneralRemark'])
//             ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:GeneralRemark']
//             : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:GeneralRemark']].filter(Boolean) || null,
//                     AgencyInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyInfo'])
//             ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:AgencyInfo']
//             : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyInfo']].filter(Boolean)[0] || null,
//                     AgencyContactInfo: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyContactInfo'])
//             ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:AgencyContactInfo']
//             : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:AgencyContactInfo']].filter(Boolean)[0] || null,
//                     FormOfPayment: Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:FormOfPayment'])
//             ? AirCreateReservationRsp?.['universal:UniversalRecord']['common_v52_0:FormOfPayment']
//             : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:FormOfPayment']].filter(Boolean)[0] || null,
//                     LocatorCode: AirCreateReservationRsp?.['universal:UniversalRecord']?.LocatorCode || '',
//                     createdAt: new Date(),
//                     updatedAt: new Date(),
//                   }, { transaction: t });

//                   // console.log("flightBooking Response ",flightBooking);
//                 // ===== Booking Travelers SAVED DATA WITH SSR START =============== //
//                 const travelerIds = []; 
//                 const BookingTraveler = AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:BookingTraveler'];
//                 const BookingTravelers = Array.isArray(BookingTraveler) ? BookingTraveler : [BookingTraveler].filter(Boolean);

//                 const travelers = await FlightTravelers.findAll({
//                   where: { 
//                     flightBookingId: flightBookingData?.flightBookingId,
//                     agentId: agentInfo.agentId,
//                     agentUniqueKey: agentInfo.agentUniqueKey
//                   },
//                   transaction: t
//                 });

//                 if (!travelers.length) {
//                  logInfo(`No BookingTraveler data found for flightBookingId ${flightBookingData?.flightBookingId}`);
//                 }

//                 for (const bt of travelers) {  
//                   const matchingTraveler = BookingTravelers.find(traveler => traveler?.Key === bt?.Key);              
//                   if (!matchingTraveler) continue;

//                   const updatedTraveler = await bt.update({
//                     fightTravelersId: bt?.fightTravelersId,
//                     flightBookingId: flightBooking.flightBookingId,
//                     agentId: agentInfo.agentId,
//                     agentUniqueKey: agentInfo.agentUniqueKey,
//                     Key: matchingTraveler.Key || '',
//                     TravelerType: matchingTraveler.TravelerType || '',
//                     Prefix: matchingTraveler?.['common_v52_0:BookingTravelerName']?.Prefix || '',
//                     FirstName: matchingTraveler?.['common_v52_0:BookingTravelerName']?.First || '',
//                     LastName: matchingTraveler?.['common_v52_0:BookingTravelerName']?.Last || '',
//                     PhoneNumber: Array.isArray(matchingTraveler['common_v52_0:PhoneNumber'])
//             ? matchingTraveler['common_v52_0:PhoneNumber']
//             : [matchingTraveler['common_v52_0:PhoneNumber']].filter(Boolean),
//                     EmailID: Array.isArray(matchingTraveler['common_v52_0:Email'])
//             ? matchingTraveler['common_v52_0:Email']
//             : [matchingTraveler['common_v52_0:Email']].filter(Boolean),
//                     AddressName: matchingTraveler['common_v52_0:Address']?.['common_v52_0:AddressName'] || '',
//                     City: matchingTraveler['common_v52_0:Address']?.['common_v52_0:City'] || '',
//                     Country: matchingTraveler['common_v52_0:Address']?.['common_v52_0:Country'] || '',
//                     PostalCode: matchingTraveler['common_v52_0:Address']?.['common_v52_0:PostalCode'] || '',
//                     State: matchingTraveler['common_v52_0:Address']?.['common_v52_0:State'] || '',
//                     Street: matchingTraveler['common_v52_0:Address']?.['common_v52_0:Street'] || '',
//                     ProviderReservationInfoRef: matchingTraveler['common_v52_0:Address']?.['common_v52_0:ProviderReservationInfoRef']?.Key || '',            
//                   }, { transaction: t });

//                   //========= Traveler SSRs SAVED DATA START =====//
//                   const travelerSSRIds = [];
//                   const travelerSSRs = await TravelersSSRs.findAll({
//                     where: { fightTravelersId: updatedTraveler.fightTravelersId, agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey },
//                     transaction: t
//                   });

//                   const travelerSSRDetails = Array.isArray(matchingTraveler?.['common_v52_0:SSR'])
//                     ? matchingTraveler?.['common_v52_0:SSR']
//                     : [matchingTraveler?.['common_v52_0:SSR']].filter(Boolean);

//                   if (travelerSSRDetails.length > 0) {
//                     for (const ssrRecord of travelerSSRs) {
//             const matchedSSR = travelerSSRDetails.find(ssr => ssr?.Key === ssrRecord?.Key);
//             if (!matchedSSR) continue;

//             const updatedSSR = await ssrRecord.update({
//               travelersSSRsId: ssrRecord.travelersSSRsId,
//               fightTravelersId: updatedTraveler.fightTravelersId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey,
//               Key: matchedSSR?.Key || '',                   
//               Carrier: matchedSSR?.Carrier || '',
//               ElStat: matchedSSR?.ElStat || '',
//               FreeText: matchedSSR?.FreeText || '',
//               ProviderReservationInfoRef: matchedSSR?.ProviderReservationInfoRef || '',
//               Status: matchedSSR?.Status || '',
//               Type: matchedSSR?.Type || '',  
//             }, { transaction: t });

//             travelerSSRIds.push(updatedSSR.travelersSSRsId);
//                     }
//                   } else {
//                     logInfo('No travelerSSRsDetails found, skipping creation', { travelerSSRDetails });
//                   }    
//                   //========= Traveler SSRs SAVED DATA END ===== //

//                   //========= Air Free Seats Assignment SAVED DATA START =====//
//                   const freeSeatAssignmentIds = [];
//                   const seatAssignments = await AirFreeSeatsAssigment.findAll({
//                     where: { fightTravelersId: updatedTraveler.fightTravelersId, agentId: agentInfo.agentId, agentUniqueKey: agentInfo.agentUniqueKey },
//                     transaction: t
//                   });

//                   // console.log("seatAssignments ", seatAssignments)
//                   // console.log("matchingTraveler ", matchingTraveler)
//                   const airFreeSeatAssignments = Array.isArray(matchingTraveler?.['common_v52_0:AirSeatAssignment'])
//                     ? matchingTraveler?.['common_v52_0:AirSeatAssignment']
//                     : [matchingTraveler?.['common_v52_0:AirSeatAssignment']].filter(Boolean);

//                   if (airFreeSeatAssignments.length > 0) {
//                     for (const seatRecord of seatAssignments) {
//             const matchedSeat = airFreeSeatAssignments.find(s => s?.Key === seatRecord?.Key);
//             if (!matchedSeat) continue;

//             const updatedSeat = await seatRecord.update({
//               freeSeatAssignmentId: seatRecord?.freeSeatAssignmentId,
//               fightTravelersId: updatedTraveler.fightTravelersId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey,
//               Key: matchedSeat?.Key || '',                   
//               Seat: matchedSeat?.Seat || '',
//               ElStat: matchedSeat?.ElStat || '',
//               SegmentRef: matchedSeat?.SegmentRef || '',
//               FlightDetailsRef: matchedSeat?.FlightDetailsRef || '',
//               Status: matchedSeat?.Status || '',      
//             }, { transaction: t });

//             freeSeatAssignmentIds.push(updatedSeat.freeSeatAssignmentId);
//                     }
//                   } else {
//                     logInfo('No airFreeSeatAssignments found, skipping creation', { airFreeSeatAssignments });
//                   }    
//                   //========= Air Free Seats Assignment SAVED DATA END ===== //    

//                   await updatedTraveler.update({
//                     status: 'confirmed',
//                     freeSeatAssignmentIds: freeSeatAssignmentIds,
//                     travelerSSRIds: travelerSSRIds
//                   }, { transaction: t });

//                   travelerIds.push(updatedTraveler.fightTravelersId);
//                 }            
//                 // ===== Booking Travelers SAVED DATA WITH SSR END =============== //

//                 // ===== AIR SEGMENT SAVED DATA START =============== //
//                 const airSegmentIds = [];
//                 // Save AirSegment
//                 const airSegmentsData = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment'])
//                   ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment']
//                   : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirSegment']].filter(Boolean);
             
//                   const segments = await AirSegment.findAll({
//                     where: { 
//             flightBookingId: flightBookingData?.flightBookingId,
//             agentId: agentInfo.agentId,
//             agentUniqueKey: agentInfo.agentUniqueKey
//                     },
//                     transaction: t
//                   });
//                   if (!segments.length) {
//                    logInfo('No AirSegment data found in response', {airSegmentsData: airSegmentsData});
//                   }
//                   for (const segment of segments) {  
//                     const matchingSegment = airSegmentsData.find(seg => seg?.Key === segment?.Key);              
//                     if (!matchingSegment) continue;

//                     const airSegment =  await segment.update({
//             segmentId: segment?.segmentId,
//             flightBookingId: flightBooking.flightBookingId,
//             agentId: agentInfo.agentId,
//             agentUniqueKey: agentInfo.agentUniqueKey,
//             Key: matchingSegment?.Key || '',
//             Group: matchingSegment?.Group || '',
//             MarriageGroup: matchingSegment?.MarriageGroup || '',
//             Carrier: matchingSegment?.Carrier || '',
//             CabinClass: matchingSegment?.CabinClass || null,
//             FlightNumber: matchingSegment?.FlightNumber || '',
//             ProviderCode: matchingSegment?.ProviderCode || '',
//             Origin: matchingSegment?.Origin || '',
//             Destination: matchingSegment?.Destination || '',
//             DepartureTime: matchingSegment?.DepartureTime || '',
//             ArrivalTime: matchingSegment?.ArrivalTime || '',
//             TravelTime: matchingSegment?.TravelTime || null,
//             Distance: matchingSegment?.Distance || null,
//             ClassOfService: matchingSegment?.ClassOfService || null,
//             ETicketability: matchingSegment?.ETicketability || null,
//             Equipment: matchingSegment?.['air:FlightDetails']?.Equipment || null,
//             ElStat: matchingSegment?.ElStat || null,
//             Status: matchingSegment?.Status || null,
//             AutomatedCheckin: matchingSegment?.['air:FlightDetails'].AutomatedCheckin || null,
//             ChangeOfPlane: matchingSegment?.ChangeOfPlane || null,
//             GuaranteedPaymentCarrier: matchingSegment?.GuaranteedPaymentCarrier || null,
//             ProviderReservationInfoRef: matchingSegment?.ProviderReservationInfoRef || null,
//             PolledAvailabilityOption: matchingSegment?.PolledAvailabilityOption || null,
//             TravelOrder: matchingSegment?.TravelOrder || null,
//             ProviderSegmentOrder: matchingSegment?.ProviderSegmentOrder || null,
//             OptionalServicesIndicator: matchingSegment?.OptionalServicesIndicator || null,
//             AvailabilitySource: matchingSegment?.AvailabilitySource || null,
//             ParticipantLevel: matchingSegment?.ParticipantLevel || null,
//             LinkAvailability: matchingSegment?.LinkAvailability || null,      
//             airConnection: matchingSegment?.['air:Connection'] || null,          
//             DestinationTerminal: matchingSegment?.['air:FlightDetails']?.DestinationTerminal,
//             FlightTime: matchingSegment?.['air:FlightDetails']?.FlightTime,
//             FlightDetailsElStat: matchingSegment?.['air:FlightDetails']?.ElStat,
//             OriginTerminal:  matchingSegment?.['air:FlightDetails']?.OriginTerminal,
//             TravelTime: matchingSegment?.['air:FlightDetails']?.TravelTime,
//             SellMessage: Array.isArray(matchingSegment['common_v52_0:SellMessage'])
//               ? matchingSegment['common_v52_0:SellMessage']
//               : [matchingSegment['common_v52_0:SellMessage']].filter(Boolean)[0] || null,
//                     }, { transaction: t }

//                     );
//                     airSegmentIds.push(airSegment.segmentId);
//                   }
//                 // ===== AIR SEGMENT SAVED DATA END =============== //


//                  // ===== OPTIONAL SERVICES SAVED DATA START =============== //
//                 const optionalServiceIds = [];
//                 let OptionalServicesId = null;
//                 // Save optional services
//                 const optionalServices = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalService'])
//                   ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalService']
//                   : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalService']].filter(Boolean);
                  
//                   console.log(optionalServices)
//                  const optionalServiceTotal = AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:OptionalServices']?.['air:OptionalServicesTotal'];

//                   const optServices = await OptionalServices.findOne({
//                     where: { 
//                     flightBookingId: flightBookingData?.flightBookingId,
//                     agentId: agentInfo.agentId,
//                     agentUniqueKey: agentInfo.agentUniqueKey
//                     },transaction: t });

//                     console.log(optServices)

//                     OptionalServicesId = optServices?.optionalServicesId;
//                    if (!optServices) {
//                    logInfo('No OptionalServices data found in response', {optServices: optServices});

//                     if(!optionalServices.length){
//                      logInfo('No OptionalService data found in response', {optionalServices: optionalServices});
//                     }else{  
//             //save optional Services 
//             const OptionalServicesResp = await OptionalServices.create({
//               flightBookingId: flightBooking.flightBookingId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey,    
//             }, { transaction: t })


//             for (const services of optionalServices) {              
//                const optionalService =  await OptionalService.create({
//                 optionalServicesId: OptionalServicesResp?.optionalServicesId,
//                 flightBookingId: flightBooking.flightBookingId,
//                 agentId: agentInfo.agentId,
//                 agentUniqueKey: agentInfo.agentUniqueKey,                
//                 Key: services?.Key || '',
//                 Type: services?.Type || '',
//                 TotalPrice: services?.TotalPrice || '',
//                 SupplierCode: services?.SupplierCode || '',
//                 ServiceStatus: services?.ServiceStatus || null,
//                 SequenceNumber: services?.SequenceNumber || '',
//                 ServiceSubCode: services?.ServiceSubCode || '',
//                 SSRCode: services?.SSRCode || '',
//                 IssuanceReason: services?.IssuanceReason || '',
//                 AssessIndicator: services?.AssessIndicator || '',
//                 InclusiveOfTax: services?.InclusiveOfTax || '',
//                 InterlineSettlementAllowed: services?.InterlineSettlementAllowed || null,
//                 GeographySpecification: services?.GeographySpecification || null,
//                 Source: services?.Source || null,
//                 ProviderCode: services?.ProviderCode || null,
//                 Quantity: services?.Quantity || null,
//                 BasePrice: services?.BasePrice || null,
//                 ApproximateTotalPrice: services?.ApproximateTotalPrice || null,
//                 ApproximateBasePrice: services?.ApproximateBasePrice || null,
//                 Taxes: services?.Taxes || null,
//                 PseudoCityCode: services?.PseudoCityCode || null,
//                 CreateDate: services?.CreateDate || null,               
//                 ServiceInfo: services?.['common_v52_0:ServiceInfo'] || null,
//                 AdditionalInfo: services?.['air:AdditionalInfo'] || null,
//                 ServiceData: services?.['common_v52_0:ServiceData'] || null,
//                 // EMD: services?.ProviderSegmentOrder || null,
//                 AirSegmentRef: services?.['common_v52_0:ServiceData']?.AirSegmentRef || null,
//                 BookingTravelerRef: services?.['common_v52_0:ServiceData']?.BookingTravelerRef || null,
//                 TravelerType: services?.['common_v52_0:ServiceData']?.TravelerType || null,
//                 SSRRef: services?.['common_v52_0:ServiceData']?.['common_v52_0:SSRRef']?.Key || null,      
//               }, { transaction: t })

//               console.log("Optional service saved ", optionalService)
//               console.log("Optional Service Id service saved ",  optionalService?.optionalServiceId)
//               console.log("OptionalServicesResp", OptionalServicesResp);
//               console.log("flightBookingId", flightBooking.flightBookingId);

//               const emd = await EMD.create({
//                 optionalServiceId: optionalService?.optionalServiceId,
//                 agentId: agentInfo.agentId,
//                 agentUniqueKey: agentInfo.agentUniqueKey,   
//                 AssociatedItem: services?.['air:EMD']?.AssociatedItem,
//                 Booking: services?.['air:EMD']?.Booking,
//                 Commissionable: services?.['air:EMD']?.Commissionable,
//                 FulfillmentType: services?.['air:EMD']?.FulfillmentType,
//                 FulfillmentTypeDescription: services?.['air:EMD']?.FulfillmentTypeDescription,
//                 RefundReissueIndicator: services?.['air:EMD']?.RefundReissueIndicator,
//               }, { transaction: t })

//               console.log("Emd saved ",emd)

//               await optionalService.update({ EMDId: emd?.emdId}, { transaction: t })
//               optionalServiceIds.push(optionalService.optionalServiceId);
//             }

//             const optServiceTotal = await OptionalServicesTotal.create({
//               optionalServicesId: OptionalServicesResp?.optionalServicesId,
//               flightBookingId: flightBooking.flightBookingId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey,  
//               TotalPrice: optionalServiceTotal?.TotalPrice,
//               BasePrice: optionalServiceTotal?.BasePrice,
//               Taxes: optionalServiceTotal?.Taxes,
//               ApproximateBasePrice: optionalServiceTotal?.ApproximateBasePrice,
//               ApproximateTotalPrice: optionalServiceTotal?.ApproximateTotalPrice,
//             }, { transaction: t })

//             await OptionalServicesResp.update({
//               optionalServicesId: OptionalServicesResp?.optionalServicesId,
//               flightBookingId: flightBooking.flightBookingId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey,    
//               optionalServiceIds: optionalServiceIds,
//               optionalServiceTotal: optServiceTotal?.optionalServicesTotalId,
//             }, { transaction: t })  
            
//             console.log("OptionalServicesResp ", OptionalServicesResp)
//             OptionalServicesId = OptionalServicesResp?.optionalServicesId
//                     }
//                   }else{
//                     //update optional services
//                     const optService = await OptionalService.findAll({
//             where: { 
//               optionalServicesId: optServices?.optionalServicesId,
//               flightBookingId: flightBooking?.flightBookingId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey
//             },transaction: t });

//                     for (const service of optService) {              
//             const matchingService = optionalServices.find(s => s?.Key === service?.Key);              
//             if (!matchingService) continue;

//             const updateOptionalServices =  await service.update({
//                 optionalServiceId: service?.optionalServiceId,
//                 optionalServicesId: optServices?.optionalServicesId,
//                 flightBookingId: flightBooking.flightBookingId,
//                 agentId: agentInfo.agentId,
//                 agentUniqueKey: agentInfo.agentUniqueKey,                
//                 Key: matchingService?.Key || '',
//                 Type: matchingService?.Type || '',
//                 TotalPrice: matchingService?.TotalPrice || '',
//                 SupplierCode: matchingService?.SupplierCode || '',
//                 ServiceStatus: matchingService?.ServiceStatus || null,
//                 SequenceNumber: matchingService?.SequenceNumber || '',
//                 ServiceSubCode: matchingService?.ServiceSubCode || '',
//                 SSRCode: matchingService?.SSRCode || '',
//                 IssuanceReason: matchingService?.IssuanceReason || '',
//                 AssessIndicator: matchingService?.AssessIndicator || '',
//                 InclusiveOfTax: matchingService?.InclusiveOfTax || '',
//                 InterlineSettlementAllowed: matchingService?.InterlineSettlementAllowed || null,
//                 GeographySpecification: matchingService?.GeographySpecification || null,
//                 Source: matchingService?.Source || null,
//                 ProviderCode: matchingService?.ProviderCode || null,
//                 Quantity: matchingService?.Quantity || null,
//                 BasePrice: matchingService?.BasePrice || null,
//                 ApproximateTotalPrice: matchingService?.ApproximateTotalPrice || null,
//                 ApproximateBasePrice: matchingService?.ApproximateBasePrice || null,
//                 Taxes: matchingService?.Taxes || null,
//                 PseudoCityCode: matchingService?.PseudoCityCode || null,
//                 CreateDate: matchingService?.CreateDate || null,               
//                 ServiceInfo: matchingService?.['common_v52_0:ServiceInfo'] || null,
//                 AdditionalInfo: matchingService?.['air:AdditionalInfo'] || null,
//                 ServiceData: matchingService?.['common_v52_0:ServiceData'] || null,
//                 // EMD: matchingService?.ProviderSegmentOrder || null,
//                 AirSegmentRef: matchingService?.['common_v52_0:ServiceData']?.AirSegmentRef || null,
//                 BookingTravelerRef: matchingService?.['common_v52_0:ServiceData']?.BookingTravelerRef || null,
//                 TravelerType: matchingService?.['common_v52_0:ServiceData']?.TravelerType || null,
//                 SSRRef: matchingService?.['common_v52_0:ServiceData']?.['common_v52_0:SSRRef']?.Key || null,     
//             }, { transaction: t });

//             const getEmd = await EMD.findOne({
//               where:{
//                 emdId: service?.EMDId,
//                 optionalServiceId: service?.optionalServiceId,
//                 agentId: agentInfo.agentId,
//                 agentUniqueKey: agentInfo.agentUniqueKey
//               },transaction: t 
//             })
              
//             const udpateEmd = await getEmd.update({
//               emdId: getEmd?.emdId,
//               optionalServiceId: service?.optionalServiceId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey,
//               AssociatedItem: matchingService?.['air:EMD']?.AssociatedItem,
//               Booking: matchingService?.['air:EMD']?.Booking,
//               Commissionable: matchingService?.['air:EMD']?.Commissionable,
//               FulfillmentType: matchingService?.['air:EMD']?.FulfillmentType,
//               FulfillmentTypeDescription: matchingService?.['air:EMD']?.FulfillmentTypeDescription,
//               RefundReissueIndicator: matchingService?.['air:EMD']?.RefundReissueIndicator,
//               }, { transaction: t })

//             await updateOptionalServices.update({ EMDId: udpateEmd?.emdId}, { transaction: t })
//             optionalServiceIds.push(updateOptionalServices.optionalServiceId);
//                     }

//                     const getOptionalServiceTotal = OptionalServicesTotal.findOne({
//               where: { 
//               optionalServicesId: optServices?.optionalServicesId,
//               flightBookingId: flightBooking?.flightBookingId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey
//             },transaction: t });
                  
//             if(getOptionalServiceTotal) {
//               const updateOptServiceTotal = await getOptionalServiceTotal.update({
//                 optionalServicesTotalId: getOptionalServiceTotal?.optionalServicesTotalId,
//                 optionalServicesId: optServices?.optionalServicesId,
//                 flightBookingId: flightBooking.flightBookingId,
//                 agentId: agentInfo.agentId,
//                 agentUniqueKey: agentInfo.agentUniqueKey,  
//                 TotalPrice: optionalServiceTotal?.TotalPrice,
//                 BasePrice: optionalServiceTotal?.BasePrice,
//                 Taxes: optionalServiceTotal?.Taxes,
//                 ApproximateBasePrice: optionalServiceTotal?.ApproximateBasePrice,
//                 ApproximateTotalPrice: optionalServiceTotal?.ApproximateTotalPrice,
//                 }, { transaction: t })
                    
//                 await optServices.update({
//                   optionalServicesId: optServices?.optionalServicesId,
//                   flightBookingId: flightBooking.flightBookingId,
//                   agentId: agentInfo.agentId,
//                   agentUniqueKey: agentInfo.agentUniqueKey,    
//                   optionalServiceIds: optionalServiceIds,
//                   optionalServiceTotal: updateOptServiceTotal?.optionalServicesTotalId,
//                 }, { transaction: t })         
                
//                 OptionalServicesId = optServices?.optionalServicesId
//             }               
//                   }
                
//                 // ===== OPTIONAL SERVICES SAVED DATA END =============== //

//                 // ===== SSRs SAVED DATA START =============== //
//                 const SSRsIds = [];
//                 //Save SSRs of Universal Record
//                const SSRsDetails = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR'])
//                 ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR']
//                 : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['common_v52_0:SSR']].filter(Boolean);
//                   const ssrs = await SSRs.findAll({
//                     where: { 
//             flightBookingId: flightBookingData?.flightBookingId,
//             agentId: agentInfo.agentId,
//             agentUniqueKey: agentInfo.agentUniqueKey
//                     },
//                     transaction: t
//                   });
//                   if (!ssrs.length) {
//                    logInfo('No SSRS data found in response', {SSRsDetails: SSRsDetails});
//                   }
//                   for (const SSR of ssrs) {             
//                     const matchingSSR = SSRsDetails.find(ssr => ssr?.Key === SSR?.Key);              
//                     if (!matchingSSR) continue;
//                     const ssr = await SSR.update({
//             ssrsId: SSR?.ssrsId,
//             flightBookingId: flightBooking.flightBookingId,
//             agentId: agentInfo.agentId,
//             agentUniqueKey: agentInfo.agentUniqueKey,
//             Key: matchingSSR?.Key || '',                   
//             Carrier: matchingSSR?.Carrier || '',
//             ElStat: matchingSSR?.ElStat || '',
//             FreeText: matchingSSR?.FreeText || '',
//             ProviderReservationInfoRef: matchingSSR?.ProviderReservationInfoRef || '',
//             Status: matchingSSR?.Status || '',
//             Type: matchingSSR?.Type || '',          
//                     }, { transaction: t });  
//                     SSRsIds.push(ssr.ssrsId);
//                   }               
//                 // ===== SSRs SAVED DATA END =============== //

//               // ===== AIR PRICING INFO SAVED DATA WITH BOOKING INFO FARE INFO TAX INFO PASSENGER TYPE START =============== //
//               const airPricingInfoIds = [];
//               // Save AirPricingInfo 
//               const airPricingInfos = Array.isArray(AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo'])
//                 ? AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo']
//                 : [AirCreateReservationRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['air:AirPricingInfo']].filter(Boolean);
//                   const airPricingInfo = await AirPricingInfo.findAll({
//                     where: { 
//             flightBookingId: flightBookingData?.flightBookingId,
//             agentId: agentInfo.agentId,
//             agentUniqueKey: agentInfo.agentUniqueKey
//                     },
//                     transaction: t
//                   });
//                   if (!airPricingInfo.length) {
//                    logInfo('No airPricingInfo data found in response', {airPricingInfo: airPricingInfo});
//                   }
//                   for (const pricingInfo of airPricingInfo) {                    
//                     const matchingInfo = airPricingInfos.find(info => info?.Key === pricingInfo?.Key);              
//                     if (!matchingInfo) continue;
//                     const updatePricingInfo = await pricingInfo.update({
//               airPricingInfoId: pricingInfo?.airPricingInfoId,
//               flightBookingId: flightBooking.flightBookingId,
//               agentId: agentInfo.agentId,
//               agentUniqueKey: agentInfo.agentUniqueKey,
//               Key: matchingInfo?.Key || '',
//               TotalPrice: matchingInfo?.TotalPrice || '',
//               BasePrice: matchingInfo?.BasePrice || '',
//               ApproximateTotalPrice: matchingInfo?.ApproximateTotalPrice || null,
//               ApproximateBasePrice: matchingInfo?.ApproximateBasePrice || null,
//               Taxes: matchingInfo?.Taxes || null,
//               LatestTicketingTime: matchingInfo?.LatestTicketingTime || null,
//               TrueLastDateToTicket: matchingInfo?.TrueLastDateToTicket || null,
//               PricingMethod: matchingInfo?.PricingMethod || null,
//               Refundable: matchingInfo?.Refundable || null,
//               Exchangeable: matchingInfo?.Exchangeable || null,
//               IncludesVAT: matchingInfo?.IncludesVAT || null,
//               ETicketability: matchingInfo?.ETicketability || null,
//               PlatingCarrier: matchingInfo?.PlatingCarrier || null,
//               ElStat: matchingInfo?.PlatingCarrier || null,
//               ProviderCode: matchingInfo?.ProviderCode || null,
//               ProviderReservationInfoRef: matchingInfo?.ProviderReservationInfoRef || null,
//               AirPricingInfoGroup: matchingInfo?.AirPricingInfoGroup || null,
//               PricingType: matchingInfo?.PricingType || null,
//               FareCalculationInd: matchingInfo?.FareCalculationInd || null,
//               // FareInfoIds: Array.isArray(pricingInfo?.['air:FareInfo'])
//               //   ? pricingInfo?.['air:FareInfo']
//               //   : [pricingInfo?.['air:FareInfo']].filter(Boolean)[0] || null,
//               // BookingInfoIds: Array.isArray(pricingInfo?.['air:BookingInfo'])
//               //   ? pricingInfo?.['air:BookingInfo']
//               //   : [pricingInfo?.['air:BookingInfo']].filter(Boolean)[0] || null,
//               // TaxInfoIds: Array.isArray(pricingInfo?.['air:TaxInfo'])
//               //   ? pricingInfo?.['air:TaxInfo']
//               //   : [pricingInfo?.['air:TaxInfo']].filter(Boolean)[0] || null,
//               FareCalc: matchingInfo?.['air:FareCalc'] || null,
//               // PassengerTypeIds: Array.isArray(pricingInfo?.['air:PassengerType'])
//               //   ? pricingInfo?.['air:PassengerType']
//               //   : [pricingInfo?.['air:PassengerType']].filter(Boolean)[0] || null,
//               BookingTravelerRef: Array.isArray(matchingInfo?.['common_v52_0:BookingTravelerRef'])
//                 ? matchingInfo?.['common_v52_0:BookingTravelerRef']
//                 : [matchingInfo?.['common_v52_0:BookingTravelerRef']].filter(Boolean)[0] || null,
//               ChangePenalty: matchingInfo?.['air:ChangePenalty'] || null,
//               CancelPenalty: matchingInfo?.['air:CancelPenalty'] || null,
//               AirPricingModifiers: matchingInfo?.['air:AirPricingModifiers'] || null,
//               TicketingModifiersRef: matchingInfo?.['air:TicketingModifiersRef'] || null,
//                     },{ transaction: t } );

//                     //============= BOOKING INFO OF THE PRINCING INFO SAVED START ==================//
//                     const bookingInfosId = []
//             // Save Booking Info of AirPrincingInfo 
//                      const BookingInfos = Array.isArray(matchingInfo?.['air:BookingInfo']) ? matchingInfo?.['air:BookingInfo'] : [matchingInfo?.['air:BookingInfo']].filter(Boolean);
//             const bookingInfos = await BookingInfo.findAll({ 
//               where: { airPricingInfoId: updatePricingInfo.airPricingInfoId, 
//                 agentId: agentInfo.agentId, 
//                 agentUniqueKey: agentInfo.agentUniqueKey 
//               }, transaction: t });
//             if (!bookingInfos.length) {
//              logInfo('No bookingInfos airPricingInfo data found in response', {bookingInfos: bookingInfos});
//             }
//             // if (BookingInfos.length > 0) {
//             for (const bookingInfo of bookingInfos) {                 
//               const matchingBookingInfo = BookingInfos.find(info => info?.Key === bookingInfo?.Key);              
//               if (!matchingBookingInfo) continue;            
//               const updateBooking = await bookingInfo.update({
//                   bookingInfoId: bookingInfo?.bookingInfoId,
//                   airPricingInfoId: updatePricingInfo?.airPricingInfoId,
//                   agentId: agentInfo?.agentId,
//                   agentUniqueKey: agentInfo?.agentUniqueKey,
//                   BookingCode: matchingBookingInfo?.BookingCode || '',
//                   CabinClass: matchingBookingInfo?.CabinClass || '',
//                   FareInfoRef: matchingBookingInfo?.FareInfoRef || '',
//                   SegmentRef: matchingBookingInfo?.SegmentRef || null,                   
//                 },{ transaction: t });
//                 bookingInfosId.push(updateBooking.bookingInfoId);
//             }  
//             await updatePricingInfo.update({ BookingInfoIds: bookingInfosId }, {transaction: t}); 
//                     // } else {
//                     //   logInfo('No BookingInfos data found in response, skipping creation', { BookingInfos: BookingInfos });
//                     // }
//                     //============= BOOKING INFO OF THE PRINCING INFO SAVED END ==================//  
                    
//                     //============= Passenger Type OF THE PRINCING INFO SAVED START ==================//
//                     const passengerTypeIds = [];
//                     // Save Passenger Type of AirPrincingInfo 
//                     const passengerTypes = Array.isArray(matchingInfo?.['air:PassengerType'])
//             ? matchingInfo?.['air:PassengerType']
//             : [matchingInfo?.['air:PassengerType']].filter(Boolean);

//             const PassengerTypes = await PassengerType.findAll({ 
//               where: { airPricingInfoId: updatePricingInfo.airPricingInfoId, 
//                 agentId: agentInfo.agentId, 
//                 agentUniqueKey: agentInfo.agentUniqueKey 
//               }, transaction: t });

//             if (!PassengerTypes.length) {
//              logInfo('No PassengerTypes airPricingInfo data found in response', {PassengerTypes: PassengerTypes});
//             }
//             // if (passengerTypes.length > 0) {
//             for (const passengerType of PassengerTypes) {
//                 const matchingPassengerType = passengerTypes.find(passenger => passenger?.Key === passengerType?.Key);              
//               if (!matchingPassengerType) continue;   
//               const upadatePassenger = await passengerType.update({
//                   passengerTypeId: passengerType?.passengerTypeId,
//                   airPricingInfoId: updatePricingInfo.airPricingInfoId,
//                   agentId: agentInfo.agentId,
//                   agentUniqueKey: agentInfo.agentUniqueKey,
//                   Age: matchingPassengerType.Age || '',
//                   Code: matchingPassengerType.Code || '',
//                   BookingTravelerRef: matchingPassengerType.BookingTravelerRef || '',
//                   FareGuaranteeInfo: matchingPassengerType?.['air:FareGuaranteeInfo'] || null,                   
//                 },{ transaction: t });
//               passengerTypeIds.push(upadatePassenger.passengerTypeId);
//             }
//             await updatePricingInfo.update({ PassengerTypeIds: passengerTypeIds }, {transaction: t}); 
//                     // } else {
//                     //   logInfo('No passengerTypes data found in response, skipping creation', { passengerTypes: passengerTypes });
//                     // }
//                     //============= Passenger Type OF THE PRINCING INFO SAVED END ==================//

//                     //============= TAX INFO OF THE PRINCING INFO SAVED START ==================//
//                     const taxInfoIds = [];
//                     // Save Taxes Info of AirPrincingInfo 
//                     const taxesInfos = Array.isArray(matchingInfo?.['air:TaxInfo']) ? matchingInfo?.['air:TaxInfo'] : [matchingInfo?.['air:TaxInfo']].filter(Boolean);

//             const TaxInfos = await TaxInfo.findAll({
//               where: { airPricingInfoId: updatePricingInfo.airPricingInfoId, 
//                 agentId: agentInfo.agentId, 
//                 agentUniqueKey: agentInfo.agentUniqueKey 
//               }, transaction: t });

//             if (!TaxInfos.length > 0) {
//                 logInfo('No TaxInfos airPricingInfo data found in response');              
//              }

//             // if (taxesInfos.length > 0) {
//             for (const taxInfo of TaxInfos) {     
//               const matchingTaxInfo = taxesInfos.find(tax => tax?.Key === taxInfo?.Key);              
//               if (!matchingTaxInfo) continue;               
//               const updateTax = await taxInfo.update({
//                   taxInfoId: taxInfo?.taxInfoId,
//                   airPricingInfoId: updatePricingInfo.airPricingInfoId,
//                   agentId: agentInfo.agentId,
//                   agentUniqueKey: agentInfo.agentUniqueKey,
//                   key: matchingTaxInfo?.Key,
//                   amount: matchingTaxInfo?.Amount || '',
//                   category: matchingTaxInfo?.Category || '',                  
//                 },{ transaction: t });
//               taxInfoIds.push(updateTax.taxInfoId);
//             }
//             await updatePricingInfo.update({ TaxInfoIds: taxInfoIds }, {transaction: t}); 
//                     // } else {
//                     //   logInfo('No taxesInfos data found in response, skipping creation', { taxesInfos: taxesInfos });
//                     // }
//                     //============= TAX INFO OF THE PRINCING INFO SAVED END ==================//
//                     //============= FARE INFO OF THE PRINCING INFO SAVED START ==================//
//             const fareInfoIds = [];
//             // Save Fare Info of AirPrincingInfo 
//             const fareInfos = Array.isArray(matchingInfo?.['air:FareInfo']) ? matchingInfo?.['air:FareInfo'] : [matchingInfo?.['air:FareInfo']].filter(Boolean);

//             const FareInfos = await FareInfo.findAll({ 
//               where: { airPricingInfoId: updatePricingInfo.airPricingInfoId,
//                 agentId: agentInfo.agentId, 
//                 agentUniqueKey: agentInfo.agentUniqueKey 
//               }, transaction: t });

//             if (!FareInfos.length) {
//              logInfo('No FareInfo airPricingInfo data found in response', {FareInfos: FareInfos});
//             }                  
//               // if (fareInfos.length > 0) {
//               for (const fareInfo of FareInfos) {     
//                 const matchingFareInfo = fareInfos.find(fare => fare?.Key === fareInfo?.Key);              
//                 if (!matchingFareInfo) continue; 
//                   const updateFareInfos = await fareInfo.update({
//                     fareInfoId: fareInfo?.fareInfoId,
//                     airPricingInfoId: airPricingInfo.airPricingInfoId,
//                     agentId: agentInfo.agentId,
//                     agentUniqueKey: agentInfo.agentUniqueKey,
//                     Key: matchingFareInfo?.Key,
//                     FareBasis: matchingFareInfo?.FareBasis || '',
//                     PassengerTypeCode: matchingFareInfo?.PassengerTypeCode || '',
//                     Origin: matchingFareInfo?.Origin || '',
//                     Destination: matchingFareInfo?.Destination || '',
//                     EffectiveDate: matchingFareInfo?.EffectiveDate || '',
//                     NotValidBefore: matchingFareInfo?.NotValidBefore || 0,
//                     NotValidAfter: matchingFareInfo?.NotValidAfter || 0,
//                     PseudoCityCode: matchingFareInfo?.PseudoCityCode || '',
//                     ElStat: matchingFareInfo?.ElStat || '',
//                     // BaggageAllowanceIds: fareInfo?.['air:BaggageAllowance'] || null,    
//                     // EndorsementIds: fareInfo?.['common_v52_0:Endorsement'] || null,                   
//                     // BrandId: fareInfo?.['air:Brand'] || null,                   
//                   },{ transaction: t });

//                     //============= BAGGAGE ALLOWANCE OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
//                     // Save Baggage Allowance of Fare Info of AirPrincingInfo 
//                     const baggageAllowanceIds = [];
//                     const baggageAllowances = Array.isArray(matchingFareInfo?.['air:BaggageAllowance'])
//             ? matchingFareInfo?.['air:BaggageAllowance']
//             : [matchingFareInfo?.['air:BaggageAllowance']].filter(Boolean);

//             const BaggageAllowances = await BaggageAllowance.findAll({ where: { fareInfoId: updateFareInfos.fareInfoId },
//             transaction: t });

//             if (!BaggageAllowances.length) {
//              logInfo('No BaggageAllowances FareInfo airPricingInfo data found in response', {BaggageAllowances: BaggageAllowances});
//             }            

//                     // if (baggageAllowances.length > 0) {
//             for (const baggageAllowance of BaggageAllowances) { 
//               const matchingAllowance = baggageAllowances.find(allowance => allowance?.Key === baggageAllowance?.Key);              
//               if (!matchingAllowance) continue;                 
//             const updateBaggageAllowances =  await baggageAllowance.update({
//                   baggageAllowanceId: baggageAllowance?.baggageAllowanceId,
//                   fareInfoId: updateFareInfos?.fareInfoId,
//                   agentId: agentInfo.agentId,
//                   agentUniqueKey: agentInfo.agentUniqueKey,
//                   MaxWeightValue: matchingAllowance?.['air:MaxWeight']?.Value,
//                   MaxWeightUnit: matchingAllowance?.['air:MaxWeight']?.Unit || '',             
//                 }, { transaction: t });
//               baggageAllowanceIds.push(updateBaggageAllowances.baggageAllowanceId);
//             }
//             await updateFareInfos.update({ BaggageAllowanceIds: baggageAllowanceIds }, {transaction: t}); 
//                     // } else {
//                     //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
//                     // }
//                     //============= BAGGAGE ALLOWANCE OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

//                     //============= ENDORSEMENT OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
//                     // Save Endorsment of Fare Info of AirPrincingInfo 
//                     const endorsementIds = [];
//                     const endorsements = Array.isArray(matchingFareInfo?.['common_v52_0:Endorsement'])
//             ? matchingFareInfo?.['common_v52_0:Endorsement']
//             : [matchingFareInfo?.['common_v52_0:Endorsement']].filter(Boolean);

//             const Endorsements = await Endorsement.findAll({ where: { fareInfoId: updateFareInfos.fareInfoId },
//             transaction: t });

//             if (!Endorsements.length) {
//              logInfo('No Endorsements FareInfo airPricingInfo data found in response', {Endorsements: Endorsements});
//             }    

//                     // if (endorsements.length > 0) {
//             for (const endorsement of Endorsements) {    
//               const matchingEndorsement = endorsements.find(endorse => endorse?.Key === endorsement?.Key);              
//               if (!matchingEndorsement) continue;                
//             const updateEndorsemet = await endorsement.update({
//                   endorsementId: endorsement?.endorsementId,
//                   fareInfoId: fareInfos?.fareInfoId,
//                   agentId: agentInfo.agentId,
//                   agentUniqueKey: agentInfo.agentUniqueKey,
//                   Value: matchingEndorsement?.Value,                  
//                 },{ transaction: t });
//               endorsementIds.push(updateEndorsemet.endorsementId);
//             }
//             await updateFareInfos.update({ EndorsementIds: endorsementIds }, {transaction: t}); 
//                     // } else {
//                     //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
//                     // }
//                     //============= ENDORSEMENT OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

//                     //============= BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
//                     const brandIds = []
//                     // Save Brand of Fare Info of AirPrincingInfo 
//                     const brands = Array.isArray(matchingFareInfo?.['air:Brand']) ? matchingFareInfo?.['air:Brand'] : [matchingFareInfo?.['air:Brand']].filter(Boolean);

//             const Brands = await Brand.findAll({ where: { fareInfoId: updateFareInfos.fareInfoId },
//             transaction: t });

//             if (!Brands.length) {
//              logInfo('No Brands FareInfo airPricingInfo data found in response', {Brands: Brands});
//             }    
//             // if (brands.length > 0) {
//               for (const brand of Brands) {  
//                 const matchingBrand = brands.find(b => b?.Key === brand?.Key);              
//               if (!matchingBrand) continue;                 
//               const updateBrand = await brand.update({
//                   fareBrandId: brand?.fareBrandId,
//                   fareInfoId: fareInfos?.fareInfoId,
//                   agentId: agentInfo.agentId,
//                   agentUniqueKey: agentInfo.agentUniqueKey,
//                   Key: matchingBrand?.Key,
//                   BrandID: matchingBrand?.BrandID || '',    
//                   Name: matchingBrand?.Name || '',             
//                   Carrier: matchingBrand?.Carrier || '',             
//                   BrandTier: matchingBrand?.BrandTier || '',             
//                   // BrandTextIds: brands?.Unit || '',             
//                   // BrandTitleIds: brands?.Unit || '',             
//                 }, { transaction: t });

//                   //============= BRAND TEXTS OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
//                   // Save Brand Text of Brand of Fare Info of AirPrincingInfo 
//                   const brandTextIds = [];
//                   const brandTexts = Array.isArray(matchingBrand?.['air:Text'])
//                     ? matchingBrand?.['air:Text']
//                     : [matchingBrand?.['air:Text']].filter(Boolean);

//                     const BrandTexts = await BrandText.findAll({ where: { fareBrandId: updateBrand.fareBrandId },
//                     transaction: t });

//                     if (!BrandTexts.length) {
//                      logInfo('No BrandTexts Brands FareInfo airPricingInfo data found in response', {BrandTexts: BrandTexts});
//                     }  
                    
//                   // if (brandTexts.length > 0) {
//                     for (const brandText of BrandTexts) {   
//             const matchingBrandText = brandTexts.find(b => b?.Key === brandText?.Key);              
//             if (!matchingBrandText) continue;   

//                     const updateBrandtext = await brandText.update({
//                 brandTextId: brandText?.brandTextId,
//                 fareBrandId: updateBrand?.fareBrandId,
//                 agentId: agentInfo.agentId,
//                 agentUniqueKey: agentInfo.agentUniqueKey,
//                 text: matchingBrandText?._,
//                 Type: matchingBrandText?.Type || '',                
//               },{ transaction: t });
//             brandTextIds.push(updateBrandtext.brandTextId);
//                     }
//                     await updateBrand.update({ BrandTextIds: brandTextIds }, {transaction: t}); 
//                   // } else {
//                   //   logInfo('No brandTexts data found in response, skipping creation', { brandTexts: brandTexts });
//                   // }
//                   //============= BRAND TEXTS OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//

//                   //============= BRAND TITLES OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED START ==================//
//                   // Save Brand Title of Brand of Fare Info of AirPrincingInfo 
//                   const brandTitleIds = [];
//                   const brandTitles = Array.isArray(matchingBrand?.['air:Title']) ? matchingBrand?.['air:Title'] : [matchingBrand?.['air:Title']].filter(Boolean);

//                   const BrandTitles = await BrandTitle.findAll({ where: { fareBrandId: updateBrand.fareBrandId },
//                     transaction: t });

//                     if (!BrandTitles.length) {
//                      logInfo('No BrandTitles Brands FareInfo airPricingInfo data found in response', {BrandTitles: BrandTitles});
//                     }                    

//                   // if (brandTitles.length > 0) {
//                     for (const brandTitle of BrandTitles) {      
//             const matchingBrandTitles = brandTitles.find(b => b?.Key === brandTitle?.Key);              
//             if (!matchingBrandTitles) continue;   
//                     const updateBrandtitles = await brandTitle.update({
//                 fareBrandId: updateBrand?.fareBrandId,
//                 agentId: agentInfo.agentId,
//                 agentUniqueKey: agentInfo.agentUniqueKey,
//                 text: matchingBrandTitles?._,
//                 Type: matchingBrandTitles?.Type || '',                
//               }, { transaction: t });
//               brandTitleIds.push(updateBrandtitles.brandTitleId);
//                     }
//                     await updateBrand.update({ BrandTitleIds: brandTitleIds }, {transaction: t}); 
//                   // } else {
//                   //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
//                   // }
//                   //============= BRAND TITLES OF BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//
//                 brandIds.push(updateBrand.fareBrandId);             
//               }
//             await updateFareInfos.update({ BrandId: brandIds },{transaction: t}); 
//             fareInfoIds.push(updateFareInfos.fareInfoId);                    
//                     // } else {
//                     //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
//                     // }
//                   //============= BRAND OF FARE INFO OF THE PRINCING INFO SAVED END ==================//                
//               }
//             await updatePricingInfo.update({ FareInfoIds: fareInfoIds }, {transaction: t}); 
//             // } else {
//             //   logInfo('No AirPricingInfo data found in response, skipping creation', { agentId: agentInfo.agentId });
//             // }
//                     //============= FARE INFO OF THE PRINCING INFO SAVED END ==================//
//                     airPricingInfoIds.push(updatePricingInfo.airPricingInfoId);               
//                   }
           
//                await flightBooking.update({  FlightTravelersIds: travelerIds, AirSegmentIds: airSegmentIds,
//                 SSRsIds: SSRsIds, AirPricingInfoId: airPricingInfoIds,
//                 OptionalServicesId: OptionalServicesId,
//                }, {transaction: t});               

//               // Send email
//               // try {
//               //   sendReservationEmail(AirCreateReservationRsp, result, passengerDetails, agentInfo);
//               //   logInfo('Email sending initiated', { agentInfo, pnr: airReservation?.LocatorCode });
//               // } catch (emailError) {
//               //   logError('Email sending failed, continuing with response', {
//               //     error: emailError.message,
//               //     stack: emailError.stack,
//               //     agentInfo,
//               //   });
//               // }

//               // // Update RequestLog with PNR ID
//               // await searchRequest.update({ pnrId: pnr.id }, { transaction: t });

//               // res.status(200).json({
//               //   reservation: reservationRsp,
//               //   airReservationLocatorCode: airReservation?.LocatorCode,
//               //   searchId: searchId,
//               //   AirCreateReservationRsp,
//               // });

//               // Update RequestLog with PNR ID
              
//               // const searchRequest = await SearchRequest.findOne({
//               //   where: { searchRequestId: searchId },
//               //   transaction: t
//               // });
//               // if (!searchRequest) {
//               //  logInfo(`SearchRequest not found for id: ${searchId}`);
//               // }
//               // await searchRequest.update({ flightBookingIds: flightBooking.flightBookingId}, { transaction: t });                               
//               }
//               res.status(200).json({
//                 searchId:searchId,
//                 message: 'Create Reservation Update successfully',
//               }); 
//             // });                  
//           } catch (error) {
//             console.error('Transaction error:', error.message, error.stack);
//             logError('Failed to save reservation data', { error: error.message, stack: error.stack });
//             return res.status(500).json({ error: 'Failed to save reservation data', details: error.message });
//           }
//         // })(); 
//   } catch (error) {
//     console.error('❌ Error in /saveSearchRequest:', error.message);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

router.post('/retriveRecord', async (req, res) => {
  try {
    const { retriveReqData, traceId } = req.body;
    // Input validation with detailed logging
    if (!retriveReqData || !traceId) {
      const missingFields = [];
      if (!retriveReqData) missingFields.push('retriveReqData');
      if (!traceId) missingFields.push('traceId');
      logError('Missing required fields in request body', { missingFields });
      return res
        .status(400)
        .json({ error: 'Missing required fields', details: missingFields });
    }
    // console.log("Retrive Record Req locator code "+locatorCode);
    logInfo('Received reservation request', {
      traceId: traceId || 'Generated',
    });
    console.log(retriveReqData?.gdsLocatorCodes)
    const gdsLocatorCodes = retriveReqData?.gdsLocatorCodes

    // for(const locatorCode of gdsLocatorCodes){    
    const retriveRecordReqXML = `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
      <soap:Body>
        <univ:UniversalRecordRetrieveReq xmlns:univ="http://www.travelport.com/schema/universal_v52_0" 
        AuthorizedBy="UrbaneTravels" TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}">
        <com:BillingPointOfSaleInfo xmlns:com="http://www.travelport.com/schema/common_v52_0" OriginApplication="UAPI"/>
        <univ:ProviderReservationInfo ProviderLocatorCode="${locatorCode}" ProviderCode="1G"/>
        </univ:UniversalRecordRetrieveReq>
      </soap:Body>
      </soap:Envelope> `;
    // console.log(retriveRecordReqXML);
    const response = await axios.post(process.env.Endpoint, retriveRecordReqXML, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8', // changed from application/soap+xml
        // Removed SOAPAction or updated to the correct one
        SOAPAction:
          'http://www.travelport.com/service/universal_v52_0/UniversalRecordRetrieveReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
      },
      responseType: 'text',
    });
    // console.log(response.data);
    parser.parseString(response.data, (err, result) => {
        if (err) {
          logError('Failed to parse Travelport XML response', {
            error: err.message,
            response: response.data,
          });
          return res
            .status(500)
            .json({
              error: 'Failed to parse XML response from Travelport',
              details: err.message,
            });
        }

        const body = result['SOAP:Envelope']['SOAP:Body'];
        if (!body) {
          logError('No SOAP body in response', { response: result });
          return res
            .status(500)
            .json({ error: 'Invalid SOAP response: No body found' });
        }

        // console.log(body);
        const fault = body['SOAP:Fault'];
        if (fault) {
          logError('Travelport API returned a fault', {
            faultCode: fault.faultcode,
            faultString: fault.faultstring,
            details: fault.detail,
          });
          const details = body['SOAP:Fault'].detail;
          return res
            .status(400)
            .json({ error: fault.faultstring, details: fault.detail });
        }

        const UniversalRecordRetrieveRsp = body?.['universal:UniversalRecordRetrieveRsp'];

        //  console.log(UniversalRecordRetrieveRsp);

        if (!UniversalRecordRetrieveRsp) {
          logError('No Seat Map Data in response', { body });
          return res
            .status(500)
            .json({ error: 'No Seat Map data returned from Travelport' });
        }
        res.status(200).json({ UniversalRecordRetrieveRsp: UniversalRecordRetrieveRsp });
    });      
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res
      .status(status)
      .json({ error: 'Reservation creation failed', details: errorData });
  }
});

router.post('/seat-map', async (req, res) => {
  try {
    const { segments, bookingTraveler, hostTokens, traceId} = req.body;
  
    if (!bookingTraveler || !traceId) {
      const missingFields = [];
      // if (!segments) missingFields.push("segment");
      if (!bookingTraveler) missingFields.push('bookingTraveler');
      if (!traceId) missingFields.push('traceId');

      logError('Missing required fields in request body', { missingFields });
      return res
        .status(400)
        .json({ error: 'Missing required fields', details: missingFields });
    }
    logInfo('Received seat map request', { traceId });

    // console.log(bookingTraveler)

    const allTravelers = [
      ...(bookingTraveler?.adults || []).map((traveler) => ({ ...traveler, TravelerType: 'ADT' })),
      ...(bookingTraveler?.children || []).map((traveler) => ({ ...traveler, TravelerType: 'CNN' })),
      ...(bookingTraveler?.infants || []).map((traveler) => ({ ...traveler, TravelerType: 'INF' }))
    ];

      // console.log(allTravelers);

      const travelersArray = Array.isArray(allTravelers) ? allTravelers : [allTravelers];

      const travelersXml = travelersArray.map((traveler, index) => {
        return `
          <SearchTraveler xmlns="http://www.travelport.com/schema/air_v52_0" Code="${traveler.TravelerType}" Key="${generateCustomKey()}">
            <Name xmlns="http://www.travelport.com/schema/common_v52_0" 
              First="${traveler.firstName}" 
              Last="${traveler.lastName}" 
              Prefix="${traveler.title}" />
          </SearchTraveler>
        `;
      }).join('');

    // console.log(segments)

   const airSegmentsXml = Array.isArray(segments) ? segments
      .map((segment) => {
        return `<air:AirSegment
          Key="${segment?.Key || ''}"
          Group="${segment?.Group || ''}"
          Carrier="${segment?.Carrier || ''}"
          ${segment?.CabinClass ? `CabinClass="${segment?.CabinClass}"` : ''}
          FlightNumber="${segment?.FlightNumber || ''}"
          ProviderCode="1G"
          Origin="${segment?.Origin || ''}"
          Destination="${segment?.Destination || ''}"
          DepartureTime="${segment?.DepartureTime || ''}"
          ArrivalTime="${segment?.ArrivalTime || ''}"
          ClassOfService="${segment?.ClassOfService || ''}"
          ETicketability="Yes"
          Equipment="${segment?.Equipment || ''}"
          ${segment?.Status ? `Status="${segment?.Status}"` : ''}
          ${segment?.ChangeOfPlane ? `ChangeOfPlane="${segment?.ChangeOfPlane}"` : ''}
          ${segment?.GuaranteedPaymentCarrier ? `GuaranteedPaymentCarrier="${segment?.GuaranteedPaymentCarrier}"` : ''}
          ${segment?.ProviderReservationInfoRef ? `ProviderReservationInfoRef="${segment?.ProviderReservationInfoRef}"` : ''}
          ${segment?.TravelOrder ? `TravelOrder="${segment?.TravelOrder}"` : ''}
          ${segment?.ProviderSegmentOrder ? `ProviderSegmentOrder="${segment?.ProviderSegmentOrder}"` : ''}
          ${segment?.OptionalServicesIndicator ? `OptionalServicesIndicator="${segment?.OptionalServicesIndicator}"` : ''}
          ${segment?.ElStat ? `ElStat="${segment?.ElStat}"` : ''}
        ></air:AirSegment>
        `;
      })
      .join(''): '';

      console.log(hostTokens)

    // const hostTokensXML = hostTokens
    // .map((token) => {
    //   return `<com:HostToken Key="${token.Key}">${token._}</com:HostToken>
    //   `;
    // })
    // .join('');

    const hostTokensXML = (Array.isArray(hostTokens) ? hostTokens : [hostTokens])
      .map((token) => {

        return `<com:HostToken Key="${token.Key}">${token._}</com:HostToken>`;
      })
      .join('\n');

    // const airSegmentsXml = segment ? 
    // `<air:AirSegment Key="${segment?.Key || ''}" Group="${segment?.Group || ''}" Carrier="${segment?.Carrier || ''}" 
    //   CabinClass="${segment?.CabinClass || ''}" FlightNumber="${segment?.FlightNumber || ''}" 
    //   ProviderCode="1G" Origin="${segment?.Origin || ''}" Destination="${segment?.Destination || ''}" 
    //   DepartureTime="${segment?.DepartureTime || ''}" ArrivalTime="${segment?.ArrivalTime || ''}" 
    //   ClassOfService="${segment?.ClassOfService || ''}" ETicketability="Yes" Equipment="${segment?.Equipment || ''}" 
    //   Status="${segment?.Status || ''}" ChangeOfPlane="${segment?.ChangeOfPlane || ''}" 
    //   GuaranteedPaymentCarrier="${segment?.GuaranteedPaymentCarrier || ''}" ProviderReservationInfoRef="${segment?.ProviderReservationInfoRef || ''}" 
    //   TravelOrder="${segment?.TravelOrder || ''}" ProviderSegmentOrder="${segment?.ProviderSegmentOrder || ''}" 
    //   OptionalServicesIndicator="${segment?.OptionalServicesIndicator || ''}" ElStat="${segment?.ElStat || ''}">
    // </air:AirSegment>` : '';

    // const airSegmentsXml = segment ? `
    //     <air:AirSegment
    //       Key="${segment?.Key || ''}"
    //       Group="${segment?.Group || ''}"
    //       Carrier="${segment?.Carrier || ''}"
    //       ${segment?.CabinClass ? `CabinClass="${segment?.CabinClass}"` : ''}
    //       FlightNumber="${segment?.FlightNumber || ''}"
    //       ProviderCode="1G"
    //       Origin="${segment?.Origin || ''}"
    //       Destination="${segment?.Destination || ''}"
    //       DepartureTime="${segment?.DepartureTime || ''}"
    //       ArrivalTime="${segment?.ArrivalTime || ''}"
    //       ClassOfService="${segment?.ClassOfService || ''}"
    //       ETicketability="Yes"
    //       Equipment="${segment?.Equipment || ''}"
    //       ${segment?.Status ? `Status="${segment?.Status}"` : ''}
    //       ${segment?.ChangeOfPlane ? `ChangeOfPlane="${segment?.ChangeOfPlane}"` : ''}
    //       ${segment?.GuaranteedPaymentCarrier ? `GuaranteedPaymentCarrier="${segment?.GuaranteedPaymentCarrier}"` : ''}
    //       ${segment?.ProviderReservationInfoRef ? `ProviderReservationInfoRef="${segment?.ProviderReservationInfoRef}"` : ''}
    //       ${segment?.TravelOrder ? `TravelOrder="${segment?.TravelOrder}"` : ''}
    //       ${segment?.ProviderSegmentOrder ? `ProviderSegmentOrder="${segment?.ProviderSegmentOrder}"` : ''}
    //       ${segment?.OptionalServicesIndicator ? `OptionalServicesIndicator="${segment?.OptionalServicesIndicator}"` : ''}
    //       ${segment?.ElStat ? `ElStat="${segment?.ElStat}"` : ''}
    //     >
    //     </air:AirSegment>
    //   ` : '';

    // const hostTokensXML = hostTokens
    //   .map((token) => {
    //     return ` <com:HostToken Key="${token.hostTokenRef}"/>`;
    //   })
    //   .join('');
    
    const seatMapReqXML = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
              xmlns:air="http://www.travelport.com/schema/air_v52_0"
              xmlns:com="http://www.travelport.com/schema/common_v52_0">
        <soapenv:Header/>
        <soapenv:Body>
          <air:SeatMapReq TraceId="${traceId}" AuthorizedBy="user" TargetBranch="${process.env.UAPI_BRANCH_CODE}" 
                ReturnSeatPricing="true" ReturnBrandingInfo="true">
            <com:BillingPointOfSaleInfo OriginApplication="UAPI"/>           
            ${airSegmentsXml}
            ${hostTokensXML}
            ${travelersXml}
          </air:SeatMapReq>
        </soapenv:Body>
      </soapenv:Envelope>
    `;
    console.log(seatMapReqXML);

    const response = await axios.post(process.env.UAPI_URL, seatMapReqXML, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        SOAPAction: 'http://www.travelport.com/service/air_v52_0/AirSeatMapReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
      },
      responseType: 'text',
    });

    console.log(response.data);
    parser.parseString(response.data, (err, result) => {
      if (err) {
        logError('Failed to parse Travelport XML response', {
          error: err.message,
          response: response.data,
        });
        return res
          .status(500)
          .json({
            error: 'Failed to parse XML response from Travelport',
            details: err.message,
          });
      }

      const body = result['SOAP:Envelope']['SOAP:Body'];
      if (!body) {
        logError('No SOAP body in response', { response: result });
        return res
          .status(500)
          .json({ error: 'Invalid SOAP response: No body found' });
      }

      // console.log(body);
      // const fault = body['SOAP:Fault'];
      // if (fault) {
      //   logError('Travelport API returned a fault', {
      //     faultCode: fault.faultcode,
      //     faultString: fault.faultstring,
      //     details: fault.detail,
      //   });
      //   const details = body['SOAP:Fault'].detail;
      //   return res
      //     .status(400)
      //     .json({ error: fault.faultstring, details: fault.detail });
      // }

      const fault = body['SOAP:Fault'];
      if (fault) {
        const details = fault?.detail;

        // Check for "Seat Map is unavailable" inside common_v52_0:ErrorInfo
        const errorInfo = details?.['common_v52_0:ErrorInfo'];
        const description = errorInfo?.['common_v52_0:Description'];

        if (description === 'Seat Map is unavailable') {
          logError('Seat Map unavailable', {
            description,
            code: errorInfo?.['common_v52_0:Code'],
            service: errorInfo?.['common_v52_0:Service'],
            type: errorInfo?.['common_v52_0:Type'],
          });

          return res.status(400).json({
            error: description,
            details: {
              code: errorInfo?.['common_v52_0:Code'],
              service: errorInfo?.['common_v52_0:Service'],
              type: errorInfo?.['common_v52_0:Type'],
              message: description,
            },
          });
        }

        logError('Travelport API returned a fault', {
          faultCode: fault.faultcode,
          faultString: fault.faultstring,
          details: fault.detail,
        });

        return res.status(400).json({
          error: fault.faultstring,
          details: fault.detail,
        });
      }

      const SeatMapRsp = body?.['air:SeatMapRsp'];

      // console.log(SeatMapRsp);

      if (!SeatMapRsp) {
        logError('No Seat Map Data in response', { body });
        return res
          .status(500)
          .json({ error: 'No Seat Map data returned from Travelport' });
      }
      res.status(200).json({ SeatMapRsp: SeatMapRsp });
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Seat map request failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res
      .status(status)
      .json({ error: 'Seat map request failed', details: errorData });
  }
});

router.post('/merchandising-offer', async (req, res) => {
  try {
    const {
      segment,
      bookingTraveler,
      traceId,
    } = req.body;

    if (!segment || !bookingTraveler || !traceId) {
      const missingFields = [];
      if (!segment) missingFields.push('segment');
      if (!bookingTraveler) missingFields.push('bookingTraveler');
      if (!traceId) missingFields.push('traceId');

      logError('Missing required fields in request body', { missingFields });
      return res
        .status(400)
        .json({ error: 'Missing required fields', details: missingFields });
    }

    // console.log(bookingTraveler)

    logInfo('Received traceId request', { traceId });

    // const travelersArray = Array.isArray(bookingTraveler[0]?.searchTravelers) ? bookingTraveler[0]?.searchTravelers : [bookingTraveler[0]?.searchTravelers];

    // console.log(travelersArray)
    // const travelersXml = travelersArray.map((traveler) => {
    //     return `
    //       <air:SearchTraveler Code="${traveler.Code}" Key="${traveler.Key}">
    //         <com:Name First="${traveler?.['common_v52_0:Name']?.First}" Last="${traveler?.['common_v52_0:Name']?.Last}" Prefix="${traveler?.['common_v52_0:Name']?.Prefix}" />
    //       </air:SearchTraveler>
    //     `;
    //   }).join('');

    const allTravelers = [
      ...(bookingTraveler?.adults || []).map((traveler) => ({ ...traveler, TravelerType: 'ADT' })),
      ...(bookingTraveler?.children || []).map((traveler) => ({ ...traveler, TravelerType: 'CNN' })),
      ...(bookingTraveler?.infants || []).map((traveler) => ({ ...traveler, TravelerType: 'INF' }))
    ];

      // console.log(allTravelers);

      const travelersArray = Array.isArray(allTravelers) ? allTravelers : [allTravelers];

      const travelersXml = travelersArray.map((traveler, index) => {
        return `
          <SearchTraveler xmlns="http://www.travelport.com/schema/air_v52_0" Code="${traveler.TravelerType}" Key="${generateCustomKey()}">
            <Name xmlns="http://www.travelport.com/schema/common_v52_0" 
              First="${traveler.firstName}" 
              Last="${traveler.lastName}" 
              Prefix="${traveler.title}" />
          </SearchTraveler>
        `;
      }).join('');

      const attrs = [
          `Key="${segment?.Key}"`,
          `Group="${segment?.Group}"`,
          `Carrier="${segment?.Carrier}"`,
          segment?.CabinClass ? `CabinClass="${segment?.CabinClass}"` : '',
          `FlightNumber="${segment?.FlightNumber}"`,
          `ProviderCode="1G"`,
          `Origin="${segment?.Origin}"`,
          `Destination="${segment?.Destination}"`,
          `DepartureTime="${segment?.DepartureTime}"`,
          `ArrivalTime="${segment?.ArrivalTime}"`,
          `ClassOfService="${segment?.ClassOfService}"`,
          `ETicketability="Yes"`,
          `Equipment="${segment?.Equipment}"`,
          segment?.Status ? `Status="${segment?.Status}"` : '',
          segment?.ChangeOfPlane !== undefined ? `ChangeOfPlane="${segment?.ChangeOfPlane}"` : '',
          segment?.GuaranteedPaymentCarrier ? `GuaranteedPaymentCarrier="${segment?.GuaranteedPaymentCarrier}"` : '',
          segment?.ProviderReservationInfoRef ? `ProviderReservationInfoRef="${segment?.ProviderReservationInfoRef}"` : '',
          segment?.TravelOrder ? `TravelOrder="${segment?.TravelOrder}"` : '',
          segment?.ProviderSegmentOrder ? `ProviderSegmentOrder="${segment?.ProviderSegmentOrder}"` : '',
          segment?.OptionalServicesIndicator ? `OptionalServicesIndicator="${segment?.OptionalServicesIndicator}"` : '',
          segment?.ElStat ? `ElStat="${segment?.ElStat}"` : ''
        ].filter(Boolean).join(' ');

    const airSegmentXml = `<air:AirSegment ${attrs}></air:AirSegment>`;


    const merchandisingOfferReqXML = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
              xmlns:air="http://www.travelport.com/schema/air_v52_0"
              xmlns:com="http://www.travelport.com/schema/common_v52_0"
              xmlns:universal="http://www.travelport.com/schema/universal_v52_0">
        <soapenv:Header/>
        <soapenv:Body>
          <air:AirMerchandisingOfferAvailabilityReq TargetBranch="${process.env.UAPI_BRANCH_CODE}" AuthorizedBy="UrbaneTravels" TraceId="${traceId}">            
            <com:BillingPointOfSaleInfo OriginApplication="UAPI" />                   
            <air:AirSolution>     
             ${travelersXml}                   
            ${airSegmentXml}
            </air:AirSolution>
          </air:AirMerchandisingOfferAvailabilityReq>
        </soapenv:Body>
      </soapenv:Envelope>
    `;
   //${segment?.OptionalServicesIndicator}
    //  <air:AirSegment Key="${segment?.Key}" Group="${segment?.Group}" Carrier="${segment?.Carrier}" 
    //               CabinClass="${segment?.CabinClass}" FlightNumber="${segment?.FlightNumber}" 
    //               ProviderCode="1G" Origin="${segment?.Origin}" Destination="${segment?.Destination}" 
    //               DepartureTime="${segment?.DepartureTime}" ArrivalTime="${segment?.ArrivalTime}" 
    //               ClassOfService="${segment?.ClassOfService}" ETicketability="Yes" Equipment="${segment?.Equipment}" 
    //               Status="${segment?.Status}" ChangeOfPlane="${segment?.ChangeOfPlane}" 
    //               GuaranteedPaymentCarrier="${segment?.GuaranteedPaymentCarrier}" ProviderReservationInfoRef="${segment?.ProviderReservationInfoRef}" 
    //               TravelOrder="${segment?.TravelOrder}" ProviderSegmentOrder="${segment?.ProviderSegmentOrder}" 
    //               OptionalServicesIndicator="true" ElStat="${segment?.ElStat}">
    //           </air:AirSegment>


    console.log(merchandisingOfferReqXML);

    const response = await axios.post(process.env.UAPI_URL, merchandisingOfferReqXML, {
      headers: {
        'Content-Type': 'application/soap+xml;charset=UTF-8',
        SOAPAction:
          'http://www.travelport.com/service/air_v52_0/AirMerchandisingOfferReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
      },
      responseType: 'text',
    });
    console.log(response.data);
    parser.parseString(response.data, (err, result) => {
      if (err) {
        logError('Failed to parse Travelport XML response', {
          error: err.message,
          response: response.data,
        });
        return res
          .status(500)
          .json({
            error: 'Failed to parse XML response from Travelport',
            details: err.message,
          });
      }

      const body = result['SOAP:Envelope']['SOAP:Body'];
      if (!body) {
        logError('No SOAP body in response', { response: result });
        return res
          .status(500)
          .json({ error: 'Invalid SOAP response: No body found' });
      }

      // console.log(body);
      const fault = body['SOAP:Fault'];
      if (fault) {
        logError('Travelport API returned a fault', {
          faultCode: fault.faultcode,
          faultString: fault.faultstring,
          details: fault.detail,
        });
        const details = body['SOAP:Fault'].detail;
        return res
          .status(400)
          .json({ error: fault.faultstring, details: fault.detail });
      }

      const airMerchandisingOfferAvailabilityRsp =
        body?.['air:AirMerchandisingOfferAvailabilityRsp'];

      // console.log(airMerchandisingOfferAvailabilityRsp);

      if (!airMerchandisingOfferAvailabilityRsp) {
        logError('No airMerchandisingOfferAvailabilityRsp Data in response', {
          body,
        });
        return res
          .status(500)
          .json({
            error:
              'No airMerchandisingOfferAvailabilityRsp data returned from Travelport',
          });
      }
      res
        .status(200)
        .json({
          airMerchandisingOfferAvailabilityRsp:
            airMerchandisingOfferAvailabilityRsp,
        });
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res
      .status(status)
      .json({ error: 'Reservation creation failed', details: errorData });
  }
});

router.post('/merchandising-fullfillment', async (req, res) => {
  try {
    const {universalLocatorCode,carrierLocatorCode, carrierCode, providerLocatorCode, segment, bookingTraveler,
      optionalServices, traceId, selectedSeats} = req.body;

    // Input validation with detailed logging
    const missingFields = [];
    // if (!universalLocatorCode) missingFields.push('universalLocatorCode');
    if (!traceId) missingFields.push('traceId');
    if (missingFields.length > 0) {
      logError('Missing required fields in request body', { missingFields });
      return res.status(400).json({
        error: 'Missing required fields',
        details: missingFields,
      });
    }
    // console.log("Retrive Record Req "+locatorCode);
    logInfo('Received reservation request', {
      traceId: traceId || 'Generated',
    });

      const travelersArray = Array.isArray(bookingTraveler) ? bookingTraveler : [bookingTraveler];

      const travelersXml = travelersArray.map((traveler) => {
        return `
          <SearchTraveler xmlns="http://www.travelport.com/schema/air_v52_0" Code="${traveler.TravelerType}" Key="${traveler.Key}">
            <Name xmlns="http://www.travelport.com/schema/common_v52_0" 
              First="${traveler?.['common_v52_0:BookingTravelerName']?.First}" 
              Last="${traveler?.['common_v52_0:BookingTravelerName']?.Last}" 
              Prefix="${traveler?.['common_v52_0:BookingTravelerName']?.Prefix}" />
          </SearchTraveler>
        `;
      }).join('');   
          
      // let seatIndex = 0;
      const optionalServicesXML = optionalServices.map((optionalService) => {

          const getPrice = (value) => (value ? value : 'INR0.00'); // Default to INR0.00 if undefined
          const SSRCode = optionalService?.SSRCode?.trim() || 'SEAT';
          if (optionalService?.ServiceStatus === 'Cancelled') {
            return null; // Skip cancelled services
          }
          let bookingTravelerRef = null;
          let bookingTravelerType = null;
          let seatNumber = null;
          // if(optionalService?.Type === "PreReservedSeatAssignment"){
          //   // bookingTravelerRef =  || optionalService?.BookingTravelerRef || travelersArray[seatIndex]?.Key; // fallback to first traveler if no specific ref
          //   bookingTravelerType = optionalService?.['common_v52_0:ServiceData']?.TravelerType || travelersArray[seatIndex]?.TravelerType; 
          //   seatIndex++;
          // }
          travelersArray.map((traveler) =>{
              if(optionalService?.['common_v52_0:ServiceData']?.BookingTravelerRefDetails?.['common_v52_0:Name'].First == traveler?.['common_v52_0:BookingTravelerName']?.First){
                bookingTravelerRef = traveler.Key
              }            
          })

        selectedSeats.map((seats)=>{
          if(optionalService?.['common_v52_0:ServiceData']?.BookingTravelerRef == seats.optionalService?.['common_v52_0:ServiceData'].BookingTravelerRef){
            seatNumber = seats.seatNumber
          }
        })
        // Get the traveler key if present in the optionalService
        // const bookingTravelerType = optionalService?.['common_v52_0:ServiceData']?.TravelerType || travelersArray[0]?.TravelerType; // fallback to first traveler if no specific ref
        return `
          <air:OptionalService Type="${optionalService.Type}" TotalPrice="${getPrice(optionalService.TotalPrice)}" SupplierCode="${optionalService.SupplierCode}"
            CreateDate="${optionalService.CreateDate}" ServiceStatus="Offered" SequenceNumber="${optionalService.SequenceNumber}" ServiceSubCode="${optionalService.ServiceSubCode}"         
            IssuanceReason="${optionalService.IssuanceReason}" Key="${optionalService.Key}" AssessIndicator="MileageOrCurrency" ${optionalService?.Type === "Baggage" ? `TotalWeight="${optionalService.TotalWeight}" SSRCode="ASVC"` : `SSRCode="${SSRCode}"`}  
            InclusiveOfTax="${optionalService.InclusiveOfTax}" InterlineSettlementAllowed="${optionalService.InterlineSettlementAllowed}"
            GeographySpecification="${optionalService.GeographySpecification}" Source="${optionalService.Source}" ViewableOnly="${optionalService.ViewableOnly}"
            ProviderCode="1G" Quantity="${optionalService.Quantity}" BasePrice="${getPrice(optionalService.BasePrice)}" ApproximateTotalPrice="${getPrice(optionalService.TotalPrice)}"
            ApproximateBasePrice="${getPrice(optionalService.BasePrice)}" Taxes="${getPrice(optionalService.Taxes)}" IsRepriceRequired="${optionalService.IsRepriceRequired}">            
            <com:ServiceData BookingTravelerRef="${bookingTravelerRef}" AirSegmentRef="${optionalService?.['common_v52_0:ServiceData']?.AirSegmentRef}"
              TravelerType="${optionalService?.['common_v52_0:ServiceData']?.BookingTravelerRefDetails?.Code}" ${optionalService?.Type === "PreReservedSeatAssignment" ? `Data="${seatNumber}"` : ``} />            
            <com:ServiceInfo>
              <com:Description>${optionalService?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description']}</com:Description>
              ${optionalService.Type === "Pets" ? `<com:FreeText>1 DOG, 20KG, KENNEL SIZE 50X40X30CM</com:FreeText>` : ''}              
            </com:ServiceInfo>
            ${optionalService?.Type === "PreReservedSeatAssignment" ? 
              `<com:Remark>${optionalService.SupplierCode} ${segment?.FlightNumber} - ${getPrice(optionalService.TotalPrice)} PER PASSENGER ${optionalService?.['air:BrandingInfo']?.CommercialName}</com:Remark>` : ''}              
            ${optionalService?.['air:TaxInfo'] ? `<air:TaxInfo Category="${optionalService['air:TaxInfo']?.Category}" Amount="${getPrice(optionalService['air:TaxInfo']?.Amount)}" Key="${optionalService?.['air:TaxInfo']?.Key}" />` : ''}            
            <air:EMD FulfillmentType="${optionalService?.['air:EMD']?.FulfillmentType}" AssociatedItem="${optionalService?.['air:EMD']?.AssociatedItem}" RefundReissueIndicator="${optionalService?.['air:EMD']?.RefundReissueIndicator}"
              Commissionable="${optionalService?.['air:EMD']?.Commissionable}" Booking="${optionalService?.['air:EMD']?.Booking}" FulfillmentTypeDescription="${optionalService?.['air:EMD']?.FulfillmentTypeDescription}" />            
            <air:AdditionalInfo Category="S7" />
            <air:FeeApplication Code="${optionalService?.['air:FeeApplication']?.Code}">${optionalService?.['air:FeeApplication']?._}</air:FeeApplication>              
          </air:OptionalService>`;
      })
      .filter(Boolean)
      .join('\n');

      // <air:BrandingInfo Key="${optionalService?.['air:BrandingInfo']?.Key}" CommercialName="${optionalService?.['air:BrandingInfo']?.CommercialName}">
      //         <air:Title Type="${optionalService?.['air:BrandingInfo']?.['air:Title']?.Type}" LanguageCode="${optionalService?.['air:BrandingInfo']?.['air:Title']?.LanguageCode}">${optionalService?.['air:BrandingInfo']?.['air:Title']?._}</air:Title>
      //         <air:AirSegmentRef Key="${segment?.Key}" />
      //       </air:BrandingInfo>

      const merchandisingReqXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
      <soapenv:Body>
        <univ:AirMerchandisingFulfillmentReq xmlns:air="http://www.travelport.com/schema/air_v52_0" 
        xmlns:com="http://www.travelport.com/schema/common_v52_0" 
        xmlns:univ="http://www.travelport.com/schema/universal_v52_0" TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}">
        <com:BillingPointOfSaleInfo OriginApplication="UAPI"/>
        <air:HostReservation Carrier="${carrierCode}" CarrierLocatorCode="${carrierLocatorCode}" ProviderCode="1G" 
        ProviderLocatorCode="${providerLocatorCode}" UniversalLocatorCode="${universalLocatorCode}"/>
        <air:AirSolution xmlns='http://www.travelport.com/schema/air_v52_0' >        
          ${travelersXml}
          <air:AirSegment Key="${segment?.Key}" Group="${segment?.Group}" Carrier="${segment?.Carrier}" CabinClass="${segment?.CabinClass}" 
          FlightNumber="${segment?.FlightNumber}" ProviderCode="1G" Origin="${segment?.Origin}" Destination="${segment?.Destination}" 
          DepartureTime="${segment?.DepartureTime}" ArrivalTime="${segment?.ArrivalTime}" ClassOfService="${segment?.ClassOfService}" 
          ETicketability="${segment?.ETicketability}" Equipment="${segment?.Equipment}" Status="${segment?.Status}" 
          ChangeOfPlane="${segment?.ChangeOfPlane}" GuaranteedPaymentCarrier="${segment?.GuaranteedPaymentCarrier}" 
          ProviderReservationInfoRef="${segment?.ProviderReservationInfoRef}" TravelOrder="${segment?.TravelOrder}" 
          ProviderSegmentOrder="${segment?.ProviderSegmentOrder}" OptionalServicesIndicator="${segment?.OptionalServicesIndicator}" 
          ElStat="${segment?.ElStat}">
          </air:AirSegment>
        </air:AirSolution>
          <air:OptionalServices>
            <air:OptionalServicesTotal CurrencyType="INR"/>
            ${optionalServicesXML}
          </air:OptionalServices>
        </univ:AirMerchandisingFulfillmentReq>
      </soapenv:Body>
      </soapenv:Envelope>`;

    // console.log(merchandisingReqXML);
    const response = await axios.post(process.env.UAPI_URL, merchandisingReqXML, {
      headers: {
        'Content-Type': 'application/soap+xml;charset=UTF-8',
        SOAPAction:
          'http://www.travelport.com/service/air_v52_0/AirMerchandisingFulfillmentReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
      },
      responseType: 'text',
    });

    // console.log(response.data);
    parser.parseString(response.data, (err, result) => {
      if (err) {
        logError('Failed to parse Travelport XML response', {
          error: err.message,
          response: response.data,
        });
        return res
          .status(500)
          .json({
            error: 'Failed to parse XML response from Travelport',
            details: err.message,
          });
      }

      const body = result['SOAP:Envelope']['SOAP:Body'];
      if (!body) {
        logError('No SOAP body in response', { response: result });
        return res
          .status(500)
          .json({ error: 'Invalid SOAP response: No body found' });
      }

      // console.log(body);
      const fault = body['SOAP:Fault'];
      if (fault) {
        logError('Travelport API returned a fault', {
          faultCode: fault.faultcode,
          faultString: fault.faultstring,
          details: fault.detail,
        });
        const details = body['SOAP:Fault'].detail;
        return res
          .status(400)
          .json({ error: fault.faultstring, details: fault.detail });
      }

      const AirMerchandisingFulfillmentRsp =
        body?.['universal:AirMerchandisingFulfillmentRsp'];

      // console.log(AirMerchandisingFulfillmentRsp);

      if (!AirMerchandisingFulfillmentRsp) {
        logError('No AirMerchandisingFulfillmentRsp Data in response', {
          body,
        });
        return res
          .status(500)
          .json({
            error:
              'No AirMerchandisingFulfillmentRsp data returned from Travelport',
          });
      }
      res
        .status(200)
        .json({
          AirMerchandisingFulfillmentRsp: AirMerchandisingFulfillmentRsp,
        });
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res
      .status(status)
      .json({ error: 'Reservation creation failed', details: errorData });
  }
});

router.post('/air-ticketing', async (req, res) => {
  try {
    const {
      locatorCode,
      traceId,
    } = req.body;

    // Input validation with detailed logging
    if (!locatorCode || !traceId) {
      const missingFields = [];
      if (!locatorCode) missingFields.push('locatorCode');
      if (!traceId) missingFields.push('traceId');
      logError('Missing required fields in request body', { missingFields });
      return res
        .status(400)
        .json({ error: 'Missing required fields', details: missingFields });
    }
    // console.log("Retrive Record Req "+locatorCode);
    logInfo('Received reservation request', {
      traceId: traceId || 'Generated',
    });

    const ticketingReqXML = `<soap:Envelope xmlns:xsd="http://www.w3.org/2001/XMLSchema" 
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
    xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
    <soap:Body>
      <AirTicketingReq TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" AuthorizedBy="UrbaneTravels" 
      ReturnInfoOnFail="true" BulkTicket="false" 
      xmlns="http://www.travelport.com/schema/air_v52_0">
      <BillingPointOfSaleInfo OriginApplication="UAPI" xmlns="http://www.travelport.com/schema/common_v52_0"/>
      <AirReservationLocatorCode>${locatorCode}</AirReservationLocatorCode>       
      </AirTicketingReq>
    </soap:Body>
    </soap:Envelope>`;

    console.log(ticketingReqXML); //<AirPricingInfoRef Key="${airPricingSolutionRef}"/>

    const response = await axios.post(process.env.UAPI_URL, ticketingReqXML, {
      headers: {
        'Content-Type': 'application/soap+xml;charset=UTF-8',
        SOAPAction: 'http://www.travelport.com/service/air_v52_0/AirTicketingReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
      },
      responseType: 'text',
    });

    console.log(response.data);
    parser.parseString(response.data, (err, result) => {
      if (err) {
        logError('Failed to parse Travelport XML response', {
          error: err.message,
          response: response.data,
        });
        return res
          .status(500)
          .json({
            error: 'Failed to parse XML response from Travelport',
            details: err.message,
          });
      }

      const body = result['SOAP:Envelope']['SOAP:Body'];
      if (!body) {
        logError('No SOAP body in response', { response: result });
        return res
          .status(500)
          .json({ error: 'Invalid SOAP response: No body found' });
      }

      // console.log(body);
      const fault = body['SOAP:Fault'];
      if (fault) {
        logError('Travelport API returned a fault', {
          faultCode: fault.faultcode,
          faultString: fault.faultstring,
          details: fault.detail,
        });
        const details = body['SOAP:Fault'].detail;
        return res
          .status(400)
          .json({ error: fault.faultstring, details: fault.detail });
      }

      const AirTicketingRsp = body?.['air:AirTicketingRsp'];

      const TicketFailureInfo = AirTicketingRsp?.['air:TicketFailureInfo']

      // console.log(AirTicketingRsp);
      if (!AirTicketingRsp) {
        logError('No AirTicketingRsp Data in response', { body });
        return res
          .status(500)
          .json({
            error:
              'No AirTicketingRsp data returned from Travelport',
          });
      }else if(TicketFailureInfo){
         logError('TicketFailureInfo Data in response', { body });
        return res
          .status(500)
          .json({
            error:
              'TicketFailureInfo data returned from Travelport',
          });
      }
      res.status(200).json({ AirTicketingRsp: AirTicketingRsp });
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res
      .status(status)
      .json({ error: 'Reservation creation failed', details: errorData });
  }
});

router.post('/emd-issuance', async (req, res) => {
  try {
    const {
      universalLocatorCode,
      providerLocatorCode,
      SupplierCode,
      traceId,
      ticketNumber,
      segments,
      FormOfPayment,
      optionalServices = [],
    } = req.body;

    logInfo('Received grouped EMD issuance request', {
      traceId: traceId || 'Generated',
    });

    if (!optionalServices.length) {
      return res.status(400).json({ error: 'No optional services provided' });
    }

    // Get RFIC based on first optional service (assume same RFIC for all)
    const type = optionalServices[0]?.Type || '';
    let rfic = '';

    switch (type) {
      case 'PreReservedSeatAssignment':
        rfic = '';
        break;
      case 'Baggage':
      case 'PetInCabin':
        rfic = 'C';
        break;
      case 'TravelService':
      case 'MealOrBeverage':
      case 'PriorityBoarding':
      case 'WiFi':
        rfic = 'E';
        break;
      case 'Merchandise':
        rfic = 'M';
        break;
      case 'GroundTransport':
      case 'Lounge':
        rfic = 'G';
        break;
      case 'DocumentHandling':
      case 'UnaccompaniedMinor':
        rfic = '0';
        break;
      default:
        rfic = 'E';
    }

    // Create EMD XML Request
    const emdIssuanceReqXML = `<soap:Envelope 
      xmlns:xsd="http://www.w3.org/2001/XMLSchema" 
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
      xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
      xmlns:air="http://www.travelport.com/schema/air_v52_0" 
      xmlns:com="http://www.travelport.com/schema/common_v52_0">
        <soap:Body>
          <air:EMDIssuanceReq AuthorizedBy="UrbaneTravels" ShowDetails="true" TargetBranch="${process.env.UAPI_BRANCH_CODE}" 
          TraceId="${traceId}" UniversalRecordLocatorCode="${universalLocatorCode}">
            <com:BillingPointOfSaleInfo OriginApplication="UAPI" /> 
            <com:ProviderReservationDetail ProviderCode="1G" ProviderLocatorCode="${providerLocatorCode}" /> 
            <com:TicketNumber>${ticketNumber}</com:TicketNumber> 
            <air:IssuanceModifiers>
              <com:FormOfPayment Type="Credit">
                <com:CreditCard 
                  Type="${FormOfPayment?.['common_v52_0:CreditCard']?.Type}" 
                  Number="4111111111111111" 
                  ExpDate="${FormOfPayment?.['common_v52_0:CreditCard']?.ExpDate}" 
                  CVV="123" />
              </com:FormOfPayment>
            </air:IssuanceModifiers>
            <air:SelectionModifiers SupplierCode="${SupplierCode}" RFIC="${rfic}">
              ${segments.map(seg => `<air:AirSegmentRef Key="${seg.Key}" />`).join('')}
            </air:SelectionModifiers>
          </air:EMDIssuanceReq>
        </soap:Body>
      </soap:Envelope>`;

    console.log(emdIssuanceReqXML);

    // Send request to Travelport
    const response = await axios.post(process.env.UAPI_URL, emdIssuanceReqXML, {
      headers: {
        'Content-Type': 'application/soap+xml;charset=UTF-8',
        SOAPAction: 'http://www.travelport.com/service/air_v52_0/EMDIssuanceReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
      },
      responseType: 'text',
    });

    console.log(response.data)

    // Parse XML response
    parser.parseString(response.data, (err, result) => {
      if (err) {
        logError('Failed to parse Travelport XML response', {
          error: err.message,
          response: response.data,
        });
        return res.status(500).json({
          error: 'Failed to parse XML response from Travelport',
          details: err.message,
        });
      }

      const body = result['SOAP:Envelope']?.['SOAP:Body'];
      const fault = body?.['SOAP:Fault'];

      if (fault) {
        logError('Travelport API returned a fault', {
          faultCode: fault.faultcode,
          faultString: fault.faultstring,
          details: fault.detail,
        });
        return res.status(400).json({
          error: fault.faultstring,
          details: fault.detail,
        });
      }

      const EMDIssuanceRsp = body?.['air:EMDIssuanceRsp'];
      if (!EMDIssuanceRsp) {
        logError('No EMDIssuanceRsp Data in response', { body });
        return res.status(500).json({
          error: 'No EMDIssuanceRsp data returned from Travelport',
        });
      }

      res.status(200).json({ EMDIssuanceRsp });
    });

  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('EMD Issuance failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res.status(status).json({
      error: 'EMD Issuance failed',
      details: errorData,
    });
  }
});

router.post('/retrive-recordReq', async (req, res) => {
  try {
    const { locatorCode, traceId } = req.body;

    // Input validation with detailed logging
    if (!locatorCode || !traceId) {
      const missingFields = [];
      if (!locatorCode) missingFields.push('locatorCode');
      if (!traceId) missingFields.push('traceId');
      logError('Missing required fields in request body', { missingFields });
      return res
        .status(400)
        .json({ error: 'Missing required fields', details: missingFields });
    }
    // console.log("Retrive Record Req locator code "+locatorCode);
    logInfo('Received reservation request', {
      traceId: traceId || 'Generated',
    });

    const retriveRecordReqXML = `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
      <soap:Body>
        <univ:UniversalRecordRetrieveReq xmlns:univ="http://www.travelport.com/schema/universal_v52_0" 
        AuthorizedBy="UrbaneTravels" TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}">
        <com:BillingPointOfSaleInfo xmlns:com="http://www.travelport.com/schema/common_v52_0" OriginApplication="UAPI"/>
        <univ:ProviderReservationInfo ProviderLocatorCode="${locatorCode}" ProviderCode="1G"/>
        </univ:UniversalRecordRetrieveReq>
      </soap:Body>
      </soap:Envelope> `;

    // console.log(retriveRecordReqXML);
    const response = await axios.post(process.env.Endpoint, retriveRecordReqXML, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8', // changed from application/soap+xml
        // Removed SOAPAction or updated to the correct one
        SOAPAction:
          'http://www.travelport.com/service/universal_v52_0/UniversalRecordRetrieveReq',
        Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
      },
      responseType: 'text',
    });

    // console.log(response.data);
    parser.parseString(response.data, (err, result) => {
      if (err) {
        logError('Failed to parse Travelport XML response', {
          error: err.message,
          response: response.data,
        });
        return res
          .status(500)
          .json({
            error: 'Failed to parse XML response from Travelport',
            details: err.message,
          });
      }

      const body = result['SOAP:Envelope']['SOAP:Body'];
      if (!body) {
        logError('No SOAP body in response', { response: result });
        return res
          .status(500)
          .json({ error: 'Invalid SOAP response: No body found' });
      }

      // console.log(body);
      const fault = body['SOAP:Fault'];
      if (fault) {
        logError('Travelport API returned a fault', {
          faultCode: fault.faultcode,
          faultString: fault.faultstring,
          details: fault.detail,
        });
        const details = body['SOAP:Fault'].detail;
        return res
          .status(400)
          .json({ error: fault.faultstring, details: fault.detail });
      }

      const UniversalRecordRetrieveRsp =
        body?.['universal:UniversalRecordRetrieveRsp'];

      //  console.log(UniversalRecordRetrieveRsp);

      if (!UniversalRecordRetrieveRsp) {
        logError('No Seat Map Data in response', { body });
        return res
          .status(500)
          .json({ error: 'No Seat Map data returned from Travelport' });
      }
      res
        .status(200)
        .json({ UniversalRecordRetrieveRsp: UniversalRecordRetrieveRsp });
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res
      .status(status)
      .json({ error: 'Reservation creation failed', details: errorData });
  }
});

router.post('/cancel-ticket', async (req, res) => {
  try {
    const {
      universalLocatorCode,
      traceId,
    } = req.body;

    // Input validation with detailed logging
    if (!universalLocatorCode) {
      const missingFields = [];
      if (!universalLocatorCode) missingFields.push('locatorCode'); 
       if (!traceId) missingFields.push('traceId');
      logError('Missing required fields in request body', { missingFields });
      return res.status(400).json({ error: 'Missing required fields', details: missingFields });
    }
    const cancelTicketingReqXML = `
          <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:univ="http://www.travelport.com/schema/universal_v52_0"
                  xmlns:com="http://www.travelport.com/schema/common_v52_0">
            <soapenv:Header/>
            <soapenv:Body>
              <univ:UniversalRecordCancelReq 
                  UniversalRecordLocatorCode="${universalLocatorCode}" 
                  Version="2" 
                  TraceId="${traceId}" 
                  TargetBranch="${process.env.UAPI_BRANCH_CODE}">
                <com:BillingPointOfSaleInfo OriginApplication="UAPI" />
              </univ:UniversalRecordCancelReq>
            </soapenv:Body>
          </soapenv:Envelope>`;


    console.log(cancelTicketingReqXML); //<AirPricingInfoRef Key="${airPricingSolutionRef}"/>

    const UAPI_URL = 'https://apac.universal-api.pp.travelport.com/B2BGateway/connect/uAPI/UniversalRecordService';

    const response = await axios.post(UAPI_URL, cancelTicketingReqXML, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'SOAPAction': 'http://www.travelport.com/service/universal_v52_0/UniversalRecordCancelReq',
        'Authorization': `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`
      },
      responseType: 'text',
    });

    console.log(response.data);
    parser.parseString(response.data, (err, result) => {
      if (err) {
        logError('Failed to parse Travelport XML response', {
          error: err.message,
          response: response.data,
        });
        return res
          .status(500)
          .json({
            error: 'Failed to parse XML response from Travelport',
            details: err.message,
          });
      }

      const body = result['SOAP:Envelope']['SOAP:Body'];
      if (!body) {
        logError('No SOAP body in response', { response: result });
        return res
          .status(500)
          .json({ error: 'Invalid SOAP response: No body found' });
      }

      // console.log(body);
      const fault = body['SOAP:Fault'];
      if (fault) {
        logError('Travelport API returned a fault', {
          faultCode: fault.faultcode,
          faultString: fault.faultstring,
          details: fault.detail,
        });
        const details = body['SOAP:Fault'].detail;
        return res
          .status(400)
          .json({ error: fault.faultstring, details: fault.detail });
      }

      const UniversalRecordCancelRsp = body?.['universal:UniversalRecordCancelRsp'];

      console.log(UniversalRecordCancelRsp);

      if (!UniversalRecordCancelRsp) {
        logError('No AirTicketingRsp Data in response', { body });
        return res
          .status(500)
          .json({
            error:
              'No AirTicketingRsp data returned from Travelport',
          });
      }
      res.status(200).json({ UniversalRecordCancelRsp: UniversalRecordCancelRsp });
    });
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', {
      status,
      error: errorData,
      stack: error.stack,
    });
    res
      .status(status)
      .json({ error: 'Reservation creation failed', details: errorData });
  }
});

function logInfo(message, data) {
  console.info(`[INFO] ${message}`, data);
}

function logError(message, data) {
  console.error(`[ERROR] ${message}`, data);
}

module.exports = router;