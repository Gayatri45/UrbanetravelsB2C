// const { SearchRequest, FlightBookings, FlightTraveller, AirSegment, AirPricingInfo, Agents, B2BCooperate } = require('../../models/Flight');
const { FlightBooking } = require('../../models/FlightBooking');
const { AirSegment} = require('../../models/AirSegment');
const { AirPricingInfo } = require('../../models/AirPricingInfo');
const { SearchRequest } = require('../../models/SearchRequest');
const { FlightTravelers } = require('../../models/FlightTravelers');
const { Agents } = require('../../models/Agents');

const { Parser } = require('json2csv');
const nodemailer = require('nodemailer');
const SectorDetails = require('../../models/sectorDetails');
const { SSRs } = require('../../models/SSRs');
const { BookingInfo } = require('../../models/BookingInfo');
const FareInfo = require('../../models/FareInfo');
const { PassengerType } = require('../../models/PassengerType');
const { TaxInfo } = require('../../models/TaxInfo');
const OptionalService = require('../../models/OptionalService');
const OptionalServices = require('../../models/OptionalServices');
const OptionalServicesTotal = require('../../models/OptionalServicesTotal');
const EMD = require('../../models/EMD');
const { AirFreeSeatsAssigment } = require('../../models/AirFreeSeatsAssigment');
const { TravelersSSRs } = require('../../models/TravelersSSRs');
const { Cooperate, Staff, CorperateProduction, CorperateProject } = require('../../models/Cooperate');
const { Ticket } = require('../../models/Ticket');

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

