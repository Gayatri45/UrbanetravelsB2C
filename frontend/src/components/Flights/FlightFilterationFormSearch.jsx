"use client"
import { useState, useEffect, useCallback, useRef } from "react"
import FlightFilterSidebar from "./FlightFilterSidebar"
import FlightCardList from "./FlightCardList"
import { searchFlights, flightsPricing } from "../../api/api"
import toast from "react-hot-toast"
import { useLocation } from "react-router-dom"
import SearchBox from "../AgentFlights/SearchBox" // Import the SearchBox component
import extractAirportCode from "../../utils/airport-utils"
import { generateUniqueKey } from "../../utils/generateKey"
import { searchAirports } from "../../data/airports"
import FlightCardListCombined from './FlightCardListCombined'
import FlightFilterSidebarCombined from "./FlightFilterSidebarCombined"
import { addDays } from "../../utils/dateUtils";
import FlightCardListInOne from "./FlightCardListInOne"
import FlightFilterSidebarCombinedone from "./FlightFilterSidebarCombinedone"

const FlightFilterationFormSearch = () => {
  const location = useLocation()
  const [searchData, setSearchData] = useState(() => {
    return location.state?.searchData || JSON.parse(sessionStorage.getItem("flightSearchData"))
  })
  const [searchParams, setSearchParams] = useState(() => {
    if (searchData?.searchParams) return searchData.searchParams
    return {
       origin: "",
      destination: "",
      originAirport: null,
      destinationAirport: null,
      departureDate: dates.departureDate,
      returnDate: dates.returnDate,
      adults: 1,
      children: 0,
      infants: 0,
      directOnly: false,
      connecting: true,
      bookingClass: "Economy",
      multiCity: [
        {
          origin: "",
          destination: "",
          departureDate: new Date(),
          originAirport: null,
          destinationAirport: null,
        },
      ],
      tripType: tripType,
    }
  })  
  const [flights, setFlights] = useState(() => (searchData?.pricingData ? searchData.pricingData : []))

  // Save searchData to sessionStorage whenever it changes
  useEffect(() => {
    if (searchData) {
      try {
        sessionStorage.setItem('flightSearchData', JSON.stringify(searchData));
      } catch (error) {
        console.error("Storage error:", error.message);
      }
    }
    if(searchParams){
      const totalPassengers = {
        adults: searchParams.adults,
        children: searchParams.children,
        infants: searchParams.infants,
      }
      setTotalPassengers(totalPassengers)
    }
  }, [searchData, searchParams])

  const [tripType, setTripType] = useState((searchData?.searchParams?.tripType))
  // Callback to update searchData from child
  const handleSearchUpdate = (updatedData) => {
    setSearchData(updatedData)
    setTripType(updatedData?.searchParams?.tripType)
    setSearchParams(updatedData?.searchParams)
    setFlights(updatedData?.pricingData)
  }  
  // Initialize with current date
  const [dates, setDates] = useState({
      departureDate: new Date(),
      returnDate: addDays(new Date(), 7),
  });
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [traceId, setTraceId] = useState(searchData.traceId)
  const [pricingSolution, setPricingSolution] = useState({})
  const [totalPassengers, setTotalPassengers] = useState()
  const [reservationFlight, setReservationFlight] = useState()
  const [isMultiCity, setIsMultiCity] = useState(false)
  const [filteredFlights, setFilteredFlights] = useState({})
  const [flightsData, setFlightsData] = useState({})
  const [selectedOutbound, setSelectedOutbound] = useState(null)
  const [selectedInbound, setSelectedInbound] = useState(null)
  const [selectedMultiCity, setSelectedMultiCity] = useState({})
  const [multiCitySegments, setMultiCitySegments] = useState(0)
  const [originAirport, setOriginAirport] = useState(searchData?.searchParams?.originAirport || [])
  const [destinationAirport, setDestinationAirport] = useState(searchData?.searchParams?.destinationAirport || [])
  const isInternationalTrip = searchData?.searchParams?.isInternationalTrip || false
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  // New states for the two-step process
  const [isPricingLoaded, setIsPricingLoaded] = useState(false)
  const [selectedFare, setSelectedFare] = useState(null)
  const [proceedClicked, setProceedClicked] = useState(false)
  const [filteredFlightsCombined, setFilteredFlightsCombined] = useState([])
  const [isScrolled, setIsScrolled] = useState(false); // State for scroll detection
  const flightCardRef = useRef(null); // Ref for the FlightCardList container

  // Scroll event listener to detect when user scrolls
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) { // Increased threshold to 100px to account for SearchBox and Sidebar
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Initialize AOS animation library
  useEffect(() => {
    const script = document.createElement("script")
    script.src = "https://unpkg.com/aos@2.3.1/dist/aos.js"
    script.async = true
    document.body.appendChild(script)
    script.onload = () => {
      window.AOS.init({ duration: 800, once: true, offset: 100 })
    }
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [])
 
  useEffect(() => {

    // Helper to categorize by stops
    const getFlightData = (flightArray) => {
      const result = {
        nonstop: [],
        oneStop: [],
        twoStops: [],
      };
      flightArray.forEach((flight) => {
        // console.log(flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo'])
        const bookingInfo = Array.isArray(flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo']) ? flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo'] : [flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo']]
        const count = bookingInfo.length || 0
        if (count === 1) result.nonstop.push(flight);
        else if (count === 2) result.oneStop.push(flight);
        else if (count === 3) result.twoStops.push(flight);
      });
      return result;
    };

    const getAllPricePointFlights = (flights) => {
      const result = [];
      flights.forEach((flight) => {
        const infos = Array.isArray(flight?.['air:AirPricingInfo'])
          ? flight?.['air:AirPricingInfo']
          : [flight?.['air:AirPricingInfo']];

        const allOptions = [];

        infos.forEach((info) => {
          const options = Array.isArray(info?.['air:FlightOptionsList']?.['air:FlightOption']?.['air:Option'])
            ? info['air:FlightOptionsList']['air:FlightOption']['air:Option']
            : [info?.['air:FlightOptionsList']?.['air:FlightOption']?.['air:Option']];

          options.forEach((option) => {
            // Deep clone the flight to keep original structure
            const flightClone = structuredClone(flight);
            const clonedInfo = Array.isArray(flightClone['air:AirPricingInfo'])
              ? flightClone['air:AirPricingInfo'][0]
              : flightClone['air:AirPricingInfo'];

            clonedInfo['air:FlightOptionsList']['air:FlightOption']['air:Option'] = option;

            result.push(flightClone);
          });
        });
      });
      return result;
    };
    
    let processedFlightGroups = {};
    if (tripType == "multi-city") {
      if(isInternationalTrip){
          processedFlightGroups = {flights};
      }else{
        let count = 0;
        flights?.multiCity.forEach((groupFlights, groupKey) => {         
          count = count + 1; 
          processedFlightGroups[`group${groupKey + 0}`] = getFlightData(groupFlights?.pricingSolutions);      
        });        
        setMultiCitySegments(count)
      }      
      setIsMultiCity(true);
    } else if (tripType == "round-trip") {
      if(isInternationalTrip){
        processedFlightGroups = {flights}; 
      }else{
        processedFlightGroups = {
          outboundSolutions: getFlightData(flights?.outboundSolutions),
          returnSolutions: getFlightData(flights?.returnSolutions),
        };
      }    
      setIsMultiCity(false);
    } else if (tripType == "one-way") {
      if(isInternationalTrip){
      const flight =  getAllPricePointFlights(flights)
      processedFlightGroups = {flight}
      }else{
        processedFlightGroups = {
          outboundSolutions: getFlightData(flights?.outboundSolutions),
        };
      }      
      setIsMultiCity(false);
    }
    setFilteredFlights(processedFlightGroups);
    setFlightsData(processedFlightGroups);
  }, [flights, searchParams.tripType]);

  // Skeleton loading component
  const SkeletonFlightCard = () => (
    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 animate-pulse">
      <div className="flex flex-col sm:flex-row items-start sm:items-center">
        <div className="mb-4 sm:mb-0 sm:mr-6 flex-shrink-0">
          <div className="h-10 w-20 bg-gray-200 rounded"></div>
          <div className="h-4 w-16 bg-gray-200 rounded mt-2 mx-auto"></div>
        </div>
        <div className="flex-grow sm:border-r border-gray-200 sm:pr-6">
          <div className="flex items-center flex-col sm:flex-row">
            <div className="text-center mb-4 sm:mb-0">
              <div className="h-6 w-16 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 w-20 bg-gray-200 rounded"></div>
            </div>
            <div className="mx-0 sm:mx-4 flex-grow max-w-xs">
              <div className="h-4 w-full bg-gray-200 rounded"></div>
              <div className="flex justify-between mt-2">
                <div className="h-4 w-4 bg-gray-200 rounded-full"></div>
                <div className="h-5 w-5 bg-gray-200 rounded"></div>
                <div className="h-4 w-4 bg-gray-200 rounded-full"></div>
              </div>
              <div className="h-3 w-16 bg-gray-200 rounded mt-2 mx-auto"></div>
            </div>
            <div className="text-center">
              <div className="h-6 w-16 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 w-20 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="mt-3">
            <div className="h-4 w-32 bg-gray-200 rounded"></div>
          </div>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-6 flex flex-col items-center sm:items-end">
          <div className="h-6 w-20 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 w-24 bg-gray-200 rounded mb-4"></div>
          <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    </div>
  )
  // Handle selected flights
  const handleSelectFlight = useCallback((selection) => {
    // Reset all selections
    setFilteredFlights(selection)
    if (isMultiCity) {
      // Handle dynamic multi-city selection, e.g., { type: 'group0', flight: {…} }
      if (selection.type?.startsWith("group") && selection.flight) {
        setSelectedMultiCity((prev) => ({
          ...prev,
          [selection.type]: selection.flight,
        }))
      }
    } else {
      // Handle one-way and round-trip
      if (selection.type === "outbound") {
        setSelectedOutbound(selection.flight)
      } else if (selection.type === "inbound") {
        setSelectedInbound(selection.flight)
      }
    }
  }, [])

    // Handle selected flights
  const handleSelectFlights = useCallback((selection) => {
    // Reset all selections
    setFilteredFlightsCombined(selection)
    if (isMultiCity) {
      // Handle dynamic multi-city selection, e.g., { type: 'group0', flight: {…} }
      if (selection.type?.startsWith("group") && selection.flight) {
        setSelectedMultiCity((prev) => ({
          ...prev,
          [selection.type]: selection.flight,
        }))
      }
    } else {
      // Handle one-way and round-trip
      if (selection.type === "outbound") {
        setSelectedOutbound(selection.flight)
      } else if (selection.type === "inbound") {
        setSelectedInbound(selection.flight)
      }
    }
  }, [])

  const handleFlightSelection = async (selection) => {
    setIsPricingLoaded(false)
    if (isMultiCity) {
      // For multi-city, selection will be like { segmentKey: flight }
      if (selection.type && selection.type.startsWith("group")) {
        setSelectedMultiCity((prev) => ({
          ...prev,
          [selection.type]: selection.flight,
        }))
      }
    } else {
      // For one-way and round-trip
      if (selection.type === "outbound") {
        setSelectedOutbound(selection.flight)
      } else if (selection.type === "inbound") {
        setSelectedInbound(selection.flight)
      }
    }
  }

  // Handle proceed to booking - Modified for two-step process
  const handleProceed = async () => {
    // Determine which flights are selected based on trip type
    let selectedFlights = {}
    if (isMultiCity) {
      // For multi-city, check if all segments are selected
      const segmentKeys = Object.keys(filteredFlights).filter((key) => key.startsWith("group"));
      const selectedSegments = Object.keys(selectedMultiCity);
      if (selectedSegments.length < segmentKeys.length) {
        toast.error(`Please select all ${segmentKeys.length} flight segments!`);
        return;
      }
      // Sort and construct selectedFlights as an object with group keys
      Object.keys(selectedMultiCity)
        .filter((key) => key.startsWith("group") && selectedMultiCity[key])
        .sort((a, b) => {
          const numA = parseInt(a.replace("group", ""), 10);
          const numB = parseInt(b.replace("group", ""), 10);
          return numA - numB;
        })
        .forEach((key) => {
          selectedFlights[key] = selectedMultiCity[key];
        });
      console.log(selectedFlights)
    } else if (tripType === "round-trip") {
      // For round-trip, check if both outbound and inbound are selected
      if (!selectedOutbound || !selectedInbound) {
        toast.error("Please select both outbound and return flights!")
        return
      }
      selectedFlights = {
        outbound: selectedOutbound,
        inbound: selectedInbound,
      }
    } else {
      // For one-way, check if outbound is selected
      if (!selectedOutbound) {
        toast.error("Please select a flight!")
        return
      }
      selectedFlights = {
        outbound: selectedOutbound,
      }
    }
    // Set loading state
    setProceedClicked(true)
    const reservationFlight = []
    const finalPricingSolution = []
    const totalPassengers = {
      adults: searchParams.adults,
      children: searchParams.children,
      infants: searchParams.infants,
    }
    setTotalPassengers(totalPassengers)
    try {
      if (isMultiCity) {
        // Process multi-city flights
        for (const key of Object.keys(selectedFlights)) {
          const segment = selectedFlights[key]
          if (!segment) continue
          const bookingInfo = segment.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
          const selectedSegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
          const selectedSegmentFlights = []

          selectedSegment.forEach((sf) => {
            selectedSegmentFlights.push(sf?.segmentDetails)
            reservationFlight.push(sf?.segmentDetails)
          })        
          const segmentData = {
            flights: selectedSegmentFlights,
            cabinClass: searchParams.bookingClass,
            adults: searchParams.adults,
            children: searchParams.children,
            infants: searchParams.infants,
            traceId: traceId,
            bookingInfo: bookingInfo
          }
          console.log(`Segment ${key} Data:`, segmentData)
          const segmentResponse = await flightsPricing(segmentData)
          const segmentPricing = segmentResponse.data
          console.log(`Segment ${key} Pricing Solution:`, segmentPricing)
          finalPricingSolution.push(segmentPricing)
        }
      } else {
        // Process outbound flight (one-way and round-trip)
        if (selectedOutbound) {
          // const selectedObsegment = selectedOutbound.flightDetails.segmentDetails
          const bookingInfo = selectedOutbound.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
          const selectedObsegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
          const selectedOutboundflights = []

          selectedObsegment.forEach((obf) => {
            selectedOutboundflights.push(obf?.segmentDetails)
            reservationFlight.push(obf?.segmentDetails)
          })

          const outboundData = {
            flights: selectedOutboundflights,
            cabinClass: searchParams.bookingClass,
            adults: searchParams.adults,
            children: searchParams.children,
            infants: searchParams.infants,
            traceId: traceId,
            bookingInfo: bookingInfo
          }

          console.log("Outbound Data:", outboundData)
          const outboundResponse = await flightsPricing(outboundData)
          const outboundPricing = outboundResponse.data
          console.log("Outbound Pricing Solution:", outboundPricing)
          finalPricingSolution.push(outboundPricing)
        }
        // Only process inbound flight if it's a round trip and selected
        if (tripType === "round-trip" && selectedInbound) {
          const bookingInfo = selectedInbound.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
          const selectedIbsegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
          // const selectedIbsegment = selectedInbound.flightDetails.segmentDetails
          const selectedReturnflights = []
          selectedIbsegment.forEach((ibf) => {
            selectedReturnflights.push(ibf?.segmentDetails)
            reservationFlight.push(ibf?.segmentDetails)
          })
          const inboundData = {
            flights: selectedReturnflights,
            cabinClass: searchParams.bookingClass,
            adults: searchParams.adults,
            children: searchParams.children,
            infants: searchParams.infants,
            traceId: traceId,
            bookingInfo: bookingInfo
          }
          console.log("Inbound Data:", inboundData)
          const inboundResponse = await flightsPricing(inboundData)
          const inboundPricing = inboundResponse.data
          console.log("Inbound Pricing Solution:", inboundPricing)
          finalPricingSolution.push(inboundPricing)
        }
      }
      setPricingSolution(finalPricingSolution)
      console.log("Final Pricing Solution:", finalPricingSolution)
      console.log("Reservation Flight:", reservationFlight)
      setReservationFlight(reservationFlight)
      // Set pricing loaded state
      setIsPricingLoaded(true)
      // Open sidebar to show pricing options
      setIsSidebarOpen(true)
      toast.success("Pricing loaded successfully! Please select your preferred fare.")
    } catch (error) {
      console.error("Error fetching flight pricing:", error)
      toast.error("Error processing flight selection. Please try again.")
    } finally {
      setProceedClicked(false)
    }
  }

  const [previewFlight, setPreviewFlight] = useState()
  const handlePreviewPricing = async (selection) => {
    const flightDetails = selection.flight
    setPreviewFlight(selection.flight)
    const direction = selection.type
    try {
      let segments = [];
      const airOption = Array.isArray(flightDetails.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'])
        ? flightDetails.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option']
            : [flightDetails.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option']].filter(Boolean);
    
          const bookingInfo = Array.isArray(airOption[0]?.['air:BookingInfo'])
            ? airOption[0]?.['air:BookingInfo']
            : [airOption[0]?.['air:BookingInfo']].filter(Boolean);
      
          bookingInfo.forEach((booking) => {
            if (booking.segmentDetails) {             
                const segment = {
                  ...booking.segmentDetails,
                  BookingCode: booking.BookingCode
                };
                segments.push(segment);
            }
          });
      const pricingData = {
        flights: segments,
        cabinClass: searchParams.bookingClass,
        adults: searchParams.adults,
        children: searchParams.children,
        infants: searchParams.infants,
        traceId: traceId,
        bookingInfo: bookingInfo
      }
      console.log(`${direction} Pricing Data:`, pricingData)
      const response = await flightsPricing(pricingData)
      console.log("Pricing Response ", response);
      const pricing = response.data

      // Set the pricing solution based on direction
      if (direction === "outbound") {
        setPricingSolution([pricing]) // Outbound only
      } else if (direction === "inbound") {
        setPricingSolution([pricing]) // Inbound only
      } else if (direction.startsWith("group")) {
        // For multi-city segments
        const pricingSolutionMap = {}
        pricingSolutionMap[direction] = pricing
        setPricingSolution([pricingSolutionMap])
      }
      setReservationFlight(segments)
      setIsSidebarOpen(true)
    } catch (error) {
      console.error(`Error fetching ${direction} flight pricing:`, error)
      setError("Failed to load pricing information")
    }
  }

  return (
      <>
        {/* Hero Section with Search Box */}
      <div className="w-full top-23 left-0 py-3 right-0 z-50 shadow-sm bg-white">
        <div className="mx-auto px-14"  
        >
          {/* Replace the old form with SearchBox component */}
          <SearchBox
            searchParams={searchParams}
            setSearchParams={setSearchParams}
            loading={loading}
            setLoading={setLoading}
            onSearchUpdate={handleSearchUpdate}
            setError={setError}
          />
        </div>
      </div> 

      {/* Flight Results */}
      <div className="container mx-auto px-2 py-15">
        {error && (
          <div
            className="bg-red-50 text-red-700 p-4 rounded-lg mb-8 max-w-5xl mx-auto border border-red-200 flex items-center"
            data-aos="fade-up"
          >
            <svg className="h-5 w-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
            <div
              className="lg:w-1/4 bg-white rounded-xl shadow-md p-6 sticky top-6 animate-pulse"
              data-aos="fade-right"
            >
              <div className="h-6 w-32 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-4">
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
                <div className="h-10 w-full bg-gray-200 rounded"></div>
                <div className="h-10 w-full bg-gray-200 rounded"></div>
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
                <div className="h-10 w-full bg-gray-200 rounded"></div>
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
                <div className="h-4 w-20 bg-gray-200 rounded"></div>
                <div className="h-4 w-20 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div className="lg:w-3/4">
              <div className="h-6 w-32 bg-gray-200 rounded mb-6"></div>
              <div className="space-y-6">
                {Array(3)
                  .fill()
                  .map((_, index) => (
                    <SkeletonFlightCard key={index} />
                  ))}
              </div>
            </div>
          </div>
        )}

        {!loading && !error && (
          (Array.isArray(flights) && flights.length > 0) || Object.keys(flightsData || {}).length > 0 ? (
            <div className="max-w-12xl mx-auto">
              {/* Mobile Filter Toggle */}
              <div className="lg:hidden mb-6" data-aos="fade-up">
                <button
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center shadow-md"
                >
                  <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
                    />
                  </svg>
                  {isFilterOpen ? "Hide Filters" : "Show Filters"}
                </button>
              </div>
            
              <div className="flex flex-col lg:flex-row gap-4">
              <div className="lg:w-1/4 sticky top-20 z-40">            
                {tripType === "round-trip" || tripType === "multi-city" ? (
                  isInternationalTrip ? (
                      <FlightFilterSidebarCombined                  
                      flights={flightsData}
                      loading={loading}
                      onSelectFlight={handleSelectFlights}
                      isOpen={isFilterOpen}
                      tripType={tripType}
                    />               
                  ) : (
                  <FlightFilterSidebar
                      flights={flightsData}
                      loading={loading}
                      onSelectFlight={handleSelectFlight}
                      isOpen={isFilterOpen}
                      tripType={tripType}
                    />  
                  )
                ) : tripType === "one-way" && isInternationalTrip ? (
                  <FlightFilterSidebarCombinedone                  
                      flights={flightsData}
                      loading={loading}
                      onSelectFlight={handleSelectFlights}
                      isOpen={isFilterOpen}
                      tripType={tripType}
                    />   
                ) : (
                    <FlightFilterSidebar
                      flights={flightsData}
                      loading={loading}
                      onSelectFlight={handleSelectFlight}
                      isOpen={isFilterOpen}
                      tripType={tripType}
                    />  
                )}
              </div>
              <div ref={flightCardRef}
                className="lg:w-3/4"               
              >
               {tripType === "round-trip" || tripType === "multi-city" ? (
                  isInternationalTrip ? (
                    <FlightCardListCombined
                      flightsData={filteredFlightsCombined}
                      selectedFlight={
                        isMultiCity
                          ? selectedMultiCity
                          : {
                              outbound: selectedOutbound,
                              inbound: selectedInbound,
                            }
                      }
                      previewFlight={previewFlight}
                      searchParams={searchParams}
                      onSelect={handleFlightSelection}
                      onPreviewPricing={handlePreviewPricing}
                      isSidebarOpen={isSidebarOpen}
                      setIsSidebarOpen={setIsSidebarOpen}
                      tripType={searchData?.searchParams?.tripType}
                      onProceed={handleProceed}
                      pricingSolution={pricingSolution}
                      totalPassengers={totalPassengers}
                      reservationFlight={reservationFlight}
                      multiCityData={searchParams?.multiCity}
                      isPricingLoaded={isPricingLoaded}
                      selectedFare={selectedFare}
                      originAirport={originAirport}
                      destinationAirport={destinationAirport}
                      isInternationalTrip={isInternationalTrip}
                    />
                  ) : (
                    <FlightCardList
                      flightsData={filteredFlights}
                      selectedFlight={
                        isMultiCity
                          ? selectedMultiCity
                          : {
                              outbound: selectedOutbound,
                              inbound: selectedInbound,
                            }
                      }
                      previewFlight={previewFlight}
                      searchParams={searchParams}
                      onSelect={handleFlightSelection}
                      onPreviewPricing={handlePreviewPricing}
                      isSidebarOpen={isSidebarOpen}
                      setIsSidebarOpen={setIsSidebarOpen}
                      tripType={searchData?.searchParams?.tripType}
                      onProceed={handleProceed}
                      pricingSolution={pricingSolution}
                      totalPassengers={totalPassengers}
                      reservationFlight={reservationFlight}
                      multiCityData={searchParams?.multiCity}
                      isPricingLoaded={isPricingLoaded}
                      selectedFare={selectedFare}
                      originAirport={originAirport}
                      destinationAirport={destinationAirport}
                      multiCitySegments={multiCitySegments}
                      traceId={traceId}
                      isInternationalTrip={isInternationalTrip}
                      setPreviewFlight={setPreviewFlight}
                      setSelectedOutbound={setSelectedOutbound}
                      setSelectedInbound={setSelectedInbound}
                      setSelectedMultiCity={setSelectedMultiCity}
                    />
                  )
                ) : tripType === "one-way" && isInternationalTrip ? (
                  <FlightCardListInOne
                    flightsData={filteredFlightsCombined}
                    selectedFlight={
                      isMultiCity
                        ? selectedMultiCity
                        : {
                            outbound: selectedOutbound,
                            inbound: selectedInbound,
                          }
                    }
                    previewFlight={previewFlight}
                    searchParams={searchParams}
                    onSelect={handleFlightSelection}
                    onPreviewPricing={handlePreviewPricing}
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                    tripType={searchData?.searchParams?.tripType}
                    onProceed={handleProceed}
                    pricingSolution={pricingSolution}
                    totalPassengers={totalPassengers}
                    reservationFlight={reservationFlight}
                    multiCityData={searchParams?.multiCity}
                    isPricingLoaded={isPricingLoaded}
                    selectedFare={selectedFare}
                    originAirport={originAirport}
                    destinationAirport={destinationAirport}
                    isInternationalTrip={isInternationalTrip}
                  />
                ) : (
                  <FlightCardList
                    flightsData={filteredFlights}
                    selectedFlight={
                      isMultiCity
                        ? selectedMultiCity
                        : {
                            outbound: selectedOutbound,
                            inbound: selectedInbound,
                          }
                    }
                    previewFlight={previewFlight}
                    searchParams={searchParams}
                    onSelect={handleFlightSelection}
                    onPreviewPricing={handlePreviewPricing}
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                    tripType={searchData?.searchParams?.tripType}
                    onProceed={handleProceed}
                    pricingSolution={pricingSolution}
                    totalPassengers={totalPassengers}
                    reservationFlight={reservationFlight}
                    multiCityData={searchParams?.multiCity}
                    isPricingLoaded={isPricingLoaded}
                    selectedFare={selectedFare}
                    originAirport={originAirport}
                    destinationAirport={destinationAirport}
                    multiCitySegments={multiCitySegments}
                    traceId={traceId}
                    isInternationalTrip={isInternationalTrip}
                    setPreviewFlight={setPreviewFlight}
                    setSelectedOutbound={setSelectedOutbound}
                    setSelectedInbound={setSelectedInbound}
                    setSelectedMultiCity={setSelectedMultiCity}
                  />
                )}
              </div>
              </div> 
            </div>
          ) : null   
        )}        
      </div>
    </>    
  )
}

export default FlightFilterationFormSearch

  