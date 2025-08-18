router.post('/create-reservation', async (req, res) => {
  try {
    const { adults, children, infants, pricingSolution, traceId, passengerDetails, airItinerary, tripType, selectedSeats} = req.body;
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

          return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${adultRefKey[index]? adultRefKey[index]: ADTRefs[index]}">
                <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix=" ${adult.title} "/>              
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Key='0F' Type='FQTV' Status='HK' Carrier='${carrier}' FreeText='${carrier}${adult.frequentFlyerNo}-${adult.lastName}/${adult.firstName}${title}'/>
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
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${infant.nationality ? infant.nationality : "IN"}/P${infant.passportNumber ? infant.passportNumber : '0'}/IN/${infant.dob}/MI/${infant.expiryDate? infant.expiryDate : ''}/${infant.lastName}/${infant.firstName}"/>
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

          const getGender = getPassengerTypeAndGender(child.title)
          const gender = getGender.gender

          return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${childRefKey[index]? childRefKey[index]: CNNRefs[index]}">
                <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix=" ${child.title} "/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${child.nationality ? child.nationality : IN}/P${child.passportNumber ? child.passportNumber : '0'}/IN/${child.dob}/${gender}/${child.expiryDate? child.expiryDate : ''}/${child.lastName}/${child.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>P-C10 DOB${child.dob}</common_v52_0:RemarkData>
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
                const brandObj = fareInfo?.['air:Brand'] || {};
                const brandFound = brandObj.BrandFound;
                const upSellBrandFound = brandObj.UpSellBrandFound;
                let brand = '';
                if (brandFound && upSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandFound="${upSellBrandFound}"/>`;
                } else if (brandFound && !brandObj.UpSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID ? brandObj.UpSellBrandID : ''}"/>`;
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
      
      
      const airItinerarys = Array.isArray(airItinerary)
        ? airItinerary
        : airItinerary
        ? [airItinerary]
        : [];

      const segmentRefKeys = [];
      let carrier = null;

      const airSegments = airItinerarys.map((flight, index) => {
        segmentRefKeys.push(flight.Key);
        carrier = flight.Carrier;

        // Clean fallback values
        const linkAvailability =
          flight.LinkAvailability === undefined ||
          flight.LinkAvailability === null ||
          flight.LinkAvailability === "" ||
          flight.LinkAvailability === "undefined"
            ? "true"
            : flight.LinkAvailability;

        const isLastOfGroup =
          index === airItinerarys.length - 1 ||
          airItinerarys[index + 1].Group !== flight.Group;

        // Clean nested structures
        const codeshare = flight["air:CodeshareInfo"] || {};
        const flightDetails = flight["air:FlightDetails"] || {};

        return `<air:AirSegment 
          Key="${flight.Key || ""}" 
          Group="${flight.Group || "0"}" 
          Carrier="${flight.Carrier || ""}" 
          FlightNumber="${flight.FlightNumber || ""}" 
          ProviderCode="1G" 
          Origin="${flight.Origin || ""}" 
          Destination="${flight.Destination || ""}" 
          DepartureTime="${flight.DepartureTime || ""}" 
          ArrivalTime="${flight.ArrivalTime || ""}" 
          FlightTime="${flight.FlightTime || ""}" 
          TravelTime="${flight.TravelTime || ""}" 
          Distance="${flight.Distance || ""}" 
          ClassOfService="${flight.ClassOfService || ""}" 
          Equipment="${flight.Equipment || ""}" 
          ChangeOfPlane="${flight.ChangeOfPlane || "false"}" 
          OptionalServicesIndicator="${flight.OptionalServicesIndicator || "false"}" 
          AvailabilitySource="${flight.AvailabilitySource || ""}" 
          ParticipantLevel="${flight.ParticipantLevel || ""}" 
          LinkAvailability="${linkAvailability}" 
          PolledAvailabilityOption="${flight.PolledAvailabilityOption || ""}" 
          AvailabilityDisplayType="${flight.AvailabilityDisplayType || ""}">
          
          <air:CodeshareInfo OperatingCarrier="${codeshare.OperatingCarrier || ""}">
            ${codeshare._ || ""}
          </air:CodeshareInfo>
          
          <air:FlightDetails 
            Key="${flightDetails.Key || ""}" 
            Origin="${flightDetails.Origin || ""}" 
            Destination="${flightDetails.Destination || ""}" 
            DepartureTime="${flightDetails.DepartureTime || ""}" 
            ArrivalTime="${flightDetails.ArrivalTime || ""}" 
            FlightTime="${flightDetails.FlightTime || ""}" 
            TravelTime="${flightDetails.TravelTime || ""}" 
            Distance="${flightDetails.Distance || ""}" />
          
          ${!isLastOfGroup ? "<air:Connection/>" : ""}
        </air:AirSegment>`;
      }).join("");

      // Generate traveler refs
      const { ADTRefs, INFRefs, CNNRefs } = generatePassengerBookingRef(
        passengerDetails?.adults?.length || 0,
        passengerDetails?.infants?.length || 0,
        passengerDetails?.children?.length || 0
      );

      const selectedSeatsArray = Object.values(selectedSeats);
      // console.log(selectedSeats)
      // console.log(airItinerarys)
      // console.log(selectedSeatsArray)
      let adultRefKey = []
      let childRefKey = []
      let infantRefKey = []
      selectedSeatsArray.flatMap((segmentSeats) =>
            segmentSeats
            .filter((seat) => !seat.paid)
            .map((seat) => {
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

          console.log(passengerDetails)

          const title = (adult.title).trim();
          // console.log(title)
          return `<common_v52_0:BookingTraveler TravelerType="ADT" Key="${adultRefKey[index]? adultRefKey[index]: ADTRefs[index]}">
                <common_v52_0:BookingTravelerName First="${adult.firstName}" Last="${adult.lastName}" Prefix=" ${adult.title} "/>              
                <common_v52_0:PhoneNumber Number="${adult.phone? adult.phone : ""}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${adult.email ? adult.email  : "" }"/>
                <common_v52_0:SSR Key="1" Type="GSTA" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstAddress}/${passengerDetails.contact.gstArea}/${passengerDetails.contact.gstCity}/${passengerDetails.contact.gstPostalCode}"/>                
                <common_v52_0:SSR Key="2" Type="GSTN" Carrier="${carrier}" Status="NN" FreeText="GSTN IND/${passengerDetails.contact.gstNumber}"/>
                <common_v52_0:SSR Key="3" Type="GSTP" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstPhoneNumber}"/>
                <common_v52_0:SSR Key="4" Type="GSTE" Carrier="${carrier}" Status="NN" FreeText="IND/${passengerDetails.contact.gstEmail.replace('@', '//')}"/>
                <common_v52_0:SSR Key='0F' Type='FQTV' Status='HK' Carrier='${carrier}' FreeText='${carrier}${adult.frequentFlyerNo}-${adult.lastName}/${adult.firstName}${title}'/>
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
        // <com:SSR Carrier="${carrier}" Key="2" Text="GSTN IND/${passengerDetails.contact.gstNumber}"/>
        // <com:LoyaltyCard SupplierType="Air" CardNumber="11973NNNN" SupplierCode="UK" Key="1" />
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
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${infant.nationality ? infant.nationality : "IN"}/P${infant.passportNumber ? infant.passportNumber : '0'}/IN/${infant.dob}/MI/${infant.expiryDate? infant.expiryDate : ''}/${infant.lastName}/${infant.firstName}"/>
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

          const getGender = getPassengerTypeAndGender(child.title)
          const gender = getGender.gender

          return `<common_v52_0:BookingTraveler TravelerType="CNN" Key="${childRefKey[index]? childRefKey[index]: CNNRefs[index]}">
                <common_v52_0:BookingTravelerName First="${child.firstName}" Last="${child.lastName}" Prefix=" ${child.title} "/>
                <common_v52_0:PhoneNumber Number="${passengerDetails.contact.phone}" Type="Mobile"/>
                <common_v52_0:Email EmailID="${passengerDetails.contact.email}"/>
                <common_v52_0:SSR Type="DOCS" Carrier="${carrier}" Status="KD" FreeText="P/${child.nationality ? child.nationality : "IN"}/P${child.passportNumber ? child.passportNumber : '0'}/IN/${child.dob}/${gender}/${child.expiryDate? child.expiryDate : ''}/${child.lastName}/${child.firstName}"/>
                <common_v52_0:NameRemark>
                <common_v52_0:RemarkData>P-C10 DOB${child.dob}</common_v52_0:RemarkData>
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
                } else if (brandFound && !brandObj.UpSellBrandFound) {
                  brand = `<air:Brand Key="${brandObj.Key}" BrandFound="${brandFound}" UpSellBrandID="${brandObj.UpSellBrandID ? brandObj.UpSellBrandID : ''}"/>`;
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

      const airPricingInfosData = pricings[0]?.['air:AirPricingInfo'];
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
            .map((pax, index) => ` <air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? adultRefKey[index]? adultRefKey[index]: ADTRefs[index] :
                  pax.Code === 'INF' ? infantRefKey[index]? infantRefKey[index]: INFRefs[index] : childRefKey[index]? childRefKey[index]: CNNRefs[index]}" />`).join("")}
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
      if (pricings[1]) {
          const airPricingInfosReturnData = pricings[1]?.['air:AirPricingInfo'];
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
            .map((pax, index) => `<air:PassengerType Code="${pax.Code}" Age="${pax.Age}" ${pax.Code === 'INF' ? 'PricePTCOnly="true"' : ''} BookingTravelerRef="${pax.Code === 'ADT' ? adultRefKey[index]? adultRefKey[index]: ADTRefs[index] : pax.Code === 'INF' ? infantRefKey[index]? infantRefKey[index]: INFRefs[index] : childRefKey[index]? childRefKey[index]: CNNRefs[index]}" />`).join("")}             
              <air:AirPricingModifiers ETicketability="true" FaresIndicator="AllFares" />
            </air:AirPricingInfo>
          `).join("");
        }
      // const fareNote = pricingSolution?.[1]?.['air:FareNote'].map(fn => `<air:FareNote Key="${fn.Key}">${fn._}</air:FareNote>`).join("");
      const fareNotesRaw = pricingSolution?.[1]?.['air:FareNote'];
      const fareNote = fareNotesRaw ? (Array.isArray(fareNotesRaw) ? fareNotesRaw : [fareNotesRaw]).map(fn => `<air:FareNote Key="${fn.Key}">${fn._}</air:FareNote>`).join("") : "";

      // const HostToken = pricingSolution?.[0]?.['common_v52_0:HostToken'].map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("");
      const HostTokenData = pricingSolution?.['common_v52_0:HostToken'];
      const HostToken = (Array.isArray(HostTokenData) ? HostTokenData : [HostTokenData])
        .filter(Boolean)
        .map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`)
        .join("");

        console.log(pricingSolution)
        console.log(HostTokenData)

      // const HostTokenReturn = pricingSolution?.[1]?.['common_v52_0:HostToken'].map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`).join("");
      const HostTokenReturnData = pricingSolution?.[1]?.['common_v52_0:HostToken'];
      const HostTokenReturn = HostTokenReturnData
        ? (Array.isArray(HostTokenReturnData) ? HostTokenReturnData : [HostTokenReturnData])
            .filter(Boolean)
            .map(ht => `<common_v52_0:HostToken Key="${ht.Key}">${ht._}</common_v52_0:HostToken>`)
            .join("")
        : "";

        // console.log(HostTokenReturn)
      
      // console.log(airPricingInfos);
      // console.log(pricingSolution?.['air:FareNote']);

      //  <com:GeneralRemark Category="Invoice" Type="General">
      //             <com:RemarkData>GSTIN: 06AAGFU7535C1Z8</com:RemarkData>
      //           </com:GeneralRemark>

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
                xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" AuthorizedBy="UrbaneTravels" RetainReservation="Both" 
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
                ${seatAssignmentXML ? seatAssignmentXML : ''}
                </univ:AirCreateReservationReq>
              </soapenv:Body>
          </soapenv:Envelope>`;

            // <common_v52_0:FormOfPayment Type="Cash"></common_v52_0:FormOfPaymen>     
                // <common_v52_0:DeliveryInfo>
                //   <common_v52_0:ShippingCode>GSTIN: 06AAGFU7535C1Z8</common_v52_0:ShippingCode>
                // </common_v52_0:DeliveryInfo>  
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