// Fetch bookings for both agent and corporate users
const getUserBookings = async (req, res) => {
  try {
    const { userId, userType } = req.params;

    // Input validation
    if (!userId || !userType || !['agent', 'staff'].includes(userType)) {
      console.error('Invalid input', { userId, userType });
      return res.status(400).json({ error: 'User ID and valid user type (agent or staff) are required' });
    }

    // Verify user exists
    const userModel = userType === 'agent' ? Agents : Staff;
    // const user = await userModel.findOne({ where: { agentId: userId } });
    let user;
    if(userType === 'agent'){
     user = await userModel.findOne({ where: { agentId: userId } });
    }else{
     user = await userModel.findOne({ where: { staffId: userId } });
    }
    if (!user) {
      console.error(`${userType} not found`, { userId });
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }

    // Verify models are defined
    if (!SearchRequest || !FlightBooking || !FlightTravelers || !AirSegment || !AirPricingInfo) {
      console.error('One or more models are undefined', { models: { SearchRequest, FlightBooking, FlightTravelers, AirSegment, AirPricingInfo } });
      throw new Error('Required model(s) not defined');
    }

    // Fetch all SearchRequests for the user with related FlightBookings and other associated data
    // const searchRequests = await SearchRequest.findAll({
    //   where: { [userType === 'agent' ? 'agentId' : 'cooperateId']: userId },
    //   include: [
    //     {
    //       model: FlightBooking,
    //       required: false,
    //       attributes: [
    //         'id', 'TraceId', 'TransactionId', 'ResponseTime', 'ResponseMessage',
    //         'Version', 'Status', 'ActionStatus', 'ProviderReservationInfo',
    //         'GeneralRemark', 'AgencyInfo', 'AgencyContactInfo', 'FormOfPayment',
    //         'LocatorCode', 'createdAt', 'updatedAt',
    //         userType === 'agent' ? 'agentId' : 'cooperateId',
    //         userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey',
    //         userType === 'agent' ? 'agentName' : 'cooperateName'
    //       ],
    //       include: [
    //         {
    //           model: FlightTravelers,
    //           required: false,
    //           attributes: [
    //             'id', 'Key', 'TravelerType', 'BookingTravelerName', 'PhoneNumber', 'Email', 'SSR', 'Address',
    //             'createdAt', 'updatedAt',
    //             userType === 'agent' ? 'agentId' : 'cooperateId',
    //             userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey'
    //           ],
    //         },
    //         {
    //           model: AirSegment,
    //           required: false,
    //           attributes: [
    //             'id', 'Key', 'Group', 'Carrier', 'CabinClass', 'FlightNumber', 'ProviderCode',
    //             'Origin', 'Destination', 'DepartureTime', 'ArrivalTime', 'TravelTime',
    //             'Distance', 'ClassOfService', 'ETicketability', 'Equipment', 'Status',
    //             'ChangeOfPlane', 'GuaranteedPaymentCarrier', 'ProviderReservationInfoRef',
    //             'TravelOrder', 'ProviderSegmentOrder', 'OptionalServicesIndicator',
    //             'AvailabilitySource', 'LinkAvailability', 'FlightDetails', 'SellMessage',
    //             'createdAt', 'updatedAt',
    //             userType === 'agent' ? 'agentId' : 'cooperateId',
    //             userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey'
    //           ],
    //         },
    //         {
    //           model: AirPricingInfo,
    //           required: false,
    //           attributes: [
    //             'id', 'Key', 'TotalPrice', 'BasePrice', 'ApproximateTotalPrice',
    //             'ApproximateBasePrice', 'Taxes', 'LatestTicketingTime', 'TrueLastDateToTicket',
    //             'PricingMethod', 'Refundable', 'Exchangeable', 'IncludesVAT', 'ETicketability',
    //             'PlatingCarrier', 'ProviderCode', 'ProviderReservationInfoRef', 'AirPricingInfoGroup',
    //             'PricingType', 'FareCalculationInd', 'FareInfo', 'BookingInfo', 'TaxInfo',
    //             'FareCalc', 'PassengerType', 'BookingTravelerRef', 'ChangePenalty', 'CancelPenalty',
    //             'AirPricingModifiers', 'TicketingModifiersRef', 'createdAt', 'updatedAt',
    //             userType === 'agent' ? 'agentId' : 'cooperateId',
    //             userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey'
    //           ],
    //         },
    //       ],
    //     },
    //   ],
    //   attributes: [
    //     'searchRequestId',
    //     userType === 'agent' ? 'agentId' : 'cooperateId',
    //     userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey',
    //     userType === 'agent' ? 'orgName' : 'cooperateName',
        
    //     'origin', 'destination', 'originCode', 'destinationCode', 'departureDate', 'returnDate',
    //     'adults', 'children', 'infants', 'directOnly', 'connecting', 'bookingClass',
    //     'multiCity', 'tripType', 'isInternationalTrip', 'createdAt', 'updatedAt'
    //   ],
    // });
    let searchRequestList;
    if(userType === 'agent'){
      searchRequestList = await SearchRequest.findAll({ where: { agentId : userId }});
    }else{
      searchRequestList = await SearchRequest.findAll({ where: { staffId: userId }});
    }
    
    const searchRequests = await Promise.all(
      searchRequestList.map(async (request) => {
        const sectorIds = request?.sectorDetailsIds || [];
        const flightBookingIds = request?.flightBookingIds || [];

        // Fetch sector details
        const sectorDetailsList = await Promise.all(
          sectorIds.map((id) =>
            SectorDetails.findOne({ where: { sectorDetailsId: id } })
          )
        );

        // Fetch flight bookings
        const flightBookingList = await Promise.all(
          flightBookingIds.map(async (id) => {
            const booking = await FlightBooking.findOne({ where: { flightBookingId: id } });
            if (!booking) return null;

            const AirSegmentIds = booking?.AirSegmentIds || [];
            const FlightTravelersIds = booking?.FlightTravelersIds || [];
            const SSRsIds = booking?.SSRsIds || [];
            const AirPricingInfoIds = booking?.AirPricingInfoId || [];
            const OptionalServicesId = booking?.OptionalServicesId || [];

            // Air Segments
            const AirSegmentList = await Promise.all(
              AirSegmentIds.map((segId) =>
                AirSegment.findOne({ where: { segmentId: segId } })
              )
            );
           // Travelers
           const FlightTravelersList = await Promise.all(
             FlightTravelersIds.map(async (travId) => {
              const traveler = await FlightTravelers.findOne({
                where: { fightTravelersId: travId }  // ✅ fixed typo
              });

              if (!traveler) return null;

              const freeSeatAssignmentIds = traveler?.freeSeatAssignmentIds || [];
              const travelerSSRIds = traveler?.travelerSSRIds || [];

              // Fetch Free Seat Assignments
              const FreeSeatAssignments = await Promise.all(
                freeSeatAssignmentIds.map((seatId) =>
                  AirFreeSeatsAssigment.findOne({
                    where: { freeSeatAssignmentId: seatId }
                  })
                )
              );

              // Fetch Traveler SSRs
              const TravelerSSRList = await Promise.all(
                travelerSSRIds.map((ssrId) =>
                  TravelersSSRs.findOne({
                    where: { travelersSSRsId: ssrId }
                  })
                )
              );

              return {
                ...traveler.toJSON(),
                FreeSeatAssignments: FreeSeatAssignments.filter(Boolean),
                TravelerSSRList: TravelerSSRList.filter(Boolean),
              };
            })
           );

            // SSRs
            const SSRsList = await Promise.all(
              SSRsIds.map((ssrId) =>
                SSRs.findOne({ where: { ssrsId: ssrId } })
              )
            );

            // Optional Services
            let OptionalServiceData = null;
            if (OptionalServicesId) {
              const optionalServices = await OptionalServices.findOne({
                where: { optionalServicesId: OptionalServicesId },
              });

              if (optionalServices) {
                const optionalServiceIds = optionalServices?.optionalServiceIds || [];
                const optionalServiceTotalId = optionalServices?.optionalServiceTotal;

                const OptionalServiceList = await Promise.all(
                  optionalServiceIds.map(async (optServiceId) => {
                    const optionalService = await OptionalService.findOne({
                      where: { optionalServiceId: optServiceId },
                    });
                    if (!optionalService) return null;

                    const EMDId = optionalService?.EMDId;
                    const emd = EMDId
                      ? await EMD.findOne({ where: { emdId: EMDId } })
                      : null;

                    return {
                      ...optionalService.toJSON(),
                      EMD: emd ? emd.toJSON() : null,
                    };
                  })
                );

                const OptionalServiceTotal = optionalServiceTotalId
                  ? await OptionalServicesTotal.findOne({
                      where: { optionalServicesTotalId: optionalServiceTotalId },
                    })
                  : null;

                OptionalServiceData = {
                  ...optionalServices.toJSON(),
                  OptionalServiceList: OptionalServiceList.filter(Boolean),
                  OptionalServiceTotal: OptionalServiceTotal
                    ? OptionalServiceTotal.toJSON()
                    : null,
                };
              }
            }

         // Air Pricing Info
          let AirPricingInfoData = [];

          if (AirPricingInfoIds && AirPricingInfoIds.length > 0) {
            const AirPricingInfoLists = await Promise.all(
              AirPricingInfoIds.map((AirPricingInfoId) =>
                AirPricingInfo.findOne({
                  where: { airPricingInfoId: AirPricingInfoId },
                })
              )
            );

            if (Array.isArray(AirPricingInfoLists)) {
              AirPricingInfoData = await Promise.all(
                AirPricingInfoLists.filter(Boolean).map(async (AirPricingInfoItem) => {
                  const BookingInfoIds = AirPricingInfoItem?.BookingInfoIds || [];
                  const FareInfoIds = AirPricingInfoItem?.FareInfoIds || [];
                  const PassengerTypeIds = AirPricingInfoItem?.PassengerTypeIds || [];
                  const TaxInfoIds = AirPricingInfoItem?.TaxInfoIds || [];

                  const BookingInfoList = await Promise.all(
                    BookingInfoIds.map((bookingInfoId) =>
                      BookingInfo.findOne({ where: { bookingInfoId } })
                    )
                  );

                  const FareInfoList = await Promise.all(
                    FareInfoIds.map((fareInfoId) =>
                      FareInfo.findOne({ where: { fareInfoId } })
                    )
                  );

                  const PassengerTypeList = await Promise.all(
                    PassengerTypeIds.map((passengerTypeId) =>
                      PassengerType.findOne({ where: { passengerTypeId } })
                    )
                  );

                  const TaxInfoList = await Promise.all(
                    TaxInfoIds.map((taxInfoId) =>
                      TaxInfo.findOne({ where: { taxInfoId } })
                    )
                  );

                  return {
                    ...AirPricingInfoItem.toJSON(),
                    BookingInfoList: BookingInfoList.filter(Boolean),
                    FareInfoList: FareInfoList.filter(Boolean),
                    PassengerTypeList: PassengerTypeList.filter(Boolean),
                    TaxInfoList: TaxInfoList.filter(Boolean),
                  };
                })
              );
            }
          }

            return {
              ...booking.toJSON(),
              AirSegmentList: AirSegmentList.filter(Boolean),
              FlightTravelersList: FlightTravelersList.filter(Boolean),
              SSRsList: SSRsList.filter(Boolean),
              AirPricingInfo: AirPricingInfoData,
              OptionalServices: OptionalServiceData,
            };
          })
        );

        return {
          ...request.toJSON(),
          sectorDetailsList: sectorDetailsList.filter(Boolean),
          flightBookingList: flightBookingList.filter(Boolean),
        };
      })
    );

    if (!searchRequests.length) {
      console.error(`No search requests found for ${userType}`, { userId });
      return res.status(200).json({ message: `No search requests found for this ${userType}`, searchRequests: [] });
    }

    // Transform response to parse JSON string fields
    // const transformedSearchRequests = searchRequests.map(searchRequest => ({
    //   ...searchRequest.dataValues,
    //   multiCity: parseIfString(searchRequest.multiCity, 'multiCity', searchRequest.id),
    //   FlightBookings: searchRequest.FlightBookings && searchRequest.FlightBookings.length > 0 ? searchRequest.FlightBookings.map(booking => ({
    //     ...booking.dataValues,
    //     ResponseMessage: parseIfString(booking.ResponseMessage, 'ResponseMessage', booking.id),
    //     ActionStatus: parseIfString(booking.ActionStatus, 'ActionStatus', booking.id),
    //     ProviderReservationInfo: parseIfString(booking.ProviderReservationInfo, 'ProviderReservationInfo', booking.id),
    //     GeneralRemark: parseIfString(booking.GeneralRemark, 'GeneralRemark', booking.id),
    //     AgencyInfo: parseIfString(booking.AgencyInfo, 'AgencyInfo', booking.id),
    //     AgencyContactInfo: parseIfString(booking.AgencyContactInfo, 'AgencyContactInfo', booking.id),
    //     FormOfPayment: parseIfString(booking.FormOfPayment, 'FormOfPayment', booking.id),
    //     FlightTravellers: booking.FlightTravellers.map(traveler => ({
    //       ...traveler.dataValues,
    //       BookingTravelerName: parseIfString(traveler.BookingTravelerName, 'BookingTravelerName', traveler.id),
    //       PhoneNumber: parseIfString(traveler.PhoneNumber, 'PhoneNumber', traveler.id),
    //       Email: parseIfString(traveler.Email, 'Email', traveler.id),
    //       SSR: parseIfString(traveler.SSR, 'SSR', traveler.id),
    //       Address: parseIfString(traveler.Address, 'Address', traveler.id),
    //     })),
    //     AirSegments: booking.AirSegments.map(segment => ({
    //       ...segment.dataValues,
    //       FlightDetails: parseIfString(segment.FlightDetails, 'FlightDetails', segment.id),
    //       SellMessage: parseIfString(segment.SellMessage, 'SellMessage', segment.id),
    //     })),
    //     AirPricingInfos: booking.AirPricingInfos.map(pricing => ({
    //       ...pricing.dataValues,
    //       FareInfo: parseIfString(pricing.FareInfo, 'FareInfo', pricing.id),
    //       BookingInfo: parseIfString(pricing.BookingInfo, 'BookingInfo', pricing.id),
    //       TaxInfo: parseIfString(pricing.TaxInfo, 'TaxInfo', pricing.id),
    //       FareCalc: parseIfString(pricing.FareCalc, 'FareCalc', pricing.id),
    //       PassengerType: parseIfString(pricing.PassengerType, 'PassengerType', pricing.id),
    //       BookingTravelerRef: parseIfString(pricing.BookingTravelerRef, 'BookingTravelerRef', pricing.id),
    //       ChangePenalty: parseIfString(pricing.ChangePenalty, 'ChangePenalty', pricing.id),
    //       CancelPenalty: parseIfString(pricing.CancelPenalty, 'CancelPenalty', pricing.id),
    //       AirPricingModifiers: parseIfString(pricing.AirPricingModifiers, 'AirPricingModifiers', pricing.id),
    //     })),
    //   })) : [],
    // }));
    return res.status(200).json({ searchRequests: searchRequests });
  } catch (error) {
    console.error(`Error fetching search requests for ${req.params.userType}:`, { error: error.message, stack: error.stack, userId: req.params.userId });
    return res.status(500).json({ error: 'Failed to fetch search requests', details: error.message });
  }
};

