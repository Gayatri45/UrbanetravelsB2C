const { PNR, BookingTraveler, AirSegment, AirPricingInfo, Agents, RequestLog } = require('../../models/index');
const { Parser } = require('json2csv');
const nodemailer = require('nodemailer');
const { Readable } = require('stream');

// Utility function to parse JSON strings
const parseIfString = (value, fieldName, recordId) => {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch (e) {
      console.error(`Failed to parse JSON for field ${fieldName} in record ${recordId}`, { error: e.message });
      return value || (Array.isArray(value) ? [] : {});
    }
  }
  return value || (Array.isArray(value) ? [] : {});
};

// Utility function to generate CSV data
const generateCsvData = async (agentId, requestLogIds) => {
  try {
    const requestLogs = await RequestLog.findAll({
      where: { agentId, id: requestLogIds },
      include: [
        {
          model: PNR,
          required: false,
          attributes: [
            'id', 'TraceId', 'TransactionId', 'ResponseTime', 'ResponseMessage',
            'Version', 'Status', 'ActionStatus', 'ProviderReservationInfo',
            'GeneralRemark', 'AgencyInfo', 'AgencyContactInfo', 'FormOfPayment',
            'LocatorCode', 'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey', 'agentName'
          ],
          include: [
            {
              model: BookingTraveler,
              required: false,
              attributes: [
                'id', 'Key', 'TravelerType', 'BookingTravelerName', 'PhoneNumber', 'Email', 'SSR', 'Address',
                'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey'
              ],
            },
            {
              model: AirSegment,
              required: false,
              attributes: [
                'id', 'Key', 'Group', 'Carrier', 'CabinClass', 'FlightNumber', 'ProviderCode',
                'Origin', 'Destination', 'DepartureTime', 'ArrivalTime', 'TravelTime',
                'Distance', 'ClassOfService', 'ETicketability', 'Equipment', 'Status',
                'ChangeOfPlane', 'GuaranteedPaymentCarrier', 'ProviderReservationInfoRef',
                'TravelOrder', 'ProviderSegmentOrder', 'OptionalServicesIndicator',
                'AvailabilitySource', 'LinkAvailability', 'FlightDetails', 'SellMessage',
                'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey'
              ],
            },
            {
              model: AirPricingInfo,
              required: false,
              attributes: [
                'id', 'Key', 'TotalPrice', 'BasePrice', 'ApproximateTotalPrice',
                'ApproximateBasePrice', 'Taxes', 'LatestTicketingTime', 'TrueLastDateToTicket',
                'PricingMethod', 'Refundable', 'Exchangeable', 'IncludesVAT', 'ETicketability',
                'PlatingCarrier', 'ProviderCode', 'ProviderReservationInfoRef', 'AirPricingInfoGroup',
                'PricingType', 'FareCalculationInd', 'FareInfo', 'BookingInfo', 'TaxInfo',
                'FareCalc', 'PassengerType', 'BookingTravelerRef', 'ChangePenalty', 'CancelPenalty',
                'AirPricingModifiers', 'TicketingModifiersRef', 'createdAt', 'updatedAt',
                'agentId', 'agentUniqueKey'
              ],
            },
          ],
        },
      ],
      attributes: [
        'id', 'agentId', 'agentUniqueKey', 'orgName', 'origin', 'destination',
        'originCode', 'destinationCode', 'departureDate', 'returnDate', 'adults',
        'children', 'infants', 'directOnly', 'connecting', 'bookingClass',
        'multiCity', 'tripType', 'isInternationalTrip', 'createdAt', 'updatedAt'
      ],
    });

    const csvData = [];
    for (const log of requestLogs) {
      const logData = {
        RequestLogID: log.id,
        AgentID: log.agentId,
        AgentUniqueKey: log.agentUniqueKey,
        OrgName: log.orgName || 'N/A',
        TripType: log.tripType,
        Origin: log.origin || 'N/A',
        Destination: log.destination || 'N/A',
        OriginCode: log.originCode || 'N/A',
        DestinationCode: log.destinationCode || 'N/A',
        DepartureDate: log.departureDate ? new Date(log.departureDate).toISOString() : 'N/A',
        ReturnDate: log.returnDate ? new Date(log.returnDate).toISOString() : 'N/A',
        Adults: log.adults || 0,
        Children: log.children || 0,
        Infants: log.infants || 0,
        DirectOnly: log.directOnly || false,
        Connecting: log.connecting || false,
        BookingClass: log.bookingClass || 'N/A',
        MultiCity: JSON.stringify(parseIfString(log.multiCity, 'multiCity', log.id)),
        IsInternationalTrip: log.isInternationalTrip ? 'Yes' : 'No',
        RequestLogCreatedAt: new Date(log.createdAt).toISOString(),
        RequestLogUpdatedAt: new Date(log.updatedAt).toISOString(),
      };

      if (log.PNRs && log.PNRs.length > 0) {
        for (const pnr of log.PNRs) {
          const pnrData = {
            ...logData,
            PNR_ID: pnr.id,
            PNR_LocatorCode: pnr.LocatorCode,
            PNR_TraceId: pnr.TraceId || 'N/A',
            PNR_TransactionId: pnr.TransactionId || 'N/A',
            PNR_ResponseTime: pnr.ResponseTime || 'N/A',
            PNR_Status: pnr.Status || 'N/A',
            PNR_AgentName: pnr.agentName || 'N/A',
            PNR_CreatedAt: new Date(pnr.createdAt).toISOString(),
            PNR_UpdatedAt: new Date(pnr.updatedAt).toISOString(),
            PNR_ProviderReservationInfo: JSON.stringify(parseIfString(pnr.ProviderReservationInfo, 'ProviderReservationInfo', pnr.id)),
            PNR_AgencyInfo: JSON.stringify(parseIfString(pnr.AgencyInfo, 'AgencyInfo', pnr.id)),
            PNR_FormOfPayment: JSON.stringify(parseIfString(pnr.FormOfPayment, 'FormOfPayment', pnr.id)),
          };

          if (pnr.BookingTravelers && pnr.BookingTravelers.length > 0) {
            for (const traveler of pnr.BookingTravelers) {
              const travelerName = parseIfString(traveler.BookingTravelerName, 'BookingTravelerName', traveler.id);
              const travelerAddress = parseIfString(traveler.Address, 'Address', traveler.id);
              const csvRow = {
                ...pnrData,
                Traveler_ID: traveler.id,
                Traveler_Type: traveler.TravelerType || 'N/A',
                Traveler_Name: `${travelerName.Prefix || ''} ${travelerName.First || ''} ${travelerName.Last || ''}`,
                Traveler_Email: traveler.Email?.EmailID || (Array.isArray(traveler.Email) ? traveler.Email[0]?.EmailID : 'N/A'),
                Traveler_Phone: traveler.PhoneNumber?.Number || (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber[0]?.Number : 'N/A'),
                Traveler_Address: travelerAddress['common_v52_0:AddressName'] ? 
                  `${travelerAddress['common_v52_0:AddressName']}, ${travelerAddress['common_v52_0:Street']}, ${travelerAddress['common_v52_0:City']}, ${travelerAddress['common_v52_0:State']}, ${travelerAddress['common_v52_0:PostalCode']}, ${travelerAddress['common_v52_0:Country']}` : 'N/A',
                Traveler_SSR: JSON.stringify(parseIfString(traveler.SSR, 'SSR', traveler.id)),
                Traveler_CreatedAt: new Date(traveler.createdAt).toISOString(),
                Traveler_UpdatedAt: new Date(traveler.updatedAt).toISOString(),
              };

              if (pnr.AirSegments && pnr.AirSegments.length > 0) {
                for (const segment of pnr.AirSegments) {
                  const flightDetails = parseIfString(segment.FlightDetails, 'FlightDetails', segment.id);
                  const segmentRow = {
                    ...csvRow,
                    AirSegment_ID: segment.id,
                    AirSegment_Carrier: segment.Carrier || 'N/A',
                    AirSegment_FlightNumber: segment.FlightNumber || 'N/A',
                    AirSegment_Origin: segment.Origin || 'N/A',
                    AirSegment_Destination: segment.Destination || 'N/A',
                    AirSegment_DepartureTime: new Date(segment.DepartureTime).toISOString(),
                    AirSegment_ArrivalTime: new Date(segment.ArrivalTime).toISOString(),
                    AirSegment_CabinClass: segment.CabinClass || 'N/A',
                    AirSegment_Equipment: segment.Equipment || 'N/A',
                    AirSegment_Status: segment.Status || 'N/A',
                    AirSegment_FlightDetails: JSON.stringify(flightDetails),
                    AirSegment_CreatedAt: new Date(segment.createdAt).toISOString(),
                    AirSegment_UpdatedAt: new Date(segment.updatedAt).toISOString(),
                  };

                  if (pnr.AirPricingInfos && pnr.AirPricingInfos.length > 0) {
                    for (const pricing of pnr.AirPricingInfos) {
                      const fareInfo = parseIfString(pricing.FareInfo, 'FareInfo', pricing.id);
                      csvData.push({
                        ...segmentRow,
                        AirPricingInfo_ID: pricing.id,
                        AirPricingInfo_TotalPrice: pricing.TotalPrice || 'N/A',
                        AirPricingInfo_BasePrice: pricing.BasePrice || 'N/A',
                        AirPricingInfo_Taxes: pricing.Taxes || 'N/A',
                        AirPricingInfo_Refundable: pricing.Refundable || 'N/A',
                        AirPricingInfo_LatestTicketingTime: new Date(pricing.LatestTicketingTime).toISOString() || 'N/A',
                        AirPricingInfo_FareInfo: JSON.stringify(fareInfo),
                        AirPricingInfo_TaxInfo: JSON.stringify(parseIfString(pricing.TaxInfo, 'TaxInfo', pricing.id)),
                        AirPricingInfo_CreatedAt: new Date(pricing.createdAt).toISOString(),
                        AirPricingInfo_UpdatedAt: new Date(pricing.updatedAt).toISOString(),
                      });
                    }
                  } else {
                    csvData.push(segmentRow);
                  }
                }
              } else {
                csvData.push(csvRow);
              }
            }
          } else {
            csvData.push(pnrData);
          }
        }
      } else {
        csvData.push(logData);
      }
    }

    const fields = [
      'RequestLogID', 'AgentID', 'AgentUniqueKey', 'OrgName', 'TripType', 'Origin', 'Destination', 
      'OriginCode', 'DestinationCode', 'DepartureDate', 'ReturnDate', 'Adults', 'Children', 'Infants', 
      'DirectOnly', 'Connecting', 'BookingClass', 'MultiCity', 'IsInternationalTrip', 
      'RequestLogCreatedAt', 'RequestLogUpdatedAt',
      'PNR_ID', 'PNR_LocatorCode', 'PNR_TraceId', 'PNR_TransactionId', 'PNR_ResponseTime', 
      'PNR_Status', 'PNR_AgentName', 'PNR_CreatedAt', 'PNR_UpdatedAt', 'PNR_ProviderReservationInfo', 
      'PNR_AgencyInfo', 'PNR_FormOfPayment',
      'Traveler_ID', 'Traveler_Type', 'Traveler_Name', 'Traveler_Email', 'Traveler_Phone', 
      'Traveler_Address', 'Traveler_SSR', 'Traveler_CreatedAt', 'Traveler_UpdatedAt',
      'AirSegment_ID', 'AirSegment_Carrier', 'AirSegment_FlightNumber', 'AirSegment_Origin', 
      'AirSegment_Destination', 'AirSegment_DepartureTime', 'AirSegment_ArrivalTime', 
      'AirSegment_CabinClass', 'AirSegment_Equipment', 'AirSegment_Status', 'AirSegment_FlightDetails', 
      'AirSegment_CreatedAt', 'AirSegment_UpdatedAt',
      'AirPricingInfo_ID', 'AirPricingInfo_TotalPrice', 'AirPricingInfo_BasePrice', 
      'AirPricingInfo_Taxes', 'AirPricingInfo_Refundable', 'AirPricingInfo_LatestTicketingTime', 
      'AirPricingInfo_FareInfo', 'AirPricingInfo_TaxInfo', 'AirPricingInfo_CreatedAt', 
      'AirPricingInfo_UpdatedAt'
    ];

    const csvParser = new Parser({ fields });
    return csvParser.parse(csvData);
  } catch (error) {
    console.error('Error generating CSV data:', { error: error.message, stack: error.stack });
    throw error;
  }
};

