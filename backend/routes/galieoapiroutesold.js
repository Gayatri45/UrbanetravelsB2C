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