// Fetch bookings for both agent and corporate users
const getUserBookingBySearchId = async (req, res) => {
  try {
    const { userId, userType, searchRequestId } = req.params;

    // Input validation
    if (!userId || !userType || !['agent', 'staff'].includes(userType)) {
      console.error('Invalid input', { userId, userType });
      return res.status(400).json({ error: 'User ID and valid user type (agent or staff) are required' });
    }

    // Verify user exists
    const userModel = userType === 'agent' ? Agents : Staff;
    const user = userType === 'agent'
      ? await userModel.findOne({ where: { agentId: userId } })
      : await userModel.findOne({ where: { staffId: userId } });

    if (!user) {
      console.error(`${userType} not found`, { userId });
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }

    // Verify models are defined
    if (!SearchRequest || !FlightBooking || !FlightTravelers || !AirSegment || !AirPricingInfo) {
      console.error('One or more models are undefined');
      throw new Error('Required model(s) not defined');
    }

    // ✅ keep findOne
    let searchRequest;
    if (userType === 'agent') {
      searchRequest = await SearchRequest.findOne({
        where: { agentId: userId, searchRequestId: searchRequestId }
      });
    } else {
      searchRequest = await SearchRequest.findOne({
        where: { staffId: userId, searchRequestId: searchRequestId }
      });
    }

    console.log("searchRequest : ", searchRequest)

    if (!searchRequest) {
      console.error(`No search request found for ${userType}`, { userId, searchRequestId });
      return res.status(200).json({ message: `No search request found for this ${userType}`, searchRequests: [] });
    }

    // ✅ handle single request object
    const sectorIds = searchRequest?.sectorDetailsIds || [];
    const flightBookingIds = searchRequest?.flightBookingIds || [];

    // Fetch sector details
    const sectorDetailsList = await Promise.all(
      sectorIds.map((id) =>
        SectorDetails.findOne({ where: { sectorDetailsId: id } })
      )
    );

    // Fetch flight bookings
    const flightBookingList = await Promise.all(
      flightBookingIds.map(async (id) => {
        const booking = await FlightBooking.findOne({ where: { flightBookingId: id } });
        if (!booking) return null;

        const AirSegmentIds = booking?.AirSegmentIds || [];
        const FlightTravelersIds = booking?.FlightTravelersIds || [];
        const SSRsIds = booking?.SSRsIds || [];
        const AirPricingInfoIds = booking?.AirPricingInfoId || [];
        const OptionalServicesId = booking?.OptionalServicesId || [];
        const ticketIds = booking?.ticketIds || [];

        // Air Segments
        const AirSegmentList = await Promise.all(
          AirSegmentIds.map((segId) =>
            AirSegment.findOne({ where: { segmentId: segId } })
          )
        );

        // Travelers
        const FlightTravelersList = await Promise.all(
          FlightTravelersIds.map(async (travId) => {
            const traveler = await FlightTravelers.findOne({
              where: { fightTravelersId: travId } // ✅ fixed typo
            });

            if (!traveler) return null;

            const freeSeatAssignmentIds = traveler?.freeSeatAssignmentIds || [];
            const travelerSSRIds = traveler?.travelerSSRIds || [];

            // Free Seat Assignments
            const FreeSeatAssignments = await Promise.all(
              freeSeatAssignmentIds.map((seatId) =>
                AirFreeSeatsAssigment.findOne({
                  where: { freeSeatAssignmentId: seatId }
                })
              )
            );

            // Traveler SSRs
            const TravelerSSRList = await Promise.all(
              travelerSSRIds.map((ssrId) =>
                TravelersSSRs.findOne({
                  where: { travelersSSRsId: ssrId }
                })
              )
            );

            return {
              ...traveler.toJSON(),
              FreeSeatAssignments: FreeSeatAssignments.filter(Boolean),
              TravelerSSRList: TravelerSSRList.filter(Boolean),
            };
          })
        );

        // SSRs
        const SSRsList = await Promise.all(
          SSRsIds.map((ssrId) =>
            SSRs.findOne({ where: { ssrsId: ssrId } })
          )
        );

        // Optional Services
        let OptionalServiceData = null;
        if (OptionalServicesId) {
          const optionalServices = await OptionalServices.findOne({
            where: { optionalServicesId: OptionalServicesId },
          });

          if (optionalServices) {
            const optionalServiceIds = optionalServices?.optionalServiceIds || [];
            const optionalServiceTotalId = optionalServices?.optionalServiceTotal;

            const OptionalServiceList = await Promise.all(
              optionalServiceIds.map(async (optServiceId) => {
                const optionalService = await OptionalService.findOne({
                  where: { optionalServiceId: optServiceId },
                });
                if (!optionalService) return null;

                const EMDId = optionalService?.EMDId;
                const emd = EMDId
                  ? await EMD.findOne({ where: { emdId: EMDId } })
                  : null;

                return {
                  ...optionalService.toJSON(),
                  EMD: emd ? emd.toJSON() : null,
                };
              })
            );

            const OptionalServiceTotal = optionalServiceTotalId
              ? await OptionalServicesTotal.findOne({
                  where: { optionalServicesTotalId: optionalServiceTotalId },
                })
              : null;

            OptionalServiceData = {
              ...optionalServices.toJSON(),
              OptionalServiceList: OptionalServiceList.filter(Boolean),
              OptionalServiceTotal: OptionalServiceTotal
                ? OptionalServiceTotal.toJSON()
                : null,
            };
          }
        }

        // Tickets
        let Tickets;
        if(ticketIds){
          Tickets = await Promise.all(
            ticketIds.map((ticketId) =>
              Ticket.findOne({ where: { ticketId: ticketId } })
            )
          );
        }       

        // Air Pricing Info
        let AirPricingInfoData = [];

        if (AirPricingInfoIds && AirPricingInfoIds.length > 0) {
          const AirPricingInfoLists = await Promise.all(
            AirPricingInfoIds.map((AirPricingInfoId) =>
              AirPricingInfo.findOne({
                where: { airPricingInfoId: AirPricingInfoId },
              })
            )
          );

          if (Array.isArray(AirPricingInfoLists)) {
            AirPricingInfoData = await Promise.all(
              AirPricingInfoLists.filter(Boolean).map(async (AirPricingInfoItem) => {
                const BookingInfoIds = AirPricingInfoItem?.BookingInfoIds || [];
                const FareInfoIds = AirPricingInfoItem?.FareInfoIds || [];
                const PassengerTypeIds = AirPricingInfoItem?.PassengerTypeIds || [];
                const TaxInfoIds = AirPricingInfoItem?.TaxInfoIds || [];

                const BookingInfoList = await Promise.all(
                  BookingInfoIds.map((bookingInfoId) =>
                    BookingInfo.findOne({ where: { bookingInfoId } })
                  )
                );

                const FareInfoList = await Promise.all(
                  FareInfoIds.map((fareInfoId) =>
                    FareInfo.findOne({ where: { fareInfoId } })
                  )
                );

                const PassengerTypeList = await Promise.all(
                  PassengerTypeIds.map((passengerTypeId) =>
                    PassengerType.findOne({ where: { passengerTypeId } })
                  )
                );

                const TaxInfoList = await Promise.all(
                  TaxInfoIds.map((taxInfoId) =>
                    TaxInfo.findOne({ where: { taxInfoId } })
                  )
                );

                return {
                  ...AirPricingInfoItem.toJSON(),
                  BookingInfoList: BookingInfoList.filter(Boolean),
                  FareInfoList: FareInfoList.filter(Boolean),
                  PassengerTypeList: PassengerTypeList.filter(Boolean),
                  TaxInfoList: TaxInfoList.filter(Boolean),
                };
              })
            );
          }
        }

        return {
          ...booking.toJSON(),
          AirSegmentList: AirSegmentList.filter(Boolean),
          FlightTravelersList: FlightTravelersList.filter(Boolean),
          SSRsList: SSRsList.filter(Boolean),
          AirPricingInfo: AirPricingInfoData,
          OptionalServices: OptionalServiceData,
          Tickets: Tickets
        };
      })
    );

    const result = {
      ...searchRequest.toJSON(),
      sectorDetailsList: sectorDetailsList.filter(Boolean),
      flightBookingList: flightBookingList.filter(Boolean),
    };

    return res.status(200).json({ searchRequests: result });
  } catch (error) {
    console.error(`Error fetching search requests for ${req.params.userType}:`, {
      error: error.message,
      stack: error.stack,
      userId: req.params.userId
    });
    return res.status(500).json({ error: 'Failed to fetch search requests', details: error.message });
  }
};

