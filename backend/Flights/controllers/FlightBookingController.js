
const { BookingTraveler, AirSegment, AirPricingInfo } = require('../../models/PNRs');
const SearchRequest = require('../../models/SearchRequest');
const { PNR } = require('../../models/PNR');
const { Agents } = require('../../models/Agents');

const getAgentBookings = async (req, res) => {
  try {
    const { agentId } = req.params;

    // Input validation
    if (!agentId) {
      console.error('Agent ID missing in request', { agentId });
      return res.status(400).json({ error: 'Agent ID is required' });
    }

    // Verify agent exists
    const agent = await Agents.findOne({ where: { agentId: agentId } });
    if (!agent) {
      console.error('Agent not found', { agentId });
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Verify models are defined
    if (!SearchRequest || !PNR || !BookingTraveler || !AirSegment || !AirPricingInfo) {
      console.error('One or more models are undefined', { models: { SearchRequest, PNR, BookingTraveler, AirSegment, AirPricingInfo } });
      throw new Error('Required model(s) not defined');
    }

    // Fetch all RequestLogs for the agent with related PNR and other associated data
    const requestLogs = await SearchRequest.findAll({
      where: { agentId },
      include: [
        {
          model: PNR,
          required: false, // Left join to include RequestLogs even if no PNR is linked
          attributes: [
            'id', 'TraceId', 'TransactionId', 'ResponseTime', 'ResponseMessage',
            'Version', 'Status', 'ActionStatus', 'ProviderReservationInfo',
            'GeneralRemark', 'AgencyInfo', 'AgencyContactInfo', 'FormOfPayment',
            'LocatorCode', 'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey', 'agentName'
          ],
          include: [
            {
              model: BookingTraveler,
              required: false, // Ensure no data loss if no travelers
              attributes: [
                'id', 'Key', 'TravelerType', 'BookingTravelerName', 'PhoneNumber', 'Email', 'SSR', 'Address',
                'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey'
              ],
            },
            {
              model: AirSegment,
              required: false, // Ensure no data loss if no segments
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
              required: false, // Ensure no data loss if no pricing info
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
        'originAirport', 'destinationAirport', 'departureDate', 'returnDate', 'adults',
        'children', 'infants', 'bookingClass',
        'multiCity', 'tripType', 'isInternationalTrip', 'createdAt', 'updatedAt'
      ],
    });

    if (!requestLogs.length) {
      console.error('No request logs found for agent', { agentId });
      return res.status(200).json({ message: 'No request logs found for this agent', requestLogs: [] });
    }

    // Transform response to parse JSON string fields
    const transformedRequestLogs = requestLogs.map(requestLog => {
      const parseIfString = (value, fieldName, recordId) => {
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch (e) {
            console.error(`Failed to parse JSON for field ${fieldName} in RequestLog ${recordId}`, { error: e.message });
            return value || (Array.isArray(value) ? [] : {});
          }
        }
        return value || (Array.isArray(value) ? [] : {});
      };

      return {
        ...requestLog.dataValues,
        multiCity: parseIfString(requestLog.multiCity, 'multiCity', requestLog.id),
        PNR: requestLog.PNR && requestLog.PNR.length > 0 ? requestLog.PNR.map(pnr => ({
          ...pnr.dataValues,
          ResponseMessage: parseIfString(pnr.ResponseMessage, 'ResponseMessage', pnr.id),
          ActionStatus: parseIfString(pnr.ActionStatus, 'ActionStatus', pnr.id),
          ProviderReservationInfo: parseIfString(pnr.ProviderReservationInfo, 'ProviderReservationInfo', pnr.id),
          GeneralRemark: parseIfString(pnr.GeneralRemark, 'GeneralRemark', pnr.id),
          AgencyInfo: parseIfString(pnr.AgencyInfo, 'AgencyInfo', pnr.id),
          AgencyContactInfo: parseIfString(pnr.AgencyContactInfo, 'AgencyContactInfo', pnr.id),
          FormOfPayment: parseIfString(pnr.FormOfPayment, 'FormOfPayment', pnr.id),
          BookingTravelers: pnr.BookingTravelers.map(traveler => ({
            ...traveler.dataValues,
            BookingTravelerName: parseIfString(traveler.BookingTravelerName, 'BookingTravelerName', traveler.id),
            PhoneNumber: parseIfString(traveler.PhoneNumber, 'PhoneNumber', traveler.id),
            Email: parseIfString(traveler.Email, 'Email', traveler.id),
            SSR: parseIfString(traveler.SSR, 'SSR', traveler.id),
            Address: parseIfString(traveler.Address, 'Address', traveler.id),
          })),
          AirSegments: pnr.AirSegments.map(segment => ({
            ...segment.dataValues,
            FlightDetails: parseIfString(segment.FlightDetails, 'FlightDetails', segment.id),
            SellMessage: parseIfString(segment.SellMessage, 'SellMessage', segment.id),
          })),
          AirPricingInfos: pnr.AirPricingInfos.map(pricing => ({
            ...pricing.dataValues,
            FareInfo: parseIfString(pricing.FareInfo, 'FareInfo', pricing.id),
            BookingInfo: parseIfString(pricing.BookingInfo, 'BookingInfo', pricing.id),
            TaxInfo: parseIfString(pricing.TaxInfo, 'TaxInfo', pricing.id),
            FareCalc: parseIfString(pricing.FareCalc, 'FareCalc', pricing.id),
            PassengerType: parseIfString(pricing.PassengerType, 'PassengerType', pricing.id),
            BookingTravelerRef: parseIfString(pricing.BookingTravelerRef, 'BookingTravelerRef', pricing.id),
            ChangePenalty: parseIfString(pricing.ChangePenalty, 'ChangePenalty', pricing.id),
            CancelPenalty: parseIfString(pricing.CancelPenalty, 'CancelPenalty', pricing.id),
            AirPricingModifiers: parseIfString(pricing.AirPricingModifiers, 'AirPricingModifiers', pricing.id),
          })),
        })) : [],
      };
    });

    return res.status(200).json({ requestLogs: transformedRequestLogs });
  } catch (error) {
    console.error('Error fetching request logs:', { error: error.message, stack: error.stack, agentId: req.params.agentId });
    return res.status(500).json({ error: 'Failed to fetch request logs', details: error.message });
  }
};

module.exports = { getAgentBookings };
