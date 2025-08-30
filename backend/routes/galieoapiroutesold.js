const express = require('express');
const router = express.Router();
const axios = require('axios');
const xml2js = require('xml2js');
const { generateRandomCode, generateRandomKey, generateCustomKey, removeINR, toNumber, removeMillisecondsFromDateTime, 
    generatePassengerXML, generatePassengerBookingRef, processFlightSegments, getBookingClassCodes } = require('../utils/services');

// Optional: Setup for XML parsing if needed
const parser = new xml2js.Parser({
  explicitArray: false,
  ignoreAttrs: false,
  mergeAttrs: true,
});

router.get('/', (req, res) => {
  res.send('API is running...');
});

// Search Flights process.env.Endpoint
router.post('/search-flights', async (req, res) => {
  try {
    const { origin, destination, departureDate, returnDate, adults, children, infants, bookingClass, tripType, multiCity} = req.body;
    console.log('Received Search Request:', req.body);
    const traceId = `TRACE_${Date.now()}`;   
    let searchLegsXML = '';
    if (tripType === 'multi-city' && Array.isArray(multiCity)) {
      // Generate multiple air legs for multi-city trips
      searchLegsXML = multiCity.map(segment => {
        return `<air:SearchAirLeg>
            <air:SearchOrigin><com:CityOrAirport Code="${segment.origin}" /></air:SearchOrigin>
            <air:SearchDestination><com:CityOrAirport Code="${segment.destination}" /></air:SearchDestination>
            <air:SearchDepTime PreferredTime="${segment.departureDate}" />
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

      if (tripType === 'round-trip' && returnDate) {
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
            AuthorizedBy="MNM" SolutionResult="false"
            TraceId="${traceId}" TargetBranch="${process.env.UAPI_BRANCH_CODE}">
            <BillingPointOfSaleInfo xmlns="http://www.travelport.com/schema/common_v52_0" OriginApplication="UAPI"/>
            ${searchLegsXML}
            <air:AirSearchModifiers FaresIndicator="AllFares" ETicketability="Yes">
              <air:PreferredProviders>
                <com:Provider Code="1G"/>
              </air:PreferredProviders>
            </air:AirSearchModifiers>
            ${generatePassengerXML(adults, infants, children)}
            <air:AirPricingModifiers FaresIndicator="AllFares" ETicketability="Yes"/>
          </air:LowFareSearchReq>
        </soap:Body>
      </soap:Envelope>`;
    console.log('Search XML Request:', searchRequestXML);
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
      if (!lowFareSearchRsp)
        return res.status(404).json({ error: 'No flight data returned' });

      const airSegmentList = lowFareSearchRsp['air:AirSegmentList']?.['air:AirSegment'];
      const airPricePoints = lowFareSearchRsp['air:AirPriceResult']?.['air:AirPricePoint'] || [];
      const flights = [];
      if (airSegmentList) {
        const segments = Array.isArray(airSegmentList)
          ? airSegmentList
          : [airSegmentList];
        // console.log(segments);
        segments.forEach((segment) => {
          flights.push({
            Key: segment.Key,
            Group: segment.Group || '0',
            Carrier: segment.Carrier,
            FlightNumber: segment.FlightNumber,
            Origin: segment.Origin,
            Destination: segment.Destination,
            DepartureTime: segment.DepartureTime,
            ArrivalTime: segment.ArrivalTime,
            FlightTime: segment.FlightTime || '0',
            Distance: segment.Distance || '0',
            ETicketability: segment.ETicketability || 'Yes',
            Equipment: segment.Equipment || 'UNK', // Include Equipment from response or default to 'UNK'
            ChangeOfPlane: segment.ChangeOfPlane || 'false',
            ParticipantLevel: segment.ParticipantLevel || 'Secure Sell',
            LinkAvailability: segment.LinkAvailability || 'true',
            PolledAvailabilityOption:
              segment.PolledAvailabilityOption ||
              'Cached status used. Polled avail exists',
            OptionalServicesIndicator:
              segment.OptionalServicesIndicator || 'false',
            AvailabilitySource: segment.AvailabilitySource || 'P',
            AvailabilityDisplayType:
              segment.AvailabilityDisplayType || 'Fare Shop/Optimal Shop',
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

      // console.log(pricingSolutions);
      function normalizeArray(item) {
        return Array.isArray(item) ? item : item ? [item] : [];
      }

      // console.log(lowFareSearchRsp);lowFareSearchRsp['air:AirPricePointList']?.['air:AirPricePoint']?.['air:AirPricingInfo']
      // const pricingSolutions = lowFareSearchRsp['air:AirPricingSolution'] || lowFareSearchRsp['air:AirPricePointList']?.['air:AirPricePoint'] || [];
      const pricingSolutions = normalizeArray(lowFareSearchRsp['air:AirPricingSolution'] || lowFareSearchRsp['air:AirPricePointList']?.['air:AirPricePoint']) || [];
      const airSegments = lowFareSearchRsp['air:AirSegmentList']?.['air:AirSegment'] || [];
      
      // function getSegmentRefs(pricingInfo) {
      //   let refs = [];

      //   if (pricingInfo?.['air:FlightOptionsList']?.['air:FlightOption']) {
      //     const flightOptions = normalizeArray(
      //       pricingInfo['air:FlightOptionsList']['air:FlightOption'],
      //     );
      //     flightOptions.forEach((option) => {
      //       const subOptions = normalizeArray(option['air:Option']);
      //       subOptions.forEach((subOption) => {
      //         const bookingInfos = normalizeArray(subOption['air:BookingInfo']);
      //         let segmentPair = bookingInfos.map((bi) => bi.SegmentRef);
      //         if (segmentPair.length > 0) {
      //           refs.push(segmentPair);
      //         }
      //       });
      //     });
      //   }

      //   return refs;
      // }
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
      function findBookingBySegments(pricingInfo, segmentRefs) {
        let matched = [];
        if (pricingInfo?.['air:FlightOptionsList']?.['air:FlightOption']) {
          const flightOptions = normalizeArray(
            pricingInfo['air:FlightOptionsList']['air:FlightOption'],
          );
          flightOptions.forEach((option) => {
            const subOptions = normalizeArray(option['air:Option']);
            subOptions.forEach((subOption) => {
              const bookingInfos = normalizeArray(subOption['air:BookingInfo']);
              const allRefs = bookingInfos.map((bi) => bi.SegmentRef);
              if (arraysEqual(allRefs, segmentRefs)) {
                matched.push(bookingInfos);
              }
            });
          });
        }
        return matched.length > 0 ? matched[0] : null;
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
      function extractAllOptions(pricePoint) {
        const optionsList = [];
        const flightOptions =
          pricePoint?.['air:FlightOptionsList']?.['air:FlightOption'] || [];
        const normalizedOptions = normalizeArray(flightOptions);

        normalizedOptions.forEach((flightOption) => {
          const subOptions = normalizeArray(flightOption['air:Option']);
          subOptions.forEach((option) => {
            optionsList.push(option);
          });
        });

        return optionsList;
      }
      // function getSegmentDetails(segmentRefs, airSegments) {
      //   return segmentRefs.map((ref) => {
      //     return (
      //       airSegments.find((segment) => segment.Key === ref) || {
      //         segmentNotFound: ref,
      //       }
      //     );
      //   });
      // }
      function getSegmentDetails(segmentRefs, airSegments) {
        // Ensure airSegments is always an array
        const segmentsArray = Array.isArray(airSegments) ? airSegments : [airSegments];

        // Ensure segmentRefs is always an array
        const refsArray = Array.isArray(segmentRefs) ? segmentRefs : [segmentRefs];

        return refsArray.map((ref) => {
          return (
            segmentsArray.find((segment) => segment.Key === ref) || {
              segmentNotFound: ref,
            }
          );
        });
      }

      // console.log(pricingSolutions);
      const pricingOptions = [];
      // console.log(pricingSolutions);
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

      res.json({
        trip: trip.length > 0 ? trip : null,
        flights: flights,
        pricingOptions: pricingOptions,
        traceId,
        lowFareSearchRsp: lowFareSearchRsp,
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

router.post('/price-flight', async (req, res) => { 
  try {
    const { flights, cabinClass, adults, children, infants, traceId } = req.body;
    // console.log("Received Pricing Request:", req.body);
    // console.log(flights);
    // Validate input
    if (!flights || !Array.isArray(flights) || flights.length === 0) {
      return res.status(400).json({ error: 'Missing or invalid flight details' });
    }
    // console.log(flights);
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

        // const hasConnection = flight.hasConnection === true; // Add this flag when mapping from actual data
        // <air:AirSegment
        //     Key="${flight.key}" Group="${flight.Group || '0'}" Carrier="${flight.carrier || 'AI'}"
        //     FlightNumber="${flight.flightNumber || '000'}" Origin="${flight.from}" Destination="${flight.to}"
        //     DepartureTime="${flight.departureTime}" ArrivalTime="${flight.arrivalTime}" FlightTime="${flight.flightTime}"
        //     ${distanceAttr} ETicketability="${flight.ETicketability || 'Yes'}" Equipment="${flight.Equipment || 'UNK'}"
        //     ChangeOfPlane="${flight.ChangeOfPlane || 'false'}" ParticipantLevel="${flight.ParticipantLevel || 'Secure Sell'}"
        //     LinkAvailability="${flight.LinkAvailability || 'true'}"
        //     PolledAvailabilityOption="${flight.PolledAvailabilityOption || 'Polled avail used'}"
        //     OptionalServicesIndicator="${flight.OptionalServicesIndicator || 'false'}"
        //     AvailabilitySource="${flight.AvailabilitySource || 'S'}"
        //     AvailabilityDisplayType="${flight.AvailabilityDisplayType || 'Fare Shop/Optimal Shop'}" ProviderCode="1G"
        //   > ${isNotLastInGroup ? '<air:Connection/>' : ''}
        //   </air:AirSegment>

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

      // const bookingInfos = flights.map(flight => {
      //   const bookingCode = flight.BookingCode || getBookingClassCodes(cabinClass);
      //   const cabin = flight.CabinClass || cabinClass;
      //   return `<air:BookingInfo 
      //     BookingCode="${bookingCode}" 
      //     BookingCount="${flight.BookingCount || '9'}"
      //     CabinClass="${cabin}" 
      //     SegmentRef="${flight.Key}" />`;
      // }).join('');
    // console.log(airSegments);

    // Generate the SOAP request XML
   
    const priceRequestXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
      xmlns:ses="http://www.travelport.com/soa/common/security/SessionContext_v1" 
      xmlns:air="http://www.travelport.com/schema/air_v52_0" 
      xmlns:com="http://www.travelport.com/schema/common_v52_0">
      <soapenv:Body>
        <air:AirPriceReq xmlns:air="http://www.travelport.com/schema/air_v52_0" 
        xmlns:common="http://www.travelport.com/schema/common_v52_0" AuthorizedBy="MNM" CheckOBFees="All" 
        TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" FareRuleType="long">
        <common:BillingPointOfSaleInfo OriginApplication="UAPI" 
        xmlns:common="http://www.travelport.com/schema/common_v52_0"/>
        <air:AirItinerary>
            ${airSegments}        
        </air:AirItinerary>                          
          <air:AirPricingModifiers ETicketability="Yes" FaresIndicator="PublicFaresOnly"> 
          <air:PreferredCabins>
            <com:CabinClass Type="${cabinClass}"/>
          </air:PreferredCabins>
        </air:AirPricingModifiers>
          ${generatePassengerXML(adults, infants, children)}                    
        </air:AirPriceReq>
      </soapenv:Body>
      </soapenv:Envelope>`;

      //  <air:AirPricingCommand>
      //     ${flights.map((segment) => `
      //       <air:AirSegmentPricingModifiers AirSegmentRef="${segment.Key}">
      //         <air:PermittedBookingCodes>
      //           <air:BookingCode Code="${getBookingClassCodes(cabinClass)}" />
      //         </air:PermittedBookingCodes>
      //       </air:AirSegmentPricingModifiers>
      //     `).join("")}
      //   </air:AirPricingCommand> 

      //  <air:AirPricingModifiers 
      //       InventoryRequestType="DirectAccess" SellCheck="true"
      //       ETicketability="Yes" FaresIndicator="AllFares" AccountCodeFaresOnly="true"> </air:AirPricingModifiers>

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
    // console.log("Request Config:", requestConfig);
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

router.post('/create-reservation', async (req, res) => {
  try {
    const { flights, adults, children, infants, pricingSolution, traceId, passengerDetails, airItinerary, tripType} = req.body;

    if (!flights ||!pricingSolution ||!traceId ||!passengerDetails ||!airItinerary || !tripType) {
      const missingFields = [];
      if (!flights) missingFields.push('flights');      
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

    if(tripType === "multi-city"){
      const segmentRefKeys = [];
      let carrier = '';
      const airSegments = airItinerary.map((flight, index) => {
            segmentRefKeys.push(flight.Key);
            carrier = flight.Carrier;
            const isLastOfGroup = index === flights.length - 1 || flights[index + 1].Group !== flight.Group;          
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

      // Generate Booking Travelers with validation
      // const bookingTravelers = [
      //   // Adults
      //   ...passengerDetails.adults.map((adult, index) => {
      //     if (
      //       !adult.firstName ||
      //       !adult.lastName ||
      //       !adult.gender ||
      //       !adult.phone ||
      //       !adult.email ||
      //       (index === 0 &&
      //         (!adult.addressLine ||
      //           !adult.city ||
      //           !adult.country ||
      //           !adult.state ||
      //           !adult.postalCode))
      //     ) {
      //       logError('Invalid adult passenger data', { adult, index });
      //       throw new Error(`Invalid adult passenger data at index ${index}`);
      //     }
      //     return `<common_v52_0:BookingTraveler Gender="${adult.gender}" TravelerType="ADT" Key="${ADTBookingTravelerRef}">
      //           <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix="MS"/>
      //           <common_v52_0:PhoneNumber Number="${adult.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${adult.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234567/IN/${adult.dob}/M/10AUG25/${adult.lastName}/${adult.firstName}"/>
      //           <common_v52_0:SSR Key="366" Type="CTCM" Status="KD" Carrier="${carrier}" FreeText="${adult.phone}" />
      //           <common_v52_0:SSR Key="367" Type="CTCE" Status="KD" Carrier="${carrier}" FreeText="${adult.email.replace('@', '//')}" />
      //           <common_v52_0:Address>
      //           <common_v52_0:AddressName>Home</common_v52_0:AddressName>
      //           <common_v52_0:Street>${adult.addressLine}</common_v52_0:Street>
      //           <common_v52_0:City>${adult.city}</common_v52_0:City>
      //           <common_v52_0:State>${adult.state}</common_v52_0:State>
      //           <common_v52_0:PostalCode>${adult.postalCode}</common_v52_0:PostalCode>
      //           <common_v52_0:Country>IN</common_v52_0:Country>
      //           </common_v52_0:Address>
      //         </common_v52_0:BookingTraveler>`;
      //   }),
      //   // Infants
      //   ...passengerDetails.infants.map((infant, index) => {
      //     if (
      //       !infant.firstName ||
      //       !infant.lastName ||
      //       !infant.dob ||
      //       !infant.gender ||
      //       !infant.phone ||
      //       !infant.email
      //     ) {
      //       logError('Invalid infant passenger data', { infant, index });
      //       throw new Error(`Invalid infant passenger data at index ${index}`);
      //     }
      //     return `<common_v52_0:BookingTraveler Gender="${infant.gender}" TravelerType="INF" Key="${INFBookingTravelerRef}">
      //           <common_v52_0:BookingTravelerName First="${infant.firstName}" Last="${infant.lastName}" Prefix="MSTR"/>
      //           <common_v52_0:PhoneNumber Number="${infant.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${infant.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234898/IN/${infant.dob}/MI/10AUG25/${infant.lastName}/${infant.firstName}"/>
      //           <common_v52_0:NameRemark>
      //           <common_v52_0:RemarkData>${infant.dob}</common_v52_0:RemarkData>
      //           </common_v52_0:NameRemark>
      //       </common_v52_0:BookingTraveler>`;
      //   }),
      //   // Children
      //   ...passengerDetails.children.map((child, index) => {
      //     if (
      //       !child.firstName ||
      //       !child.lastName ||
      //       !child.age ||
      //       !child.dob ||
      //       !child.gender ||
      //       !child.phone ||
      //       !child.email
      //     ) {
      //       logError('Invalid child passenger data', { child, index });
      //       throw new Error(`Invalid child passenger data at index ${index}`);
      //     }
      //     return `<common_v52_0:BookingTraveler Gender="${child.gender}" TravelerType="CNN" Key="${CNNBookingTravelerRef}">
      //           <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix="MSTR"/>
      //           <common_v52_0:PhoneNumber Number="${child.phone}" Type="Mobile"/>
      //           <common_v52_0:Email EmailID="${child.email}"/>
      //           <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234877/IN/26AUG14/M/10AUG25/${child.lastName}/${child.firstName}"/>
      //           <common_v52_0:NameRemark>
      //           <common_v52_0:RemarkData>P-C10 DOB26AUG14</common_v52_0:RemarkData>
      //           </common_v52_0:NameRemark>
      //         </common_v52_0:BookingTraveler>`;
      //   }),
      // ].join('');

      const bookingTravelers = [
        // Adults
        ...passengerDetails.adults.map((adult, index) => {
        
          if (
            !adult.firstName || !adult.lastName) {
            logError('Invalid adult passenger data', { adult, index });
            throw new Error(`Invalid adult passenger data at index ${index}`);
          }
          return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${ADTRefs[index]}">
                <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix="MS"/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234567/IN/${adult.dob}/M/10AUG25/${adult.lastName}/${adult.firstName}"/>
                <common_v52_0:SSR Key="36${index+6}" Type="CTCM" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.phone}" />
                <common_v52_0:SSR Key="3${index+8}${index+7}" Type="CTCE" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.email.replace('@', '//')}" />
                <common_v52_0:Address>
                <common_v52_0:AddressName>Home</common_v52_0:AddressName>
                <common_v52_0:Street>${passengerDetails.contact.addressLine}</common_v52_0:Street>
                <common_v52_0:City>${passengerDetails.contact.city}</common_v52_0:City>
                <common_v52_0:State>${passengerDetails.contact.state}</common_v52_0:State>
                <common_v52_0:PostalCode>${passengerDetails.contact.postalCode}</common_v52_0:PostalCode>
                <common_v52_0:Country>IN</common_v52_0:Country>
                </common_v52_0:Address>
              </common_v52_0:BookingTraveler>`;
        }),
        // Infants
        ...passengerDetails.infants.map((infant, index) => {
       
          if (
            !infant.firstName || !infant.lastName || !infant.dob ) {
            logError('Invalid infant passenger data', { infant, index });
            throw new Error(`Invalid infant passenger data at index ${index}`);
          }
          return `<common_v52_0:BookingTraveler TravelerType="INF" Key="${INFRefs[index]}">
                <common_v52_0:BookingTravelerName First="${infant.firstName}" Last="${infant.lastName}" Prefix="MSTR"/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234898/IN/${infant.dob}/MI/10AUG25/${infant.lastName}/${infant.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>${infant.dob}</common_v52_0:RemarkData>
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
          return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${CNNRefs[index]}">
                <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix="MSTR"/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234877/IN/26AUG14/M/10AUG25/${child.lastName}/${child.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>P-C10 DOB26AUG14</common_v52_0:RemarkData>
                </common_v52_0:NameRemark>
              </common_v52_0:BookingTraveler>`;
        }),
      ].join('');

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
                const brandObj = fareInfo?.['air:Brand'] || {};
                const brandFound = brandObj.BrandFound;
                const upSellBrandFound = brandObj.UpSellBrandFound;
                let brand = '';
                if (brandFound && upSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandFound="${upSellBrandFound}"/>`;
                } else if (brandFound && !upSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
                } else if (!brandFound && upSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" UpSellBrandFound="${upSellBrandFound}" BrandID="${brandObj.BrandID}"/>`;
                } else {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandID="${brandObj.BrandID}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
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
                    ${brand}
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
                .map((pax, index) => ` <air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? ADTRefs[index] :
                  pax.Code === 'INF' ? INFRefs[index] : CNNRefs[index]}" />`).join("")}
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
            xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" AuthorizedBy="MNM" RetainReservation="Both" 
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
            </univ:AirCreateReservationReq>
            </soapenv:Body>
            </soapenv:Envelope>`;
            
      console.log(reservationRequestXML);
      const response = await axios.post(process.env.UAPI_URL, reservationRequestXML, {
        headers: {
          'Content-Type': 'application/soap+xml;charset=UTF-8',
          SOAPAction: 'http://www.travelport.com/service/air_v52_0/AirCreateReservationReq',
          Authorization: `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString('base64')}`,
        },
        responseType: 'text',
      });
      console.log(response.data);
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

        const AirCreateReservationRsp = body["universal:AirCreateReservationRsp"];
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
        res.status(200).json({ reservation: reservationRsp,
          airReservationLocatorCode: reservationRsp['air:AirReservation'].LocatorCode,
          AirCreateReservationRsp: AirCreateReservationRsp
        });
      });
    }else if(tripType === "round-trip" || tripType === "one-way"){
      const segmentRefKeys = [];
      let carrier = '';
      const airSegments = airItinerary.map((flight, index) => {
              segmentRefKeys.push(flight.Key);
              carrier = flight.Carrier;
              const linkAvailability = (flight.LinkAvailability === undefined || flight.LinkAvailability === 'undefined' || flight.LinkAvailability === null || flight.LinkAvailability === '') 
                  ? 'true' 
                  : flight.LinkAvailability;
              const isLastOfGroup = index === flights.length - 1 || flights[index + 1].Group !== flight.Group;          
                return ` <air:AirSegment Key="${flight.Key}" Group="${flight.Group}" Carrier="${flight.Carrier}" FlightNumber="${flight.FlightNumber}" ProviderCode="1G" Origin="${flight.Origin}" Destination="${flight.Destination}" DepartureTime="${flight.DepartureTime}" ArrivalTime="${flight.ArrivalTime}" 
                FlightTime="${flight.FlightTime}" TravelTime="${flight.TravelTime}" Distance="${flight.Distance}" ClassOfService="${flight.ClassOfService}" Equipment="${flight.Equipment}" ChangeOfPlane="${flight.ChangeOfPlane}" OptionalServicesIndicator="${flight.OptionalServicesIndicator}" AvailabilitySource="${flight.AvailabilitySource}" 
                ParticipantLevel="${flight.ParticipantLevel}" LinkAvailability="${linkAvailability}" PolledAvailabilityOption="${flight.PolledAvailabilityOption}" AvailabilityDisplayType="${flight.AvailabilityDisplayType}">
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

      // Generate Booking Travelers with validation
      const bookingTravelers = [
        // Adults
        ...passengerDetails.adults.map((adult, index) => {
        
          if (
            !adult.firstName || !adult.lastName) {
            logError('Invalid adult passenger data', { adult, index });
            throw new Error(`Invalid adult passenger data at index ${index}`);
          }
          return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${ADTRefs[index]}">
                <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix="MS"/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234567/IN/${adult.dob}/M/10AUG25/${adult.lastName}/${adult.firstName}"/>
                <common_v52_0:SSR Key="36${index+6}" Type="CTCM" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.phone}" />
                <common_v52_0:SSR Key="3${index+8}${index+7}" Type="CTCE" Status="KD" Carrier="${carrier}" FreeText="${passengerDetails.contact.email.replace('@', '//')}" />
                <common_v52_0:Address>
                <common_v52_0:AddressName>Home</common_v52_0:AddressName>
                <common_v52_0:Street>${passengerDetails.contact.addressLine}</common_v52_0:Street>
                <common_v52_0:City>${passengerDetails.contact.city}</common_v52_0:City>
                <common_v52_0:State>${passengerDetails.contact.state}</common_v52_0:State>
                <common_v52_0:PostalCode>${passengerDetails.contact.postalCode}</common_v52_0:PostalCode>
                <common_v52_0:Country>IN</common_v52_0:Country>
                </common_v52_0:Address>
              </common_v52_0:BookingTraveler>`;
        }),
        // Infants
        ...passengerDetails.infants.map((infant, index) => {
       
          if (
            !infant.firstName || !infant.lastName || !infant.dob ) {
            logError('Invalid infant passenger data', { infant, index });
            throw new Error(`Invalid infant passenger data at index ${index}`);
          }
          return `<common_v52_0:BookingTraveler TravelerType="INF" Key="${INFRefs[index]}">
                <common_v52_0:BookingTravelerName First="${infant.firstName}" Last="${infant.lastName}" Prefix="MSTR"/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234898/IN/${infant.dob}/MI/10AUG25/${infant.lastName}/${infant.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>${infant.dob}</common_v52_0:RemarkData>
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
          return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${CNNRefs[index]}">
                <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix="MSTR"/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/IN/P1234877/IN/26AUG14/M/10AUG25/${child.lastName}/${child.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>P-C10 DOB26AUG14</common_v52_0:RemarkData>
                </common_v52_0:NameRemark>
              </common_v52_0:BookingTraveler>`;
        }),
      ].join('');

    const hasSecondPricing = pricingSolution.length > 1;

    function sumPrices(key) {
      return toNumber(pricingSolution[0][key]) + (hasSecondPricing ? toNumber(pricingSolution[1][key]) : 0);
    }

    const pricing = {
      ApproximateBasePrice: "INR" + sumPrices("ApproximateBasePrice"),
      ApproximateTaxes: "INR" + sumPrices("ApproximateTaxes"),
      ApproximateTotalPrice: "INR" + sumPrices("ApproximateTotalPrice"),
      BasePrice: "INR" + sumPrices("BasePrice"),
      Fees: "INR" + sumPrices("Fees"),
      QuoteDate: pricingSolution[0].QuoteDate,
      Taxes: "INR" + sumPrices("Taxes"),
      TotalPrice: "INR" + sumPrices("TotalPrice"),
      Key: pricingSolution[0].Key,
    };
      // const pricing = {
      //   ApproximateBasePrice: "INR" + (toNumber(pricingSolution[0].ApproximateBasePrice) + toNumber(pricingSolution[1].ApproximateBasePrice)),
      //   ApproximateTaxes: "INR" + (toNumber(pricingSolution[0].ApproximateTaxes) + toNumber(pricingSolution[1].ApproximateTaxes)),
      //   ApproximateTotalPrice: "INR" + (toNumber(pricingSolution[0].ApproximateTotalPrice) + toNumber(pricingSolution[1].ApproximateTotalPrice)),
      //   BasePrice: "INR" + (toNumber(pricingSolution[0].BasePrice) + toNumber(pricingSolution[1].BasePrice)),
      //   Fees: "INR" + (toNumber(pricingSolution[0].Fees) + toNumber(pricingSolution[1].Fees)),
      //   QuoteDate: pricingSolution[0].QuoteDate,
      //   Taxes: "INR" + (toNumber(pricingSolution[0].Taxes) + toNumber(pricingSolution[1].Taxes)),
      //   TotalPrice: "INR" + (toNumber(pricingSolution[0].TotalPrice) + toNumber(pricingSolution[1].TotalPrice)),
      //   Key: pricingSolution[0].Key,
      // }; 
    
    // console.log(bookingTravelers);   
    // Generate AirPricingSolution with validation ${segmentRefKeys[i]}
      if (!pricing.TotalPrice || !pricing.BasePrice || !pricing.Taxes) {
        logError("Invalid pricing solution data", { pricing });
        throw new Error("Invalid pricing solution data");
      }

      function generateFareInfoXML(info) {
        const fareInfoList = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'] : [info?.['air:FareInfo']];
        if (!fareInfoList || fareInfoList.length === 0 || !fareInfoList[0]) return ''; // Return empty if no FareInfo
      
        // return fareInfoList.map(fareInfo => {
        //   // Handle endorsements
        //   let endorsementXML = '';
        //   const endorsement = fareInfo['common_v52_0:Endorsement'];
        //   if (Array.isArray(endorsement)) {
        //     endorsementXML = endorsement
        //       .map(e => `<common_v52_0:Endorsement Value="${e.Value}" />`)
        //       .join('');
        //   } else if (endorsement?.Value) {
        //     endorsementXML = `<common_v52_0:Endorsement Value="${endorsement.Value}" />`;
        //   }
      
        //   // Build XML for each FareInfo
        //   return `<air:FareInfo Key="${fareInfo.Key}" FareBasis="${fareInfo.FareBasis}" 
        //     PassengerTypeCode="${fareInfo.PassengerTypeCode}"
        //     Origin="${fareInfo.Origin}" Destination="${fareInfo.Destination}" 
        //     EffectiveDate="${fareInfo.EffectiveDate}" DepartureDate="${fareInfo.DepartureDate}" 
        //     Amount="${fareInfo.Amount}" NegotiatedFare="false"
        //     NotValidBefore="${fareInfo.NotValidBefore}" NotValidAfter="${fareInfo.NotValidAfter}" 
        //     TaxAmount="${fareInfo.TaxAmount}">
        //       <air:TicketingCode Value="${fareInfo.FareBasis}IN"/>
        //       ${endorsementXML}
        //       <air:FareRuleKey FareInfoRef="${fareInfo?.['air:FareRuleKey']?.FareInfoRef}" 
        //         ProviderCode="1G">${fareInfo?.['air:FareRuleKey']?._}</air:FareRuleKey>
        //       <air:Brand Key="${fareInfo?.['air:Brand']?.Key}" 
        //         BrandFound="false" UpSellBrandFound="false"/>
        //     </air:FareInfo>`.trim();
        // }).join('\n');


        return  fareInfoList.map(fareInfo => {
                // Endorsements
                let endorsementXML = '';
                const endorsement = fareInfo?.['common_v52_0:Endorsement'];
                if (Array.isArray(endorsement)) {
                  endorsementXML = endorsement.map(e => `<common_v52_0:Endorsement Value="${e.Value}" />`).join('');
                } else if (endorsement?.Value) {
                  endorsementXML = `<common_v52_0:Endorsement Value="${endorsement.Value}" />`;
                }
                // Brand
                const brandObj = fareInfo?.['air:Brand'] || {};
                const brandFound = brandObj.BrandFound;
                const upSellBrandFound = brandObj.UpSellBrandFound;
                let brand = '';
                if (brandFound && upSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandFound="${upSellBrandFound}"/>`;
                } else if (brandFound && !upSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
                } else if (!brandFound && upSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" UpSellBrandFound="${upSellBrandFound}" BrandID="${brandObj.BrandID}"/>`;
                } else {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandID="${brandObj.BrandID}" UpSellBrandID="${brandObj.UpSellBrandID}"/>`;
                }
                return `
                  <air:FareInfo Key="${fareInfo.Key}" FareBasis="${fareInfo.FareBasis}" PassengerTypeCode="${fareInfo.PassengerTypeCode}" 
                    Origin="${fareInfo.Origin}" Destination="${fareInfo.Destination}" EffectiveDate="${fareInfo.EffectiveDate}" DepartureDate="${fareInfo.DepartureDate}" 
                    Amount="${fareInfo.Amount}" NegotiatedFare="${fareInfo.NegotiatedFare}" NotValidBefore="${fareInfo.NotValidBefore || fareInfo.DepartureDate}" 
                    NotValidAfter="${fareInfo.NotValidAfter || fareInfo.DepartureDate}" TaxAmount="${fareInfo.TaxAmount}">              
                    ${endorsementXML}
                    <air:FareRuleKey FareInfoRef="${fareInfo?.['air:FareRuleKey']?.FareInfoRef}" ProviderCode="1G">
                      ${fareInfo?.['air:FareRuleKey']?._}
                    </air:FareRuleKey>
                    ${brand}
                  </air:FareInfo>`;
                }).join('')
      }

      const airPricingInfosData = pricingSolution[0]?.['air:AirPricingInfo'];
      const airPricingInfos = (Array.isArray(airPricingInfosData) ? airPricingInfosData : [airPricingInfosData]).map(info => `
        <air:AirPricingInfo AirPricingInfoGroup="10000" Key="${info.Key}" TotalPrice="${info.TotalPrice}" 
        BasePrice="${info.BasePrice}"
          ApproximateTotalPrice="${info.TotalPrice}" ApproximateBasePrice="${info.BasePrice}"
          ApproximateTaxes="${info.Taxes}" Taxes="${info.Taxes}" LatestTicketingTime="${info.LatestTicketingTime}"
          PricingMethod="${info.PricingMethod}" IncludesVAT="false" ETicketability="true"
          PlatingCarrier="${info.PlatingCarrier}" ProviderCode="1G">              
          ${generateFareInfoXML(info)}                
          ${(Array.isArray(info?.['air:BookingInfo']) ? info['air:BookingInfo'] : [info?.['air:BookingInfo']])
          .map((bi, i) => `
            <air:BookingInfo BookingCode="${bi.BookingCode}" CabinClass="${bi.CabinClass}"
              FareInfoRef="${bi.FareInfoRef}" SegmentRef="${segmentRefKeys[i]}"
              HostTokenRef="${bi.HostTokenRef}" /> `).join("")}                       
          ${(Array.isArray(info?.['air:TaxInfo']) ? info?.['air:TaxInfo'] : [info?.['air:TaxInfo']])
                .map(tax => `<air:TaxInfo Category="${tax.Category}" Amount="${tax.Amount}" Key="${tax.Key}" />
              `).join("")}    
          <air:FareCalc>${info?.['air:FareCalc']}</air:FareCalc>        
          ${(Array.isArray(info?.['air:PassengerType']) ? info['air:PassengerType'] : [info?.['air:PassengerType']])
            .filter(Boolean)
            .map((pax, index) => ` <air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? ADTRefs[index] :
                  pax.Code === 'INF' ? INFRefs[index] : CNNRefs[index]}" />`).join("")}
          <air:AirPricingModifiers ETicketability="true" FaresIndicator="AllFares" />
        </air:AirPricingInfo>
      `).join("");
      
      //  ${info?.['air:TaxInfo'].map(tax => `<air:TaxInfo Category="${tax.Category}" Amount="${tax.Amount}" Key="${tax.Key}" />
      //     `).join("")} 
      // <air:PassengerType 
          //   Code="${info?.['air:PassengerType'].Code}" 
          //   Age="${info?.['air:PassengerType'].Age}"
          //   ${info?.['air:PassengerType'].Code === 'INF' ? 'PricePTCOnly="true"' : ''}
          //   BookingTravelerRef="${
          //     info?.['air:PassengerType'].Code === 'ADT'
          //       ? ADTBookingTravelerRef
          //       : info?.['air:PassengerType'].Code === 'INF'
          //         ? INFBookingTravelerRef
          //         : CNNBookingTravelerRef
          //   }" 
          // />   
  
      let airPricingInfosreturn = "";
      if (pricingSolution[1]) {
          const airPricingInfosReturnData = pricingSolution[1]?.['air:AirPricingInfo'];
          airPricingInfosreturn = (Array.isArray(airPricingInfosReturnData) ? airPricingInfosReturnData : [airPricingInfosReturnData]).map(info => `
            <air:AirPricingInfo AirPricingInfoGroup="10001" Key="${info.Key}" TotalPrice="${info.TotalPrice}" BasePrice="${info.BasePrice}"
              ApproximateTotalPrice="${info.TotalPrice}" ApproximateBasePrice="${info.BasePrice}"
              ApproximateTaxes="${info.Taxes}" Taxes="${info.Taxes}" LatestTicketingTime="${info.LatestTicketingTime}"
              PricingMethod="${info.PricingMethod}" IncludesVAT="false" ETicketability="true"
              PlatingCarrier="${info.PlatingCarrier}" ProviderCode="1G">                 
              ${generateFareInfoXML(info)}                   
              ${(Array.isArray(info?.['air:BookingInfo']) ? info['air:BookingInfo'] : [info?.['air:BookingInfo']])
                .map((bi, i) => `
                  <air:BookingInfo BookingCode="${bi.BookingCode}" CabinClass="${bi.CabinClass}"
                    FareInfoRef="${bi.FareInfoRef}" SegmentRef="${segmentRefKeys[i]}"
                    HostTokenRef="${bi.HostTokenRef}" /> `).join("")}          
              ${(Array.isArray(info?.['air:TaxInfo']) ? info?.['air:TaxInfo'] : [info?.['air:TaxInfo']])
                .map(tax => `<air:TaxInfo Category="${tax.Category}" Amount="${tax.Amount}" Key="${tax.Key}" />
              `).join("")}    
              <air:FareCalc>${info?.['air:FareCalc']}</air:FareCalc>                
               ${(Array.isArray(info?.['air:PassengerType']) ? info['air:PassengerType'] : [info?.['air:PassengerType']])
            .filter(Boolean)
            .map((pax, index) => `<air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? ADTRefs[index] : pax.Code === 'INF' ? INFRefs[index] : CNNRefs[index]}" />`).join("")}             
              <air:AirPricingModifiers ETicketability="true" FaresIndicator="AllFares" />
            </air:AirPricingInfo>
          `).join("");
        }

        //  <air:PassengerType 
        //         Code="${info?.['air:PassengerType'].Code}" 
        //         Age="${info?.['air:PassengerType'].Age}"
        //         ${info?.['air:PassengerType'].Code === 'INF' ? 'PricePTCOnly="true"' : ''}
        //         BookingTravelerRef="${
        //           info?.['air:PassengerType'].Code === 'ADT'
        //             ? ADTBookingTravelerRef
        //             : info?.['air:PassengerType'].Code === 'INF'
        //               ? INFBookingTravelerRef
        //               : CNNBookingTravelerRef
        //         }" 
        //       />  



      // const fareNote = pricingSolution?.[1]?.['air:FareNote'].map(fn => `<air:FareNote Key="${fn.Key}">${fn._}</air:FareNote>`).join("");
      const fareNotesRaw = pricingSolution?.[1]?.['air:FareNote'];
      const fareNote = fareNotesRaw ? (Array.isArray(fareNotesRaw) ? fareNotesRaw : [fareNotesRaw]).map(fn => `<air:FareNote Key="${fn.Key}">${fn._}</air:FareNote>`).join("") : "";

      // const HostToken = pricingSolution?.[0]?.['common_v52_0:HostToken'].map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("");
      const HostTokenData = pricingSolution?.[0]?.['common_v52_0:HostToken'];
      const HostToken = (Array.isArray(HostTokenData) ? HostTokenData : [HostTokenData])
        .filter(Boolean)
        .map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`)
        .join("");

      // const HostTokenReturn = pricingSolution?.[1]?.['common_v52_0:HostToken'].map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("");
      const HostTokenReturnData = pricingSolution?.[1]?.['common_v52_0:HostToken'];
      const HostTokenReturn = HostTokenReturnData
        ? (Array.isArray(HostTokenReturnData) ? HostTokenReturnData : [HostTokenReturnData])
            .filter(Boolean)
            .map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`)
            .join("")
        : "";
      
      // console.log(airPricingInfos);
      // console.log(pricingSolution?.['air:FareNote']);
      const airPricingSolutionXML = `
      <air:AirPricingSolution Key="${pricing.Key || 'APS1'}" TotalPrice="${pricing.TotalPrice}"
         BasePrice="${pricing.BasePrice}"
         ApproximateTotalPrice="${pricing.TotalPrice}"
         ApproximateBasePrice="${pricing.BasePrice}"
         Taxes="${pricing.Taxes}"
         Fees="${pricing.Fees}"
         ApproximateTaxes="${pricing.Taxes}"
         QuoteDate="${pricing.QuoteDate}">              
         ${airSegments}      
         ${airPricingInfos}
         ${airPricingInfosreturn}      
         ${fareNote}
         ${HostToken}
         ${HostTokenReturn}
        </air:AirPricingSolution>`;  
          
      const reservationRequestXML = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
              <soapenv:Header/><soapenv:Body>
                <univ:AirCreateReservationReq xmlns:univ="http://www.travelport.com/schema/universal_v52_0" 
                xmlns:air="http://www.travelport.com/schema/air_v52_0" 
                xmlns:com="http://www.travelport.com/schema/common_v52_0" 
                xmlns:common="http://www.travelport.com/schema/common_v52_0" 
                xmlns:common_v52_0="http://www.travelport.com/schema/common_v52_0" 
                xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" AuthorizedBy="MNM" RetainReservation="Both" 
                TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" RestrictWaitlist="false">
                <common_v52_0:BillingPointOfSaleInfo OriginApplication="UAPI"/>
                ${bookingTravelers}
                <common_v52_0:ContinuityCheckOverride>true</common_v52_0:ContinuityCheckOverride>
                <common_v52_0:AgencyContactInfo>
                  <common_v52_0:PhoneNumber CountryCode="91" AreaCode="080" Number="46615790" Location="BLR" Type="Agency"/>
                </common_v52_0:AgencyContactInfo>
                <common_v52_0:EmailNotification Recipients="All"/>         
                <common_v52_0:FormOfPayment Type="Credit"> 
                 <com:CreditCard BankCountryCode="IN" BankName="HDFC" CVV="123" ExpDate="2029-09" 
                Name="Test Travelport" Number="4111111111111111" Type="VI"/>
                </common_v52_0:FormOfPayment>
                ${airPricingSolutionXML}        
                <common_v52_0:ActionStatus Type="ACTIVE" TicketDate="T*" ProviderCode="1G"/>
                </univ:AirCreateReservationReq>
              </soapenv:Body>
          </soapenv:Envelope>  `;
      
       console.log(reservationRequestXML);
      
      logInfo("Sending reservation request to Travelport", { traceId: traceId || "Generated" });
      
      const response = await axios.post(process.env.UAPI_URL, reservationRequestXML, {
            headers: {
              "Content-Type": "application/soap+xml;charset=UTF-8",
              "SOAPAction": "http://www.travelport.com/service/air_v52_0/AirCreateReservationReq",
              "Authorization": `Basic ${Buffer.from(`${process.env.UAPI_USERNAME}:${process.env.UAPI_PASSWORD}`).toString("base64")}`,
            },
            responseType: "text",
      });    
      
      console.log(response.data);
      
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
      
            const AirCreateReservationRsp = body["universal:AirCreateReservationRsp"];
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
            res.status(200).json({ reservation: reservationRsp,
              airReservationLocatorCode: reservationRsp['air:AirReservation'].LocatorCode,
              AirCreateReservationRsp: AirCreateReservationRsp
            });
      });         

    }  
  } catch (error) {
    const status = error.response?.status || 500;
    const errorData = error.response?.data || error.message;
    logError('Reservation creation failed', { status, error: errorData, stack: error.stack,
    });
    res.status(status).json({ error: 'Reservation creation failed', details: errorData });
  }
});

router.post('/seat-map', async (req, res) => {
  try {
    const { segment, bookingTraveler, traceId} = req.body;
  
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

  //  const airSegmentsXml = Array.isArray(segment) ? segment
  //     .map((segment) => {
  //       return `<air:AirSegment Key="${segment.Key || ''}" Group="${segment.Group || ''}" Carrier="${segment.Carrier || ''}" 
  //                             CabinClass="${segment.CabinClass || ''}" FlightNumber="${segment.FlightNumber || ''}" 
  //                             ProviderCode="1G" Origin="${segment.Origin || ''}" Destination="${segment.Destination || ''}" 
  //                             DepartureTime="${segment.DepartureTime || ''}" ArrivalTime="${segment.ArrivalTime || ''}" 
  //                             ClassOfService="${segment.ClassOfService || ''}" ETicketability="Yes" Equipment="${segment.Equipment || ''}" 
  //                             Status="${segment.Status || ''}" ChangeOfPlane="${segment.ChangeOfPlane || ''}" 
  //                             GuaranteedPaymentCarrier="${segment.GuaranteedPaymentCarrier || ''}" ProviderReservationInfoRef="${segment.ProviderReservationInfoRef || ''}" 
  //                             TravelOrder="${segment.TravelOrder || ''}" ProviderSegmentOrder="${segment.ProviderSegmentOrder || ''}" 
  //                             OptionalServicesIndicator="${segment.OptionalServicesIndicator || ''}" ElStat="${segment.ElStat || ''}">
  //       </air:AirSegment>`;
  //     })
  //     .join(''): '';

    const airSegmentsXml = segment ? 
    `<air:AirSegment Key="${segment.Key || ''}" Group="${segment.Group || ''}" Carrier="${segment.Carrier || ''}" 
      CabinClass="${segment.CabinClass || ''}" FlightNumber="${segment.FlightNumber || ''}" 
      ProviderCode="1G" Origin="${segment.Origin || ''}" Destination="${segment.Destination || ''}" 
      DepartureTime="${segment.DepartureTime || ''}" ArrivalTime="${segment.ArrivalTime || ''}" 
      ClassOfService="${segment.ClassOfService || ''}" ETicketability="Yes" Equipment="${segment.Equipment || ''}" 
      Status="${segment.Status || ''}" ChangeOfPlane="${segment.ChangeOfPlane || ''}" 
      GuaranteedPaymentCarrier="${segment.GuaranteedPaymentCarrier || ''}" ProviderReservationInfoRef="${segment.ProviderReservationInfoRef || ''}" 
      TravelOrder="${segment.TravelOrder || ''}" ProviderSegmentOrder="${segment.ProviderSegmentOrder || ''}" 
      OptionalServicesIndicator="${segment.OptionalServicesIndicator || ''}" ElStat="${segment.ElStat || ''}">
    </air:AirSegment>` : '';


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
      providerLocatorCode,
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

    logInfo('Received traceId request', { traceId });

    const travelersArray = Array.isArray(bookingTraveler) ? bookingTraveler : [bookingTraveler];

    const travelersXml = travelersArray.map((traveler) => {
        return `
          <air:SearchTraveler Code="${traveler.TravelerType}" Key="${traveler.Key}">
            <com:Name First="${traveler?.['common_v52_0:BookingTravelerName']?.First}" Last="${traveler?.['common_v52_0:BookingTravelerName']?.Last}" Prefix="${traveler?.['common_v52_0:BookingTravelerName']?.Prefix}" />
          </air:SearchTraveler>
        `;
      }).join('');

    const merchandisingOfferReqXML = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                        xmlns:air="http://www.travelport.com/schema/air_v52_0"
                        xmlns:com="http://www.travelport.com/schema/common_v52_0"
                        xmlns:universal="http://www.travelport.com/schema/universal_v52_0">
        <soapenv:Header/>
        <soapenv:Body>
          <air:AirMerchandisingOfferAvailabilityReq TargetBranch="${process.env.UAPI_BRANCH_CODE}" AuthorizedBy="MNM" TraceId="${traceId}">            
            <com:BillingPointOfSaleInfo OriginApplication="UAPI" />                                       
            <air:AirSolution>     
             ${travelersXml}                   
              <air:AirSegment Key="${segment.Key}" Group="${segment.Group}" Carrier="${segment.Carrier}" 
                  CabinClass="${segment.CabinClass}" FlightNumber="${segment.FlightNumber}" 
                  ProviderCode="1G" Origin="${segment.Origin}" Destination="${segment.Destination}" 
                  DepartureTime="${segment.DepartureTime}" ArrivalTime="${segment.ArrivalTime}" 
                  ClassOfService="${segment.ClassOfService}" ETicketability="Yes" Equipment="${segment.Equipment}" 
                  Status="${segment.Status}" ChangeOfPlane="${segment.ChangeOfPlane}" 
                  GuaranteedPaymentCarrier="${segment.GuaranteedPaymentCarrier}" ProviderReservationInfoRef="${segment.ProviderReservationInfoRef}" 
                  TravelOrder="${segment.TravelOrder}" ProviderSegmentOrder="${segment.ProviderSegmentOrder}" 
                  OptionalServicesIndicator="true" ElStat="${segment.ElStat}">
              </air:AirSegment>
            </air:AirSolution>
          </air:AirMerchandisingOfferAvailabilityReq>
        </soapenv:Body>
      </soapenv:Envelope>
    `;
   //${segment.OptionalServicesIndicator}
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
              if(optionalService?.['common_v52_0:ServiceData']?.BookingTravelerRef == traveler.Key){
                bookingTravelerType = traveler.TravelerType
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
            <com:ServiceData BookingTravelerRef="${optionalService?.['common_v52_0:ServiceData']?.BookingTravelerRef}" AirSegmentRef="${optionalService?.['common_v52_0:ServiceData']?.AirSegmentRef}"
              TravelerType="${bookingTravelerType}" ${optionalService?.Type === "PreReservedSeatAssignment" ? `Data="${seatNumber}"` : ``} />            
            <com:ServiceInfo>
              <com:Description>${optionalService?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description']}</com:Description>
            </com:ServiceInfo>
            ${optionalService?.Type === "PreReservedSeatAssignment" ? 
              `<com:Remark>${optionalService.SupplierCode} ${segment?.FlightNumber} - ${getPrice(optionalService.TotalPrice)} PER PASSENGER ${optionalService?.['air:BrandingInfo']?.CommercialName}</com:Remark>` : ''}                        
            ${optionalService?.['air:TaxInfo'] ? `<air:TaxInfo Category="${optionalService['air:TaxInfo']?.Category}" Amount="${getPrice(optionalService['air:TaxInfo']?.Amount)}" Key="${optionalService?.['air:TaxInfo']?.Key}" />` : ''}            
            <air:EMD FulfillmentType="${optionalService?.['air:EMD']?.FulfillmentType}" AssociatedItem="${optionalService?.['air:EMD']?.AssociatedItem}" RefundReissueIndicator="${optionalService?.['air:EMD']?.RefundReissueIndicator}"
              Commissionable="${optionalService?.['air:EMD']?.Commissionable}" Booking="${optionalService?.['air:EMD']?.Booking}" FulfillmentTypeDescription="${optionalService?.['air:EMD']?.FulfillmentTypeDescription}" />            
            <air:AdditionalInfo Category="S7" />
            <air:FeeApplication Code="${optionalService?.['air:FeeApplication']?.Code}">${optionalService?.['air:FeeApplication']?._}</air:FeeApplication>            
            <air:BrandingInfo Key="${optionalService?.['air:BrandingInfo']?.Key}" CommercialName="${optionalService?.['air:BrandingInfo']?.CommercialName}">
              <air:Title Type="${optionalService?.['air:BrandingInfo']?.['air:Title']?.Type}" LanguageCode="${optionalService?.['air:BrandingInfo']?.['air:Title']?.LanguageCode}">${optionalService?.['air:BrandingInfo']?.['air:Title']?._}</air:Title>
              <air:AirSegmentRef Key="${segment.Key}" />
            </air:BrandingInfo>
          </air:OptionalService>`;
      })
      .filter(Boolean)
      .join('\n');

      // const optionalServicesXML = optionalServices.map((optionalService) => {
      //   const getPrice = (value) => (value ? value : 'INR0.00'); // Default to INR0.00 if undefined
      //   const SSRCode = optionalService?.SSRCode?.trim() || 'SEAT';
      //   if (optionalService?.ServiceStatus === 'Cancelled') {
      //     return null; // Skip cancelled services
      //   }       
      //   return `
      //       <air:OptionalService Type="${optionalService.Type}" TotalPrice="${getPrice(optionalService.TotalPrice)}" SupplierCode="${optionalService.SupplierCode}"
      //       CreateDate="${optionalService.CreateDate}" ServiceStatus="Offered" SequenceNumber="${optionalService.SequenceNumber}" ServiceSubCode="${optionalService.ServiceSubCode}"         
      //       IssuanceReason="${optionalService.IssuanceReason}" Key="${optionalService.Key}" AssessIndicator="MileageOrCurrency" ${optionalService?.Type === "Baggage" ? `TotalWeight="${optionalService.TotalWeight}" SSRCode="ASVC"` : `SSRCode="${SSRCode}"`}  
      //       InclusiveOfTax="${optionalService.InclusiveOfTax}" InterlineSettlementAllowed="${optionalService.InterlineSettlementAllowed}"
      //       GeographySpecification="${optionalService.GeographySpecification}" Source="${optionalService.Source}" ViewableOnly="${optionalService.ViewableOnly}"
      //       ProviderCode="1G" Quantity="${optionalService.Quantity}" BasePrice="${getPrice(optionalService.BasePrice)}" ApproximateTotalPrice="${getPrice(optionalService.TotalPrice)}"
      //       ApproximateBasePrice="${getPrice(optionalService.BasePrice)}" Taxes="${getPrice(optionalService.Taxes)}" IsRepriceRequired="${optionalService.IsRepriceRequired}">
      //       <com:ServiceData BookingTravelerRef="" AirSegmentRef="${optionalService?.['common_v52_0:ServiceData']?.AirSegmentRef}"
      //         TravelerType="ADT" ${optionalService?.Type === "PreReservedSeatAssignment" ? `Data="${selectedSeats[0]?.seatNumber}"` : ``} />
      //       <com:ServiceInfo>
      //       <com:Description>${optionalService?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description']}</com:Description>
      //       </com:ServiceInfo>
      //       ${optionalService?.Type === "PreReservedSeatAssignment" ? 
      //         `<com:Remark>${optionalService.SupplierCode} ${segment?.FlightNumber} - ${getPrice(optionalService.TotalPrice)} PER PASSENGER ${optionalService?.['air:BrandingInfo']?.CommercialName}</com:Remark>`
      //       : ''}            
      //       ${optionalService?.['air:TaxInfo'] ? `<air:TaxInfo Category="${optionalService['air:TaxInfo']?.Category}" Amount="${getPrice(optionalService['air:TaxInfo']?.Amount)}" Key="${optionalService?.['air:TaxInfo']?.Key}" />` : ''}
      //       <air:EMD FulfillmentType="${optionalService?.['air:EMD']?.FulfillmentType}" AssociatedItem="${optionalService?.['air:EMD']?.AssociatedItem}" RefundReissueIndicator="${optionalService?.['air:EMD']?.RefundReissueIndicator}"
      //         Commissionable="${optionalService?.['air:EMD']?.Commissionable}" Booking="${optionalService?.['air:EMD']?.Booking}" FulfillmentTypeDescription="${optionalService?.['air:EMD']?.FulfillmentTypeDescription}" />
      //       <air:AdditionalInfo Category="S7" />
      //       <air:FeeApplication Code="${optionalService?.['air:FeeApplication']?.Code}">${optionalService?.['air:FeeApplication']?._}</air:FeeApplication>
      //       <air:BrandingInfo Key="${optionalService?.['air:BrandingInfo']?.Key}" CommercialName="${optionalService?.['air:BrandingInfo']?.CommercialName}">
      //         <air:Title Type="${optionalService?.['air:BrandingInfo']?.['air:Title']?.Type}" LanguageCode="${optionalService?.['air:BrandingInfo']?.['air:Title']?.LanguageCode}">${optionalService?.['air:BrandingInfo']?.['air:Title']?._}</air:Title>
      //         <air:AirSegmentRef Key="${segment.Key}"  />
      //       </air:BrandingInfo>
      //     </air:OptionalService>
      //     `;
      // })
      // .filter(Boolean) // Remove null/undefined (like cancelled ones) optionalService?.['air:BrandingInfo']?.['air:AirSegmentRef']?.Key  
      // .join('\n'); // Join with newline for readability ${optionalService?.['common_v52_0:ServiceData']?.BookingTravelerRef}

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
          <air:AirSegment Key="${segment.Key}" Group="${segment.Group}" Carrier="${segment.Carrier}" CabinClass="${segment.CabinClass}" 
          FlightNumber="${segment.FlightNumber}" ProviderCode="1G" Origin="${segment.Origin}" Destination="${segment.Destination}" 
          DepartureTime="${segment.DepartureTime}" ArrivalTime="${segment.ArrivalTime}" ClassOfService="${segment.ClassOfService}" 
          ETicketability="${segment.ETicketability}" Equipment="${segment.Equipment}" Status="${segment.Status}" 
          ChangeOfPlane="${segment.ChangeOfPlane}" GuaranteedPaymentCarrier="${segment.GuaranteedPaymentCarrier}" 
          ProviderReservationInfoRef="${segment.ProviderReservationInfoRef}" TravelOrder="${segment.TravelOrder}" 
          ProviderSegmentOrder="${segment.ProviderSegmentOrder}" OptionalServicesIndicator="${segment.OptionalServicesIndicator}" 
          ElStat="${segment.ElStat}">
          </air:AirSegment>
        </air:AirSolution>
          <air:OptionalServices>
            <air:OptionalServicesTotal CurrencyType="INR"/>
            ${optionalServicesXML}
          </air:OptionalServices>

        </univ:AirMerchandisingFulfillmentReq>
      </soapenv:Body>
      </soapenv:Envelope>`;

    console.log(merchandisingReqXML);
    const response = await axios.post(process.env.UAPI_URL, merchandisingReqXML, {
      headers: {
        'Content-Type': 'application/soap+xml;charset=UTF-8',
        SOAPAction:
          'http://www.travelport.com/service/air_v52_0/AirMerchandisingFulfillmentReq',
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
      <AirTicketingReq TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}" AuthorizedBy="MNM" 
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
        SOAPAction:
          'http://www.travelport.com/service/air_v52_0/AirTicketingReq',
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
          <air:EMDIssuanceReq AuthorizedBy="MNM" ShowDetails="true" TargetBranch="${process.env.UAPI_BRANCH_CODE}" 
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
      AuthorizedBy="MNM" TargetBranch="${process.env.UAPI_BRANCH_CODE}" TraceId="${traceId}">
      <com:BillingPointOfSaleInfo xmlns:com="http://www.travelport.com/schema/common_v52_0" OriginApplication="UAPI"/>
      <univ:ProviderReservationInfo ProviderLocatorCode="${locatorCode}" ProviderCode="1G"/>
      </univ:UniversalRecordRetrieveReq>
    </soap:Body>
    </soap:Envelope>
`;

    console.log(retriveRecordReqXML);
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