// Fetch bookings for both agent and corporate users
const getUserImportBookings = async (req, res) => {
  try {
    const { userId, userType } = req.params;
    // Input validation
    if (!userId || !userType || !['agent', 'staff'].includes(userType)) {
      console.error('Invalid input', { userId, userType });
      return res.status(400).json({ error: 'User ID and valid user type (agent or staff) are required' });
    }

    // Verify user exists
    const userModel = userType === 'agent' ? Agents : Staff;
    // const user = await userModel.findOne({ where: { agentId: userId } });
    let user;
    if(userType === 'agent'){
     user = await userModel.findOne({ where: { agentId: userId } });
    }else{
     user = await userModel.findOne({ where: { staffId: userId } });
    }
    if (!user) {
      console.error(`${userType} not found`, { userId });
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }

    // Verify models are defined
    if (!SearchRequest || !FlightBooking || !FlightTravelers || !AirSegment || !AirPricingInfo) {
      console.error('One or more models are undefined', { models: { SearchRequest, FlightBooking, FlightTravelers, AirSegment, AirPricingInfo } });
      throw new Error('Required model(s) not defined');
    }
    let searchRequestList;
    if(userType === 'agent'){
      searchRequestList = await SearchRequest.findAll({ where: { agentId : userId, IsImportPNR: true }});
    }else{
      searchRequestList = await SearchRequest.findAll({ where: { IsImportPNR: true }}); //staffId: userId,
    }
    
    const searchRequests = await Promise.all(
      searchRequestList.map(async (request) => {
        const sectorIds = request?.sectorDetailsIds || [];
        const flightBookingIds = request?.flightBookingIds || [];

        const StaffDetails = await Staff.findOne({ where: { staffId: request?.staffId  } }); 
        let Productions = null;
        let Projects = null;
        if(request?.ProductionId){
          Productions = await CorperateProduction.findOne({ where: { productionId: request?.ProductionId  } }); 
        }
        if(request?.ProjectId){
          Projects = await CorperateProject.findOne({ where: { productionId: request?.ProjectId  } }); 
        }

        // Fetch sector details
        const sectorDetailsList = await Promise.all(
          sectorIds.map((id) =>
            SectorDetails.findOne({ where: { sectorDetailsId: id } })
          )
        );

        // Fetch flight bookings
        const flightBookingList = await Promise.all(
          flightBookingIds.map(async (id) => {
            const booking = await FlightBooking.findOne({ where: { flightBookingId: id, IsImportPNR: true } });
            if (!booking) return null;

            const AirSegmentIds = booking?.AirSegmentIds || [];
            const FlightTravelersIds = booking?.FlightTravelersIds || [];
            const SSRsIds = booking?.SSRsIds || [];
            const AirPricingInfoIds = booking?.AirPricingInfoId || [];
            const OptionalServicesId = booking?.OptionalServicesId || [];
            const ticketIds = booking?.ticketIds || [];

            // Air Segments
            const AirSegmentList = await Promise.all(
              AirSegmentIds.map((segId) =>
                AirSegment.findOne({ where: { segmentId: segId } })
              )
            );
           // Travelers
           const FlightTravelersList = await Promise.all(
             FlightTravelersIds.map(async (travId) => {
              const traveler = await FlightTravelers.findOne({
                where: { fightTravelersId: travId }  // ✅ fixed typo
              });

              if (!traveler) return null;

              const freeSeatAssignmentIds = traveler?.freeSeatAssignmentIds || [];
              const travelerSSRIds = traveler?.travelerSSRIds || [];

              // Fetch Free Seat Assignments
              const FreeSeatAssignments = await Promise.all(
                freeSeatAssignmentIds.map((seatId) =>
                  AirFreeSeatsAssigment.findOne({
                    where: { freeSeatAssignmentId: seatId }
                  })
                )
              );

              // Fetch Traveler SSRs
              const TravelerSSRList = await Promise.all(
                travelerSSRIds.map((ssrId) =>
                  TravelersSSRs.findOne({
                    where: { travelersSSRsId: ssrId }
                  })
                )
              );

              return {
                ...traveler.toJSON(),
                FreeSeatAssignments: FreeSeatAssignments.filter(Boolean),
                TravelerSSRList: TravelerSSRList.filter(Boolean),
              };
            })
           );

            // SSRs
            const SSRsList = await Promise.all(
              SSRsIds.map((ssrId) =>
                SSRs.findOne({ where: { ssrsId: ssrId } })
              )
            );

           // Tickets ✅ FIXED
            const TicketList = await Promise.all(
              ticketIds.map((ticketId) =>
                Ticket.findOne({ where: { ticketId } })
              )
            );

            // Optional Services
            let OptionalServiceData = null;
            if (OptionalServicesId) {
              const optionalServices = await OptionalServices.findOne({
                where: { optionalServicesId: OptionalServicesId },
              });

              if (optionalServices) {
                const optionalServiceIds = optionalServices?.optionalServiceIds || [];
                const optionalServiceTotalId = optionalServices?.optionalServiceTotal;

                const OptionalServiceList = await Promise.all(
                  optionalServiceIds.map(async (optServiceId) => {
                    const optionalService = await OptionalService.findOne({
                      where: { optionalServiceId: optServiceId },
                    });
                    if (!optionalService) return null;

                    const EMDId = optionalService?.EMDId;
                    const emd = EMDId
                      ? await EMD.findOne({ where: { emdId: EMDId } })
                      : null;

                    return {
                      ...optionalService.toJSON(),
                      EMD: emd ? emd.toJSON() : null,
                    };
                  })
                );

                const OptionalServiceTotal = optionalServiceTotalId
                  ? await OptionalServicesTotal.findOne({
                      where: { optionalServicesTotalId: optionalServiceTotalId },
                    })
                  : null;

                OptionalServiceData = {
                  ...optionalServices.toJSON(),
                  OptionalServiceList: OptionalServiceList.filter(Boolean),
                  OptionalServiceTotal: OptionalServiceTotal
                    ? OptionalServiceTotal.toJSON()
                    : null,
                };
              }
            }

         // Air Pricing Info
          let AirPricingInfoData = [];

          if (AirPricingInfoIds && AirPricingInfoIds.length > 0) {
            const AirPricingInfoLists = await Promise.all(
              AirPricingInfoIds.map((AirPricingInfoId) =>
                AirPricingInfo.findOne({
                  where: { airPricingInfoId: AirPricingInfoId },
                })
              )
            );

            if (Array.isArray(AirPricingInfoLists)) {
              AirPricingInfoData = await Promise.all(
                AirPricingInfoLists.filter(Boolean).map(async (AirPricingInfoItem) => {
                  const BookingInfoIds = AirPricingInfoItem?.BookingInfoIds || [];
                  const FareInfoIds = AirPricingInfoItem?.FareInfoIds || [];
                  const PassengerTypeIds = AirPricingInfoItem?.PassengerTypeIds || [];
                  const TaxInfoIds = AirPricingInfoItem?.TaxInfoIds || [];

                  const BookingInfoList = await Promise.all(
                    BookingInfoIds.map((bookingInfoId) =>
                      BookingInfo.findOne({ where: { bookingInfoId } })
                    )
                  );

                  const FareInfoList = await Promise.all(
                    FareInfoIds.map((fareInfoId) =>
                      FareInfo.findOne({ where: { fareInfoId } })
                    )
                  );

                  const PassengerTypeList = await Promise.all(
                    PassengerTypeIds.map((passengerTypeId) =>
                      PassengerType.findOne({ where: { passengerTypeId } })
                    )
                  );

                  const TaxInfoList = await Promise.all(
                    TaxInfoIds.map((taxInfoId) =>
                      TaxInfo.findOne({ where: { taxInfoId } })
                    )
                  );

                  return {
                    ...AirPricingInfoItem.toJSON(),
                    BookingInfoList: BookingInfoList.filter(Boolean),
                    FareInfoList: FareInfoList.filter(Boolean),
                    PassengerTypeList: PassengerTypeList.filter(Boolean),
                    TaxInfoList: TaxInfoList.filter(Boolean),
                  };
                })
              );
            }
          }

            return {
              ...booking.toJSON(),
              AirSegmentList: AirSegmentList.filter(Boolean),
              FlightTravelersList: FlightTravelersList.filter(Boolean),
              SSRsList: SSRsList.filter(Boolean),
              AirPricingInfo: AirPricingInfoData,
              OptionalServices: OptionalServiceData,
              TicketList: TicketList.filter(Boolean),
            };
          })
        );

        return {
          ...request.toJSON(),
          StaffDetails,
          Productions,
          Projects,
          sectorDetailsList: sectorDetailsList.filter(Boolean),
          flightBookingList: flightBookingList.filter(Boolean),
        };
      })
    );

    if (!searchRequests.length) {
      console.error(`No search requests found for ${userType}`, { userId });
      return res.status(200).json({ message: `No search requests found for this ${userType}`, searchRequests: [] });
    }

    return res.status(200).json({ searchRequests: searchRequests });
  } catch (error) {
    console.error(`Error fetching search requests for ${req.params.userType}:`, { error: error.message, stack: error.stack, userId: req.params.userId });
    return res.status(500).json({ error: 'Failed to fetch search requests', details: error.message });
  }
};

