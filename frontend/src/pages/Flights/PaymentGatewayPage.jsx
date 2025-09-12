"use client"
import { useState, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { CreditCard, Wallet, CheckCircle2, AlertCircle, Loader2, ChevronLeft } from "lucide-react"
import {
  createReservation,
  saveCreateReservation,
  updateSearchRequest,
  updateCreateReservation,
  retriveRecord,
  retrivalRecord,
  merchandisingFullFillmentReq,
  AirTicketingReq,
  EmdIssuanceReq,
  saveSearchRequest
} from "../../api/api" // Adjust the path as needed

// Mock API function to simulate wallet payment processing
const processWalletPayment = async (totalPrice, walletBalance) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (walletBalance >= totalPrice) {
        resolve({ success: true, transactionId: `TXN_${Math.random().toString(36).substr(2, 9)}` })
      } else {
        reject(new Error("Insufficient wallet balance"))
      }
    }, 2000) // Simulate network delay
  })
}

const PaymentGatewayPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    data,
    passengerDetails,
    totalPrice,
    traceId,
    seatsSkipped,
    addOnsSkipped,
    selectedSeats,
    alloptionalServicesBaggage,
    summaryData
  } = location.state || {}
  const [walletBalance, setWalletBalance] = useState(5000000) // Mock wallet balance (in INR)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [bookingContext, setBookingContext] = useState({})

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  const handleCreateReservation = async (searchId) => {
    setIsProcessing(true)
    setError(null)
    const isInternationalTrip = data?.originAirport?.country !== 'IN' || data?.destinationAirport?.country !== 'IN'
    try {
      const pri = []
      const { selectedPricingSolutions } = data || {}
      if (selectedPricingSolutions?.outboundPricing) {
        pri.push(selectedPricingSolutions.outboundPricing)
      }
      if (selectedPricingSolutions?.inboundPricing) {
        pri.push(selectedPricingSolutions.inboundPricing)
      }
      if (selectedPricingSolutions?.selectedPricingSolutions) {
        Object.values(selectedPricingSolutions.selectedPricingSolutions).forEach((solution) => {
          if (solution?.pricing) {
            pri.push(solution.pricing)
          }
        })
      }
      const selectedSolutions = selectedPricingSolutions?.selectedPricingSolutions
      if (!selectedSolutions || Object.keys(selectedSolutions).length === 0) {
        throw new Error("No selected solutions found.")
      }
      const newReservations = []
      const retrivalORUpdateReqData = []
      const flightBookingIds = []
      const locatorCodes = []
      const airlineLocatorCodes = []
      const gdsLocatorCodes = []

      const solutions = isInternationalTrip ? [selectedPricingSolutions?.selectedPricingSolutions[0]] : Object.values(selectedPricingSolutions?.selectedPricingSolutions)
      console.log(solutions)

      if (isInternationalTrip) {
        const requestData = {
          adults: data.adults,
          children: data.children || 0,
          infants: data.infants || 0,
          pricingSolution: selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
          traceId: data.traceId,
          passengerDetails: passengerDetails,
          airItinerary: data.airItinerary,
          tripType: data.tripType,
          selectedSeats: selectedSeats,
          searchId: searchId
        }
        console.log("Create Reservation Request ",requestData)
        const response = await createReservation(requestData)
        console.log("Create Reservation Response ",response)

        const saveResponse = await saveCreateReservation(response.data)
        console.log("saved Create Reservation Response ", saveResponse)

        // const flightBookingId = saveResponse?.data?.flightBookingId
        // flightBookingIds.push(saveResponse?.data?.flightBookingId)
         const flightBookings = saveResponse?.data?.flightBooking
          const flightBookingId = flightBookings?.flightBookingId
          flightBookingIds.push(flightBookingId)
        const reservation = response.data?.AirCreateReservationRsp?.['universal:UniversalRecord'] || {}
        locatorCodes.push(reservation.LocatorCode)
        const locatorCode = reservation?.LocatorCode
        airlineLocatorCodes.push(reservation?.['air:AirReservation']?.['common_v52_0:SupplierLocator']?.SupplierLocatorCode)
        const airlineLocatorCode = reservation?.['air:AirReservation']?.['common_v52_0:SupplierLocator']?.SupplierLocatorCode;
        gdsLocatorCodes.push(reservation?.['universal:ProviderReservationInfo']?.LocatorCode)
        const gdsLocatorCode = reservation?.['universal:ProviderReservationInfo']?.LocatorCode;
        const locatorDetails = {
          flightBookingId: flightBookingId,
           locatorCodes: locatorCode,
           airlineLocatorCode: airlineLocatorCode,
           gdsLocatorCode: gdsLocatorCode
        }
        retrivalORUpdateReqData.push(locatorDetails) 
        const airSegmentReservation = Array.isArray(reservation["air:AirReservation"]?.["air:AirSegment"]) ? reservation["air:AirReservation"]?.["air:AirSegment"] : [reservation["air:AirReservation"]?.["air:AirSegment"]]          
        const bookingTraveler = Array.isArray(reservation["common_v52_0:BookingTraveler"]) ? reservation["common_v52_0:BookingTraveler"] : [reservation["common_v52_0:BookingTraveler"]]
        const supplierLocators = reservation["air:AirReservation"]?.["common_v52_0:SupplierLocator"]
        let carrierInfoList;
        if (Array.isArray(supplierLocators)) {
          carrierInfoList = supplierLocators.map((item) => {
            const code = item?.SupplierCode
            const locator = item?.SupplierLocatorCode
            return code && locator ? { code, locator } : null
          }).filter(Boolean)
        } else if (supplierLocators?.SupplierCode && supplierLocators?.SupplierLocatorCode) {
          carrierInfoList = [{ code: supplierLocators.SupplierCode, locator: supplierLocators.SupplierLocatorCode }]
        }
        const reservationResponse = {
          bookingTravelers: bookingTraveler,
          airSegmentReservations: airSegmentReservation,
          carrierInfoList: carrierInfoList
        }
        newReservations.push(reservationResponse);        
      } else {
        for (const solution of Object.values(selectedSolutions)) {        
          const requestData = {
            flights: data?.flights || [],
            adults: data?.adults || 1,
            children: data?.children || 0,
            infants: data?.infants || 0,
            pricingSolution: solution?.pricing,
            traceId: data?.traceId,
            passengerDetails,
            airItinerary: solution?.airItinerary?.["air:AirSegment"],
            tripType: data?.tripType,
            selectedSeats: selectedSeats,
            searchId:searchId
          }
          console.log("Create Reservation Request ",requestData)
          const response = await createReservation(requestData)
          console.log("Create Reservation Response ",response)

          console.log("saved Create Reservation Request ", response.data)
          const saveResponse = await saveCreateReservation(response.data)
          console.log("saved Create Reservation Response ", saveResponse)
          const flightBookings = saveResponse?.data?.flightBooking
          const flightBookingId = flightBookings?.flightBookingId
          flightBookingIds.push(flightBookingId)
          const reservation = response.data?.AirCreateReservationRsp?.['universal:UniversalRecord'] || {}
          locatorCodes.push(reservation.LocatorCode)
          const locatorCode = reservation?.LocatorCode
          airlineLocatorCodes.push(reservation?.['air:AirReservation']?.['common_v52_0:SupplierLocator']?.SupplierLocatorCode)
          const airlineLocatorCode = reservation?.['air:AirReservation']?.['common_v52_0:SupplierLocator']?.SupplierLocatorCode;
          gdsLocatorCodes.push(reservation?.['universal:ProviderReservationInfo']?.LocatorCode)
          const gdsLocatorCode = reservation?.['universal:ProviderReservationInfo']?.LocatorCode;
          const locatorDetails = {
            flightBookingId: flightBookingId,
            locatorCodes: locatorCode,
            airlineLocatorCode: airlineLocatorCode,
            gdsLocatorCode: gdsLocatorCode
          }
          retrivalORUpdateReqData.push(locatorDetails)   
          const airSegmentReservation = Array.isArray(reservation["air:AirReservation"]?.["air:AirSegment"]) ? reservation["air:AirReservation"]?.["air:AirSegment"] : [reservation["air:AirReservation"]?.["air:AirSegment"]]          
          const bookingTraveler = Array.isArray(reservation["common_v52_0:BookingTraveler"]) ? reservation["common_v52_0:BookingTraveler"] : [reservation["common_v52_0:BookingTraveler"]]
          const supplierLocators = reservation["air:AirReservation"]?.["common_v52_0:SupplierLocator"]
          let carrierInfoList;
          if (Array.isArray(supplierLocators)) {
            carrierInfoList = supplierLocators
              .map((item) => {
                const code = item?.SupplierCode
                const locator = item?.SupplierLocatorCode
                return code && locator ? { code, locator } : null
              })
              .filter(Boolean)
          } else if (supplierLocators?.SupplierCode && supplierLocators?.SupplierLocatorCode) {
            carrierInfoList = [{ code: supplierLocators.SupplierCode, locator: supplierLocators.SupplierLocatorCode }]
          }
          const reservationResponse = {
            bookingTravelers: bookingTraveler,
            airSegmentReservations: airSegmentReservation,
            carrierInfoList: carrierInfoList,
            universalLocatorCode: locatorCode,
            providerLocatorCode: gdsLocatorCode,
          }
          newReservations.push(reservationResponse);       
        }       
      }

      const retrivalResponses = []
      const reqData = {
        searchId: searchId,
        flightBookingIds: flightBookingIds,
        locatorCodes: locatorCodes,
        airlineLocatorCodes: airlineLocatorCodes,
        gdsLocatorCodes:gdsLocatorCodes,
      }
      const requestData = {
        searchId: searchId,
        retrivalORUpdateReqData
      }  
      console.log("Request Data of the updateSearch request", reqData)
      const updateSearchRequestResp = await updateSearchRequest(reqData)
      console.log("updateSearchRequestResp Response ", updateSearchRequestResp)
      // const retrivalResponse =  
      await handleRetrieveRecord(requestData)
      // console.log("Retrival Responses ", retrivalResponse);
      // const retriveData =  retrivalResponse?.retrivaldetails;
      // retriveData.map((resp) =>{
        // let carrierInfoList = []
        // const supplierLocators = resp?.retrivalResponse?.UniversalRecordRetrieveRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['common_v52_0:SupplierLocator']
        //   console.log(" Supplier Locator code of the Retrival ",supplierLocators)
        //   if (Array.isArray(supplierLocators)) {
        //     carrierInfoList = supplierLocators.map((item) => {
        //       const code = item?.SupplierCode
        //       const locator = item?.SupplierLocatorCode
        //       return code && locator ? { code, locator } : null
        //     }).filter(Boolean)
        //   } else if (supplierLocators && typeof supplierLocators === 'object') {
        //     const code = supplierLocators?.SupplierCode
        //     const locator = supplierLocators?.SupplierLocatorCode
        //     if (code && locator) {
        //       carrierInfoList = [{ code, locator }]
        //     }
        //   }
        // console.log(carrierInfoList);
        // newReservations.carrierInfoList = carrierInfoList;
        // retrivalResponses.push(resp?.retrivalResponse)  
      // })
      sessionStorage.setItem("retrivalORUpdateReqData", JSON.stringify(retrivalORUpdateReqData))
      // sessionStorage.setItem("ticketResponse", JSON.stringify(retrivalResponses))
      console.log("newReservations ", newReservations);
      sessionStorage.setItem("flight_reservations", JSON.stringify(newReservations))
      // setReservations(newReservations)
      // const firstResponse = newReservations[0]
      // if (firstResponse) {
      //   setLocalUniversalLocatorCode(firstResponse.universalLocatorCode)
      //   setLocalReservationLocatorCode(firstResponse.reservationLocatorCode)
      //   setLocalProviderLocatorCode(firstResponse.providerLocatorCode)
      //   setLocalTraveler(firstResponse.bookingTravelers)
      //   setLocalAirSegmentsReserv(firstResponse.airSegmentReservations)
      //   setLocalCarrierInfoList(firstResponse.carrierInfoList)
      // }
      setShowSuccessModal(true) // Show success modal after all reservations are created
    } catch (err) {
      console.error("Error creating reservation:", err)
      setError("Failed to create reservation: " + (err.message || "Unknown error"))
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRetrieveRecord = async (retriveReqData) => {
    try {
      // Ensure we always work with an array
      const retrivaldetails = Array.isArray(retriveReqData?.retrivalORUpdateReqData) ? retriveReqData.retrivalORUpdateReqData : [retriveReqData?.retrivalORUpdateReqData].filter(Boolean); // avoid null/undefined
      console.log("Details to process:", retrivaldetails);
      const retrivalResponses = [];
      for (const rs of retrivaldetails) {
        const requestData = {
          locatorCode: rs?.gdsLocatorCode,
          traceId: data?.traceId,
        };
        console.log("Request retrival Record:", requestData);
        const response = await retriveRecord(requestData);
        console.log("Response retrival Record:", response);
        // Add response to current detail
        rs.retrivalResponse = response?.data ?? null;
        // Also keep a copy in the global array
        retrivalResponses.push(response?.data);
      }
      sessionStorage.setItem("ticketResponse", JSON.stringify(retrivalResponses))
      const requestUpdateData = {
        searchId:retriveReqData?.searchId,
        retrivaldetails,
      };
      console.log( "Request of the update create reservation retrival Record:", requestUpdateData);
      const respCreateReservation = await updateCreateReservation(requestUpdateData);
      console.log("Responses of the update create reservation retrival Record:", respCreateReservation);
      sessionStorage.setItem("respCreateReservation", JSON.stringify(respCreateReservation.data))      
      return requestUpdateData;
    } catch (error) {
      console.error("Error retrieving record:", error);
      setError(
        "Error retrieving record: " + (error.message || "Unknown error")
      );
    }
  };

  const handleMerchandisingFulfillment = async (searchId) => {
    setIsProcessing(true)
    setError(null)

    const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
    const retrivalORUpdateReqData = JSON.parse(sessionStorage.getItem("retrivalORUpdateReqData")) || []

    console.log("storedReservations ", storedReservations)

    try {
      for (const reservation of storedReservations) {
        console.log(reservation)
        const segments = Array.isArray(reservation.airSegmentReservations)
          ? reservation.airSegmentReservations
          : [reservation.airSegmentReservations]
        for (const segment of segments) {
          const optionalServices = []
          const seats = []

          alloptionalServicesBaggage.forEach((optionServiceSegRef) => {
            if (optionServiceSegRef.segmentRef === segment.Key) {
              optionalServices.push(optionServiceSegRef.optionalServices)
            }
          })

          Object.values(selectedSeats).forEach((segmentSeats) => {
            segmentSeats.forEach((seat) => {
              if (
                seat.segmentInfo &&
                seat.segmentInfo.flightNumber === segment.FlightNumber &&
                seat.segmentInfo.carrier === segment.Carrier
              ) {
                seats.push(seat)
                if (seat.optionalService) {
                  optionalServices.push(seat.optionalService)
                }
              }
            })
          })

          const carrierInfo = reservation.carrierInfoList.find((info) => info.code === segment.Carrier)

          console.log(carrierInfo)
          if (carrierInfo) {
            const requestData = {
              universalLocatorCode: reservation.universalLocatorCode,
              carrierCode: carrierInfo.code,
              carrierLocatorCode: carrierInfo.locator,
              providerLocatorCode: reservation.providerLocatorCode,
              segment,
              bookingTraveler: reservation.bookingTravelers,
              traceId: data?.traceId,
              optionalServices,
              selectedSeats: seats,
            }
            console.log("Reqest for Fullfillment", requestData)
            // const response = await merchandisingFullFillmentReq(requestData)
            // console.log("Response for Fullfillment", response)
              try {
                const response = await merchandisingFullFillmentReq(requestData);
                console.log("Response for Fulfillment", response);
              } catch (error) {
                console.error(`Fulfillment failed for segment ${segment.Key}:`, error);
                // You can optionally store this error for later display/logging/reporting
              }
          }
        }
        const requestData = {
          searchId: searchId,
          retrivalORUpdateReqData
        }
        await handleRetrieveRecord(requestData)
      }
      setSuccessMessage("Add-ons processed successfully!")
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
    } catch (err) {
      console.error("Error during merchandising fulfillment:", err)
      setError("Failed to process add-ons: " + (err.message || "Unknown error"))
    } finally {
      setIsProcessing(false)
    }
  }

  const handleAirTicketing = async () => {
    const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
    try {
      for (const reservation of storedReservations) {
        const reservationLocatorCode = reservation.reservationLocatorCode
        const requestData = {
          locatorCode: reservationLocatorCode,
          traceId: data?.traceId,
        }
        // const response = await AirTicketingReq(requestData)
      }
      setSuccessMessage("Air ticketing completed successfully!")
    } catch (error) {
      console.error("Error in air ticketing:", error)
      throw new Error("Air ticketing failed: " + (error.message || "Unknown error"))
    }
  }

  function buildSectorList(searchRequest) {
    let sectorList = [];
    if (Array.isArray(searchRequest.multiCity) && searchRequest.multiCity.length > 0) {
      // Check if multiCity actually has origin/destination values
      const hasValidMultiCity = searchRequest.multiCity.some(
        s => s.origin && s.destination
      );

      if (hasValidMultiCity) {
        sectorList = searchRequest.multiCity.map(sector => ({
          origin: sector.origin,
          destination: sector.destination,
          originAirport: JSON.stringify(sector.originAirport || {}),
          destinationAirport: JSON.stringify(sector.destinationAirport || {}),
          departureDate: sector.departureDate,
          returnDate: searchRequest.returnDate || null
        }));
      }
    }
    // Fallback to direct data if no valid multiCity
    if (sectorList.length === 0) {
      sectorList.push({
        origin: searchRequest.origin,
        destination: searchRequest.destination,
        originAirport: JSON.stringify(searchRequest.originAirport || {}),
        destinationAirport: JSON.stringify(searchRequest.destinationAirport || {}),
        departureDate: searchRequest.departureDate,
        returnDate: searchRequest.returnDate || null
      });
    }
    return sectorList;
  }

  function hasAnyOptionalService(data) {
    // Flatten all arrays in the object into one array of passengers
    const allPassengers = Object.values(data).flat();

    // Check if at least one passenger has optionalService not null
    return allPassengers.some(passenger => passenger.optionalService !== null);
  }

  const handleFinalBooking = async () => {
    // console.log(seatsSkipped, addOnsSkipped)
    let latestRetrievalResponse = null;
    let searchId;
    try {
      const searchParams = JSON.parse(sessionStorage.getItem('searchParams'));  
      console.log(searchParams)
      const sectorList = buildSectorList(searchParams);
      const requestData = {
        searchRequest : searchParams,      
        traceId: data?.traceId,
        sectorList: sectorList
      }
      console.log("request Search Request", requestData)
      const response = await saveSearchRequest(requestData)
      console.log("Response Search Request", response.data)
      searchId = response.data?.searchId
      await handleCreateReservation(searchId)
      // Get the ticketResponse set during reservation
      latestRetrievalResponse = JSON.parse(sessionStorage.getItem("ticketResponse"))
      
      if ((hasAnyOptionalService(selectedSeats) && !seatsSkipped) || !addOnsSkipped) {
        console.log(selectedSeats)
        console.log("IF")
        await handleMerchandisingFulfillment(searchId);              
      }
      //  localStorage.clear();
      // // or only remove specific items:
      // localStorage.removeItem('cachedSeatData');
      return { success: true }
    } catch (err) {
      console.error("Error completing booking:", err)
      throw new Error("Booking completion failed: " + (err.message || "Unknown error"))
    }
  }

  const hasValidBookingContext = (context) => {
    if (!context || typeof context !== "object") return false
    // Check staffInfo exists and has a staffId
    if (!context.staffInfo || !context.staffInfo.staffId) return false
    // Optional: Check if project and productionInfo exist
    if (!context.project || !context.productionInfo) return false
    return true
  }

  const handlePayment = async () => {
    setIsProcessing(true)
    setError(null)
    setSuccessMessage(null)
    try {
      const paymentResult = await processWalletPayment(totalPrice, walletBalance)
      if (paymentResult.success) {
        setSuccessMessage("Payment successful! Completing booking...")
        setWalletBalance((prev) => prev - totalPrice)
        await handleFinalBooking()
        setSuccessMessage("Booking completed successfully!")
          // ✅ Check if bookingContext has data       
        const isCorporateFlow = hasValidBookingContext(bookingContext)
        navigate(isCorporateFlow ? "/ticketSuccess" : "/ticket-success", {
          state: { traceId },
        })  
      }
    } catch (err) {
      setError(err.message || "Payment failed. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (!totalPrice || !data || !passengerDetails) {
      setError("Invalid booking data. Please try again.")
    }
  }, [totalPrice, data, passengerDetails])

  // const handlePrev = () => {
  //   // Set flags in sessionStorage to indicate we're returning from payment
  //   sessionStorage.setItem("returnedFromPayment", "true")
  //   sessionStorage.setItem("paymentAttempted", "true")
  //   sessionStorage.setItem("showSummaryView", "true")
  //   sessionStorage.setItem("step", 4)
  //   // Preserve all the current booking data
  //   const bookingData = {
  //     data,
  //     passengerDetails,
  //     totalPrice,
  //     traceId,
  //     seatsSkipped,
  //     addOnsSkipped,
  //     selectedSeats,
  //     alloptionalServicesBaggage,
  //      // Flag to show summary cards directly
  //   }

  //   console.log(bookingData)
  //   sessionStorage.setItem("preservedBookingData", JSON.stringify(bookingData))

  //   // Navigate back to flight booking page
  //   navigate("/travelerDetails", {
  //     state: {
  //       returnFromPayment: true,
  //       showSummaryView: true,
  //       ...bookingData,
  //     },
  //   })
  // }

  // const handlePrevStep = () => {

  //   setCurrentStep(4)
  //   setShowSummaryView(true);
  //   navigate("/travelerDetails?step=4")
  
  //   // setButtonLoading((prev) => ({ ...prev, prevStep: true }));

  //   // if (showSummaryView && currentStep === 4) {
  //   //   // If in summary view, go back to Add-ons (step 4) if not skipped, else to Seat Selection (step 3)
  //   //   setShowSummaryView(false);
  //   //   if (addOnsSkipped) {
  //   //     setCurrentStep(3); // Go to Seat Selection if add-ons were skipped
  //   //     if (seatsSkipped) {
  //   //       setCurrentStep(2); // Go to Traveler Details if both add-ons and seats were skipped
  //   //     }
  //   //   } else {
  //   //     setCurrentStep(4); // Go to Add-ons
  //   //   }
  //   // } else if (showSeatModal) {
  //   //   // If seat modal is open, close it and stay on step 2
  //   //   setShowSeatModal(false);
  //   //   setCurrentStep(2);
  //   // } else if (showAddOnsModal) {
  //   //   // If add-ons modal is open, close it and go to step 2 (Traveler Details) or 3 (Seat Selection)
  //   //   setShowAddOnsModal(false);
  //   //   setCurrentStep(seatsSkipped ? 2 : 3);
  //   // } else {
  //   //   // Default case: go to previous step, but not below step 1
  //   //   setCurrentStep((prev) => Math.max(prev - 1, 1));
  //   // }
  //   // setTimeout(() => {
  //   //   setButtonLoading((prev) => ({ ...prev, prevStep: false }));
  //   // }, 500);
  // };

    // <CHANGE> Enhanced navigation back to flight booking with proper state preservation
  const handlePrevStep = () => {
    // Set flags in sessionStorage to indicate we're returning from payment
    sessionStorage.setItem("returnedFromPayment", "true")
    sessionStorage.setItem("paymentAttempted", "true")
    sessionStorage.setItem("showSummaryView", "true")
    sessionStorage.setItem("step", "4")
    
    // Preserve all the current booking data
    const paymentData = {
      data,
      passengerDetails,
      totalPrice,
      traceId,
      seatsSkipped,
      addOnsSkipped,
      selectedSeats,
      alloptionalServicesBaggage,
    }

    console.log(paymentData)
    sessionStorage.setItem("preservedBookingData", JSON.stringify(paymentData))
    sessionStorage.setItem("summaryData", JSON.stringify(summaryData))

    // Navigate back to flight booking page with step=4 and summary view
        // returnFromPayment: true,
        // showSummaryView: true,
        // bookingData: paymentData,
    navigate("/travelerDetails?step=5", {
      state: {
        data: data,
        summaryData: summaryData,
        showSummaryView: true,
        returnFromPayment: true,
      },
    })
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
          <CreditCard className="w-8 h-8 mr-2 text-green-600" />
          Payment Gateway
        </h1>
        {successMessage && (
          <div className="mb-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
            <CheckCircle2 className="w-5 h-5 mr-2" />
            {successMessage}
          </div>
        )}
        {error && (
          <div className="mb-6 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}

       <div className="flex justify-between">
          <button
            onClick={handlePrevStep}
            // disabled={buttonLoading.prevStep}
            className={`border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-lg transition duration-200 flex items-center shadow-sm hover:shadow 
            `}
          >
            {/* {buttonLoading.prevStep ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Loading...
              </>
            ) : ( */}
              <>
                <ChevronLeft className="mr-2 w-5 h-5" />
                Back
              </>
            {/* )} */}
          </button>         
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Summary</h2>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Total Amount</span>
                <span className="font-semibold text-gray-800">₹{totalPrice?.toLocaleString() || "0"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Wallet Balance</span>
                <span className="font-semibold text-green-600">₹{walletBalance.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <Wallet className="w-6 h-6 mr-2 text-blue-600" />
              Pay with Wallet
            </h2>
            <p className="text-gray-600 mb-4">
              Use your wallet balance to complete the payment securely.
            </p>
            <button
              onClick={handlePayment}
              disabled={isProcessing || walletBalance < totalPrice}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center ${
                isProcessing || walletBalance < totalPrice ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Wallet className="w-5 h-5 mr-2" />
                  Pay ₹{totalPrice?.toLocaleString()}
                </>
              )}
            </button>
          </div>
          {walletBalance < totalPrice && (
            <div className="text-red-600 text-sm">
              Insufficient wallet balance. Please add funds to your wallet.
            </div>
          )}
          <div className="text-center">
            <button
              onClick={() => navigate(-1)}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Back to Booking
            </button>
          </div>
        </div>

        {/* Success Modal */}
        {showSuccessModal && (
          <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-lg">
              <div className="flex justify-end">
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <div className="text-center">
                <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Reservation Successful!</h2>
                <p className="text-gray-600 mb-4">
                  All reservations have been created successfully. You can now proceed with payment.
                </p>
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PaymentGatewayPage




// Mock API function to simulate wallet payment processing
const processWalletPaymentdfgfdg = async (totalPrice, walletBalance) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (walletBalance >= totalPrice) {
        resolve({ success: true, transactionId: `TXN_${Math.random().toString(36).substr(2, 9)}` })
      } else {
        reject(new Error("Insufficient wallet balance"))
      }
    }, 2000) // Simulate network delay
  })
}

const PaymentGatewayPagefdgdfdg = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    data,
    passengerDetails,
    totalPrice,
    universalLocatorCode,
    traceId,
    seatsSkipped,
    addOnsSkipped,
    reservationlocatorCode,
    providerLocatorCode,
    selectedSeats,
    addOns,
    alloptionalServicesBaggage,
    traveler,
    airSegmentsReserv,
    carrierInfoList,
  } = location.state || {}

  // console.log(passengerDetails)

  const [walletBalance, setWalletBalance] = useState(5000000) // Mock wallet balance (in INR)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  // State to store reservation data
  const [localUniversalLocatorCode, setLocalUniversalLocatorCode] = useState(universalLocatorCode)
  const [localReservationLocatorCode, setLocalReservationLocatorCode] = useState(reservationlocatorCode)
  const [localProviderLocatorCode, setLocalProviderLocatorCode] = useState(providerLocatorCode)
  const [localTraveler, setLocalTraveler] = useState(traveler)
  const [localAirSegmentsReserv, setLocalAirSegmentsReserv] = useState(airSegmentsReserv)
  const [localCarrierInfoList, setLocalCarrierInfoList] = useState(carrierInfoList)
  const [reservations, setReservations] = useState([])

  // const handleCreateReservation = async () => {
  //   setIsProcessing(true)
  //   setError(null)

  //   const isInternationalTrip = data?.originAirport?.country !== 'IN' || data?.destinationAirport?.country !== 'IN'

  //   try {
  //     const pri = []
  //     const { selectedPricingSolutions } = data || {}

  //     // if (selectedPricingSolutions?.outboundPricing) {
  //     //   pri.push(selectedPricingSolutions.outboundPricing)
  //     // }
  //     // if (selectedPricingSolutions?.inboundPricing) {
  //     //   pri.push(selectedPricingSolutions.inboundPricing)
  //     // }
  //     // if (selectedPricingSolutions?.selectedPricingSolutions) {
  //     //   Object.values(selectedPricingSolutions.selectedPricingSolutions).forEach((solution) => {
  //     //     if (solution?.pricing) {
  //     //       pri.push(solution.pricing)
  //     //     }
  //     //   })
  //     // }
  //     const selectedSolutions = selectedPricingSolutions?.selectedPricingSolutions

  //     if (!selectedSolutions || Object.keys(selectedSolutions).length === 0) {
  //       throw new Error("No selected solutions found.")
  //     }
  //     const newReservations = []

  //     if (isInternationalTrip) {
  //       const requestData = {
  //         adults: data.adults,
  //         children: data.children || 0,
  //         infants: data.infants || 0,
  //         pricingSolution: selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
  //         traceId: data.traceId,
  //         passengerDetails: passengerDetails,
  //         airItinerary: data.airItinerary,
  //         tripType: data.tripType,
  //         selectedSeats: selectedSeats
  //       }
  //       const response = await createReservation(requestData)
  //       const reservation = response.data?.reservation || {}
  //       const reservationResponse = {
  //         universalLocatorCode: reservation?.LocatorCode || null,
  //         reservationLocatorCode: reservation?.["air:AirReservation"]?.LocatorCode || null,
  //         providerLocatorCode: reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null,
  //         bookingTravelers: [],
  //         airSegmentReservations: []
  //       }

  //       const retrivalResponse = await handleRetrieveRecord(reservationResponse.providerLocatorCode)
  //       const supplierLocators = retrivalResponse?.data?.UniversalRecordRetrieveRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['common_v52_0:SupplierLocator']
  //       if (Array.isArray(supplierLocators)) {
  //         reservationResponse.carrierInfoList = supplierLocators
  //           .map((item) => {
  //             const code = item?.SupplierCode
  //             const locator = item?.SupplierLocatorCode
  //             return code && locator ? { code, locator } : null
  //           })
  //           .filter(Boolean)
  //       } else if (supplierLocators && typeof supplierLocators === 'object') {
  //         const code = supplierLocators?.SupplierCode
  //         const locator = supplierLocators?.SupplierLocatorCode
  //         if (code && locator) {
  //           reservationResponse.carrierInfoList = [{ code, locator }]
  //         }
  //       }
  //       newReservations.push(reservationResponse)
  //     } else {
  //       for (const solution of Object.values(selectedSolutions)) {
  //         const reservationResponse = {
  //           universalLocatorCode: null,
  //           reservationLocatorCode: null,
  //           providerLocatorCode: null,
  //           bookingTravelers: [],
  //           airSegmentReservations: [],
  //           carrierInfoList: [],
  //         }
  //         const requestData = {
  //           flights: data?.flights || [],
  //           adults: data?.adults || 1,
  //           children: data?.children || 0,
  //           infants: data?.infants || 0,
  //           pricingSolution: solution?.pricing,
  //           traceId: data?.traceId,
  //           passengerDetails,
  //           airItinerary: solution?.airItinerary?.["air:AirSegment"],
  //           tripType: data?.tripType,
  //           selectedSeats: selectedSeats
  //         }
  //         const response = await createReservation(requestData)
  //         const reservation = response.data?.reservation || {}
  //         reservationResponse.universalLocatorCode = reservation?.LocatorCode || null
  //         reservationResponse.reservationLocatorCode = reservation?.["air:AirReservation"]?.LocatorCode || null
  //         reservationResponse.providerLocatorCode = reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null
  //         const bookingTravelerReserv = reservation["common_v52_0:BookingTraveler"]
  //         if (bookingTravelerReserv) {
  //           reservationResponse.bookingTravelers = Array.isArray(bookingTravelerReserv)
  //             ? bookingTravelerReserv
  //             : [bookingTravelerReserv]
  //         }
  //         const airSegmentReservation = reservation["air:AirReservation"]?.["air:AirSegment"]
  //         if (airSegmentReservation) {
  //           reservationResponse.airSegmentReservations = Array.isArray(airSegmentReservation)
  //             ? airSegmentReservation
  //             : [airSegmentReservation]
  //         }
  //         const supplierLocators = reservation["air:AirReservation"]?.["common_v52_0:SupplierLocator"]
  //         if (Array.isArray(supplierLocators)) {
  //           reservationResponse.carrierInfoList = supplierLocators
  //             .map((item) => {
  //               const code = item?.SupplierCode
  //               const locator = item?.SupplierLocatorCode
  //               return code && locator ? { code, locator } : null
  //             })
  //             .filter(Boolean)
  //         } else if (supplierLocators?.SupplierCode && supplierLocators?.SupplierLocatorCode) {
  //           reservationResponse.carrierInfoList = [{ code: supplierLocators.SupplierCode, locator: supplierLocators.SupplierLocatorCode }]
  //         }
  //         await handleRetrieveRecord(reservationResponse.providerLocatorCode)
  //         newReservations.push(reservationResponse)
  //       }
  //     }
  //     sessionStorage.setItem("flight_reservations", JSON.stringify(newReservations))
  //     setReservations(newReservations)
  //     const firstResponse = newReservations[0]
  //     if (firstResponse) {
  //       setLocalUniversalLocatorCode(firstResponse.universalLocatorCode)
  //       setLocalReservationLocatorCode(firstResponse.reservationLocatorCode)
  //       setLocalProviderLocatorCode(firstResponse.providerLocatorCode)
  //       setLocalTraveler(firstResponse.bookingTravelers)
  //       setLocalAirSegmentsReserv(firstResponse.airSegmentReservations)
  //       setLocalCarrierInfoList(firstResponse.carrierInfoList)
  //     }
  //     setShowSuccessModal(true) // Show success modal after all reservations are created
  //   } catch (err) {
  //     console.error("Error creating reservation:", err)
  //     setError("Failed to create reservation: " + (err.message || "Unknown error"))
  //   } finally {
  //     setIsProcessing(false)
  //   }
  // }


  // ... (previous imports and state declarations remain the same)

  const handleCreateReservation = async (searchId) => {
    setIsProcessing(true)
    setError(null)

    const isInternationalTrip = data?.originAirport?.country !== 'IN' || data?.destinationAirport?.country !== 'IN'

    try {
      const pri = []
      const { selectedPricingSolutions } = data || {}

      if (selectedPricingSolutions?.outboundPricing) {
        pri.push(selectedPricingSolutions.outboundPricing)
      }
      if (selectedPricingSolutions?.inboundPricing) {
        pri.push(selectedPricingSolutions.inboundPricing)
      }
      if (selectedPricingSolutions?.selectedPricingSolutions) {
        Object.values(selectedPricingSolutions.selectedPricingSolutions).forEach((solution) => {
          if (solution?.pricing) {
            pri.push(solution.pricing)
          }
        })
      }
      const selectedSolutions = selectedPricingSolutions?.selectedPricingSolutions

      if (!selectedSolutions || Object.keys(selectedSolutions).length === 0) {
        throw new Error("No selected solutions found.")
      }
      const newReservations = []

      const retrivalORUpdateReqData = []
      const flightBookingIds = []
      const locatorCodes = []
      const airlineLocatorCodes = []
      const gdsLocatorCodes = []
      // let searchId=null;

      if (isInternationalTrip) {
        const requestData = {
          adults: data.adults,
          children: data.children || 0,
          infants: data.infants || 0,
          pricingSolution: selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
          traceId: data.traceId,
          passengerDetails: passengerDetails,
          airItinerary: data.airItinerary,
          tripType: data.tripType,
          selectedSeats: selectedSeats,
          searchId: searchId
        }
        console.log("Create Reservation Request ",requestData)
        const response = await createReservation(requestData)
        console.log("Create Reservation Response ",response)

        const saveResponse = await saveCreateReservation(response.data)
        console.log("saved Create Reservation Response ", saveResponse)
        flightBookingIds.push(saveResponse?.data?.flightBookingId)

        // searchId = saveResponse?.data?.searchId
        
        const reservation = response.data?.AirCreateReservationRsp?.['universal:UniversalRecord'] || {}
        locatorCodes.push(reservation.LocatorCode)
        airlineLocatorCodes.push(reservation?.['air:AirReservation']?.['common_v52_0:SupplierLocator']?.SupplierLocatorCode)
        gdsLocatorCodes.push(reservation?.['universal:ProviderReservationInfo']?.LocatorCode)

        const reservationResponse = {
          universalLocatorCode: reservation?.LocatorCode || null,
          reservationLocatorCode: reservation?.["air:AirReservation"]?.LocatorCode || null,
          providerLocatorCode: reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null,
          bookingTravelers: [],
          airSegmentReservations: []
        }
          reservationResponse.universalLocatorCode = reservation?.LocatorCode || null
          reservationResponse.reservationLocatorCode = reservation?.["air:AirReservation"]?.LocatorCode || null
          reservationResponse.providerLocatorCode = reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null
          const bookingTravelerReserv = reservation["common_v52_0:BookingTraveler"]
          if (bookingTravelerReserv) {
            reservationResponse.bookingTravelers = Array.isArray(bookingTravelerReserv)
              ? bookingTravelerReserv
              : [bookingTravelerReserv]
          }
          const airSegmentReservation = reservation["air:AirReservation"]?.["air:AirSegment"]
          if (airSegmentReservation) {
            reservationResponse.airSegmentReservations = Array.isArray(airSegmentReservation)
              ? airSegmentReservation
              : [airSegmentReservation]
          }
        console.log(reservationResponse)
        const retrivalResponse = await handleRetrieveRecord(reservationResponse.providerLocatorCode)
        console.log("Response of Retrival ", retrivalResponse)
        const supplierLocators = retrivalResponse?.data?.UniversalRecordRetrieveRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['common_v52_0:SupplierLocator']

        console.log(" Supplier Locator code of the Retrival ",supplierLocators)
        if (Array.isArray(supplierLocators)) {
          reservationResponse.carrierInfoList = supplierLocators
            .map((item) => {
              const code = item?.SupplierCode
              const locator = item?.SupplierLocatorCode
              return code && locator ? { code, locator } : null
            })
            .filter(Boolean)
        } else if (supplierLocators && typeof supplierLocators === 'object') {
          const code = supplierLocators?.SupplierCode
          const locator = supplierLocators?.SupplierLocatorCode
          if (code && locator) {
            reservationResponse.carrierInfoList = [{ code, locator }]
          }
        }
        console.log(reservationResponse)
        newReservations.push(reservationResponse)

        // Store the retrieval response in sessionStorage
        sessionStorage.setItem("ticketResponse", JSON.stringify(retrivalResponse))
      } else {
        //request log id -> requestId
        const retrivalResponses = []
        for (const solution of Object.values(selectedSolutions)) {
          const reservationResponse = {
            universalLocatorCode: null,
            reservationLocatorCode: null,
            providerLocatorCode: null,
            bookingTravelers: [],
            airSegmentReservations: [],
            carrierInfoList: [],
          }
          const requestData = {
            flights: data?.flights || [],
            adults: data?.adults || 1,
            children: data?.children || 0,
            infants: data?.infants || 0,
            pricingSolution: solution?.pricing,
            traceId: data?.traceId,
            passengerDetails,
            airItinerary: solution?.airItinerary?.["air:AirSegment"],
            tripType: data?.tripType,
            selectedSeats: selectedSeats,
            searchId:searchId
            //reqestiD
          }
          console.log("Create Reservation Request ",requestData)
          const response = await createReservation(requestData)
          console.log("Create Reservation Response ",response)

          const saveResponse = await saveCreateReservation(response.data)
          console.log("saved Create Reservation Response ", saveResponse)
          const flightBookingId = saveResponse?.data?.flightBookingId
          flightBookingIds.push(saveResponse?.data?.flightBookingId)
          // searchId = saveResponse?.data?.searchId
          // const reservation = response.data?.reservation || {}
          const reservation = response.data?.AirCreateReservationRsp?.['universal:UniversalRecord'] || {}
          locatorCodes.push(reservation.LocatorCode)
          const locatorCode = reservation?.LocatorCode
          airlineLocatorCodes.push(reservation?.['air:AirReservation']?.['common_v52_0:SupplierLocator']?.SupplierLocatorCode)
          const airlineLocatorCode = reservation?.['air:AirReservation']?.['common_v52_0:SupplierLocator']?.SupplierLocatorCode;
          gdsLocatorCodes.push(reservation?.['universal:ProviderReservationInfo']?.LocatorCode)
          const gdsLocatorCode = reservation?.['universal:ProviderReservationInfo']?.LocatorCode;
          const locatorDetails = {
            flightBookingId: flightBookingId,
            locatorCodes: locatorCode,
            airlineLocatorCode: airlineLocatorCode,
            gdsLocatorCode: gdsLocatorCode
          }
          retrivalORUpdateReqData.push(locatorDetails)
          // retrivalORUpdateReqData.push(flightBookingId);
          // retrivalORUpdateReqData.push(locatorCodes);
          // retrivalORUpdateReqData.push(airlineLocatorCode);
          // retrivalORUpdateReqData.push(gdsLocatorCode);       

          reservationResponse.universalLocatorCode = reservation?.LocatorCode || null
          reservationResponse.reservationLocatorCode = reservation?.["air:AirReservation"]?.LocatorCode || null
          reservationResponse.providerLocatorCode = reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null
          const bookingTravelerReserv = reservation["common_v52_0:BookingTraveler"]
          if (bookingTravelerReserv) {
            reservationResponse.bookingTravelers = Array.isArray(bookingTravelerReserv)
              ? bookingTravelerReserv
              : [bookingTravelerReserv]
          }
          const airSegmentReservation = reservation["air:AirReservation"]?.["air:AirSegment"]
          if (airSegmentReservation) {
            reservationResponse.airSegmentReservations = Array.isArray(airSegmentReservation)
              ? airSegmentReservation
              : [airSegmentReservation]
          }
          // const supplierLocators = reservation["air:AirReservation"]?.["common_v52_0:SupplierLocator"]
          // if (Array.isArray(supplierLocators)) {
          //   reservationResponse.carrierInfoList = supplierLocators
          //     .map((item) => {
          //       const code = item?.SupplierCode
          //       const locator = item?.SupplierLocatorCode
          //       return code && locator ? { code, locator } : null
          //     })
          //     .filter(Boolean)
          // } else if (supplierLocators?.SupplierCode && supplierLocators?.SupplierLocatorCode) {
          //   reservationResponse.carrierInfoList = [{ code: supplierLocators.SupplierCode, locator: supplierLocators.SupplierLocatorCode }]
          // }
          // const retrivalResponse =  await handleRetrieveRecord(reservationResponse.providerLocatorCode)
          // console.log("Response of Retrival ", retrivalResponse)
          //   const supplierLocators = retrivalResponse?.data?.UniversalRecordRetrieveRsp?.['universal:UniversalRecord']?.['air:AirReservation']?.['common_v52_0:SupplierLocator']

          //   console.log(" Supplier Locator code of the Retrival ",supplierLocators)
          //   if (Array.isArray(supplierLocators)) {
          //     reservationResponse.carrierInfoList = supplierLocators
          //       .map((item) => {
          //         const code = item?.SupplierCode
          //         const locator = item?.SupplierLocatorCode
          //         return code && locator ? { code, locator } : null
          //       })
          //       .filter(Boolean)
          //   } else if (supplierLocators && typeof supplierLocators === 'object') {
          //     const code = supplierLocators?.SupplierCode
          //     const locator = supplierLocators?.SupplierLocatorCode
          //     if (code && locator) {
          //       reservationResponse.carrierInfoList = [{ code, locator }]
          //     }
          //   }
          // console.log(reservationResponse)
          // newReservations.push(reservationResponse)
          // retrivalResponses.push(retrivalResponse)
          // Store the retrieval response in sessionStorage
          // Store the retrieval response in sessionStorage (overwrite for the last reservation)
          // sessionStorage.setItem("ticketResponse", JSON.stringify(await handleRetrieveRecord(reservationResponse.providerLocatorCode)))
        }
        console.log(retrivalResponses)
        sessionStorage.setItem("ticketResponse", JSON.stringify(retrivalResponses))
      }

      const reqData = {
        searchId: searchId,
        flightBookingIds: flightBookingIds,
        locatorCodes: locatorCodes,
        airlineLocatorCodes: airlineLocatorCodes,
        gdsLocatorCodes:gdsLocatorCodes,
      }
      const requestData = {
        searchId: searchId,
        retrivalORUpdateReqData
      }
      console.log("Request Data of the updateSearch request", reqData)
      const updateSearchRequestResp = await updateSearchRequest(reqData)
      console.log("updateSearchRequestResp Response ", updateSearchRequestResp)

      const retrivalResponse =  await handleRetrieveRecord(requestData)
      console.log("Retrival Responses ", retrivalResponse);

      sessionStorage.setItem("flight_reservations", JSON.stringify(newReservations))
      setReservations(newReservations)
      const firstResponse = newReservations[0]
      if (firstResponse) {
        setLocalUniversalLocatorCode(firstResponse.universalLocatorCode)
        setLocalReservationLocatorCode(firstResponse.reservationLocatorCode)
        setLocalProviderLocatorCode(firstResponse.providerLocatorCode)
        setLocalTraveler(firstResponse.bookingTravelers)
        setLocalAirSegmentsReserv(firstResponse.airSegmentReservations)
        setLocalCarrierInfoList(firstResponse.carrierInfoList)
      }
      setShowSuccessModal(true) // Show success modal after all reservations are created
    } catch (err) {
      console.error("Error creating reservation:", err)
      setError("Failed to create reservation: " + (err.message || "Unknown error"))
    } finally {
      setIsProcessing(false)
    }
  }
  // ... (rest of the code remains the same)
  // const handleRetrieveRecord = async (retriveReqData) => {
  //   try {         
  //     // const gdsLocatorCodes = retriveReqData?.retrivalORUpdateReqData;
  //   const details =   (Array.isArray(retriveReqData?.retrivalORUpdateReqData) ? retriveReqData?.retrivalORUpdateReqData : [retriveReqData.retrivalORUpdateReqData])
  //   console.log(details)
  //     const retrivalResponses = []
  //     for (const rs of details) {
  //        const requestData = {
  //         locatorCode: rs?.gdsLocatorCode,
  //         traceId: data?.traceId,
  //       }     
  //       console.log("Request of the retrival Record ", requestData);
  //       const response = await retriveRecord(requestData);
  //       console.log("response of the retrival Record ", response);
  //       rs.retrivalResponse = response.data       
  //     }        
  //     console.log(details)
  //     const requestUpdateData = {
  //        retriveReqData: retriveReqData,
  //        retrivalResponse: retrivalResponses,
  //        details:details
  //      }
  //       console.log("Request of the update create reservation retrival Record ", requestUpdateData);
  //      const respCreateReservation = await updateCreateReservation(requestUpdateData);
  //       console.log("Responses of the update create reservation retrival Record ", respCreateReservation);
  //     //  return response
  //   } catch (error) {
  //     console.error("Error retrieving record:", error)
  //     setError("Error retrieving record: " + (error.message || "Unknown error"))
  //   }
  // }

  const handleRetrieveRecord = async (retriveReqData) => {
  try {
    // Ensure we always work with an array
    const retrivaldetails = Array.isArray(retriveReqData?.retrivalORUpdateReqData)
      ? retriveReqData.retrivalORUpdateReqData
      : [retriveReqData?.retrivalORUpdateReqData].filter(Boolean); // avoid null/undefined

    console.log("Details to process:", retrivaldetails);

    const retrivalResponses = [];

    for (const rs of retrivaldetails) {
      const requestData = {
        locatorCode: rs?.gdsLocatorCode,
        traceId: data?.traceId,
      };

      console.log("Request of the retrival Record:", requestData);

      const response = await retriveRecord(requestData);

      console.log("Response of the retrival Record:", response);

      // Add response to current detail
      rs.retrivalResponse = response?.data ?? null;

      // Also keep a copy in the global array
      // retrivalResponses.push(rs.retrivalResponse);
    }

    console.log("Updated details with retrivalResponse:", retrivaldetails);

    const requestUpdateData = {
      searchId:retriveReqData?.searchId,
      retrivaldetails,
    };

    console.log( "Request of the update create reservation retrival Record:", requestUpdateData);

    const respCreateReservation = await updateCreateReservation(requestUpdateData);

    console.log("Responses of the update create reservation retrival Record:", respCreateReservation);
  } catch (error) {
    console.error("Error retrieving record:", error);
    setError(
      "Error retrieving record: " + (error.message || "Unknown error")
    );
  }
};

  const handleMerchandisingFulfillment = async () => {
    setIsProcessing(true)
    setError(null)

    const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
    try {
      for (const reservation of storedReservations) {

        console.log(reservation)
        const segments = Array.isArray(reservation.airSegmentReservations)
          ? reservation.airSegmentReservations
          : [reservation.airSegmentReservations]

        for (const segment of segments) {
          const optionalServices = []
          const seats = []

          alloptionalServicesBaggage.forEach((optionServiceSegRef) => {
            if (optionServiceSegRef.segmentRef === segment.Key) {
              optionalServices.push(optionServiceSegRef.optionalServices)
            }
          })

          Object.values(selectedSeats).forEach((segmentSeats) => {
            segmentSeats.forEach((seat) => {
              if (
                seat.segmentInfo &&
                seat.segmentInfo.flightNumber === segment.FlightNumber &&
                seat.segmentInfo.carrier === segment.Carrier
              ) {
                seats.push(seat)
                if (seat.optionalService) {
                  optionalServices.push(seat.optionalService)
                }
              }
            })
          })

          const carrierInfo = reservation.carrierInfoList.find((info) => info.code === segment.Carrier)

          console.log(carrierInfo)
          if (carrierInfo) {
            const requestData = {
              universalLocatorCode: reservation.universalLocatorCode,
              carrierCode: carrierInfo.code,
              carrierLocatorCode: carrierInfo.locator,
              providerLocatorCode: reservation.providerLocatorCode,
              segment,
              bookingTraveler: reservation.bookingTravelers,
              traceId: data?.traceId,
              optionalServices,
              selectedSeats: seats,
            }
            console.log("Reqest for Fullfillment", requestData)
            // const response = await merchandisingFullFillmentReq(requestData)
            // console.log("Response for Fullfillment", response)

              try {
                const response = await merchandisingFullFillmentReq(requestData);
                console.log("Response for Fulfillment", response);
              } catch (error) {
                console.error(`Fulfillment failed for segment ${segment.Key}:`, error);
                // You can optionally store this error for later display/logging/reporting
              }
          }
        }
        await handleRetrieveRecord(reservation.providerLocatorCode)
      }
      setSuccessMessage("Add-ons processed successfully!")
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
    } catch (err) {
      console.error("Error during merchandising fulfillment:", err)
      setError("Failed to process add-ons: " + (err.message || "Unknown error"))
    } finally {
      setIsProcessing(false)
    }
  }

  const handleAirTicketing = async () => {
    const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
    try {
      for (const reservation of storedReservations) {
        const reservationLocatorCode = reservation.reservationLocatorCode
        const requestData = {
          locatorCode: reservationLocatorCode,
          traceId: data?.traceId,
        }
        // const response = await AirTicketingReq(requestData)
      }
      setSuccessMessage("Air ticketing completed successfully!")
    } catch (error) {
      console.error("Error in air ticketing:", error)
      throw new Error("Air ticketing failed: " + (error.message || "Unknown error"))
    }
  }

  // const handleFinalBooking = async () => {
  //    console.log(seatsSkipped, addOnsSkipped)

  //   try {
  //     if (!localUniversalLocatorCode || !localReservationLocatorCode || !localProviderLocatorCode) {
  //       await handleCreateReservation()
  //     }

  //     if (!seatsSkipped || !addOnsSkipped) {
  //       console.log("IF")
  //       await handleMerchandisingFulfillment()
  //     }
  //     // await handleAirTicketing()
  //     return { success: true }
  //   } catch (err) {
  //     console.error("Error completing booking:", err)
  //     throw new Error("Booking completion failed: " + (err.message || "Unknown error"))
  //   }
  // }

  function buildSectorList(searchRequest) {
    let sectorList = [];

    if (Array.isArray(searchRequest.multiCity) && searchRequest.multiCity.length > 0) {
      // Check if multiCity actually has origin/destination values
      const hasValidMultiCity = searchRequest.multiCity.some(
        s => s.origin && s.destination
      );

      if (hasValidMultiCity) {
        sectorList = searchRequest.multiCity.map(sector => ({
          origin: sector.origin,
          destination: sector.destination,
          originAirport: JSON.stringify(sector.originAirport || {}),
          destinationAirport: JSON.stringify(sector.destinationAirport || {}),
          departureDate: sector.departureDate,
          returnDate: searchRequest.returnDate || null
        }));
      }
    }

    // Fallback to direct data if no valid multiCity
    if (sectorList.length === 0) {
      sectorList.push({
        origin: searchRequest.origin,
        destination: searchRequest.destination,
        originAirport: JSON.stringify(searchRequest.originAirport || {}),
        destinationAirport: JSON.stringify(searchRequest.destinationAirport || {}),
        departureDate: searchRequest.departureDate,
        returnDate: searchRequest.returnDate || null
      });
    }

    return sectorList;
  }

  const handleFinalBooking = async () => {
    // console.log(seatsSkipped, addOnsSkipped)
    let latestRetrievalResponse = null
    let responseReservation;
    try {
      if (!localUniversalLocatorCode || !localReservationLocatorCode || !localProviderLocatorCode) {
        const flights = JSON.parse(sessionStorage.getItem('flightSearchData'));
        // console.log(flights)
        // Example usage:
        const sectorList = buildSectorList(flights?.searchParams);
        // console.log("Direct Origin/Destination List:", sectorList);
        const requestData = {
          searchRequest : flights?.searchParams,      
          traceId: data?.traceId,
          sectorList: sectorList
        }

        // Extract the sectors list from requestData.searchRequest
        // const multiCity = requestData.searchRequest?.multiCity || [];

        // Convert multiCity array into simplified sector list
        // const sectorList = multiCity.map(sector => ({
        //   origin: sector.origin,
        //   destination: sector.destination,
        //   originAirport: JSON.stringify(sector.originAirport),
        //   destinationAirport: JSON.stringify(sector.destinationAirport),
        //   departureDate: sector.departureDate,
        //   returnDate: requestData.searchRequest.returnDate || null
        // }));

        console.log("request Search Request", requestData)
        const response = await saveSearchRequest(requestData)
        console.log("Response Search Request", response.data)
        const searchId = response.data?.searchId
        await handleCreateReservation(searchId)
        // console.log(responseReservation)
        // Get the ticketResponse set during reservation
        latestRetrievalResponse = JSON.parse(sessionStorage.getItem("ticketResponse"))
      }

      console.log(latestRetrievalResponse)

      if (!seatsSkipped || !addOnsSkipped && responseReservation) {
        console.log("IF")
        await handleMerchandisingFulfillment()
        // Overwrite the ticketResponse after fulfillment
        const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
        console.log(storedReservations)
        const storedReservation = Array.isArray(storedReservations) ? storedReservations : [storedReservations]
        const lastReservation = storedReservations[storedReservations.length - 1]
        const responseAfterFulfillment = []
        for(const s of storedReservation){
          const response = await handleRetrieveRecord(s?.providerLocatorCode)
          responseAfterFulfillment.push(response)
        }
        sessionStorage.setItem("ticketResponse", JSON.stringify(responseAfterFulfillment))
      } else if (!latestRetrievalResponse) {
        // If fulfillment was skipped and no ticketResponse was already set
        const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []

        console.log(storedReservations)
        const lastReservation = storedReservations[storedReservations.length - 1]
        for(const s of storedReservations){
           const response = await handleRetrieveRecord(s?.providerLocatorCode)
           latestRetrievalResponse.push(response)
        }
        sessionStorage.setItem("ticketResponse", JSON.stringify(latestRetrievalResponse))
      }

    //  localStorage.clear();
      // // or only remove specific items:
      // localStorage.removeItem('cachedSeatData');


      return { success: true }
    } catch (err) {
      console.error("Error completing booking:", err)
      throw new Error("Booking completion failed: " + (err.message || "Unknown error"))
    }
  }

  const handlePayment = async () => {
    setIsProcessing(true)
    setError(null)
    setSuccessMessage(null)
    try {
      const paymentResult = await processWalletPayment(totalPrice, walletBalance)
      if (paymentResult.success) {
        setSuccessMessage("Payment successful! Completing booking...")
        setWalletBalance((prev) => prev - totalPrice)
        await handleFinalBooking()
        setSuccessMessage("Booking completed successfully!")
        navigate("/ticket-success", {
          state: {
            supplierLocatorCode: localUniversalLocatorCode,
            traceId,
          },
        })
      }
    } catch (err) {
      setError(err.message || "Payment failed. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    if (!totalPrice || !data || !passengerDetails) {
      setError("Invalid booking data. Please try again.")
    }
  }, [totalPrice, data, passengerDetails])

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
          <CreditCard className="w-8 h-8 mr-2 text-green-600" />
          Payment Gateway
        </h1>
        {successMessage && (
          <div className="mb-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
            <CheckCircle2 className="w-5 h-5 mr-2" />
            {successMessage}
          </div>
        )}
        {error && (
          <div className="mb-6 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
            <AlertCircle className="w-5 h-5 mr-2" />
            {error}
          </div>
        )}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Summary</h2>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Total Amount</span>
                <span className="font-semibold text-gray-800">₹{totalPrice?.toLocaleString() || "0"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Wallet Balance</span>
                <span className="font-semibold text-green-600">₹{walletBalance.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
              <Wallet className="w-6 h-6 mr-2 text-blue-600" />
              Pay with Wallet
            </h2>
            <p className="text-gray-600 mb-4">
              Use your wallet balance to complete the payment securely.
            </p>
            <button
              onClick={handlePayment}
              disabled={isProcessing || walletBalance < totalPrice}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center ${
                isProcessing || walletBalance < totalPrice ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Wallet className="w-5 h-5 mr-2" />
                  Pay ₹{totalPrice?.toLocaleString()}
                </>
              )}
            </button>
          </div>
          {walletBalance < totalPrice && (
            <div className="text-red-600 text-sm">
              Insufficient wallet balance. Please add funds to your wallet.
            </div>
          )}
          <div className="text-center">
            <button
              onClick={() => navigate(-1)}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Back to Booking
            </button>
          </div>
        </div>

        {/* Success Modal */}
        {showSuccessModal && (
          <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-lg">
              <div className="flex justify-end">
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <div className="text-center">
                <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Reservation Successful!</h2>
                <p className="text-gray-600 mb-4">
                  All reservations have been created successfully. You can now proceed with payment.
                </p>
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


// "use client"

// import { useState, useEffect } from "react"
// import { useLocation, useNavigate } from "react-router-dom"
// import { CreditCard, Wallet, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
// import {
//   createReservation,
//   retriveRecord,
//   merchandisingFullFillmentReq,
//   AirTicketingReq,
//   EmdIssuanceReq,
// } from "../api/api" // Adjust the path as needed

// // Mock API function to simulate wallet payment processing
// const processWalletPayment = async (totalPrice, walletBalance) => {
//   return new Promise((resolve, reject) => {
//     setTimeout(() => {
//       if (walletBalance >= totalPrice) {
//         resolve({ success: true, transactionId: `TXN_${Math.random().toString(36).substr(2, 9)}` })
//       } else {
//         reject(new Error("Insufficient wallet balance"))
//       }
//     }, 2000) // Simulate network delay
//   })
// }

// const PaymentGatewayPage = () => {
//   const location = useLocation()
//   const navigate = useNavigate()
//   const {
//     data,
//     passengerDetails,
//     totalPrice,
//     universalLocatorCode,
//     traceId,
//     seatsSkipped,
//     addOnsSkipped,
//     reservationlocatorCode,
//     providerLocatorCode,
//     selectedSeats,
//     addOns,
//     alloptionalServicesBaggage,
//     traveler,
//     airSegmentsReserv,
//     carrierInfoList,
//   } = location.state || {}

//   const [walletBalance, setWalletBalance] = useState(600000) // Mock wallet balance (in INR)
//   const [isProcessing, setIsProcessing] = useState(false)
//   const [error, setError] = useState(null)
//   const [successMessage, setSuccessMessage] = useState(null)
//   const [showSuccessMessage, setShowSuccessMessage] = useState(false)

//   // State to store reservation data
//   const [localUniversalLocatorCode, setLocalUniversalLocatorCode] = useState(universalLocatorCode)
//   const [localReservationLocatorCode, setLocalReservationLocatorCode] = useState(reservationlocatorCode)
//   const [localProviderLocatorCode, setLocalProviderLocatorCode] = useState(providerLocatorCode)
//   const [localTraveler, setLocalTraveler] = useState(traveler)
//   const [localAirSegmentsReserv, setLocalAirSegmentsReserv] = useState(airSegmentsReserv)
//   const [localCarrierInfoList, setLocalCarrierInfoList] = useState(carrierInfoList)
//   const [reservations, setReservations] = useState([])

//   console.log(data)

//   const handleCreateReservation = async () => {
//     setIsProcessing(true)
//     setError(null)

//     const isInternationalTrip = data?.originAirport?.country !== 'IN' || data?.destinationAirport?.country !== 'IN'

//     try {
//       const pri = []
//       const { selectedPricingSolutions, flightsPerSolutions } = data || {}

//       if (selectedPricingSolutions?.outboundPricing) {
//         pri.push(selectedPricingSolutions.outboundPricing)
//       }
//       if (selectedPricingSolutions?.inboundPricing) {
//         pri.push(selectedPricingSolutions.inboundPricing)
//       }
//       if (selectedPricingSolutions?.selectedPricingSolutions) {
//         Object.values(selectedPricingSolutions.selectedPricingSolutions).forEach((solution) => {
//           if (solution?.pricing) {
//             pri.push(solution.pricing)
//           }
//         })
//       }
//       console.log(pri)

//       const selectedSolutions = selectedPricingSolutions?.selectedPricingSolutions

//       if (!selectedSolutions || Object.keys(selectedSolutions).length === 0) {
//         throw new Error("No selected solutions found.")
//       }
//       const newReservations = []

//       if (isInternationalTrip) {
//         console.log("Processing international trip...")
//         const requestData = {
//           adults: data.adults,
//           children: data.children || 0,
//           infants: data.infants || 0,
//           pricingSolution: pri,
//           traceId: data.traceId,
//           passengerDetails: passengerDetails,
//           airItinerary: data.airItinerary,
//           tripType: data.tripType,
//         }
//         console.log("International creation request", requestData)
//         const response = await createReservation(requestData)
//         console.log("International Create Reservation Response:", response)

//         const reservation = response.data?.reservation || {}
//         const reservationResponse = {
//           universalLocatorCode: reservation?.LocatorCode || null,
//           reservationLocatorCode: reservation?.["air:AirReservation"]?.LocatorCode || null,
//           providerLocatorCode: reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null,
//           bookingTravelers: [],
//           airSegmentReservations: [],
//           carrierInfoList: [],
//         }

//         // Booking travelers
//         const bookingTravelerReserv = reservation["common_v52_0:BookingTraveler"]
//         if (bookingTravelerReserv) {
//           reservationResponse.bookingTravelers = Array.isArray(bookingTravelerReserv)
//             ? bookingTravelerReserv
//             : [bookingTravelerReserv]
//         }

//         // Air segments
//         const airSegmentReservation = reservation["air:AirReservation"]?.["air:AirSegment"]
//         if (airSegmentReservation) {
//           reservationResponse.airSegmentReservations = Array.isArray(airSegmentReservation)
//             ? airSegmentReservation
//             : [airSegmentReservation]
//         }

//         // Carrier info
//         const supplierLocators = reservation["air:AirReservation"]?.["common_v52_0:SupplierLocator"]
//         if (Array.isArray(supplierLocators)) {
//           reservationResponse.carrierInfoList = supplierLocators
//             .map((item) => {
//               const code = item?.SupplierCode
//               const locator = item?.SupplierLocatorCode
//               return code && locator ? { code, locator } : null
//             })
//             .filter(Boolean)
//         } else if (supplierLocators?.SupplierCode && supplierLocators?.SupplierLocatorCode) {
//           reservationResponse.carrierInfoList = [
//             {
//               code: supplierLocators.SupplierCode,
//               locator: supplierLocators.SupplierLocatorCode,
//             },
//           ]
//         }

//         await handleRetrieveRecord(reservationResponse.providerLocatorCode)
//         newReservations.push(reservationResponse)
//       } else {
//         for (const solution of Object.values(selectedSolutions)) {
//           const reservationResponse = {
//             universalLocatorCode: null,
//             reservationLocatorCode: null,
//             providerLocatorCode: null,
//             bookingTravelers: [],
//             airSegmentReservations: [],
//             carrierInfoList: [],
//           }
//           const requestData = {
//             flights: data?.flights || [],
//             adults: data?.adults || 1,
//             children: data?.children || 0,
//             infants: data?.infants || 0,
//             pricingSolution: solution?.pricing,
//             traceId: data?.traceId,
//             passengerDetails,
//             airItinerary: solution?.airItinerary?.["air:AirSegment"],
//             tripType: data?.tripType,
//           }
//           console.log("Create Reservation Request:", requestData)
//           const response = await createReservation(requestData)
//           console.log("Create Reservation Response:", response)
//           const reservation = response.data?.reservation || {}
//           // Locator codes
//           reservationResponse.universalLocatorCode = reservation?.LocatorCode || null
//           reservationResponse.reservationLocatorCode = reservation?.["air:AirReservation"]?.LocatorCode || null
//           reservationResponse.providerLocatorCode = reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null
//           // Booking travelers
//           const bookingTravelerReserv = reservation["common_v52_0:BookingTraveler"]
//           if (bookingTravelerReserv) {
//             reservationResponse.bookingTravelers = Array.isArray(bookingTravelerReserv)
//               ? bookingTravelerReserv
//               : [bookingTravelerReserv]
//           }
//           // Air segments
//           const airSegmentReservation = reservation["air:AirReservation"]?.["air:AirSegment"]
//           if (airSegmentReservation) {
//             reservationResponse.airSegmentReservations = Array.isArray(airSegmentReservation)
//               ? airSegmentReservation
//               : [airSegmentReservation]
//           }

//           // Carrier info
//           const supplierLocators = reservation["air:AirReservation"]?.["common_v52_0:SupplierLocator"]
//           if (Array.isArray(supplierLocators)) {
//             reservationResponse.carrierInfoList = supplierLocators
//               .map((item) => {
//                 const code = item?.SupplierCode
//                 const locator = item?.SupplierLocatorCode
//                 return code && locator ? { code, locator } : null
//               })
//               .filter(Boolean)
//           } else if (supplierLocators?.SupplierCode && supplierLocators?.SupplierLocatorCode) {
//             reservationResponse.carrierInfoList = [
//               {
//                 code: supplierLocators.SupplierCode,
//                 locator: supplierLocators.SupplierLocatorCode,
//               },
//             ]
//           }
//           await handleRetrieveRecord(reservationResponse.providerLocatorCode)
//           newReservations.push(reservationResponse)
//         }
//       }

//       sessionStorage.setItem("flight_reservations", JSON.stringify(newReservations))
//       setReservations(newReservations)

//       // Set most recent data (or first, depending on what you want to show)
//       const firstResponse = newReservations[0]
//       if (firstResponse) {
//         setLocalUniversalLocatorCode(firstResponse.universalLocatorCode)
//         setLocalReservationLocatorCode(firstResponse.reservationLocatorCode)
//         setLocalProviderLocatorCode(firstResponse.providerLocatorCode)
//         setLocalTraveler(firstResponse.bookingTravelers)
//         setLocalAirSegmentsReserv(firstResponse.airSegmentReservations)
//         setLocalCarrierInfoList(firstResponse.carrierInfoList)
//       }

//       setSuccessMessage("All reservations created successfully!")
//     } catch (err) {
//       console.error("Error creating reservation:", err)
//       setError("Failed to create reservation: " + (err.message || "Unknown error"))
//       throw err
//     } finally {
//       setIsProcessing(false)
//     }
//   }

//   const handleRetrieveRecord = async (locatorCode) => {
//     try {
//       const requestData = {
//         locatorCode,
//         traceId: data?.traceId,
//       }
//       const response = await retriveRecord(requestData)
//       console.log("Retrieve Record Response:", response)
//     } catch (error) {
//       console.error("Error retrieving record:", error)
//       setError("Error retrieving record: " + (error.message || "Unknown error"))
//     }
//   }

//   const handleMerchandisingFulfillment = async () => {
//     setIsProcessing(true)
//     setError(null)

//     const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
//     console.log("Loaded Reservations from session:", storedReservations)

//     try {
//       for (const reservation of storedReservations) {
//         console.log("Processing reservation:", reservation)
//         const segments = Array.isArray(reservation.airSegmentReservations)
//           ? reservation.airSegmentReservations
//           : [reservation.airSegmentReservations]

//         for (const segment of segments) {
//           const optionalServices = []
//           const seats = []

//           console.log("Selected seats:", selectedSeats)
//           console.log("All optional services baggage:", alloptionalServicesBaggage)

//           const carrierInfo = reservation.carrierInfoList.find((info) => info.code === segment.Carrier)

//           // Match optional services for the segment
//           alloptionalServicesBaggage.forEach((optionServiceSegRef) => {
//             if (optionServiceSegRef.segmentRef === segment.Key) {
//               optionalServices.push(optionServiceSegRef.optionalServices)
//             }
//           })

//           console.log("Optional services for segment:", optionalServices)

//           // Extract selected seats for this segment
//           Object.values(selectedSeats).forEach((segmentSeats) => {
//             segmentSeats.forEach((seat) => {
//               if (
//                 seat.segmentInfo &&
//                 seat.segmentInfo.flightNumber === segment.FlightNumber &&
//                 seat.segmentInfo.carrier === segment.Carrier
//               ) {
//                 seats.push(seat)
//                 if (seat.optionalService) {
//                   optionalServices.push(seat.optionalService)
//                 }
//               }
//             })
//           })

//           console.log("Final optional services:", optionalServices)

//           if (carrierInfo) {
//             const requestData = {
//               universalLocatorCode: reservation.universalLocatorCode,
//               carrierCode: carrierInfo.code,
//               carrierLocatorCode: carrierInfo.locator,
//               providerLocatorCode: reservation.providerLocatorCode,
//               segment,
//               bookingTraveler: reservation.bookingTravelers,
//               traceId: data?.traceId,
//               optionalServices,
//               selectedSeats: seats,
//             }

//             console.log("Merchandising Fulfillment Request:", requestData)

//             const response = await merchandisingFullFillmentReq(requestData)
//             console.log("Merchandising Fulfillment Response:", response)
//           }
//         }

//         await handleRetrieveRecord(reservation.providerLocatorCode)
//       }

//       setSuccessMessage("Add-ons processed successfully!")
//       setShowSuccessMessage(true)
//       setTimeout(() => setShowSuccessMessage(false), 3000)
//     } catch (err) {
//       console.error("Error during merchandising fulfillment:", err)
//       setError("Failed to process add-ons: " + (err.message || "Unknown error"))
//       throw err
//     } finally {
//       setIsProcessing(false)
//     }
//   }

//   const handleAirTicketing = async () => {
//     const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations")) || []
//     console.log("Loaded Reservations from session:", storedReservations)
//     try {
//       for (const reservation of storedReservations) {
//         const reservationLocatorCode = reservation.reservationLocatorCode

//         console.log(reservationLocatorCode)
//         const requestData = {
//           locatorCode: reservationLocatorCode,
//           traceId: data?.traceId,
//         }
//         console.log("Air Ticketing Request:", requestData)
//         // const response = await AirTicketingReq(requestData)
//         console.log("Air Ticketing Response:", response)
//       }

//       setSuccessMessage("Air ticketing completed successfully!")
//     } catch (error) {
//       console.error("Error in air ticketing:", error)
//       throw new Error("Air ticketing failed: " + (error.message || "Unknown error"))
//     }
//   }

//   const handleFinalBooking = async () => {
//     try {
//       console.log("Final booking with data:", {
//         universalLocatorCode: localUniversalLocatorCode,
//         traceId,
//         seatsSkipped,
//         addOnsSkipped,
//         reservationlocatorCode: localReservationLocatorCode,
//         providerLocatorCode: localProviderLocatorCode,
//         selectedSeats,
//         addOns,
//         alloptionalServicesBaggage,
//         traveler: localTraveler,
//         airSegmentsReserv: localAirSegmentsReserv,
//         carrierInfoList: localCarrierInfoList,
//       })

//       // Create reservation if not already created
//       if (!localUniversalLocatorCode || !localReservationLocatorCode || !localProviderLocatorCode) {
//         await handleCreateReservation()
//       }

//       console.log(seatsSkipped, addOnsSkipped)
//       // Process add-ons and seats if not skipped
//       if (!seatsSkipped || !addOnsSkipped) {
//         console.log("if")
//         await handleMerchandisingFulfillment()
//       }

//       // Process air ticketing
//       await handleAirTicketing()

//       return { success: true }
//     } catch (err) {
//       console.error("Error completing booking:", err)
//       throw new Error("Booking completion failed: " + (err.message || "Unknown error"))
//     }
//   }

//   const handlePayment = async () => {
//     setIsProcessing(true)
//     setError(null)
//     setSuccessMessage(null)

//     try {
//       const paymentResult = await processWalletPayment(totalPrice, walletBalance)
//       if (paymentResult.success) {
//         setSuccessMessage("Payment successful! Completing booking...")
//         setWalletBalance((prev) => prev - totalPrice)
//         await handleFinalBooking()
//         setSuccessMessage("Booking completed successfully!")
//         navigate("/ticket-success", {
//           state: {
//             supplierLocatorCode: localUniversalLocatorCode,
//             traceId,
//           },
//         })
//       }
//     } catch (err) {
//       setError(err.message || "Payment failed. Please try again.")
//     } finally {
//       setIsProcessing(false)
//     }
//   }

//   useEffect(() => {
//     if (!totalPrice || !data || !passengerDetails) {
//       setError("Invalid booking data. Please try again.")
//     }
//   }, [totalPrice, data, passengerDetails])

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <div className="container mx-auto px-4 py-8 max-w-4xl">
//         <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
//           <CreditCard className="w-8 h-8 mr-2 text-green-600" />
//           Payment Gateway
//         </h1>
//         {successMessage && (
//           <div className="mb-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
//             <CheckCircle2 className="w-5 h-5 mr-2" />
//             {successMessage}
//           </div>
//         )}
//         {error && (
//           <div className="mb-6 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
//             <AlertCircle className="w-5 h-5 mr-2" />
//             {error}
//           </div>
//         )}
//         <div className="bg-white rounded-xl shadow-md p-6">
//           <div className="mb-6">
//             <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Summary</h2>
//             <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//               <div className="flex justify-between items-center mb-2">
//                 <span className="text-gray-600">Total Amount</span>
//                 <span className="font-semibold text-gray-800">₹{totalPrice?.toLocaleString() || "0"}</span>
//               </div>
//               <div className="flex justify-between items-center">
//                 <span className="text-gray-600">Wallet Balance</span>
//                 <span className="font-semibold text-green-600">₹{walletBalance.toLocaleString()}</span>
//               </div>
//             </div>
//           </div>
//           <div className="mb-6">
//             <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
//               <Wallet className="w-6 h-6 mr-2 text-blue-600" />
//               Pay with Wallet
//             </h2>
//             <p className="text-gray-600 mb-4">
//               Use your wallet balance to complete the payment securely.
//             </p>
//             <button
//               onClick={handlePayment}
//               disabled={isProcessing || walletBalance < totalPrice}
//               className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center ${
//                 isProcessing || walletBalance < totalPrice ? "opacity-50 cursor-not-allowed" : ""
//               }`}
//             >
//               {isProcessing ? (
//                 <>
//                   <Loader2 className="w-5 h-5 mr-2 animate-spin" />
//                   Processing Payment...
//                 </>
//               ) : (
//                 <>
//                   <Wallet className="w-5 h-5 mr-2" />
//                   Pay ₹{totalPrice?.toLocaleString()}
//                 </>
//               )}
//             </button>
//           </div>
//           {walletBalance < totalPrice && (
//             <div className="text-red-600 text-sm">
//               Insufficient wallet balance. Please add funds to your wallet.
//             </div>
//           )}
//           <div className="text-center">
//             <button
//               onClick={() => navigate(-1)}
//               className="text-blue-600 hover:text-blue-800 font-medium"
//             >
//               Back to Booking
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default PaymentGatewayPage







// "use client"

// import { useState, useEffect } from "react"
// import { useLocation, useNavigate } from "react-router-dom"
// import { CreditCard, Wallet, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
// import {
//   createReservation,
//   retriveRecord,
//   merchandisingFullFillmentReq,
//   AirTicketingReq,
//   EmdIssuanceReq,
// } from "../api/api" // Adjust the path as needed

// // Mock API function to simulate wallet payment processing
// const processWalletPayment = async (totalPrice, walletBalance) => {
//   return new Promise((resolve, reject) => {
//     setTimeout(() => {
//       if (walletBalance >= totalPrice) {
//         resolve({ success: true, transactionId: `TXN_${Math.random().toString(36).substr(2, 9)}` })
//       } else {
//         reject(new Error("Insufficient wallet balance"))
//       }
//     }, 2000) // Simulate network delay
//   })
// }

// const PaymentGatewayPage = () => {
//   const location = useLocation()
//   const navigate = useNavigate()
//   const {
//     data,
//     passengerDetails,
//     totalPrice,
//     universalLocatorCode,
//     traceId,
//     seatsSkipped,
//     addOnsSkipped,
//     reservationlocatorCode,
//     providerLocatorCode,
//     selectedSeats,
//     addOns,
//     alloptionalServicesBaggage,
//     traveler,
//     airSegmentsReserv,
//     carrierInfoList,
//   } = location.state || {}

//   const [walletBalance, setWalletBalance] = useState(100000) // Mock wallet balance (in INR)
//   const [isProcessing, setIsProcessing] = useState(false)
//   const [error, setError] = useState(null)
//   const [successMessage, setSuccessMessage] = useState(null)
//   const [showSuccessMessage, setShowSuccessMessage] = useState(false)

//   // State to store reservation data
//   const [localUniversalLocatorCode, setLocalUniversalLocatorCode] = useState(universalLocatorCode)
//   const [localReservationLocatorCode, setLocalReservationLocatorCode] = useState(reservationlocatorCode)
//   const [localProviderLocatorCode, setLocalProviderLocatorCode] = useState(providerLocatorCode)
//   const [localTraveler, setLocalTraveler] = useState(traveler)
//   const [localAirSegmentsReserv, setLocalAirSegmentsReserv] = useState(airSegmentsReserv)
//   const [localCarrierInfoList, setLocalCarrierInfoList] = useState(carrierInfoList)
//   const [reservations, setReservations] = useState([])
//   // const[reservationLocatorCodes, setReservationLocatorCodes] = useState([])

//   console.log(data)
//   const handleCreateReservation = async () => {
//     setIsProcessing(true)
//     setError(null)

//     const isInternationalTrip = data?.originAirport?.country !== 'IN' || data?.destinationAirport?.country !== 'IN'

//     try {
//       const pri = []
//       const { selectedPricingSolutions, flightsPerSolutions } = data || {}

//       if (selectedPricingSolutions?.outboundPricing) {
//         pri.push(selectedPricingSolutions.outboundPricing)
//       }
//       if (selectedPricingSolutions?.inboundPricing) {
//         pri.push(selectedPricingSolutions.inboundPricing)
//       }
//       if (selectedPricingSolutions?.selectedPricingSolutions) {
//         Object.values(selectedPricingSolutions.selectedPricingSolutions).forEach((solution) => {
//           if (solution?.pricing) {
//             pri.push(solution.pricing)
//           }
//         })
//       }

//       console.log(pri)

//       const selectedSolutions = selectedPricingSolutions?.selectedPricingSolutions

//       if (!selectedSolutions || Object.keys(selectedSolutions).length === 0) {
//         throw new Error("No selected solutions found.")
//       }

//       if (isInternationalTrip) {
//         console.log("International trip logic not implemented.")
//           const requestData = {
//             flights: data.flights,
//             adults: data.adults,
//             children: data.children || 0,
//             infants: data.infants || 0,
//             pricingSolution: pri,
//             traceId: data.traceId,
//             passengerDetails: passengerDetails,
//             airItinerary: data.airItinerary,
//             tripType: data.tripType,
//           }
//           console.log("creation request", requestData)
//           const response = await createReservation(requestData)
//           console.log("Create Reservation Response : ", response)

//         return
//       }

//       const newReservations = []
//       const reservationLocatorCodes = []
//       for (const solution of Object.values(selectedSolutions)) {
//         const reservationResponse = {
//           universalLocatorCode: null,
//           reservationLocatorCode: null,
//           providerLocatorCode: null,
//           bookingTravelers: [],
//           airSegmentReservations: [],
//           carrierInfoList: [],
//         }
//         const requestData = {
//           flights: data?.flights || [],
//           adults: data?.adults || 1,
//           children: data?.children || 0,
//           infants: data?.infants || 0,
//           pricingSolution: solution?.pricing,
//           traceId: data?.traceId,
//           passengerDetails,
//           airItinerary: solution?.airItinerary?.['air:AirSegment'],
//           tripType: data?.tripType,
//         }
//         console.log("Create Reservation Request:", requestData)
//         const response = await createReservation(requestData)
//         console.log("Create Reservation Response:", response)
//         const reservation = response.data?.reservation || {}
//         // Locator codes
//         reservationResponse.universalLocatorCode = reservation?.LocatorCode || null
//         reservationResponse.reservationLocatorCode = reservation?.["air:AirReservation"]?.LocatorCode || null
//         // reservationLocatorCodes.push(reservation?.["air:AirReservation"]?.LocatorCode);
//         reservationResponse.providerLocatorCode = reservation?.["universal:ProviderReservationInfo"]?.LocatorCode || null
//         // Booking travelers
//         const bookingTravelerReserv = reservation["common_v52_0:BookingTraveler"]
//         if (bookingTravelerReserv) {
//           reservationResponse.bookingTravelers = Array.isArray(bookingTravelerReserv)
//             ? bookingTravelerReserv
//             : [bookingTravelerReserv]
//         }
//         // Air segments
//         const airSegmentReservation = reservation["air:AirReservation"]?.["air:AirSegment"]
//         if (airSegmentReservation) {
//           reservationResponse.airSegmentReservations = Array.isArray(airSegmentReservation)
//             ? airSegmentReservation
//             : [airSegmentReservation]
//         }

//         // Carrier info
//         const supplierLocators = reservation["air:AirReservation"]?.["common_v52_0:SupplierLocator"]
//         if (Array.isArray(supplierLocators)) {
//           reservationResponse.carrierInfoList = supplierLocators
//             .map((item) => {
//               const code = item?.SupplierCode
//               const locator = item?.SupplierLocatorCode
//               return code && locator ? { code, locator } : null
//             })
//             .filter(Boolean)
//         } else if (supplierLocators?.SupplierCode && supplierLocators?.SupplierLocatorCode) {
//           reservationResponse.carrierInfoList = [
//             {
//               code: supplierLocators.SupplierCode,
//               locator: supplierLocators.SupplierLocatorCode,
//             },
//           ]
//         }

//         await handleRetrieveRecord(reservationResponse.providerLocatorCode)
//         // Store all reservations in session storage

//         newReservations.push(reservationResponse)
//       }

//       sessionStorage.setItem("flight_reservations", JSON.stringify(newReservations));
//       // Store all reservations in state
//       setReservations(newReservations)

//       // setReservationLocatorCodes(reservationLocatorCodes)
//       // Set most recent data (or first, depending on what you want to show)
//       const firstResponse = newReservations[0]
//       if (firstResponse) {
//         setLocalUniversalLocatorCode(firstResponse.universalLocatorCode)
//         setLocalReservationLocatorCode(firstResponse.reservationLocatorCode)
//         setLocalProviderLocatorCode(firstResponse.providerLocatorCode)
//         setLocalTraveler(firstResponse.bookingTravelers)
//         setLocalAirSegmentsReserv(firstResponse.airSegmentReservations)
//         setLocalCarrierInfoList(firstResponse.carrierInfoList)
//       }

//       setSuccessMessage("All reservations created successfully!")
//     } catch (err) {
//       console.error("Error creating reservation:", err)
//       setError("Failed to create reservation: " + (err.message || "Unknown error"))
//       throw err
//     } finally {
//       setIsProcessing(false)
//     }
//   }

//   const handleRetrieveRecord = async (locatorCode) => {
//     try {
//       const requestData = {
//         locatorCode,
//         traceId: data?.traceId,
//       }
//       const response = await retriveRecord(requestData)
//       console.log("Retrieve Record Response:", response)
//     } catch (error) {
//       console.error("Error retrieving record:", error)
//       setError("Error retrieving record: " + (error.message || "Unknown error"))
//     }
//   }

//   const handleMerchandisingFulfillment = async () => {
//     setIsProcessing(true)
//     setError(null)

//     const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations"));
//     console.log("Loaded Reservations from session:", storedReservations);

//     try {
//       // Iterate through all reservations
//       for (const reservation of storedReservations) {

//         console.log(reservation)
//         const segments = Array.isArray(reservation.airSegmentReservations)
//           ? reservation.airSegmentReservations
//           : [reservation.airSegmentReservations]

//         for (const segment of segments) {
//           const optionalServices = []
//           const seats = []

//           console.log("Selected seats:", selectedSeats)
//           console.log("All optional services baggage:", alloptionalServicesBaggage)

//           const carrierInfo = reservation.carrierInfoList.find((info) => info.code === segment.Carrier)

//           // Match optional services for the segment
//           alloptionalServicesBaggage.forEach((optionServiceSegRef) => {
//             if (optionServiceSegRef.segmentRef === segment.Key) {
//               optionalServices.push(optionServiceSegRef.optionalServices)
//             }
//           })

//           console.log("Optional services for segment:", optionalServices)

//           // Extract selected seats for this segment
//           Object.values(selectedSeats).forEach((segmentSeats) => {
//             segmentSeats.forEach((seat) => {
//               if (
//                 seat.segmentInfo &&
//                 seat.segmentInfo.flightNumber === segment.FlightNumber &&
//                 seat.segmentInfo.carrier === segment.Carrier
//               ) {
//                 seats.push(seat)
//                 if (seat.optionalService) {
//                   optionalServices.push(seat.optionalService)
//                 }
//               }
//             })
//           })

//           console.log("Final optional services:", optionalServices)

//           // Create request payload
//           if (carrierInfo) {
//             const requestData = {
//               universalLocatorCode: reservation.universalLocatorCode,
//               carrierCode: carrierInfo.code,
//               carrierLocatorCode: carrierInfo.locator,
//               providerLocatorCode: reservation.providerLocatorCode,
//               segment,
//               bookingTraveler: reservation.bookingTravelers,
//               traceId: data?.traceId,
//               optionalServices,
//               selectedSeats: seats,
//             }

//             console.log("Merchandising Fulfillment Request:", requestData)

//             const response = await merchandisingFullFillmentReq(requestData)
//             console.log("Merchandising Fulfillment Response:", response)
//           }
//         }

//         await handleRetrieveRecord(reservation.providerLocatorCode)
//       }

//       setSuccessMessage("Add-ons processed successfully!")
//       setShowSuccessMessage(true)
//       setTimeout(() => setShowSuccessMessage(false), 3000)
//     } catch (err) {
//       console.error("Error during merchandising fulfillment:", err)
//       setError("Failed to process add-ons: " + (err.message || "Unknown error"))
//       throw err
//     } finally {
//       setIsProcessing(false)
//     }
//   }

//   const handleAirTicketing = async () => {
//     const storedReservations = JSON.parse(sessionStorage.getItem("flight_reservations"));
//     console.log("Loaded Reservations from session:", storedReservations);  
//     try {
//       for(const reservation of storedReservations){
//         const reservationLocatorCode = reservation.reservationLocatorCode;

//         console.log(reservationLocatorCode)
//         const requestData = {
//           locatorCode: reservationLocatorCode,
//           traceId: data?.traceId,
//        }
//         console.log("Air Ticketing Request:", requestData)
//         const response = await AirTicketingReq(requestData)
//         console.log("Air Ticketing Response:", response)
        
//       }
      
//       setSuccessMessage("Air ticketing completed successfully!")
//     } catch (error) {
//       console.error("Error in air ticketing:", error)
//       throw new Error("Air ticketing failed: " + (error.message || "Unknown error"))
//     }
//   }

//   const handleFinalBooking = async () => {
//     try {
//       console.log("Final booking with data:", {
//         universalLocatorCode: localUniversalLocatorCode,
//         traceId,
//         seatsSkipped,
//         addOnsSkipped,
//         reservationlocatorCode: localReservationLocatorCode,
//         providerLocatorCode: localProviderLocatorCode,
//         selectedSeats,
//         addOns,
//         alloptionalServicesBaggage,
//         traveler: localTraveler,
//         airSegmentsReserv: localAirSegmentsReserv,
//         carrierInfoList: localCarrierInfoList,
//       })

//       // Create reservation if not already created
//       if (!localUniversalLocatorCode || !localReservationLocatorCode || !localProviderLocatorCode) {
//         await handleCreateReservation()
//       }

//       console.log(seatsSkipped, addOnsSkipped)
//       // Process add-ons and seats if not skipped
//       if (!seatsSkipped || !addOnsSkipped) {

//         console.log("if")
//         await handleMerchandisingFulfillment()
//       }

//       // Process air ticketing
//       await handleAirTicketing()

//       return { success: true }
//     } catch (err) {
//       console.error("Error completing booking:", err)
//       throw new Error("Booking completion failed: " + (err.message || "Unknown error"))
//     }
//   }

//   const handlePayment = async () => {
//     setIsProcessing(true)
//     setError(null)
//     setSuccessMessage(null)

//     try {
//       const paymentResult = await processWalletPayment(totalPrice, walletBalance)
//       if (paymentResult.success) {
//         setSuccessMessage("Payment successful! Completing booking...")
//         setWalletBalance((prev) => prev - totalPrice)
//         await handleFinalBooking()
//         setSuccessMessage("Booking completed successfully!")
//         navigate("/ticket-success", {
//           state: {
//             supplierLocatorCode: localUniversalLocatorCode,
//             traceId,
//           },
//         })
//       }
//     } catch (err) {
//       setError(err.message || "Payment failed. Please try again.")
//     } finally {
//       setIsProcessing(false)
//     }
//   }

//   useEffect(() => {
//     if (!totalPrice || !data || !passengerDetails) {
//       setError("Invalid booking data. Please try again.")
//     }
//   }, [totalPrice, data, passengerDetails])

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <div className="container mx-auto px-4 py-8 max-w-4xl">
//         <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
//           <CreditCard className="w-8 h-8 mr-2 text-green-600" />
//           Payment Gateway
//         </h1>
//         {successMessage && (
//           <div className="mb-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
//             <CheckCircle2 className="w-5 h-5 mr-2" />
//             {successMessage}
//           </div>
//         )}
//         {error && (
//           <div className="mb-6 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center animate-slide-in">
//             <AlertCircle className="w-5 h-5 mr-2" />
//             {error}
//           </div>
//         )}
//         <div className="bg-white rounded-xl shadow-md p-6">
//           <div className="mb-6">
//             <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Summary</h2>
//             <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//               <div className="flex justify-between items-center mb-2">
//                 <span className="text-gray-600">Total Amount</span>
//                 <span className="font-semibold text-gray-800">₹{totalPrice?.toLocaleString() || "0"}</span>
//               </div>
//               <div className="flex justify-between items-center">
//                 <span className="text-gray-600">Wallet Balance</span>
//                 <span className="font-semibold text-green-600">₹{walletBalance.toLocaleString()}</span>
//               </div>
//             </div>
//           </div>
//           <div className="mb-6">
//             <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
//               <Wallet className="w-6 h-6 mr-2 text-blue-600" />
//               Pay with Wallet
//             </h2>
//             <p className="text-gray-600 mb-4">
//               Use your wallet balance to complete the payment securely.
//             </p>
//             <button
//               onClick={handlePayment}
//               disabled={isProcessing || walletBalance < totalPrice}
//               className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center ${
//                 isProcessing || walletBalance < totalPrice ? "opacity-50 cursor-not-allowed" : ""
//               }`}
//             >
//               {isProcessing ? (
//                 <>
//                   <Loader2 className="w-5 h-5 mr-2 animate-spin" />
//                   Processing Payment...
//                 </>
//               ) : (
//                 <>
//                   <Wallet className="w-5 h-5 mr-2" />
//                   Pay ₹{totalPrice?.toLocaleString()}
//                 </>
//               )}
//             </button>
//           </div>
//           {walletBalance < totalPrice && (
//             <div className="text-red-600 text-sm">
//               Insufficient wallet balance. Please add funds to your wallet.
//             </div>
//           )}
//           <div className="text-center">
//             <button
//               onClick={() => navigate(-1)}
//               className="text-blue-600 hover:text-blue-800 font-medium"
//             >
//               Back to Booking
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default PaymentGatewayPage