// Route to download CSV
const downloadCsv = async (req, res) => {
  try {
    const { agentId } = req.params;
    const { requestLogIds } = req.body;

    if (!agentId || !requestLogIds || !Array.isArray(requestLogIds) || requestLogIds.length === 0) {
      return res.status(400).json({ error: 'Agent ID and requestLogIds are required' });
    }

    const agent = await Agents.findOne({ where: { id: agentId } });
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const csv = await generateCsvData(agentId, requestLogIds);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="bookings_${agentId}_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Error downloading CSV:', { error: error.message, stack: error.stack, agentId: req.params.agentId });
    res.status(500).json({ error: 'Failed to generate CSV', details: error.message });
  }
};

// Route to send CSV via email
const sendCsvEmail = async (req, res) => {
  try {
    const { agentId } = req.params;
    const { requestLogIds, email } = req.body;

    if (!agentId || !requestLogIds || !Array.isArray(requestLogIds) || requestLogIds.length === 0 || !email) {
      return res.status(400).json({ error: 'Agent ID, requestLogIds, and email are required' });
    }

    const agent = await Agents.findOne({ where: { id: agentId } });
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const csv = await generateCsvData(agentId, requestLogIds);
    const csvBuffer = Buffer.from(csv);

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Booking Data CSV for Agent ${agentId}`,
      text: `Attached is the CSV file containing booking data for the selected request logs.`,
      attachments: [
        {
          filename: `bookings_${agentId}_${Date.now()}.csv`,
          content: csvBuffer,
          contentType: 'text/csv',
        },
      ],
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'CSV sent successfully to ' + email });
  } catch (error) {
    console.error('Error sending CSV email:', { error: error.message, stack: error.stack, agentId: req.params.agentId });
    res.status(500).json({ error: 'Failed to send CSV email', details: error.message });
  }
};

module.exports = { downloadCsv, sendCsvEmail };