// Fetch bookings for both agent and corporate users
const getProjectsBookings = async (req, res) => {
  try {
    const { userId, userType, productionId, corperateProjectId} = req.params;
    // Input validation
    if (!userId || !userType || !['agent', 'staff'].includes(userType)) {
      console.error('Invalid input', { userId, userType });
      return res.status(400).json({ error: 'User ID and valid user type (agent or staff) are required' });
    }

    // Verify user exists
    const userModel = userType === 'agent' ? Agents : Staff;
    // const user = await userModel.findOne({ where: { agentId: userId } });
    let user;
    if(userType === 'agent'){
     user = await userModel.findOne({ where: { agentId: userId } });
    }else{
     user = await userModel.findOne({ where: { staffId: userId } });
    }
    if (!user) {
      console.error(`${userType} not found`, { userId });
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }

    // Verify models are defined
    if (!SearchRequest || !FlightBooking || !FlightTravelers || !AirSegment || !AirPricingInfo) {
      console.error('One or more models are undefined', { models: { SearchRequest, FlightBooking, FlightTravelers, AirSegment, AirPricingInfo } });
      throw new Error('Required model(s) not defined');
    }
    let searchRequestList;
    if(userType === 'agent'){
      searchRequestList = await SearchRequest.findAll({ where: { agentId : userId }});
    }else{
      searchRequestList = await SearchRequest.findAll({ where: { staffId: userId, IsImportPNR: false, ProductionId: productionId, ProjectId: corperateProjectId,  }});
    }
    
    const searchRequests = await Promise.all(
      searchRequestList.map(async (request) => {
        const sectorIds = request?.sectorDetailsIds || [];
        const flightBookingIds = request?.flightBookingIds || [];

        // Fetch sector details
        const sectorDetailsList = await Promise.all(
          sectorIds.map((id) =>
            SectorDetails.findOne({ where: { sectorDetailsId: id } })
          )
        );

        // Fetch flight bookings
        const flightBookingList = await Promise.all(
          flightBookingIds.map(async (id) => {
            const booking = await FlightBooking.findOne({ where: { flightBookingId: id, IsImportPNR: false, ProductionId: productionId, ProjectId: corperateProjectId, } });
            if (!booking) return null;

            const AirSegmentIds = booking?.AirSegmentIds || [];
            const FlightTravelersIds = booking?.FlightTravelersIds || [];
            const SSRsIds = booking?.SSRsIds || [];
            const AirPricingInfoIds = booking?.AirPricingInfoId || [];
            const OptionalServicesId = booking?.OptionalServicesId || [];

            // Air Segments
            const AirSegmentList = await Promise.all(
              AirSegmentIds.map((segId) =>
                AirSegment.findOne({ where: { segmentId: segId } })
              )
            );
           // Travelers
           const FlightTravelersList = await Promise.all(
             FlightTravelersIds.map(async (travId) => {
              const traveler = await FlightTravelers.findOne({
                where: { fightTravelersId: travId }  // ✅ fixed typo
              });

              if (!traveler) return null;

              const freeSeatAssignmentIds = traveler?.freeSeatAssignmentIds || [];
              const travelerSSRIds = traveler?.travelerSSRIds || [];

              // Fetch Free Seat Assignments
              const FreeSeatAssignments = await Promise.all(
                freeSeatAssignmentIds.map((seatId) =>
                  AirFreeSeatsAssigment.findOne({
                    where: { freeSeatAssignmentId: seatId }
                  })
                )
              );

              // Fetch Traveler SSRs
              const TravelerSSRList = await Promise.all(
                travelerSSRIds.map((ssrId) =>
                  TravelersSSRs.findOne({
                    where: { travelersSSRsId: ssrId }
                  })
                )
              );

              return {
                ...traveler.toJSON(),
                FreeSeatAssignments: FreeSeatAssignments.filter(Boolean),
                TravelerSSRList: TravelerSSRList.filter(Boolean),
              };
            })
           );

            // SSRs
            const SSRsList = await Promise.all(
              SSRsIds.map((ssrId) =>
                SSRs.findOne({ where: { ssrsId: ssrId } })
              )
            );

            // Optional Services
            let OptionalServiceData = null;
            if (OptionalServicesId) {
              const optionalServices = await OptionalServices.findOne({
                where: { optionalServicesId: OptionalServicesId },
              });

              if (optionalServices) {
                const optionalServiceIds = optionalServices?.optionalServiceIds || [];
                const optionalServiceTotalId = optionalServices?.optionalServiceTotal;

                const OptionalServiceList = await Promise.all(
                  optionalServiceIds.map(async (optServiceId) => {
                    const optionalService = await OptionalService.findOne({
                      where: { optionalServiceId: optServiceId },
                    });
                    if (!optionalService) return null;

                    const EMDId = optionalService?.EMDId;
                    const emd = EMDId
                      ? await EMD.findOne({ where: { emdId: EMDId } })
                      : null;

                    return {
                      ...optionalService.toJSON(),
                      EMD: emd ? emd.toJSON() : null,
                    };
                  })
                );

                const OptionalServiceTotal = optionalServiceTotalId
                  ? await OptionalServicesTotal.findOne({
                      where: { optionalServicesTotalId: optionalServiceTotalId },
                    })
                  : null;

                OptionalServiceData = {
                  ...optionalServices.toJSON(),
                  OptionalServiceList: OptionalServiceList.filter(Boolean),
                  OptionalServiceTotal: OptionalServiceTotal
                    ? OptionalServiceTotal.toJSON()
                    : null,
                };
              }
            }

         // Air Pricing Info
          let AirPricingInfoData = [];

          if (AirPricingInfoIds && AirPricingInfoIds.length > 0) {
            const AirPricingInfoLists = await Promise.all(
              AirPricingInfoIds.map((AirPricingInfoId) =>
                AirPricingInfo.findOne({
                  where: { airPricingInfoId: AirPricingInfoId },
                })
              )
            );

            if (Array.isArray(AirPricingInfoLists)) {
              AirPricingInfoData = await Promise.all(
                AirPricingInfoLists.filter(Boolean).map(async (AirPricingInfoItem) => {
                  const BookingInfoIds = AirPricingInfoItem?.BookingInfoIds || [];
                  const FareInfoIds = AirPricingInfoItem?.FareInfoIds || [];
                  const PassengerTypeIds = AirPricingInfoItem?.PassengerTypeIds || [];
                  const TaxInfoIds = AirPricingInfoItem?.TaxInfoIds || [];

                  const BookingInfoList = await Promise.all(
                    BookingInfoIds.map((bookingInfoId) =>
                      BookingInfo.findOne({ where: { bookingInfoId } })
                    )
                  );

                  const FareInfoList = await Promise.all(
                    FareInfoIds.map((fareInfoId) =>
                      FareInfo.findOne({ where: { fareInfoId } })
                    )
                  );

                  const PassengerTypeList = await Promise.all(
                    PassengerTypeIds.map((passengerTypeId) =>
                      PassengerType.findOne({ where: { passengerTypeId } })
                    )
                  );

                  const TaxInfoList = await Promise.all(
                    TaxInfoIds.map((taxInfoId) =>
                      TaxInfo.findOne({ where: { taxInfoId } })
                    )
                  );

                  return {
                    ...AirPricingInfoItem.toJSON(),
                    BookingInfoList: BookingInfoList.filter(Boolean),
                    FareInfoList: FareInfoList.filter(Boolean),
                    PassengerTypeList: PassengerTypeList.filter(Boolean),
                    TaxInfoList: TaxInfoList.filter(Boolean),
                  };
                })
              );
            }
          }

            return {
              ...booking.toJSON(),
              AirSegmentList: AirSegmentList.filter(Boolean),
              FlightTravelersList: FlightTravelersList.filter(Boolean),
              SSRsList: SSRsList.filter(Boolean),
              AirPricingInfo: AirPricingInfoData,
              OptionalServices: OptionalServiceData,
            };
          })
        );

        return {
          ...request.toJSON(),
          sectorDetailsList: sectorDetailsList.filter(Boolean),
          flightBookingList: flightBookingList.filter(Boolean),
        };
      })
    );

    if (!searchRequests.length) {
      console.error(`No search requests found for ${userType}`, { userId });
      return res.status(200).json({ message: `No search requests found for this ${userType}`, searchRequests: [] });
    }

    return res.status(200).json({ searchRequests: searchRequests });
  } catch (error) {
    console.error(`Error fetching search requests for ${req.params.userType}:`, { error: error.message, stack: error.stack, userId: req.params.userId });
    return res.status(500).json({ error: 'Failed to fetch search requests', details: error.message });
  }
};

