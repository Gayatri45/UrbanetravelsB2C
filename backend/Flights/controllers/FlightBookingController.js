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
const { Cooperate, Staff, CorperateProduction, CorperateProject, GST } = require('../../models/Cooperate');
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

    const StaffDetails = await Staff.findOne({ where: { staffId: searchRequest?.staffId  } }); 
    let Productions = null;
    let Projects = null;
    // ✅ Fetch Productions with GST
    if (searchRequest?.ProductionId) {
      Productions = await CorperateProduction.findOne({
        where: { productionId: searchRequest.ProductionId },
      });

      if (Productions) {
        const gstDetails = await GST.findOne({
          where: { gstId: Productions.gstId },
        });
        Productions = {
          ...Productions.toJSON?.(),
          gstDetails: gstDetails ? gstDetails.toJSON?.() : null,
        };
      }
    }
    // ✅ Fetch Projects
    if (searchRequest?.ProjectId) {
      Projects = await CorperateProject.findOne({
        where: { corperateProjectId: searchRequest.ProjectId },
      });

      if (Projects) {
        Projects = Projects.toJSON?.();
      }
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
      StaffDetails,
      Projects,
      Productions,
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
          Projects = await CorperateProject.findOne({ where: { corperateProjectId: request?.ProjectId  } }); 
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

        console.log("flightBookingIds ", flightBookingIds);
        // Fetch sector details
        const sectorDetailsList = await Promise.all(
          sectorIds.map((id) =>
            SectorDetails.findOne({ where: { sectorDetailsId: id } })
          )
        );
        console.log("productionId ", productionId)
        console.log("corperateProjectId ", corperateProjectId)
        // Fetch flight bookings
        const flightBookingList = await Promise.all(
          flightBookingIds.map(async (id) => {
            const booking = await FlightBooking.findOne({ where: { flightBookingId: id, IsImportPNR: false, } }); // ProductionId: productionId, ProjectId: corperateProjectId,
            console.log("booking ", booking)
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
    if (!['agent', 'staff'].includes(userType)) {
      throw new Error('Invalid user type');
    }

    const userModel = userType === 'agent' ? Agents : Staff;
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
    const searchRequests = await SearchRequest.findAll({
      where: { [userType === 'agent' ? 'agentId' : 'staffId']: userId, searchRequestId: searchRequestIds },    
    });

    // console.log("searchRequests ", searchRequests)
    const csvData = [];
    for (const log of searchRequests) {

      const sectorIds = log?.sectorDetailsIds || [];
      const flightBookingIds = log?.flightBookingIds || [];

      // Fetch sector details
      const sectorDetailsList = await Promise.all(
        sectorIds.map((id) =>
          SectorDetails.findOne({ where: { sectorDetailsId: id } })
        )
      );
      // console.log("sectorDetailsList ", sectorDetailsList)
      const sectorData = sectorDetailsList.map((sector) => ({
        Origin: sector?.origin || 'N/A',
        Destination: sector.destination || 'N/A',
        DepartureDate: sector.departureDate ? new Date(sector.departureDate).toISOString() : 'N/A',
        ReturnDate: sector.returnDate ? new Date(sector.returnDate).toISOString() : 'N/A',         
      }));

      // console.log("sectorData",sectorData)
        
      const logData = {
        SearchRequestID: log.searchRequestId,
        [`${userType.charAt(0).toUpperCase() + userType.slice(1)}ID`]: log[userType === 'agent' ? 'agentId' : 'staffId'],
        [`${userType.charAt(0).toUpperCase() + userType.slice(1)}UniqueKey`]: log[userType === 'agent' ? 'agentUniqueKey' : 'staffUniqueKey'],
        [`${userType.charAt(0).toUpperCase() + userType.slice(1)}Name`]: user[userType === 'agent' ? 'agentName' : 'name'] || '',
        TripType: log.tripType, 
        Origin: sectorData[0]?.Origin,
        Destination: sectorData[0].Destination,
        DepartureDate: sectorData[0].DepartureDate,
        ReturnDate: sectorData[0].ReturnDate,        
        Adults: log.adults || 0,
        Children: log.children || 0,
        Infants: log.infants || 0,      
        BookingClass: log.bookingClass || 'N/A',
        MultiCity: JSON.stringify(parseIfString(log.multiCity, 'multiCity', log.searchRequestId)),
        IsInternationalTrip: log.isInternationalTrip ? 'Yes' : 'No',
        GDSPNR : log.gdsLocatorCodes,
        AirlinePNR: log.airlineLocatorCodes,
        SearchRequestCreatedAt: new Date(log.createdAt),
        SearchRequestUpdatedAt: new Date(log.updatedAt),
      };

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

      if (flightBookingList && flightBookingList.length > 0) {
        for (const booking of flightBookingList) {
          const bookingData = {
            ...logData,
            Booking_ID: booking.flightBookingId,
            Booking_LocatorCode: booking.LocatorCode,
            Booking_TransactionId: booking.TransactionId || 'N/A',
            Booking_Status: booking.Status || 'N/A',
            Booking_Name: booking[userType === 'agent' ? 'agentName' : 'staffName'] || 'N/A',
            Booking_ProviderReservationInfo: JSON.stringify(
              parseIfString(booking.ProviderReservationInfo, 'ProviderReservationInfo', booking.flightBookingId)
            ),
            Booking_AgencyInfo: JSON.stringify(
              parseIfString(booking.AgencyInfo, 'AgencyInfo', booking.flightBookingId)
            ),
            Booking_FormOfPayment: JSON.stringify(
              parseIfString(booking.FormOfPayment, 'FormOfPayment', booking.flightBookingId)
            ),
          };

          // process travelers (merge all travelers into JSON array)
          let travelerData = {};
          if (booking.FlightTravelersList && booking.FlightTravelersList.length > 0) {
            travelerData = {
              Traveler_ID: JSON.stringify(booking.FlightTravelersList.map(t => t.fightTravelersId)),
              Traveler_Type: JSON.stringify(booking.FlightTravelersList.map(t => t.TravelerType || 'ADT')),
              Traveler_Name: JSON.stringify(
                booking.FlightTravelersList.map(
                  t => `${t.Prefix || ''} ${t.FirstName || ''} ${t.LastName || ''}`.trim()
                )
              ),
              Traveler_Email: JSON.stringify(
                booking.FlightTravelersList.map(t =>
                  t.EmailID?.[0]?.EmailID || (Array.isArray(t.EmailID) ? t.EmailID?.[0]?.EmailID : 'N/A')
                )
              ),
              Traveler_Phone: JSON.stringify(
                booking.FlightTravelersList.map(t =>
                  t.PhoneNumber?.[0]?.Number || (Array.isArray(t.PhoneNumber) ? t.PhoneNumber?.[0]?.Number : 'N/A')
                )
              ),
              Traveler_Address: JSON.stringify(
                booking.FlightTravelersList.map(
                  t =>
                    `${t.AddressName || ''} ${t.Street || ''} ${t.City || ''} ${t?.State || ''} ${t?.Country || ''} ${
                      t?.PostalCode || ''
                    }`.trim()
                )
              ),
            };
          }

          // process air segments (merge all into JSON arrays)
          let segmentData = {};
          if (booking.AirSegmentList && booking.AirSegmentList.length > 0) {
            segmentData = {
              AirSegment_ID: JSON.stringify(booking.AirSegmentList.map(s => s.segmentId)),
              AirSegment_Carrier: JSON.stringify(booking.AirSegmentList.map(s => s.Carrier || 'N/A')),
              AirSegment_FlightNumber: JSON.stringify(booking.AirSegmentList.map(s => s.FlightNumber || 'N/A')),
              AirSegment_Origin: JSON.stringify(booking.AirSegmentList.map(s => s.Origin || 'N/A')),
              AirSegment_Destination: JSON.stringify(booking.AirSegmentList.map(s => s.Destination || 'N/A')),
              AirSegment_DepartureTime: JSON.stringify(booking.AirSegmentList.map(s => s.DepartureTime || 'N/A')),
              AirSegment_ArrivalTime: JSON.stringify(booking.AirSegmentList.map(s => s.ArrivalTime || 'N/A')),
              AirSegment_CabinClass: JSON.stringify(booking.AirSegmentList.map(s => s.CabinClass || 'N/A')),
              AirSegment_ClassOfService: JSON.stringify(booking.AirSegmentList.map(s => s.ClassOfService || 'N/A')),
              AirSegment_Equipment: JSON.stringify(booking.AirSegmentList.map(s => s.Equipment || 'N/A')),
              AirSegment_Status: JSON.stringify(booking.AirSegmentList.map(s => s.Status || 'N/A')),
              AirSegment_ETicketability: JSON.stringify(booking.AirSegmentList.map(s => s.ETicketability || 'N/A')),
              AirSegment_AvailabilitySource: JSON.stringify(booking.AirSegmentList.map(s => s.AvailabilitySource || 'N/A')),
              AirSegment_ChangeOfPlane: JSON.stringify(booking.AirSegmentList.map(s => s.ChangeOfPlane || 'N/A')),
              AirSegment_Group: JSON.stringify(booking.AirSegmentList.map(s => s.Group || 'N/A')),
              AirSegment_Key: JSON.stringify(booking.AirSegmentList.map(s => s.Key || 'N/A')),
              AirSegment_OriginTerminal: JSON.stringify(booking.AirSegmentList.map(s => s.OriginTerminal || 'N/A')),
              AirSegment_DestinationTerminal: JSON.stringify(booking.AirSegmentList.map(s => s.DestinationTerminal || 'N/A')),
              AirSegment_TravelTime: JSON.stringify(booking.AirSegmentList.map(s => s.TravelTime || 'N/A')),
              AirSegment_FlightTime: JSON.stringify(booking.AirSegmentList.map(s => s.FlightTime || 'N/A')),
              AirSegment_ProviderCode: JSON.stringify(booking.AirSegmentList.map(s => s.ProviderCode || 'N/A')),
              AirSegment_ProviderReservationInfoRef: JSON.stringify(
                booking.AirSegmentList.map(s => s.ProviderReservationInfoRef || 'N/A')
              ),
              AirSegment_ProviderSegmentOrder: JSON.stringify(booking.AirSegmentList.map(s => s.ProviderSegmentOrder || 'N/A')),
              AirSegment_OptionalServicesIndicator: JSON.stringify(
                booking.AirSegmentList.map(s => s.OptionalServicesIndicator || 'N/A')
              ),
              AirSegment_GuaranteedPaymentCarrier: JSON.stringify(
                booking.AirSegmentList.map(s => s.GuaranteedPaymentCarrier || 'N/A')
              ),
              AirSegment_MarriageGroup: JSON.stringify(booking.AirSegmentList.map(s => s.MarriageGroup || 'N/A')),
              AirSegment_LinkAvailability: JSON.stringify(booking.AirSegmentList.map(s => s.LinkAvailability || 'N/A')),
              AirSegment_ElStat: JSON.stringify(booking.AirSegmentList.map(s => s.ElStat || 'N/A')),
              AirSegment_FlightDetailsElStat: JSON.stringify(booking.AirSegmentList.map(s => s.FlightDetailsElStat || 'N/A')),
              AirSegment_AutomatedCheckin: JSON.stringify(booking.AirSegmentList.map(s => (s.AutomatedCheckin ? 'Yes' : 'No'))),
              AirSegment_SellMessage: JSON.stringify(booking.AirSegmentList.map(s => s.SellMessage || {})),
              AirSegment_AirConnection: JSON.stringify(booking.AirSegmentList.map(s => s.airConnection || {})),
              AirSegment_CreatedAt: JSON.stringify(booking.AirSegmentList.map(s => new Date(s.createdAt).toISOString())),
              AirSegment_UpdatedAt: JSON.stringify(booking.AirSegmentList.map(s => new Date(s.updatedAt).toISOString())),
            };
          }

          // process pricing info (merge all into JSON arrays)
          let pricingData = {};
          if (booking.AirPricingInfo && booking.AirPricingInfo.length > 0) {
            pricingData = {
              AirPricingInfo_ID: JSON.stringify(booking.AirPricingInfo.map(p => p.airPricingInfoId || 'N/A')),
              AirPricingInfoGroup: JSON.stringify(booking.AirPricingInfo.map(p => p.AirPricingInfoGroup || 'N/A')),
              AirPricingInfo_AirPricingModifiers: JSON.stringify(booking.AirPricingInfo.map(p => p.AirPricingModifiers || {})),
              AirPricingInfo_ApproximateBasePrice: JSON.stringify(booking.AirPricingInfo.map(p => p.ApproximateBasePrice || 'N/A')),
              AirPricingInfo_ApproximateTotalPrice: JSON.stringify(booking.AirPricingInfo.map(p => p.ApproximateTotalPrice || 'N/A')),
              AirPricingInfo_BasePrice: JSON.stringify(booking.AirPricingInfo.map(p => p.BasePrice || 'N/A')),
              AirPricingInfo_TotalPrice: JSON.stringify(booking.AirPricingInfo.map(p => p.TotalPrice || 'N/A')),
              AirPricingInfo_SellPrice: JSON.stringify(booking.AirPricingInfo.map(p => p.SellPrice || 'N/A')),
              AirPricingInfo_Taxes: JSON.stringify(booking.AirPricingInfo.map(p => p.Taxes || 'N/A')),
              AirPricingInfo_Refundable: JSON.stringify(booking.AirPricingInfo.map(p => p.Refundable || 'N/A')),
              AirPricingInfo_Exchangeable: JSON.stringify(booking.AirPricingInfo.map(p => p.Exchangeable || 'N/A')),
              AirPricingInfo_ETicketability: JSON.stringify(booking.AirPricingInfo.map(p => p.ETicketability || 'N/A')),
              AirPricingInfo_IncludesVAT: JSON.stringify(booking.AirPricingInfo.map(p => p.IncludesVAT || 'N/A')),
              AirPricingInfo_ElStat: JSON.stringify(booking.AirPricingInfo.map(p => p.ElStat || 'N/A')),
              AirPricingInfo_Key: JSON.stringify(booking.AirPricingInfo.map(p => p.Key || 'N/A')),
              AirPricingInfo_LatestTicketingTime: JSON.stringify(booking.AirPricingInfo.map(p => p.LatestTicketingTime || 'N/A')),
              AirPricingInfo_TrueLastDateToTicket: JSON.stringify(booking.AirPricingInfo.map(p => p.TrueLastDateToTicket || 'N/A')),
              AirPricingInfo_PlatingCarrier: JSON.stringify(booking.AirPricingInfo.map(p => p.PlatingCarrier || 'N/A')),
              AirPricingInfo_PricingMethod: JSON.stringify(booking.AirPricingInfo.map(p => p.PricingMethod || 'N/A')),
              AirPricingInfo_PricingType: JSON.stringify(booking.AirPricingInfo.map(p => p.PricingType || 'N/A')),
              AirPricingInfo_ProviderCode: JSON.stringify(booking.AirPricingInfo.map(p => p.ProviderCode || 'N/A')),
              AirPricingInfo_ProviderReservationInfoRef: JSON.stringify(booking.AirPricingInfo.map(p => p.ProviderReservationInfoRef || 'N/A')),
              AirPricingInfo_BookingTravelerRef: JSON.stringify(booking.AirPricingInfo.map(p => p.BookingTravelerRef || [])),
              AirPricingInfo_CancelPenalty: JSON.stringify(booking.AirPricingInfo.map(p => p.CancelPenalty || [])),
              AirPricingInfo_ChangePenalty: JSON.stringify(booking.AirPricingInfo.map(p => p.ChangePenalty || [])),
              AirPricingInfo_FareCalc: JSON.stringify(booking.AirPricingInfo.map(p => p.FareCalc || {})),
              AirPricingInfo_FareCalculationInd: JSON.stringify(booking.AirPricingInfo.map(p => p.FareCalculationInd || 'N/A')),
              AirPricingInfo_TicketingModifiersRef: JSON.stringify(booking.AirPricingInfo.map(p => p.TicketingModifiersRef || [])),
              AirPricingInfo_BookingInfoIds: JSON.stringify(booking.AirPricingInfo.map(p => p.BookingInfoIds || [])),
              AirPricingInfo_PassengerTypeIds: JSON.stringify(booking.AirPricingInfo.map(p => p.PassengerTypeIds || [])),
              AirPricingInfo_FareInfoIds: JSON.stringify(booking.AirPricingInfo.map(p => p.FareInfoIds || [])),
              AirPricingInfo_TaxInfoIds: JSON.stringify(booking.AirPricingInfo.map(p => p.TaxInfoIds || [])),
            };
          }

          // finally push the merged single row
          csvData.push({
            ...bookingData,
            ...travelerData,
            ...segmentData,
            ...pricingData,
          });
        }
      } else {
        csvData.push(logData);
      }
    }

    console.log(csvData)

    const fields = [
      // Request-level fields
      'SearchRequestID',
      `${userType.charAt(0).toUpperCase() + userType.slice(1)}ID`,
      `${userType.charAt(0).toUpperCase() + userType.slice(1)}UniqueKey`,
      `${userType.charAt(0).toUpperCase() + userType.slice(1)}Name`,
      'TripType', 'Origin', 'Destination',
      'DepartureDate', 'ReturnDate', 'Adults', 'Children', 'Infants',
      'BookingClass', 'MultiCity', 'IsInternationalTrip', 'GDSPNR', 'AirlinePNR',

      // Booking-level fields
      'Booking_ID', 'Booking_LocatorCode', 'Booking_TransactionId',
      'Booking_Status', 'Booking_Name', 'Booking_ProviderReservationInfo', 
      'Booking_AgencyInfo', 'Booking_FormOfPayment',

      // Traveler-level fields
      'Traveler_ID', 'Traveler_Type', 'Traveler_Name', 'Traveler_Email', 
      'Traveler_Phone', 'Traveler_Address',

      // AirSegment-level fields (expanded to match model)
      'AirSegment_ID',
      'AirSegment_Carrier',
      'AirSegment_FlightNumber',
      'AirSegment_Origin',
      'AirSegment_Destination',
      'AirSegment_DepartureTime',
      'AirSegment_ArrivalTime',
      'AirSegment_CabinClass',
      'AirSegment_ClassOfService',
      'AirSegment_Equipment',
      'AirSegment_Status',
      'AirSegment_ETicketability',
      'AirSegment_AvailabilitySource',
      'AirSegment_ChangeOfPlane',
      'AirSegment_Group',
      'AirSegment_Key',
      'AirSegment_OriginTerminal',
      'AirSegment_DestinationTerminal',
      'AirSegment_TravelTime',
      'AirSegment_FlightTime',
      'AirSegment_ProviderCode',
      'AirSegment_ProviderReservationInfoRef',
      'AirSegment_ProviderSegmentOrder',
      'AirSegment_OptionalServicesIndicator',
      'AirSegment_GuaranteedPaymentCarrier',
      'AirSegment_MarriageGroup',
      'AirSegment_LinkAvailability',
      'AirSegment_ElStat',
      'AirSegment_FlightDetailsElStat',
      'AirSegment_AutomatedCheckin',
      'AirSegment_SellMessage',
      'AirSegment_AirConnection',

      // AirPricingInfo-level fields (expanded to match model)
      'AirPricingInfo_ID',
      'AirPricingInfoGroup',
      'AirPricingInfo_AirPricingModifiers',
      'AirPricingInfo_ApproximateBasePrice',
      'AirPricingInfo_ApproximateTotalPrice',
      'AirPricingInfo_BasePrice',
      'AirPricingInfo_TotalPrice',
      'AirPricingInfo_SellPrice',
      'AirPricingInfo_Taxes',
      'AirPricingInfo_Refundable',
      'AirPricingInfo_Exchangeable',
      'AirPricingInfo_ETicketability',
      'AirPricingInfo_IncludesVAT',
      'AirPricingInfo_ElStat',
      'AirPricingInfo_Key',
      'AirPricingInfo_LatestTicketingTime',
      'AirPricingInfo_TrueLastDateToTicket',
      'AirPricingInfo_PlatingCarrier',
      'AirPricingInfo_PricingMethod',
      'AirPricingInfo_PricingType',
      'AirPricingInfo_ProviderCode',
      'AirPricingInfo_ProviderReservationInfoRef',
      'AirPricingInfo_BookingTravelerRef',
      'AirPricingInfo_CancelPenalty',
      'AirPricingInfo_ChangePenalty',
      'AirPricingInfo_FareCalc',
      'AirPricingInfo_FareCalculationInd',
      'AirPricingInfo_TicketingModifiersRef',
      'AirPricingInfo_BookingInfoIds',
      'AirPricingInfo_PassengerTypeIds',
      'AirPricingInfo_FareInfoIds',
      'AirPricingInfo_TaxInfoIds',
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

    if (!userId || !userType || !['agent', 'staff'].includes(userType) || !searchRequestIds || !Array.isArray(searchRequestIds) || searchRequestIds.length === 0) {
      return res.status(400).json({ error: 'User ID, valid user type (agent or cooperate), and searchRequestIds are required' });
    }

    const userModel = userType === 'agent' ? Agents : Staff;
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

    if (!userId || !userType || !['agent', 'staff'].includes(userType) || !searchRequestIds || !Array.isArray(searchRequestIds) || searchRequestIds.length === 0 || !email) {
      return res.status(400).json({ error: 'User ID, valid user type (agent or cooperate), searchRequestIds, and email are required' });
    }

    const userModel = userType === 'agent' ? Agents : Staff;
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

// --------------------------
// New: sendFlightInvoicePDF
// --------------------------
const sendFlightInvoicePDF = async (req, res) => {
  try {
    const { userId, userType } = req.params;

    console.log(req.params);
    console.log(userId);
    console.log(userType);

    if (!userId || !userType || !['agent', 'staff'].includes(userType)) {
      return res.status(400).json({ error: 'User ID, valid user type (agent or staff) are required' });
    }

    const email = "gayatri251101@gmail.com";
    console.log(email)
    const userModel = userType === 'agent' ? Agents : Staff;
    let user;
    if(userType === 'agent'){
      user = await userModel.findOne({ where: { agentId: userId } });
    } else {
      user = await userModel.findOne({ where: { staffId: userId } });
    }
    // console.log("userType ", user);

    if (!user) {
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }

    // PDF file is sent from frontend as multipart/form-data
    // if (!req.files || !req.files.pdf) {
    //   return res.status(400).json({ error: 'PDF file is required' });
    // }

    // const pdfFile = req.files.pdf; // Using express-fileupload
    // const pdfBuffer = pdfFile.data;

    // const transporter = nodemailer.createTransport({
    //   service: 'gmail',
    //   auth: {
    //     user: process.env.EMAIL_USER,
    //     pass: process.env.EMAIL_PASS,
    //   },
    // });

    // const mailOptions = {
    //   from: process.env.EMAIL_USER,
    //   to: email,
    //   subject: `Flight Invoice PDF for ${userType.charAt(0).toUpperCase() + userType.slice(1)} ${userId}`,
    //   text: 'Attached is your flight invoice PDF.',
    //   attachments: [
    //     {
    //       filename: pdfFile.name,
    //       content: pdfBuffer,
    //       contentType: 'application/pdf',
    //     },
    //   ],
    // };

    // await transporter.sendMail(mailOptions);

     const pdfPath = req.file.path;

      // Setup transporter
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
      // console.log("user?.name ", user?.name)

    // Send email with attachment
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Flight Invoice from ${userType} ${user?.name}`,
      text: "Attached is your flight invoice PDF.",
      attachments: [
        {
          filename: req.file.originalname,
          path: pdfPath,
          contentType: "application/pdf",
        },
      ],
    };

    await transporter.sendMail(mailOptions);
    
    res.status(200).json({ message: `Flight invoice PDF sent successfully to ${email}` });
  } catch (error) {
    console.error('Error sending Flight Invoice PDF:', error);
    res.status(500).json({ error: 'Failed to send Flight Invoice PDF', details: error.message });
  }
};

const sendFlightInvoicePDFToClient = async (req, res) => {
  try {
    const { userId, userType, email } = req.params;
    console.log(req.params);
    console.log(userId);
    console.log(userType);

    if (!userId || !userType || !['agent', 'staff'].includes(userType)) {
      return res.status(400).json({ error: 'User ID, valid user type (agent or staff) are required' });
    }

    const userModel = userType === 'agent' ? Agents : Staff;
    let user;
    if(userType === 'agent'){
      user = await userModel.findOne({ where: { agentId: userId } });
    } else {
      user = await userModel.findOne({ where: { staffId: userId } });
    }
    // console.log("userType ", user);

    if (!user) {
      return res.status(404).json({ error: `${userType.charAt(0).toUpperCase() + userType.slice(1)} not found` });
    }
     const pdfPath = req.file.path;
      // Setup transporter
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    // Send email with attachment
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Flight Invoice from ${userType} ${user?.name}`,
      text: "Attached is your flight invoice PDF.",
      attachments: [
        {
          filename: req.file.originalname,
          path: pdfPath,
          contentType: "application/pdf",
        },
      ],
    };
    await transporter.sendMail(mailOptions);
    
    res.status(200).json({ message: `Flight invoice PDF sent successfully to ${email}` });
  } catch (error) {
    console.error('Error sending Flight Invoice PDF:', error);
    res.status(500).json({ error: 'Failed to send Flight Invoice PDF', details: error.message });
  }
};

module.exports = {
  getUserBookings,
  getUserBookingBySearchId,
  getUserImportBookings,
  getProjectsBookings,
  downloadCsv,
  sendCsvEmail,
  sendFlightInvoicePDF, // <-- Export this
  sendFlightInvoicePDFToClient
};


 // if (flightBookingList && flightBookingList.length > 0) {
      //   for (const booking of flightBookingList) {

      //     // console.log("flightBookingList ", flightBookingList)
      //     const bookingData = {
      //       ...logData,
      //       Booking_ID: booking.flightBookingId,
      //       Booking_LocatorCode: booking.LocatorCode,
      //       Booking_TransactionId: booking.TransactionId || 'N/A',
      //       Booking_Status: booking.Status || 'N/A',
      //       Booking_Name: booking[userType === 'agent' ? 'agentName' : 'staffName'] || 'N/A',          
      //       Booking_ProviderReservationInfo: JSON.stringify(parseIfString(booking.ProviderReservationInfo, 'ProviderReservationInfo', booking.flightBookingId)),
      //       Booking_AgencyInfo: JSON.stringify(parseIfString(booking.AgencyInfo, 'AgencyInfo', booking.flightBookingId)),
      //       Booking_FormOfPayment: JSON.stringify(parseIfString(booking.FormOfPayment, 'FormOfPayment', booking.flightBookingId)),
      //     };

      //     if (booking.FlightTravelersList && booking.FlightTravelersList.length > 0) {
      //       for (const traveler of booking.FlightTravelersList) {
      //         // const travelerName = parseIfString(traveler.BookingTravelerName, 'BookingTravelerName', traveler.id);
      //         // const travelerAddress = parseIfString(traveler.Address, 'Address', traveler.fightTravelersId);
      //         // console.log('traveler ', traveler)
      //         const csvRow = {
      //           ...bookingData,
      //           Traveler_ID: traveler.fightTravelersId,
      //           Traveler_Type: traveler.TravelerType || 'ADT',
      //           Traveler_Name: `${traveler.Prefix || ''} ${traveler.FirstName || ''} ${traveler.LastName || ''}`,
      //           Traveler_Email: traveler.EmailID?.[0]?.EmailID || (Array.isArray(traveler.EmailID) ? traveler.EmailID?.[0]?.EmailID : 'N/A'),
      //           Traveler_Phone: traveler.PhoneNumber?.[0]?.Number || (Array.isArray(traveler.PhoneNumber) ? traveler.PhoneNumber?.[0]?.Number : 'N/A'),
      //           Traveler_Address: `${traveler.AddressName || ''} ${traveler.Street || ''} ${traveler.City || ''} ${traveler?.State || ''}  ${traveler?.Country || ''}  ${traveler?.PostalCode || ''}` || 'N/A',                          
      //         };

      //         if (booking.AirSegmentList && booking.AirSegmentList.length > 0) {
      //           for (const segment of booking.AirSegmentList) {
      //               const segmentRow = {
      //                 ...csvRow,
      //                 AirSegment_ID: segment.segmentId,
      //                 AirSegment_Carrier: segment.Carrier || 'N/A',
      //                 AirSegment_FlightNumber: segment.FlightNumber || 'N/A',
      //                 AirSegment_Origin: segment.Origin || 'N/A',
      //                 AirSegment_Destination: segment.Destination || 'N/A',
      //                 AirSegment_DepartureTime: segment.DepartureTime || 'N/A',   // keep as string
      //                 AirSegment_ArrivalTime: segment.ArrivalTime || 'N/A',
      //                 AirSegment_CabinClass: segment.CabinClass || 'N/A',
      //                 AirSegment_ClassOfService: segment.ClassOfService || 'N/A',
      //                 AirSegment_Equipment: segment.Equipment || 'N/A',
      //                 AirSegment_Status: segment.Status || 'N/A',
      //                 AirSegment_ETicketability: segment.ETicketability || 'N/A',
      //                 AirSegment_AvailabilitySource: segment.AvailabilitySource || 'N/A',
      //                 AirSegment_ChangeOfPlane: segment.ChangeOfPlane || 'N/A',
      //                 AirSegment_Group: segment.Group || 'N/A',
      //                 AirSegment_Key: segment.Key || 'N/A',
      //                 AirSegment_OriginTerminal: segment.OriginTerminal || 'N/A',
      //                 AirSegment_DestinationTerminal: segment.DestinationTerminal || 'N/A',
      //                 AirSegment_TravelTime: segment.TravelTime || 'N/A',
      //                 AirSegment_FlightTime: segment.FlightTime || 'N/A',
      //                 AirSegment_ProviderCode: segment.ProviderCode || 'N/A',
      //                 AirSegment_ProviderReservationInfoRef: segment.ProviderReservationInfoRef || 'N/A',
      //                 AirSegment_ProviderSegmentOrder: segment.ProviderSegmentOrder || 'N/A',
      //                 AirSegment_OptionalServicesIndicator: segment.OptionalServicesIndicator || 'N/A',
      //                 AirSegment_GuaranteedPaymentCarrier: segment.GuaranteedPaymentCarrier || 'N/A',
      //                 AirSegment_MarriageGroup: segment.MarriageGroup || 'N/A',
      //                 AirSegment_LinkAvailability: segment.LinkAvailability || 'N/A',
      //                 AirSegment_ElStat: segment.ElStat || 'N/A',
      //                 AirSegment_FlightDetailsElStat: segment.FlightDetailsElStat || 'N/A',
      //                 AirSegment_AutomatedCheckin: segment.AutomatedCheckin ? 'Yes' : 'No',
      //                 AirSegment_SellMessage: JSON.stringify(segment.SellMessage || {}),
      //                 AirSegment_AirConnection: JSON.stringify(segment.airConnection || {}),
      //                 AirSegment_CreatedAt: new Date(segment.createdAt).toISOString(),
      //                 AirSegment_UpdatedAt: new Date(segment.updatedAt).toISOString(),
      //               };

      //             if (booking.AirPricingInfo && booking.AirPricingInfo.length > 0) {
      //               for (const pricing of booking.AirPricingInfo) {                          
      //                 const mergedPricing = {
      //                   AirPricingInfo_ID: pricing.airPricingInfoId,
      //                   AirPricingInfoGroup: pricing.AirPricingInfoGroup || 'N/A',
      //                   AirPricingInfo_AirPricingModifiers: JSON.stringify(pricing.AirPricingModifiers || {}),
      //                   AirPricingInfo_ApproximateBasePrice: pricing.ApproximateBasePrice || 'N/A',
      //                   AirPricingInfo_ApproximateTotalPrice: pricing.ApproximateTotalPrice || 'N/A',
      //                   AirPricingInfo_BasePrice: pricing.BasePrice || 'N/A',
      //                   AirPricingInfo_TotalPrice: pricing.TotalPrice || 'N/A',
      //                   AirPricingInfo_SellPrice: pricing.SellPrice || 'N/A',
      //                   AirPricingInfo_Taxes: pricing.Taxes || 'N/A',
      //                   AirPricingInfo_Refundable: pricing.Refundable || 'N/A',
      //                   AirPricingInfo_Exchangeable: pricing.Exchangeable || 'N/A',
      //                   AirPricingInfo_ETicketability: pricing.ETicketability || 'N/A',
      //                   AirPricingInfo_IncludesVAT: pricing.IncludesVAT || 'N/A',
      //                   AirPricingInfo_ElStat: pricing.ElStat || 'N/A',
      //                   AirPricingInfo_Key: pricing.Key || 'N/A',
      //                   AirPricingInfo_LatestTicketingTime: pricing.LatestTicketingTime || 'N/A',
      //                   AirPricingInfo_TrueLastDateToTicket: pricing.TrueLastDateToTicket || 'N/A',
      //                   AirPricingInfo_PlatingCarrier: pricing.PlatingCarrier || 'N/A',
      //                   AirPricingInfo_PricingMethod: pricing.PricingMethod || 'N/A',
      //                   AirPricingInfo_PricingType: pricing.PricingType || 'N/A',
      //                   AirPricingInfo_ProviderCode: pricing.ProviderCode || 'N/A',
      //                   AirPricingInfo_ProviderReservationInfoRef: pricing.ProviderReservationInfoRef || 'N/A',

      //                   // JSON / array fields
      //                   AirPricingInfo_BookingTravelerRef: JSON.stringify(pricing.BookingTravelerRef || []),
      //                   AirPricingInfo_CancelPenalty: JSON.stringify(pricing.CancelPenalty || []),
      //                   AirPricingInfo_ChangePenalty: JSON.stringify(pricing.ChangePenalty || []),
      //                   AirPricingInfo_FareCalc: JSON.stringify(pricing.FareCalc || {}),
      //                   AirPricingInfo_FareCalculationInd: pricing.FareCalculationInd || 'N/A',
      //                   AirPricingInfo_TicketingModifiersRef: JSON.stringify(pricing.TicketingModifiersRef || []),
      //                   AirPricingInfo_BookingInfoIds: JSON.stringify(pricing.BookingInfoIds || []),
      //                   AirPricingInfo_PassengerTypeIds: JSON.stringify(pricing.PassengerTypeIds || []),
      //                   AirPricingInfo_FareInfoIds: JSON.stringify(pricing.FareInfoIds || []),
      //                   AirPricingInfo_TaxInfoIds: JSON.stringify(pricing.TaxInfoIds || []),
      //                 };   
      //                 const pricingRow = {
      //                   ...segmentRow,
      //                   AirPricingInfo: JSON.stringify(mergedPricing) // store all in one column
      //                 };
      //                 csvData.push(pricingRow);
      //               }
      //             } else {
      //               csvData.push(segmentRow);
      //             }
      //           }
      //         } else {
      //           csvData.push(csvRow);
      //         }
      //       }
      //     } else {
      //       csvData.push(bookingData);
      //     }
      //   }
      // } else {
      //   csvData.push(logData);
      // }