// Utility function to generate CSV data
const generateCsvData = async (userId, userType, searchRequestIds) => {
  try {
    if (!['agent', 'cooperate'].includes(userType)) {
      throw new Error('Invalid user type');
    }

    const userModel = userType === 'agent' ? Agents : B2BCooperate;
    const user = await userModel.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error(`${userType.charAt(0).toUpperCase() + userType.slice(1)} not found`);
    }

    const searchRequests = await SearchRequest.findAll({
      where: { [userType === 'agent' ? 'agentId' : 'cooperateId']: userId, id: searchRequestIds },
      include: [
        {
          model: FlightBookings,
          required: false,
          attributes: [
            'id', 'TraceId', 'TransactionId', 'ResponseTime', 'ResponseMessage',
            'Version', 'Status', 'ActionStatus', 'ProviderReservationInfo',
            'GeneralRemark', 'AgencyInfo', 'AgencyContactInfo', 'FormOfPayment',
            'LocatorCode', 'createdAt', 'updatedAt',
            userType === 'agent' ? 'agentId' : 'cooperateId',
            userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey',
            userType === 'agent' ? 'agentName' : 'cooperateName'
          ],
          include: [
            {
              model: FlightTravelers,
              required: false,
              attributes: [
                'id', 'Key', 'TravelerType', 'BookingTravelerName', 'PhoneNumber', 'Email', 'SSR', 'Address',
                'createdAt', 'updatedAt',
                userType === 'agent' ? 'agentId' : 'cooperateId',
                userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey'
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
                'createdAt', 'updatedAt',
                userType === 'agent' ? 'agentId' : 'cooperateId',
                userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey'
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
                userType === 'agent' ? 'agentId' : 'cooperateId',
                userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey'
              ],
            },
          ],
        },
      ],
      attributes: [
        'id',
        userType === 'agent' ? 'agentId' : 'cooperateId',
        userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey',
        userType === 'agent' ? 'agentName' : 'cooperateName',
        'origin', 'destination', 'originCode', 'destinationCode', 'departureDate', 'returnDate',
        'adults', 'children', 'infants', 'directOnly', 'connecting', 'bookingClass',
        'multiCity', 'tripType', 'isInternationalTrip', 'createdAt', 'updatedAt'
      ],
    });

    const csvData = [];
    for (const log of searchRequests) {
      const logData = {
        SearchRequestID: log.id,
        [`${userType.charAt(0).toUpperCase() + userType.slice(1)}ID`]: log[userType === 'agent' ? 'agentId' : 'cooperateId'],
        [`${userType.charAt(0).toUpperCase() + userType.slice(1)}UniqueKey`]: log[userType === 'agent' ? 'agentUniqueKey' : 'cooperateUniqueKey'],
        [`${userType.charAt(0).toUpperCase() + userType.slice(1)}Name`]: log[userType === 'agent' ? 'agentName' : 'cooperateName'] || 'N/A',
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
        SearchRequestCreatedAt: new Date(log.createdAt).toISOString(),
        SearchRequestUpdatedAt: new Date(log.updatedAt).toISOString(),
      };

      if (log.FlightBookings && log.FlightBookings.length > 0) {
        for (const booking of log.FlightBookings) {
          const bookingData = {
            ...logData,
            Booking_ID: booking.id,
            Booking_LocatorCode: booking.LocatorCode,
            Booking_TraceId: booking.TraceId || 'N/A',
            Booking_TransactionId: booking.TransactionId || 'N/A',
            Booking_ResponseTime: booking.ResponseTime || 'N/A',
            Booking_Status: booking.Status || 'N/A',
            Booking_Name: booking[userType === 'agent' ? 'agentName' : 'cooperateName'] || 'N/A',
            Booking_CreatedAt: new Date(booking.createdAt).toISOString(),
            Booking_UpdatedAt: new Date(booking.updatedAt).toISOString(),
            Booking_ProviderReservationInfo: JSON.stringify(parseIfString(booking.ProviderReservationInfo, 'ProviderReservationInfo', booking.id)),
            Booking_AgencyInfo: JSON.stringify(parseIfString(booking.AgencyInfo, 'AgencyInfo', booking.id)),
            Booking_FormOfPayment: JSON.stringify(parseIfString(booking.FormOfPayment, 'FormOfPayment', booking.id)),
          };

          if (booking.FlightTravellers && booking.FlightTravellers.length > 0) {
            for (const traveler of booking.FlightTravellers) {
              const travelerName = parseIfString(traveler.BookingTravelerName, 'BookingTravelerName', traveler.id);
              const travelerAddress = parseIfString(traveler.Address, 'Address', traveler.id);
              const csvRow = {
                ...bookingData,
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

              if (booking.AirSegments && booking.AirSegments.length > 0) {
                for (const segment of booking.AirSegments) {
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

                  if (booking.AirPricingInfos && booking.AirPricingInfos.length > 0) {
                    for (const pricing of booking.AirPricingInfos) {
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
            csvData.push(bookingData);
          }
        }
      } else {
        csvData.push(logData);
      }
    }

    const fields = [
      'SearchRequestID',
      `${userType.charAt(0).toUpperCase() + userType.slice(1)}ID`,
      `${userType.charAt(0).toUpperCase() + userType.slice(1)}UniqueKey`,
      `${userType.charAt(0).toUpperCase() + userType.slice(1)}Name`,
      'TripType', 'Origin', 'Destination', 'OriginCode', 'DestinationCode',
      'DepartureDate', 'ReturnDate', 'Adults', 'Children', 'Infants',
      'DirectOnly', 'Connecting', 'BookingClass', 'MultiCity', 'IsInternationalTrip',
      'SearchRequestCreatedAt', 'SearchRequestUpdatedAt',
      'Booking_ID', 'Booking_LocatorCode', 'Booking_TraceId', 'Booking_TransactionId',
      'Booking_ResponseTime', 'Booking_Status', 'Booking_Name', 'Booking_CreatedAt',
      'Booking_UpdatedAt', 'Booking_ProviderReservationInfo', 'Booking_AgencyInfo',
      'Booking_FormOfPayment',
      'Traveler_ID', 'Traveler_Type', 'Traveler_Name', 'Traveler_Email', 'Traveler_Phone',
      'Traveler_Address', 'Traveler_SSR', 'Traveler_CreatedAt', 'Traveler_UpdatedAt',
      'AirSegment_ID', 'AirSegment_Carrier', 'AirSegment_FlightNumber', 'AirSegment_Origin',
      'AirSegment_Destination', 'AirSegment_DepartureTime', 'AirSegment_ArrivalTime',
      'AirSegment_CabinClass', 'AirSegment_Equipment', 'AirSegment_Status',
      'AirSegment_FlightDetails', 'AirSegment_CreatedAt', 'AirSegment_UpdatedAt',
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
    const { userId, userType } = req.params;
    const { searchRequestIds } = req.body;

    if (!userId || !userType || !['agent', 'cooperate'].includes(userType) || !searchRequestIds || !Array.isArray(searchRequestIds) || searchRequestIds.length === 0) {
      return res.status(400).json({ error: 'User ID, valid user type (agent or cooperate), and searchRequestIds are required' });
    }

    const userModel = userType === 'agent' ? Agents : B2BCooperate;
    const user = await userModel.findOne({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }

    const csv = await generateCsvData(userId, userType, searchRequestIds);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="bookings_${userType}_${userId}_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Error downloading CSV:', { error: error.message, stack: error.stack, userId: req.params.userId, userType: req.params.userType });
    res.status(500).json({ error: 'Failed to generate CSV', details: error.message });
  }
};

// Route to send CSV via email
const sendCsvEmail = async (req, res) => {
  try {
    const { userId, userType } = req.params;
    const { searchRequestIds, email } = req.body;

    if (!userId || !userType || !['agent', 'cooperate'].includes(userType) || !searchRequestIds || !Array.isArray(searchRequestIds) || searchRequestIds.length === 0 || !email) {
      return res.status(400).json({ error: 'User ID, valid user type (agent or cooperate), searchRequestIds, and email are required' });
    }

    const userModel = userType === 'agent' ? Agents : B2BCooperate;
    const user = await userModel.findOne({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }

    const csv = await generateCsvData(userId, userType, searchRequestIds);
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
      subject: `Booking Data CSV for ${userType.charAt(0).toUpperCase() + userType.slice(1)} ${userId}`,
      text: `Attached is the CSV file containing booking data for the selected search requests.`,
      attachments: [
        {
          filename: `bookings_${userType}_${userId}_${Date.now()}.csv`,
          content: csvBuffer,
          contentType: 'text/csv',
        },
      ],
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: `CSV sent successfully to ${email}` });
  } catch (error) {
    console.error('Error sending CSV email:', { error: error.message, stack: error.stack, userId: req.params.userId, userType: req.params.userType });
    res.status(500).json({ error: 'Failed to send CSV email', details: error.message });
  }
};

module.exports = { getUserBookings, getUserBookingBySearchId, getUserImportBookings, getProjectsBookings, downloadCsv, sendCsvEmail };



// const { BookingTraveler, AirSegment, AirPricingInfo } = require('../../models/PNRs');
// const SearchRequest = require('../../models/SearchRequest');
// const { PNR } = require('../../models/PNR');
// const { Agents } = require('../../models/Agents');
// const SectorDetails = require('../../models/sectorDetails');

// // const getAgentBookings = async (req, res) => {
// //   try {
// //     const { agentId } = req.params;

// //     // Input validation
// //     if (!agentId) {
// //       console.error('Agent ID missing in request', { agentId });
// //       return res.status(400).json({ error: 'Agent ID is required' });
// //     }

// //     // Verify agent exists
// //     const agent = await Agents.findOne({ where: { agentId: agentId } });
// //     if (!agent) {
// //       console.error('Agent not found', { agentId });
// //       return res.status(404).json({ error: 'Agent not found' });
// //     }

// //     // Verify models are defined
// //     if (!SearchRequest || !PNR || !BookingTraveler || !AirSegment || !AirPricingInfo) {
// //       console.error('One or more models are undefined', { models: { SearchRequest, PNR, BookingTraveler, AirSegment, AirPricingInfo } });
// //       throw new Error('Required model(s) not defined');
// //     }

// //     // Fetch all RequestLogs for the agent with related PNR and other associated data
// //     const requestLogs = await SearchRequest.findAll({
// //       where: { agentId },
// //       include: [
// //         {
// //           model: PNR,
// //           required: false, // Left join to include RequestLogs even if no PNR is linked
// //           attributes: [
// //             'id', 'TraceId', 'TransactionId', 'ResponseTime', 'ResponseMessage',
// //             'Version', 'Status', 'ActionStatus', 'ProviderReservationInfo',
// //             'GeneralRemark', 'AgencyInfo', 'AgencyContactInfo', 'FormOfPayment',
// //             'LocatorCode', 'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey', 'agentName'
// //           ],
// //           include: [
// //             {
// //               model: BookingTraveler,
// //               required: false, // Ensure no data loss if no travelers
// //               attributes: [
// //                 'id', 'Key', 'TravelerType', 'BookingTravelerName', 'PhoneNumber', 'Email', 'SSR', 'Address',
// //                 'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey'
// //               ],
// //             },
// //             {
// //               model: AirSegment,
// //               required: false, // Ensure no data loss if no segments
// //               attributes: [
// //                 'id', 'Key', 'Group', 'Carrier', 'CabinClass', 'FlightNumber', 'ProviderCode',
// //                 'Origin', 'Destination', 'DepartureTime', 'ArrivalTime', 'TravelTime',
// //                 'Distance', 'ClassOfService', 'ETicketability', 'Equipment', 'Status',
// //                 'ChangeOfPlane', 'GuaranteedPaymentCarrier', 'ProviderReservationInfoRef',
// //                 'TravelOrder', 'ProviderSegmentOrder', 'OptionalServicesIndicator',
// //                 'AvailabilitySource', 'LinkAvailability', 'FlightDetails', 'SellMessage',
// //                 'createdAt', 'updatedAt', 'agentId', 'agentUniqueKey'
// //               ],
// //             },
// //             {
// //               model: AirPricingInfo,
// //               required: false, // Ensure no data loss if no pricing info
// //               attributes: [
// //                 'id', 'Key', 'TotalPrice', 'BasePrice', 'ApproximateTotalPrice',
// //                 'ApproximateBasePrice', 'Taxes', 'LatestTicketingTime', 'TrueLastDateToTicket',
// //                 'PricingMethod', 'Refundable', 'Exchangeable', 'IncludesVAT', 'ETicketability',
// //                 'PlatingCarrier', 'ProviderCode', 'ProviderReservationInfoRef', 'AirPricingInfoGroup',
// //                 'PricingType', 'FareCalculationInd', 'FareInfo', 'BookingInfo', 'TaxInfo',
// //                 'FareCalc', 'PassengerType', 'BookingTravelerRef', 'ChangePenalty', 'CancelPenalty',
// //                 'AirPricingModifiers', 'TicketingModifiersRef', 'createdAt', 'updatedAt',
// //                 'agentId', 'agentUniqueKey'
// //               ],
// //             },
// //           ],
// //         },
// //       ],
// //       attributes: [
// //         'id', 'agentId', 'agentUniqueKey', 'orgName', 'origin', 'destination',
// //         'originAirport', 'destinationAirport', 'departureDate', 'returnDate', 'adults',
// //         'children', 'infants', 'bookingClass',
// //         'multiCity', 'tripType', 'isInternationalTrip', 'createdAt', 'updatedAt'
// //       ],
// //     });

// //     if (!requestLogs.length) {
// //       console.error('No request logs found for agent', { agentId });
// //       return res.status(200).json({ message: 'No request logs found for this agent', requestLogs: [] });
// //     }

// //     // Transform response to parse JSON string fields
// //     const transformedRequestLogs = requestLogs.map(requestLog => {
// //       const parseIfString = (value, fieldName, recordId) => {
// //         if (typeof value === 'string') {
// //           try {
// //             return JSON.parse(value);
// //           } catch (e) {
// //             console.error(`Failed to parse JSON for field ${fieldName} in RequestLog ${recordId}`, { error: e.message });
// //             return value || (Array.isArray(value) ? [] : {});
// //           }
// //         }
// //         return value || (Array.isArray(value) ? [] : {});
// //       };

// //       return {
// //         ...requestLog.dataValues,
// //         multiCity: parseIfString(requestLog.multiCity, 'multiCity', requestLog.id),
// //         PNR: requestLog.PNR && requestLog.PNR.length > 0 ? requestLog.PNR.map(pnr => ({
// //           ...pnr.dataValues,
// //           ResponseMessage: parseIfString(pnr.ResponseMessage, 'ResponseMessage', pnr.id),
// //           ActionStatus: parseIfString(pnr.ActionStatus, 'ActionStatus', pnr.id),
// //           ProviderReservationInfo: parseIfString(pnr.ProviderReservationInfo, 'ProviderReservationInfo', pnr.id),
// //           GeneralRemark: parseIfString(pnr.GeneralRemark, 'GeneralRemark', pnr.id),
// //           AgencyInfo: parseIfString(pnr.AgencyInfo, 'AgencyInfo', pnr.id),
// //           AgencyContactInfo: parseIfString(pnr.AgencyContactInfo, 'AgencyContactInfo', pnr.id),
// //           FormOfPayment: parseIfString(pnr.FormOfPayment, 'FormOfPayment', pnr.id),
// //           BookingTravelers: pnr.BookingTravelers.map(traveler => ({
// //             ...traveler.dataValues,
// //             BookingTravelerName: parseIfString(traveler.BookingTravelerName, 'BookingTravelerName', traveler.id),
// //             PhoneNumber: parseIfString(traveler.PhoneNumber, 'PhoneNumber', traveler.id),
// //             Email: parseIfString(traveler.Email, 'Email', traveler.id),
// //             SSR: parseIfString(traveler.SSR, 'SSR', traveler.id),
// //             Address: parseIfString(traveler.Address, 'Address', traveler.id),
// //           })),
// //           AirSegments: pnr.AirSegments.map(segment => ({
// //             ...segment.dataValues,
// //             FlightDetails: parseIfString(segment.FlightDetails, 'FlightDetails', segment.id),
// //             SellMessage: parseIfString(segment.SellMessage, 'SellMessage', segment.id),
// //           })),
// //           AirPricingInfos: pnr.AirPricingInfos.map(pricing => ({
// //             ...pricing.dataValues,
// //             FareInfo: parseIfString(pricing.FareInfo, 'FareInfo', pricing.id),
// //             BookingInfo: parseIfString(pricing.BookingInfo, 'BookingInfo', pricing.id),
// //             TaxInfo: parseIfString(pricing.TaxInfo, 'TaxInfo', pricing.id),
// //             FareCalc: parseIfString(pricing.FareCalc, 'FareCalc', pricing.id),
// //             PassengerType: parseIfString(pricing.PassengerType, 'PassengerType', pricing.id),
// //             BookingTravelerRef: parseIfString(pricing.BookingTravelerRef, 'BookingTravelerRef', pricing.id),
// //             ChangePenalty: parseIfString(pricing.ChangePenalty, 'ChangePenalty', pricing.id),
// //             CancelPenalty: parseIfString(pricing.CancelPenalty, 'CancelPenalty', pricing.id),
// //             AirPricingModifiers: parseIfString(pricing.AirPricingModifiers, 'AirPricingModifiers', pricing.id),
// //           })),
// //         })) : [],
// //       };
// //     });

// //     return res.status(200).json({ requestLogs: transformedRequestLogs });
// //   } catch (error) {
// //     console.error('Error fetching request logs:', { error: error.message, stack: error.stack, agentId: req.params.agentId });
// //     return res.status(500).json({ error: 'Failed to fetch request logs', details: error.message });
// //   }
// // };

// const getAgentBookings = async (req, res) => {
//   try {
//     const { agentId } = req.params;

//     // Input validation
//     if (!agentId) {
//       console.error('Agent ID missing in request', { agentId });
//       return res.status(400).json({ error: 'Agent ID is required' });
//     }

//     // Verify agent exists
//     const agent = await Agents.findOne({ where: { agentId: agentId } });
//     if (!agent) {
//       console.error('Agent not found', { agentId });
//       return res.status(404).json({ error: 'Agent not found' });
//     }

//     // Fetch all RequestLogs for the agent with related flight booking and other associated data
//     const searchRequestLogs = await SearchRequest.findAll({
//       where: { agentId },    
//     });

//     console.log(searchRequestLogs)

//     if (!searchRequestLogs.length) {
//       console.error('No request logs found for agent', { agentId });
//       return res.status(200).json({ message: 'No request logs found for this agent', searchRequestLogs: [] });
//     }

//      // ✅ Corrected Code
//      const sectorDetails =  await Promise.all(
//         searchRequestLogs.map(async (searchRequest) => {
//           const sectorDetailsIds = searchRequest?.sectorDetailsIds || [];
//           // Fetch all related SectorDetails for this searchRequest
//           return Promise.all(
//             sectorDetailsIds.map((id) => SectorDetails.findByPk(id))
//           );
//         })
//       );

//       console.log(sectorDetails)

//     // Transform response to parse JSON string fields
//     const transformedRequestLogs = searchRequestLogs.map(requestLog => {
//       const parseIfString = (value, fieldName, recordId) => {
//         if (typeof value === 'string') {
//           try {
//             return JSON.parse(value);
//           } catch (e) {
//             console.error(`Failed to parse JSON for field ${fieldName} in RequestLog ${recordId}`, { error: e.message });
//             return value || (Array.isArray(value) ? [] : {});
//           }
//         }
//         return value || (Array.isArray(value) ? [] : {});
//       };

//       return {
//         ...requestLog.dataValues,
//         multiCity: parseIfString(requestLog.multiCity, 'multiCity', requestLog.id),
//         PNR: requestLog.PNR && requestLog.PNR.length > 0 ? requestLog.PNR.map(pnr => ({
//           ...pnr.dataValues,
//           ResponseMessage: parseIfString(pnr.ResponseMessage, 'ResponseMessage', pnr.id),
//           ActionStatus: parseIfString(pnr.ActionStatus, 'ActionStatus', pnr.id),
//           ProviderReservationInfo: parseIfString(pnr.ProviderReservationInfo, 'ProviderReservationInfo', pnr.id),
//           GeneralRemark: parseIfString(pnr.GeneralRemark, 'GeneralRemark', pnr.id),
//           AgencyInfo: parseIfString(pnr.AgencyInfo, 'AgencyInfo', pnr.id),
//           AgencyContactInfo: parseIfString(pnr.AgencyContactInfo, 'AgencyContactInfo', pnr.id),
//           FormOfPayment: parseIfString(pnr.FormOfPayment, 'FormOfPayment', pnr.id),
//           BookingTravelers: pnr.BookingTravelers.map(traveler => ({
//             ...traveler.dataValues,
//             BookingTravelerName: parseIfString(traveler.BookingTravelerName, 'BookingTravelerName', traveler.id),
//             PhoneNumber: parseIfString(traveler.PhoneNumber, 'PhoneNumber', traveler.id),
//             Email: parseIfString(traveler.Email, 'Email', traveler.id),
//             SSR: parseIfString(traveler.SSR, 'SSR', traveler.id),
//             Address: parseIfString(traveler.Address, 'Address', traveler.id),
//           })),
//           AirSegments: pnr.AirSegments.map(segment => ({
//             ...segment.dataValues,
//             FlightDetails: parseIfString(segment.FlightDetails, 'FlightDetails', segment.id),
//             SellMessage: parseIfString(segment.SellMessage, 'SellMessage', segment.id),
//           })),
//           AirPricingInfos: pnr.AirPricingInfos.map(pricing => ({
//             ...pricing.dataValues,
//             FareInfo: parseIfString(pricing.FareInfo, 'FareInfo', pricing.id),
//             BookingInfo: parseIfString(pricing.BookingInfo, 'BookingInfo', pricing.id),
//             TaxInfo: parseIfString(pricing.TaxInfo, 'TaxInfo', pricing.id),
//             FareCalc: parseIfString(pricing.FareCalc, 'FareCalc', pricing.id),
//             PassengerType: parseIfString(pricing.PassengerType, 'PassengerType', pricing.id),
//             BookingTravelerRef: parseIfString(pricing.BookingTravelerRef, 'BookingTravelerRef', pricing.id),
//             ChangePenalty: parseIfString(pricing.ChangePenalty, 'ChangePenalty', pricing.id),
//             CancelPenalty: parseIfString(pricing.CancelPenalty, 'CancelPenalty', pricing.id),
//             AirPricingModifiers: parseIfString(pricing.AirPricingModifiers, 'AirPricingModifiers', pricing.id),
//           })),
//         })) : [],
//       };
//     });

//     return res.status(200).json({ searchRequestLogs: searchRequestLogs,
//       sectorDetails: sectorDetails
//      });
//   } catch (error) {
//     console.error('Error fetching request logs:', { error: error.message, stack: error.stack, agentId: req.params.agentId });
//     return res.status(500).json({ error: 'Failed to fetch request logs', details: error.message });
//   }
// };

// module.exports = { getAgentBookings };
