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
  // const searchData = location.state?.searchData || JSON.parse(sessionStorage.getItem("flightSearchData"))
  const [searchData, setSearchData] = useState(() => {
    return location.state?.searchData || JSON.parse(sessionStorage.getItem("flightSearchData"))
  })

  // console.log(searchData)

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
      // sessionStorage.setItem("flightSearchData", JSON.stringify(searchData))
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
  // Initialize states from search data if available
  // const [searchParams, setSearchParams] = useState(() => {
  //   if (searchData?.searchParams) return searchData.searchParams
  //   return {
  //     origin: "",
  //     destination: "",
  //     departureDate: "",
  //     returnDate: "",
  //     adults: 1,
  //     children: 0,
  //     infants: 0,
  //     directOnly: false,
  //     connecting: true,
  //     bookingClass: "Economy",
  //     multiCity: [{ origin: "", destination: "", departureDate: "" }],
  //     tripType:  searchData?.searchParams?.tripType,
  //   }
  // })


    // Initialize searchData from location or sessionStorage
      
  // Initialize with current date
  const [dates, setDates] = useState({
      departureDate: new Date(),
      returnDate: addDays(new Date(), 7),
  });

  // const [searchParams, setSearchParams] = useState({    
  //   origin: "",
  //   destination: "",
  //   originAirport: null,
  //   destinationAirport: null,
  //   departureDate: dates.departureDate,
  //   returnDate: dates.returnDate,
  //   adults: 1,
  //   children: 0,
  //   infants: 0,
  //   directOnly: false,
  //   connecting: true,
  //   bookingClass: "Economy",
  //   multiCity: [
  //     {
  //       origin: "",
  //       destination: "",
  //       departureDate: new Date(),
  //       originAirport: null,
  //       destinationAirport: null,
  //     },
  //   ],
  // });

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
    // if (!flights || Object.keys(flights).length === 0) {
    //   setFilteredFlights({});
    //   setFlightsData({});
    //   return;
    // }
    // Helper to categorize by stops

    // console.log(flights)
    
    const getFlightsData = (flightArray) => {
      // console.log(flightArray)
      const result = {
        nonstop: [],
        oneStop: [],
        twoStops: [],
      };
      flightArray.forEach((flight) => {
        const count = flight?.segmentDetails?.length || 0;
        if (count === 1) result.nonstop.push(flight);
        else if (count === 2) result.oneStop.push(flight);
        else if (count === 3) result.twoStops.push(flight);
      });
      return result;
    };
    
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
          // console.log(groupFlights)
          count = count + 1;
          // processedFlightGroups[`group${groupKey + 0}`] = getFlightsData(groupFlights?.solutions);      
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
          // outbound: getFlightsData(flights.outbound),
          // inbound: getFlightsData(flights.return),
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
          // outbound: getFlightsData(flights.outbound),
          outboundSolutions: getFlightData(flights?.outboundSolutions),
        };
      }      
      setIsMultiCity(false);
    }
    // console.log(processedFlightGroups)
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

    // console.log(selection)
    // Reset all selections
    setFilteredFlights(selection)
    // console.log(selection)
    if (isMultiCity) {
      // console.log(selection)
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
    // console.log(selection)
    setFilteredFlightsCombined(selection)
    if (isMultiCity) {
      // console.log(selection)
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
    console.log(selection)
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

      console.log(selectedMultiCity);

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

        console.log(selectedFlights)
        for (const key of Object.keys(selectedFlights)) {
          const segment = selectedFlights[key]
          if (!segment) continue
          console.log(segment)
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

          // console.log(selectedObsegment)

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
    console.log(selection.flight, selection.type)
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

  // When user selects tripType (e.g., from a dropdown or radio button)
  const handleTripTypeChange = (newTripType) => {
    setSearchParams((prev) => ({
      ...prev,
      tripType: newTripType,
    }));
    setTripType(newTripType)
  };

  // console.log(totalPassengers)

  // console.log(flights)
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
        {/* <div className="pt-26"></div> */}
      {/* 
       style={{
          transform: "scale(0.85)",
          transformOrigin: "top center",          
        }}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm pt-5">
        <div
          className="mx-auto px-14 max-w-7xl"
          style={{
            transform: "scale(0.85)",
            transformOrigin: "top center",
          }}
        >
          <SearchBox
            searchParams={searchParams}
            setSearchParams={setSearchParams}
            loading={loading}
            setLoading={setLoading}
            onSearchUpdate={handleSearchUpdate}
            setError={setError}
          />
        </div>
      </div> */}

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
                //style={{ paddingTop: isScrolled ? "4rem" : "0" }} // Inline style for dynamic padding transform scale-[0.85] origin-top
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














            // <div className="transform scale-[0.85] origin-top-left ">
            //   <div className="flex flex-col lg:flex-row gap-4 w-full">                
            //     {/* Sidebar (takes only needed width) */}
            //   <div className="w-full lg:w-auto flex-shrink-0 sticky top-4 self-start h-fit">
            //       {/* Filter Sidebar Component */}
            //       {tripType === "round-trip" || tripType === "multi-city" ? (
            //         isInternationalTrip ? (
            //           <FlightFilterSidebarCombined
            //             flights={flightsData}
            //             loading={loading}
            //             onSelectFlight={handleSelectFlights}
            //             isOpen={isFilterOpen}
            //             tripType={tripType}
            //           />
            //         ) : (
            //           <FlightFilterSidebar
            //             flights={flightsData}
            //             loading={loading}
            //             onSelectFlight={handleSelectFlight}
            //             isOpen={isFilterOpen}
            //             tripType={tripType}
            //           />
            //         )
            //       ) : tripType === "one-way" && isInternationalTrip ? (
            //         <FlightFilterSidebarCombinedone
            //           flights={flightsData}
            //           loading={loading}
            //           onSelectFlight={handleSelectFlights}
            //           isOpen={isFilterOpen}
            //           tripType={tripType}
            //         />
            //       ) : (
            //         <FlightFilterSidebar
            //           flights={flightsData}
            //           loading={loading}
            //           onSelectFlight={handleSelectFlight}
            //           isOpen={isFilterOpen}
            //           tripType={tripType}
            //         />
            //       )}
            //     </div>

            //     {/* Flight Cards Section (take remaining space) */}
            //     <div className="flex-1 min-w-0">
            //       {tripType === "round-trip" || tripType === "multi-city" ? (
            //         isInternationalTrip ? (
            //           <FlightCardListCombined
            //             flightsData={filteredFlightsCombined}
            //             selectedFlight={
            //               isMultiCity
            //                 ? selectedMultiCity
            //                 : {
            //                     outbound: selectedOutbound,
            //                     inbound: selectedInbound,
            //                   }
            //             }
            //             previewFlight={previewFlight}
            //             searchParams={searchParams}
            //             onSelect={handleFlightSelection}
            //             onPreviewPricing={handlePreviewPricing}
            //             isSidebarOpen={isSidebarOpen}
            //             setIsSidebarOpen={setIsSidebarOpen}
            //             tripType={searchData?.searchParams?.tripType}
            //             onProceed={handleProceed}
            //             pricingSolution={pricingSolution}
            //             totalPassengers={totalPassengers}
            //             reservationFlight={reservationFlight}
            //             multiCityData={searchParams?.multiCity}
            //             isPricingLoaded={isPricingLoaded}
            //             selectedFare={selectedFare}
            //             originAirport={originAirport}
            //             destinationAirport={destinationAirport}
            //             isInternationalTrip={isInternationalTrip}
            //           />
            //         ) : (
            //           <FlightCardList
            //             flightsData={filteredFlights}
            //             selectedFlight={
            //               isMultiCity
            //                 ? selectedMultiCity
            //                 : {
            //                     outbound: selectedOutbound,
            //                     inbound: selectedInbound,
            //                   }
            //             }
            //             previewFlight={previewFlight}
            //             searchParams={searchParams}
            //             onSelect={handleFlightSelection}
            //             onPreviewPricing={handlePreviewPricing}
            //             isSidebarOpen={isSidebarOpen}
            //             setIsSidebarOpen={setIsSidebarOpen}
            //             tripType={searchData?.searchParams?.tripType}
            //             onProceed={handleProceed}
            //             pricingSolution={pricingSolution}
            //             totalPassengers={totalPassengers}
            //             reservationFlight={reservationFlight}
            //             multiCityData={searchParams?.multiCity}
            //             isPricingLoaded={isPricingLoaded}
            //             selectedFare={selectedFare}
            //             originAirport={originAirport}
            //             destinationAirport={destinationAirport}
            //             multiCitySegments={multiCitySegments}
            //             traceId={traceId}
            //             isInternationalTrip={isInternationalTrip}
            //             setPreviewFlight={setPreviewFlight}
            //             setSelectedOutbound={setSelectedOutbound}
            //             setSelectedInbound={setSelectedInbound}
            //             setSelectedMultiCity={setSelectedMultiCity}
            //           />
            //         )
            //       ) : tripType === "one-way" && isInternationalTrip ? (
            //         <FlightCardListInOne
            //           flightsData={filteredFlightsCombined}
            //           selectedFlight={
            //             isMultiCity
            //               ? selectedMultiCity
            //               : {
            //                   outbound: selectedOutbound,
            //                   inbound: selectedInbound,
            //                 }
            //           }
            //           previewFlight={previewFlight}
            //           searchParams={searchParams}
            //           onSelect={handleFlightSelection}
            //           onPreviewPricing={handlePreviewPricing}
            //           isSidebarOpen={isSidebarOpen}
            //           setIsSidebarOpen={setIsSidebarOpen}
            //           tripType={searchData?.searchParams?.tripType}
            //           onProceed={handleProceed}
            //           pricingSolution={pricingSolution}
            //           totalPassengers={totalPassengers}
            //           reservationFlight={reservationFlight}
            //           multiCityData={searchParams?.multiCity}
            //           isPricingLoaded={isPricingLoaded}
            //           selectedFare={selectedFare}
            //           originAirport={originAirport}
            //           destinationAirport={destinationAirport}
            //           isInternationalTrip={isInternationalTrip}
            //         />
            //       ) : (
            //         <FlightCardList
            //           flightsData={filteredFlights}
            //           selectedFlight={
            //             isMultiCity
            //               ? selectedMultiCity
            //               : {
            //                   outbound: selectedOutbound,
            //                   inbound: selectedInbound,
            //                 }
            //           }
            //           previewFlight={previewFlight}
            //           searchParams={searchParams}
            //           onSelect={handleFlightSelection}
            //           onPreviewPricing={handlePreviewPricing}
            //           isSidebarOpen={isSidebarOpen}
            //           setIsSidebarOpen={setIsSidebarOpen}
            //           tripType={searchData?.searchParams?.tripType}
            //           onProceed={handleProceed}
            //           pricingSolution={pricingSolution}
            //           totalPassengers={totalPassengers}
            //           reservationFlight={reservationFlight}
            //           multiCityData={searchParams?.multiCity}
            //           isPricingLoaded={isPricingLoaded}
            //           selectedFare={selectedFare}
            //           originAirport={originAirport}
            //           destinationAirport={destinationAirport}
            //           multiCitySegments={multiCitySegments}
            //           traceId={traceId}
            //           isInternationalTrip={isInternationalTrip}
            //           setPreviewFlight={setPreviewFlight}
            //           setSelectedOutbound={setSelectedOutbound}
            //           setSelectedInbound={setSelectedInbound}
            //           setSelectedMultiCity={setSelectedMultiCity}
            //         />
            //       )}
            //     </div>

            //   </div>
            // </div>

  const handleSearchssssd = async (newSearchParams) => {
      // e.preventDefault();
      setLoading(true);
      setError(null);

      console.log(newSearchParams)
            
      const originCode = extractAirportCode(newSearchParams.origin);
      const destinationCode = extractAirportCode(newSearchParams.destination);
      const originAirport = newSearchParams.originAirport || { code: originCode };
      const destinationAirport = newSearchParams.destinationAirport || { code: destinationCode };
      const multiCityWithDetails = newSearchParams.multiCity.map((segment) => ({
       ...segment,
      originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
      destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
      bookingClass: newSearchParams.bookingClass || "Economy", // ✅ Add this line
      }));
       
      const updatedSearchParams = {
        ...newSearchParams,
        origin: originCode,
        destination: destinationCode,
        originAirport,
        destinationAirport,
         ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
     };
       
      // If any leg of multi-city is international, treat as international
      const isInternationalTrip = tripType === "multi-city"
             ? multiCityWithDetails.some(seg =>
                 seg.originAirport?.country !== "IN" || seg.destinationAirport?.country !== "IN"
               )
             : originAirport?.country !== "IN" || destinationAirport?.country !== "IN";
       
           try {
             let searchResponses = {};
             let traceId = `TRACE_${Date.now()}`;
       
             if (tripType === "one-way") {
               if(!isInternationalTrip){
                 const payload = {
                   ...updatedSearchParams,
                   tripType: "one-way",
                   departureDate: dates.departureDate,
                   returnDate: null,
                 };
                 console.log("One way Payload : ", payload)
                 const response = await searchFlights(payload);
                 console.log("One way response : ", response)
                 searchResponses = {
                     outbound: response.data.pricingOptions || [],
                     outboundSolutions: response.data.updatedPricingSolutions || [],
                 };
                 traceId = response.data.traceId || traceId;
               }else{
                 const payload = {
                     ...updatedSearchParams,
                     tripType: "one-way",
                     departureDate: dates.departureDate,
                     returnDate: null,
                   };
                   console.log("One way Payload : ", payload)
                   const response = await searchFlights(payload);
                   console.log("One way response : ", response)
                   searchResponses =  response.data.updatedPricingSolutions || [],           
                   traceId = response.data.traceId || traceId;
               }        
             }

             else if (tripType === "round-trip") {
               if (!isInternationalTrip) {
                 // Domestic round-trip → two separate one-way calls
       
                 const outboundPayload = {
                   ...updatedSearchParams,
                   tripType: "one-way",
                   departureDate: dates.departureDate,
                   returnDate: null,
                 };
       
                 console.log("Round trip domestic outbound payload : ", outboundPayload)
                 const outboundResponse = await searchFlights(outboundPayload);
                 console.log("Round trip domestic outbound response : ", outboundResponse)
       
       
                 const returnPayload = {
                   ...updatedSearchParams,
                   origin: updatedSearchParams.destination,
                   destination: updatedSearchParams.origin,
                   originAirport: updatedSearchParams.destinationAirport,
                   destinationAirport: updatedSearchParams.originAirport,
                   tripType: "one-way",
                   departureDate: dates.returnDate,
                   returnDate: null,
                 };
                 console.log("Round trip domestic return payload : ", returnPayload)
                 const returnResponse = await searchFlights(returnPayload);
                 console.log("Round trip domestic return response : ", returnResponse)
       
                 searchResponses = {
                   outbound: outboundResponse.data.pricingOptions || [],
                   outboundSolutions: outboundResponse.data.updatedPricingSolutions || [],
                   return: returnResponse.data.pricingOptions || [],
                   returnSolutions: returnResponse.data.updatedPricingSolutions || [],
                 };
               } else {
                 // International round-trip → one call
                 const payload = {
                   ...updatedSearchParams,
                   tripType: "round-trip",
                   departureDate: dates.departureDate,
                   returnDate: dates.returnDate,
                 };
       
                 console.log("Round trip international payload : ", payload)
                 const response = await searchFlights(payload);
                 console.log("Round trip international response : ", response)
                 searchResponses = response.data.updatedPricingSolutions || [];
                 traceId = response.data.traceId || traceId;
               }
             }
       
             else if (tripType === "multi-city") {
               if (isInternationalTrip) {
                 // International multi-city → 1 call
                 const payload = {
                   ...updatedSearchParams,
                   tripType: "multi-city",
                   multiCity: multiCityWithDetails,
                 };
       
                 console.log("Multicity international Payload : ", payload)
                 const response = await searchFlights(payload);
                 console.log("Multicity international response : ", response)
                 searchResponses = response.data.updatedPricingSolutions || [];
                 traceId = response.data.traceId || traceId;
               } else {
                 // Domestic multi-city → multiple one-way calls
                 const responses = await Promise.all(
                   multiCityWithDetails.map(async (segment) => {
                     const payload = {
                       ...segment,
                       tripType: "one-way",
                       origin: extractAirportCode(segment.origin),
                       destination: extractAirportCode(segment.destination),
                       originAirport: segment.originAirport,
                       destinationAirport: segment.destinationAirport,
                       departureDate: segment.departureDate,
                       returnDate: null,
                     };
                     console.log("Multicity domestic payloads of segment", segment, "is", payload)
                     const response = await searchFlights(payload);
                     console.log("Multicity domestic response of segment", segment, "is", response)
       
                     const solutions = response.data.pricingOptions
                     const pricingSolutions = response.data.updatedPricingSolutions;
                     return { solutions, pricingSolutions }
                   })
                 );
       
                 console.log(responses)
                 searchResponses = { multiCity: responses };
               }
             }
       
             setTraceId(traceId);
             setFlights(searchResponses);
             const searchData = {
               searchParams: {
                 ...updatedSearchParams,
                 departureDate: dates.departureDate,
                 returnDate: tripType === "one-way" ? null : dates.returnDate,
                 tripType,
                 isInternationalTrip,
               },
               pricingData: searchResponses,
               traceId,
             };
       console.log(searchData)
       //  navigate("/flightsfilteration", { state: { searchData } });
       sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));  

      } catch (err) {
        console.error("Search Error:", err || "Failed to fetch flights");
        setError(err.response?.data?.error || "Failed to fetch flights");
      } finally {
       setLoading(false);
      }
  };

  const handleSearchs = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError(null);
  
      const originCode = extractAirportCode(searchParams.origin);
      const destinationCode = extractAirportCode(searchParams.destination);
      const originAirport = searchParams.originAirport || { code: originCode };
      const destinationAirport = searchParams.destinationAirport || { code: destinationCode };
      const multiCityWithDetails = searchParams.multiCity.map((segment) => ({
        ...segment,
        originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
        destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
        bookingClass: searchParams.bookingClass || "Economy", // ✅ Add this line
      }));
  
      const updatedSearchParams = {
        ...searchParams,
        origin: originCode,
        destination: destinationCode,
        originAirport,
        destinationAirport,
        ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
      };
  
      // If any leg of multi-city is international, treat as international
      const isInternationalTrip = tripType === "multi-city"
        ? multiCityWithDetails.some(seg =>
            seg.originAirport?.country !== "IN" || seg.destinationAirport?.country !== "IN"
          )
        : originAirport?.country !== "IN" || destinationAirport?.country !== "IN";
  
      try {
        let searchResponses = {};
        let traceId = `TRACE_${Date.now()}`;
  
        if (tripType === "one-way") {
          const payload = {
            ...updatedSearchParams,
            tripType: "one-way",
            departureDate: dates.departureDate,
            returnDate: null,
          };
          console.log("One way Payload : ", payload)
          const response = await searchFlights(payload);
          console.log("One way response : ", response)
          searchResponses = {
              outbound: response.data.pricingOptions || [],
              outboundSolutions: response.data.updatedPricingSolutions || [],
          };
          traceId = response.data.traceId || traceId;
        }
        else if (tripType === "round-trip") {
          if (!isInternationalTrip) {
            // Domestic round-trip → two separate one-way calls
  
            const outboundPayload = {
              ...updatedSearchParams,
              tripType: "one-way",
              departureDate: dates.departureDate,
              returnDate: null,
            };
  
            console.log("Round trip domestic outbound payload : ", outboundPayload)
            const outboundResponse = await searchFlights(outboundPayload);
            console.log("Round trip domestic outbound response : ", outboundResponse)

            const returnPayload = {
              ...updatedSearchParams,
              origin: updatedSearchParams.destination,
              destination: updatedSearchParams.origin,
              originAirport: updatedSearchParams.destinationAirport,
              destinationAirport: updatedSearchParams.originAirport,
              tripType: "one-way",
              departureDate: dates.returnDate,
              returnDate: null,
            };
            console.log("Round trip domestic return payload : ", returnPayload)
            const returnResponse = await searchFlights(returnPayload);
            console.log("Round trip domestic return response : ", returnResponse)
  
            searchResponses = {
              outbound: outboundResponse.data.pricingOptions || [],
              outboundSolutions: outboundResponse.data.updatedPricingSolutions || [],
              return: returnResponse.data.pricingOptions || [],
              returnSolutions: returnResponse.data.updatedPricingSolutions || [],
            };
          } else {
            // International round-trip → one call
            const payload = {
              ...updatedSearchParams,
              tripType: "round-trip",
              departureDate: dates.departureDate,
              returnDate: dates.returnDate,
            };
  
            console.log("Round trip international payload : ", payload)
            const response = await searchFlights(payload);
            console.log("Round trip international response : ", response)
            searchResponses = response.data.updatedPricingSolutions || [];
            traceId = response.data.traceId || traceId;
          }
        }
  
        else if (tripType === "multi-city") {
          if (isInternationalTrip) {
            // International multi-city → 1 call
            const payload = {
              ...updatedSearchParams,
              tripType: "multi-city",
              multiCity: multiCityWithDetails,
            };
  
            console.log("Multicity international Payload : ", payload)
            const response = await searchFlights(payload);
            console.log("Multicity international response : ", response)
            searchResponses = response.data.updatedPricingSolutions || [];
            traceId = response.data.traceId || traceId;
          } else {
            // Domestic multi-city → multiple one-way calls
            const responses = await Promise.all(
              multiCityWithDetails.map(async (segment) => {
                const payload = {
                  ...segment,
                  tripType: "one-way",
                  origin: extractAirportCode(segment.origin),
                  destination: extractAirportCode(segment.destination),
                  originAirport: segment.originAirport,
                  destinationAirport: segment.destinationAirport,
                  departureDate: segment.departureDate,
                  returnDate: null,
                };
                console.log("Multicity domestic payloads of segment", segment, "is", payload)
                const response = await searchFlights(payload);
                console.log("Multicity domestic response of segment", segment, "is", response)
  
                const solutions = response.data.pricingOptions
                const pricingSolutions = response.data.updatedPricingSolutions;
                return { solutions, pricingSolutions }
              })
            );
  
            console.log(responses)
            searchResponses = { multiCity: responses };
          }
        }
  
        setTraceId(traceId);
        setFlights(searchResponses);
  
        const searchData = {
          searchParams: {
            ...updatedSearchParams,
            departureDate: dates.departureDate,
            returnDate: tripType === "one-way" ? null : dates.returnDate,
            tripType,
            isInternationalTrip,
          },
          pricingData: searchResponses,
          traceId,
        };
  
        console.log(searchData)
        sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));
      } catch (err) {
        console.error("Search Error:", err || "Failed to fetch flights");
        setError(err.response?.data?.error || "Failed to fetch flights");
      } finally {
        setLoading(false);
      }
  };
    // Handle flight search
  // const handleSearch = async (e) => {
  //   e.preventDefault()
  //   setLoading(true)
  //   setError(null)
  //   setFlights([])
  //   setPricingSolution({})
  //   setSelectedOutbound(null)
  //   setSelectedInbound(null)
  //   setSelectedMultiCity({})
  //   setCurrentPage(1)
  //   // Reset the two-step process states
  //   setIsPricingLoaded(false)
  //   setSelectedFare(null)
  //   setProceedClicked(false)

  //   // Ensure we're using airport codes for origin and destination
  //   const originCode = extractAirportCode(searchParams.origin)
  //   const destinationCode = extractAirportCode(searchParams.destination)

  //   // Update search params with extracted codes
  //   const updatedSearchParams = {
  //     ...searchParams,
  //     origin: originCode,
  //     destination: destinationCode,
  //   }

  //   try {
  //     const payload = {
  //       ...updatedSearchParams,
  //       tripType,
  //       ...(tripType === "multi-city" && { multiCity: searchParams.multiCity }),
  //     }
  //     console.log("Payload:", payload)
  //     const searchResponse = await searchFlights(payload)

  //     console.log(searchResponse)
  //     const tripData = searchResponse.data.trip || []
  //     const pricingOptions = searchResponse.data.pricingOptions || []
  //     const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`
  //     console.log(traceId)
  //     setTraceId(traceId)
  //     setFlights(pricingOptions)
  //   } catch (err) {
  //     console.error("Search Error:", err.response?.data?.error || "Failed to fetch flights")
  //     setError(err.response?.data?.error || "Failed to fetch flights")
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  // Updated handleSearch function
  
  const handleSearch = async (e) => {
      e.preventDefault();
      setLoading(true);
      setError(null);
  
      const originCode = extractAirportCode(searchParams.origin);
      const destinationCode = extractAirportCode(searchParams.destination);
      const originAirport = searchParams.originAirport || { code: originCode };
      const destinationAirport = searchParams.destinationAirport || { code: destinationCode };
      const multiCityWithDetails = searchParams.multiCity.map((segment) => ({
        ...segment,
        originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
        destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
        bookingClass: searchParams.bookingClass || "Economy", // ✅ Add this line
      }));
  
      const updatedSearchParams = {
        ...searchParams,
        origin: originCode,
        destination: destinationCode,
        originAirport,
        destinationAirport,
        ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
      };
  
      // If any leg of multi-city is international, treat as international
      const isInternationalTrip = tripType === "multi-city"
        ? multiCityWithDetails.some(seg =>
            seg.originAirport?.country !== "IN" || seg.destinationAirport?.country !== "IN"
          )
        : originAirport?.country !== "IN" || destinationAirport?.country !== "IN";
  
      try {
        let searchResponses = {};
        let traceId = `TRACE_${Date.now()}`;
  
        if (tripType === "one-way") {
          if(!isInternationalTrip){
            const payload = {
              ...updatedSearchParams,
              tripType: "one-way",
              departureDate: dates.departureDate,
              returnDate: null,
            };
            console.log("One way Payload : ", payload)
            const response = await searchFlights(payload);
            console.log("One way response : ", response)
            searchResponses = {
                outbound: response.data.pricingOptions || [],
                outboundSolutions: response.data.updatedPricingSolutions || [],
            };
            traceId = response.data.traceId || traceId;
          }else{
            const payload = {
                ...updatedSearchParams,
                tripType: "one-way",
                departureDate: dates.departureDate,
                returnDate: null,
              };
              console.log("One way Payload : ", payload)
              const response = await searchFlights(payload);
              console.log("One way response : ", response)
              searchResponses =  response.data.updatedPricingSolutions || [],           
              traceId = response.data.traceId || traceId;
          }        
        }
        else if (tripType === "round-trip") {
          if (!isInternationalTrip) {
            // Domestic round-trip → two separate one-way calls
  
            const outboundPayload = {
              ...updatedSearchParams,
              tripType: "one-way",
              departureDate: dates.departureDate,
              returnDate: null,
            };
  
            console.log("Round trip domestic outbound payload : ", outboundPayload)
            const outboundResponse = await searchFlights(outboundPayload);
            console.log("Round trip domestic outbound response : ", outboundResponse)
  
  
            const returnPayload = {
              ...updatedSearchParams,
              origin: updatedSearchParams.destination,
              destination: updatedSearchParams.origin,
              originAirport: updatedSearchParams.destinationAirport,
              destinationAirport: updatedSearchParams.originAirport,
              tripType: "one-way",
              departureDate: dates.returnDate,
              returnDate: null,
            };
            console.log("Round trip domestic return payload : ", returnPayload)
            const returnResponse = await searchFlights(returnPayload);
            console.log("Round trip domestic return response : ", returnResponse)
  
            searchResponses = {
              outbound: outboundResponse.data.pricingOptions || [],
              outboundSolutions: outboundResponse.data.updatedPricingSolutions || [],
              return: returnResponse.data.pricingOptions || [],
              returnSolutions: returnResponse.data.updatedPricingSolutions || [],
            };
          } else {
            // International round-trip → one call
            const payload = {
              ...updatedSearchParams,
              tripType: "round-trip",
              departureDate: dates.departureDate,
              returnDate: dates.returnDate,
            };
  
            console.log("Round trip international payload : ", payload)
            const response = await searchFlights(payload);
            console.log("Round trip international response : ", response)
            searchResponses = response.data.updatedPricingSolutions || [];
            traceId = response.data.traceId || traceId;
          }
        }
  
        else if (tripType === "multi-city") {
          if (isInternationalTrip) {
            // International multi-city → 1 call
            const payload = {
              ...updatedSearchParams,
              tripType: "multi-city",
              multiCity: multiCityWithDetails,
            };
  
            console.log("Multicity international Payload : ", payload)
            const response = await searchFlights(payload);
            console.log("Multicity international response : ", response)
            searchResponses = response.data.updatedPricingSolutions || [];
            traceId = response.data.traceId || traceId;
          } else {
            // Domestic multi-city → multiple one-way calls
            const responses = await Promise.all(
              multiCityWithDetails.map(async (segment) => {
                const payload = {
                  ...segment,
                  tripType: "one-way",
                  origin: extractAirportCode(segment.origin),
                  destination: extractAirportCode(segment.destination),
                  originAirport: segment.originAirport,
                  destinationAirport: segment.destinationAirport,
                  departureDate: segment.departureDate,
                  returnDate: null,
                };
                console.log("Multicity domestic payloads of segment", segment, "is", payload)
                const response = await searchFlights(payload);
                console.log("Multicity domestic response of segment", segment, "is", response)
  
                const solutions = response.data.pricingOptions
                const pricingSolutions = response.data.updatedPricingSolutions;
                return { solutions, pricingSolutions }
              })
            );
  
            console.log(responses)
            searchResponses = { multiCity: responses };
          }
        }
  
        setTraceId(traceId);
        setFlights(searchResponses);
  
        const searchData = {
          searchParams: {
            ...updatedSearchParams,
            departureDate: dates.departureDate,
            returnDate: tripType === "one-way" ? null : dates.returnDate,
            tripType,
            isInternationalTrip,
          },
          pricingData: searchResponses,
          traceId,
        };
  
        console.log(searchData)
        navigate("/flightsfilteration", { state: { searchData } });
        sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));
      } catch (err) {
        console.error("Search Error:", err || "Failed to fetch flights");
        setError(err.response?.data?.error || "Failed to fetch flights");
      } finally {
        setLoading(false);
      }
  };
{/* 


  
// "use client"

// import { useState, useEffect, useCallback } from "react"
// import FlightFilterSidebar from "./FlightFilterSidebar"
// import FlightCardList from "./FlightCardList"
// import { searchFlights, flightsPricing } from "../../api/api"
// import toast from "react-hot-toast"
// import { useLocation } from "react-router-dom"
// import SearchBox from "../AgentFlights/SearchBox" // Import the SearchBox component
// import extractAirportCode from "../../utils/airport-utils"
// import { generateUniqueKey } from "../../utils/generateKey"
// import { searchAirports } from "../../data/airports"
// import FlightCardListCombined from './FlightCardListCombined'
// import FlightFilterSidebarCombined from "./FlightFilterSidebarCombined"

// const FlightFilterationFormSearch = () => {
//   const location = useLocation()
//   const searchData = location.state?.searchData || JSON.parse(sessionStorage.getItem("flightSearchData"))
//   // Initialize states from search data if available
//   const [tripType, setTripType] = useState((searchData?.searchParams?.tripType))
//   const [searchParams, setSearchParams] = useState(() => {
//     if (searchData?.searchParams) return searchData.searchParams
//     return {
//       origin: "",
//       destination: "",
//       departureDate: "",
//       returnDate: "",
//       adults: 1,
//       children: 0,
//       infants: 0,
//       directOnly: false,
//       connecting: true,
//       bookingClass: "Economy",
//       multiCity: [{ origin: "", destination: "", departureDate: "" }],
//       tripType:  searchData?.searchParams?.tripType,
//     }
//   })

//   const [flights, setFlights] = useState(() => (searchData?.pricingData ? searchData.pricingData : []))
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState(null)
//   const [currentPage, setCurrentPage] = useState(1)
//   const [isFilterOpen, setIsFilterOpen] = useState(false)
//   const [traceId, setTraceId] = useState(searchData.traceId)
//   const [pricingSolution, setPricingSolution] = useState({})
//   const [totalPassengers, setTotalPassengers] = useState()
//   const [reservationFlight, setReservationFlight] = useState()
//   const [isMultiCity, setIsMultiCity] = useState(false)
//   const [filteredFlights, setFilteredFlights] = useState({})
//   const [flightsData, setFlightsData] = useState({})
//   const [selectedOutbound, setSelectedOutbound] = useState(null)
//   const [selectedInbound, setSelectedInbound] = useState(null)
//   const [selectedMultiCity, setSelectedMultiCity] = useState({})
//   const [multiCitySegments, setMultiCitySegments] = useState(0)
//   const [originAirport, setOriginAirport] = useState(searchData?.searchParams?.originAirport || [])
//   const [destinationAirport, setDestinationAirport] = useState(searchData?.searchParams?.destinationAirport || [])
//   const isInternationalTrip = searchData?.searchParams?.isInternationalTrip || false
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false)
//   // New states for the two-step process
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false)
//   const [selectedFare, setSelectedFare] = useState(null)
//   const [proceedClicked, setProceedClicked] = useState(false)

//   // Initialize AOS animation library
//   useEffect(() => {
//     const script = document.createElement("script")
//     script.src = "https://unpkg.com/aos@2.3.1/dist/aos.js"
//     script.async = true
//     document.body.appendChild(script)
//     script.onload = () => {
//       window.AOS.init({ duration: 800, once: true, offset: 100 })
//     }
//     return () => {
//       if (document.body.contains(script)) {
//         document.body.removeChild(script)
//       }
//     }
//   }, [])

//   // Handle flight search
//   // const handleSearch = async (e) => {
//   //   e.preventDefault()
//   //   setLoading(true)
//   //   setError(null)
//   //   setFlights([])
//   //   setPricingSolution({})
//   //   setSelectedOutbound(null)
//   //   setSelectedInbound(null)
//   //   setSelectedMultiCity({})
//   //   setCurrentPage(1)
//   //   // Reset the two-step process states
//   //   setIsPricingLoaded(false)
//   //   setSelectedFare(null)
//   //   setProceedClicked(false)

//   //   // Ensure we're using airport codes for origin and destination
//   //   const originCode = extractAirportCode(searchParams.origin)
//   //   const destinationCode = extractAirportCode(searchParams.destination)

//   //   // Update search params with extracted codes
//   //   const updatedSearchParams = {
//   //     ...searchParams,
//   //     origin: originCode,
//   //     destination: destinationCode,
//   //   }

//   //   try {
//   //     const payload = {
//   //       ...updatedSearchParams,
//   //       tripType,
//   //       ...(tripType === "multi-city" && { multiCity: searchParams.multiCity }),
//   //     }
//   //     console.log("Payload:", payload)
//   //     const searchResponse = await searchFlights(payload)

//   //     console.log(searchResponse)
//   //     const tripData = searchResponse.data.trip || []
//   //     const pricingOptions = searchResponse.data.pricingOptions || []
//   //     const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`
//   //     console.log(traceId)
//   //     setTraceId(traceId)
//   //     setFlights(pricingOptions)
//   //   } catch (err) {
//   //     console.error("Search Error:", err.response?.data?.error || "Failed to fetch flights")
//   //     setError(err.response?.data?.error || "Failed to fetch flights")
//   //   } finally {
//   //     setLoading(false)
//   //   }
//   // }

//   // Updated handleSearch function
//   const handleSearch = async (e) => {
//     e.preventDefault()
//     setLoading(true)
//     setError(null)
//     setFlights([])
//     setPricingSolution({})
//     setSelectedOutbound(null)
//     setSelectedInbound(null)
//     setSelectedMultiCity({})
//     setCurrentPage(1)
//     setIsPricingLoaded(false)
//     setSelectedFare(null)
//     setProceedClicked(false)

//     // Ensure we're using airport codes for origin and destination
//     const originCode = extractAirportCode(searchParams.origin) || searchParams.origin
//     const destinationCode = extractAirportCode(searchParams.destination) || searchParams.destination

//     // Get full airport details from airports data
//     const originAirport = searchAirports(originCode).find(airport => airport.code === originCode) || { code: originCode }
//     const destinationAirport = searchAirports(destinationCode).find(airport => airport.code === destinationCode) || { code: destinationCode }

//     // For multi-city, get airport details for each segment
//     const multiCityWithDetails = searchParams.multiCity.map(segment => ({
//       ...segment,
//       originAirport: searchAirports(segment.origin).find(airport => airport.code === extractAirportCode(segment.origin)) || { code: extractAirportCode(segment.origin) },
//       destinationAirport: searchAirports(segment.destination).find(airport => airport.code === extractAirportCode(segment.destination)) || { code: extractAirportCode(segment.destination) }
//     }))

//     setOriginAirport(originAirport);
//     setDestinationAirport(destinationAirport);

//     // Update search params with extracted codes and full airport details
//     const updatedSearchParams = {
//       ...searchParams,
//       origin: originCode,
//       destination: destinationCode,
//       originAirport,
//       destinationAirport,
//       ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
//     }

//     try {
//       const payload = {
//         ...updatedSearchParams,
//         tripType,
//         ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
//       }
//       console.log("Payload:", payload)
//       const searchResponse = await searchFlights(payload)

//       console.log("Search Response:", searchResponse)
//       const tripData = searchResponse.data.trip || []
//       const pricingOptions = searchResponse.data.pricingOptions || []
//       const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`
//       console.log("Trace ID:", traceId)
//       setTraceId(traceId)
//       setFlights(pricingOptions)

//       // Update searchData to include airport details
//       const searchData = {
//         searchParams: payload,
//         pricingData: pricingOptions,
//         traceId: traceId,
//       }

//       // Update sessionStorage with new searchData
//       sessionStorage.setItem("flightSearchData", JSON.stringify(searchData))
//     } catch (err) {
//       console.error("Search Error:", err.response?.data?.error || "Failed to fetch flights")
//       setError(err.response?.data?.error || "Failed to fetch flights")
//       toast.error(err.response?.data?.error || "Failed to fetch flights")
//     } finally {
//       setLoading(false)
//     }
//   }    
  
//   // Process flight data based on groups
//   useEffect(() => {
//     if (!flights || Object.keys(flights).length === 0) {
//       setFilteredFlights({});
//       setFlightsData({});
//       return;
//     }

//     // console.log(flights)
//     // Helper to categorize by stops
//     const getFlightsData = (flightArray) => {
//       const result = {
//         nonstop: [],
//         oneStop: [],
//         twoStops: [],
//       };
//       flightArray.forEach((flight) => {
//         const count = flight?.segmentDetails?.length || 0;
//         if (count === 1) result.nonstop.push(flight);
//         else if (count === 2) result.oneStop.push(flight);
//         else if (count === 3) result.twoStops.push(flight);
//       });
//       return result;
//     };
    
//     // Helper to categorize by stops
//     const getFlightData = (flightArray) => {
//       const result = {
//         nonstop: [],
//         oneStop: [],
//         twoStops: [],
//       };
//       flightArray.forEach((flight) => {
//         // console.log(flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo'])
//         const bookingInfo = Array.isArray(flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo']) ? flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo'] : [flight?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption']?.[0]?.['air:Option']?.[0]?.['air:BookingInfo']]
//         const count = bookingInfo.length || 0
//         if (count === 1) result.nonstop.push(flight);
//         else if (count === 2) result.oneStop.push(flight);
//         else if (count === 3) result.twoStops.push(flight);
//       });
//       return result;
//     };
    
//     let processedFlightGroups = {};
//     if (tripType == "multi-city") {
//       if(isInternationalTrip){
//           processedFlightGroups = {flights};
//       }else{
//         let count = 0;
//         flights?.multiCity.forEach((groupFlights, groupKey) => {
//           // console.log(groupFlights)
//           count = count + 1;
//           // processedFlightGroups[`group${groupKey + 0}`] = getFlightsData(groupFlights?.solutions);      
//           processedFlightGroups[`group${groupKey + 0}`] = getFlightData(groupFlights?.pricingSolutions);      
//         });        
//         setMultiCitySegments(count)
//       }      
//       setIsMultiCity(true);
//     } else if (tripType == "round-trip") {
//       if(isInternationalTrip){
//         processedFlightGroups = {flights}; 
//       }else{
//         processedFlightGroups = {
//           outbound: getFlightsData(flights.outbound),
//           inbound: getFlightsData(flights.return),
//           outboundSolutions: getFlightData(flights?.outboundSolutions),
//           returnSolutions: getFlightData(flights?.returnSolutions),
//         };
//       }    
//       setIsMultiCity(false);
//     } else if (tripType == "one-way") {
//       processedFlightGroups = {
//         outbound: getFlightsData(flights.outbound),
//         outboundSolutions: getFlightData(flights?.outboundSolutions),
//       };
//       setIsMultiCity(false);
//     }
//     // console.log(processedFlightGroups)
//     setFilteredFlights(processedFlightGroups);
//     setFlightsData(processedFlightGroups);
//   }, [flights, searchParams.tripType]);

//   // Skeleton loading component
//   const SkeletonFlightCard = () => (
//     <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 animate-pulse">
//       <div className="flex flex-col sm:flex-row items-start sm:items-center">
//         <div className="mb-4 sm:mb-0 sm:mr-6 flex-shrink-0">
//           <div className="h-10 w-20 bg-gray-200 rounded"></div>
//           <div className="h-4 w-16 bg-gray-200 rounded mt-2 mx-auto"></div>
//         </div>
//         <div className="flex-grow sm:border-r border-gray-200 sm:pr-6">
//           <div className="flex items-center flex-col sm:flex-row">
//             <div className="text-center mb-4 sm:mb-0">
//               <div className="h-6 w-16 bg-gray-200 rounded mb-2"></div>
//               <div className="h-4 w-20 bg-gray-200 rounded"></div>
//             </div>
//             <div className="mx-0 sm:mx-4 flex-grow max-w-xs">
//               <div className="h-4 w-full bg-gray-200 rounded"></div>
//               <div className="flex justify-between mt-2">
//                 <div className="h-4 w-4 bg-gray-200 rounded-full"></div>
//                 <div className="h-5 w-5 bg-gray-200 rounded"></div>
//                 <div className="h-4 w-4 bg-gray-200 rounded-full"></div>
//               </div>
//               <div className="h-3 w-16 bg-gray-200 rounded mt-2 mx-auto"></div>
//             </div>
//             <div className="text-center">
//               <div className="h-6 w-16 bg-gray-200 rounded mb-2"></div>
//               <div className="h-4 w-20 bg-gray-200 rounded"></div>
//             </div>
//           </div>
//           <div className="mt-3">
//             <div className="h-4 w-32 bg-gray-200 rounded"></div>
//           </div>
//         </div>
//         <div className="mt-4 sm:mt-0 sm:ml-6 flex flex-col items-center sm:items-end">
//           <div className="h-6 w-20 bg-gray-200 rounded mb-2"></div>
//           <div className="h-4 w-24 bg-gray-200 rounded mb-4"></div>
//           <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
//         </div>
//       </div>
//     </div>
//   )

//   // Handle selected flights
//   const handleSelectFlight = useCallback((selection) => {

//     // console.log(selection)
//     // Reset all selections
//     setFilteredFlights(selection)
//     // console.log(selection)
//     if (isMultiCity) {
//       // console.log(selection)
//       // Handle dynamic multi-city selection, e.g., { type: 'group0', flight: {…} }
//       if (selection.type?.startsWith("group") && selection.flight) {
//         setSelectedMultiCity((prev) => ({
//           ...prev,
//           [selection.type]: selection.flight,
//         }))
//       }
//     } else {
//       // Handle one-way and round-trip
//       if (selection.type === "outbound") {
//         setSelectedOutbound(selection.flight)
//       } else if (selection.type === "inbound") {
//         setSelectedInbound(selection.flight)
//       }
//     }
//   }, [])

//     // Handle selected flights
//   const handleSelectFlights = useCallback((selection) => {
//     // Reset all selections
//     setFilteredFlights(selection)
//     // console.log(selection)
//     if (isMultiCity) {
//       // console.log(selection)
//       // Handle dynamic multi-city selection, e.g., { type: 'group0', flight: {…} }
//       if (selection.type?.startsWith("group") && selection.flight) {
//         setSelectedMultiCity((prev) => ({
//           ...prev,
//           [selection.type]: selection.flight,
//         }))
//       }
//     } else {
//       // Handle one-way and round-trip
//       if (selection.type === "outbound") {
//         setSelectedOutbound(selection.flight)
//       } else if (selection.type === "inbound") {
//         setSelectedInbound(selection.flight)
//       }
//     }
//   }, [])

//   const handleFlightSelection = async (selection) => {
//     console.log(selection)
//     setIsPricingLoaded(false)
//     if (isMultiCity) {
//       // For multi-city, selection will be like { segmentKey: flight }
//       if (selection.type && selection.type.startsWith("group")) {
//         setSelectedMultiCity((prev) => ({
//           ...prev,
//           [selection.type]: selection.flight,
//         }))
//       }
//     } else {
//       // For one-way and round-trip
//       if (selection.type === "outbound") {
//         setSelectedOutbound(selection.flight)
//       } else if (selection.type === "inbound") {
//         setSelectedInbound(selection.flight)
//       }
//     }
//   }

//   // Handle proceed to booking - Modified for two-step process
//   const handleProceed = async () => {
//     // Determine which flights are selected based on trip type
//     let selectedFlights = {}

//     if (isMultiCity) {
//       // For multi-city, check if all segments are selected
//       const segmentKeys = Object.keys(filteredFlights).filter((key) => key.startsWith("group"))
//       const selectedSegments = Object.keys(selectedMultiCity)

//       if (selectedSegments.length < segmentKeys.length) {
//         toast.error(`Please select all ${segmentKeys.length} flight segments!`)
//         return
//       }

//       selectedFlights = selectedMultiCity
//     } else if (tripType === "round-trip") {
//       // For round-trip, check if both outbound and inbound are selected
//       if (!selectedOutbound || !selectedInbound) {
//         toast.error("Please select both outbound and return flights!")
//         return
//       }

//       selectedFlights = {
//         outbound: selectedOutbound,
//         inbound: selectedInbound,
//       }
//     } else {
//       // For one-way, check if outbound is selected
//       if (!selectedOutbound) {
//         toast.error("Please select a flight!")
//         return
//       }
//       selectedFlights = {
//         outbound: selectedOutbound,
//       }
//     }

//     // Set loading state
//     setProceedClicked(true)

//     const reservationFlight = []
//     const finalPricingSolution = []
//     const totalPassengers = {
//       adults: searchParams.adults,
//       children: searchParams.children,
//       infants: searchParams.infants,
//     }

//     setTotalPassengers(totalPassengers)

//     try {
//       if (isMultiCity) {
//         // Process multi-city flights
//         for (const key of Object.keys(selectedFlights)) {
//           const segment = selectedFlights[key]
//           if (!segment) continue
//           console.log(segment)
//           const bookingInfo = segment.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
//           const selectedSegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
//           const selectedSegmentFlights = []

//           selectedSegment.forEach((sf) => {
//             selectedSegmentFlights.push(sf?.segmentDetails)
//             reservationFlight.push(sf?.segmentDetails)
//           })

//           const segmentData = {
//             flights: selectedSegmentFlights,
//             cabinClass: searchParams.bookingClass,
//             adults: searchParams.adults,
//             children: searchParams.children,
//             infants: searchParams.infants,
//             traceId: traceId,
//           }

//           console.log(`Segment ${key} Data:`, segmentData)

//           const segmentResponse = await flightsPricing(segmentData)
//           const segmentPricing = segmentResponse.data
//           console.log(`Segment ${key} Pricing Solution:`, segmentPricing)
//           finalPricingSolution.push(segmentPricing)
//         }
//       } else {
//         // Process outbound flight (one-way and round-trip)
//         if (selectedOutbound) {
//           // const selectedObsegment = selectedOutbound.flightDetails.segmentDetails
//           const bookingInfo = selectedOutbound.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
//           const selectedObsegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]

//           // console.log(selectedObsegment)

//           const selectedOutboundflights = []

//           selectedObsegment.forEach((obf) => {
//             selectedOutboundflights.push(obf?.segmentDetails)
//             reservationFlight.push(obf?.segmentDetails)
//           })

//           const outboundData = {
//             flights: selectedOutboundflights,
//             cabinClass: searchParams.bookingClass,
//             adults: searchParams.adults,
//             children: searchParams.children,
//             infants: searchParams.infants,
//             traceId: traceId,
//           }

//           console.log("Outbound Data:", outboundData)

//           const outboundResponse = await flightsPricing(outboundData)
//           const outboundPricing = outboundResponse.data
//           console.log("Outbound Pricing Solution:", outboundPricing)
//           finalPricingSolution.push(outboundPricing)
//         }

//         // Only process inbound flight if it's a round trip and selected
//         if (tripType === "round-trip" && selectedInbound) {

//           const bookingInfo = selectedInbound.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
//           const selectedIbsegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]


//           // const selectedIbsegment = selectedInbound.flightDetails.segmentDetails
//           const selectedReturnflights = []

//           selectedIbsegment.forEach((ibf) => {
//             selectedReturnflights.push(ibf?.segmentDetails)
//             reservationFlight.push(ibf?.segmentDetails)
//           })

//           const inboundData = {
//             flights: selectedReturnflights,
//             cabinClass: searchParams.bookingClass,
//             adults: searchParams.adults,
//             children: searchParams.children,
//             infants: searchParams.infants,
//             traceId: traceId,
//           }

//           console.log("Inbound Data:", inboundData)
//           const inboundResponse = await flightsPricing(inboundData)
//           const inboundPricing = inboundResponse.data
//           console.log("Inbound Pricing Solution:", inboundPricing)
//           finalPricingSolution.push(inboundPricing)
//         }
//       }
//       setPricingSolution(finalPricingSolution)
//       console.log("Final Pricing Solution:", finalPricingSolution)
//       console.log("Reservation Flight:", reservationFlight)
//       setReservationFlight(reservationFlight)

//       // Set pricing loaded state
//       setIsPricingLoaded(true)

//       // Open sidebar to show pricing options
//       setIsSidebarOpen(true)

//       toast.success("Pricing loaded successfully! Please select your preferred fare.")
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.")
//     } finally {
//       setProceedClicked(false)
//     }
//   }

//   // Handle fare selection - New function for two-step process
//   const handleFareSelection = (fareSelection) => {
//     setSelectedFare(fareSelection)
//     setIsSidebarOpen(false)
//     toast.success("Fare selected! You can now continue to booking.")
//   }

//   const [previewFlight, setPreviewFlight] = useState()

//   const handlePreviewPricing = async (selection) => {
//     console.log(selection)

//     console.log(selection.flight, selection.type)
//     const flightDetails = selection.flight
//     setPreviewFlight(selection.flight)
//     const direction = selection.type

//     console.log(flightDetails)
//     try {
//       const segments = flightDetails.flightDetails.segmentDetails
//       const pricingData = {
//         flights: segments,
//         cabinClass: searchParams.bookingClass,
//         adults: searchParams.adults,
//         children: searchParams.children,
//         infants: searchParams.infants,
//         traceId: traceId,
//       }
//       console.log(`${direction} Pricing Data:`, pricingData)

//       const response = await flightsPricing(pricingData)
//       const pricing = response.data

//       // Set the pricing solution based on direction
//       if (direction === "outbound") {
//         setPricingSolution([pricing]) // Outbound only
//       } else if (direction === "inbound") {
//         setPricingSolution([pricing]) // Inbound only
//       } else if (direction.startsWith("group")) {
//         // For multi-city segments
//         const pricingSolutionMap = {}
//         pricingSolutionMap[direction] = pricing
//         setPricingSolution([pricingSolutionMap])
//       }
//       setReservationFlight(segments)
//       setIsSidebarOpen(true)
//     } catch (error) {
//       console.error(`Error fetching ${direction} flight pricing:`, error)
//       setError("Failed to load pricing information")
//     }
//   }

//   return (
//     <>




// const FlightFilterationFormSearch = () => {
//   const location = useLocation()

//   const [searchData, setSearchData] = useState(() => {
//     return location.state?.searchData || JSON.parse(sessionStorage.getItem("flightSearchData"))
//   })

//   const [searchParams, setSearchParams] = useState(() => {
//     if (searchData?.searchParams) return searchData.searchParams
//     return {
//       origin: "",
//       destination: "",
//       originAirport: null,
//       destinationAirport: null,
//       departureDate: dates.departureDate,
//       returnDate: dates.returnDate,
//       adults: 1,
//       children: 0,
//       infants: 0,
//       directOnly: false,
//       connecting: true,
//       bookingClass: "Economy",
//       multiCity: [
//         {
//           origin: "",
//           destination: "",
//           departureDate: new Date(),
//           originAirport: null,
//           destinationAirport: null,
//         },
//       ],
//       tripType: tripType,
//     }
//   })

//   const [flights, setFlights] = useState(() => (searchData?.pricingData ? searchData.pricingData : []))

//   useEffect(() => {
//     if (searchData) {
//       sessionStorage.setItem("flightSearchData", JSON.stringify(searchData))
//     }
//   }, [searchData])

//   const [tripType, setTripType] = useState(searchData?.searchParams?.tripType)

//   const handleSearchUpdate = (updatedData) => {
//     setSearchData(updatedData)
//     setTripType(updatedData?.searchParams?.tripType)
//     setSearchParams(updatedData?.searchParams)
//     setFlights(updatedData?.pricingData)
//   }

//   const [dates, setDates] = useState({
//     departureDate: new Date(),
//     returnDate: addDays(new Date(), 7),
//   })

//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState(null)
//   const [currentPage, setCurrentPage] = useState(1)
//   const [isFilterOpen, setIsFilterOpen] = useState(false)
//   const [traceId, setTraceId] = useState(searchData.traceId)
//   const [pricingSolution, setPricingSolution] = useState({})
//   const [totalPassengers, setTotalPassengers] = useState()
//   const [reservationFlight, setReservationFlight] = useState()
//   const [isMultiCity, setIsMultiCity] = useState(false)
//   const [filteredFlights, setFilteredFlights] = useState({})
//   const [flightsData, setFlightsData] = useState({})
//   const [selectedOutbound, setSelectedOutbound] = useState(null)
//   const [selectedInbound, setSelectedInbound] = useState(null)
//   const [selectedMultiCity, setSelectedMultiCity] = useState({})
//   const [multiCitySegments, setMultiCitySegments] = useState(0)
//   const [originAirport, setOriginAirport] = useState(searchData?.searchParams?.originAirport || [])
//   const [destinationAirport, setDestinationAirport] = useState(searchData?.searchParams?.destinationAirport || [])
//   const isInternationalTrip = searchData?.searchParams?.isInternationalTrip || false
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false)
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false)
//   const [selectedFare, setSelectedFare] = useState(null)
//   const [proceedClicked, setProceedClicked] = useState(false)
//   const [filteredFlightsCombined, setFilteredFlightsCombined] = useState([])

//   // Initialize AOS animation library
//   useEffect(() => {
//     const script = document.createElement("script")
//     script.src = "https://unpkg.com/aos@2.3.1/dist/aos.js"
//     script.async = true
//     document.body.appendChild(script)
//     script.onload = () => {
//       window.AOS.init({ duration: 800, once: true, offset: 100 })
//     }
//     return () => {
//       if (document.body.contains(script)) {
//         document.body.removeChild(script)
//       }
//     }
//   }, [])

//   // Flight processing logic (keeping existing logic)
//   useEffect(() => {
//     const getFlightsData = (flightArray) => {
//       console.log(flightArray)
//       const result = {
//         nonstop: [],
//         oneStop: [],
//         twoStops: [],
//       }
//       flightArray.forEach((flight) => {
//         const count = flight?.segmentDetails?.length || 0
//         if (count === 1) result.nonstop.push(flight)
//         else if (count === 2) result.oneStop.push(flight)
//         else if (count === 3) result.twoStops.push(flight)
//       })
//       return result
//     }

//     const getFlightData = (flightArray) => {
//       const result = {
//         nonstop: [],
//         oneStop: [],
//         twoStops: [],
//       }
//       flightArray.forEach((flight) => {
//         const bookingInfo = Array.isArray(
//           flight?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.[
//             "air:Option"
//           ]?.[0]?.["air:BookingInfo"],
//         )
//           ? flight?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.[
//               "air:Option"
//             ]?.[0]?.["air:BookingInfo"]
//           : [
//               flight?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.[
//                 "air:Option"
//               ]?.[0]?.["air:BookingInfo"],
//             ]
//         const count = bookingInfo.length || 0
//         if (count === 1) result.nonstop.push(flight)
//         else if (count === 2) result.oneStop.push(flight)
//         else if (count === 3) result.twoStops.push(flight)
//       })
//       return result
//     }

//     const getAllPricePointFlights = (flights) => {
//       const result = []
//       flights.forEach((flight) => {
//         const infos = Array.isArray(flight?.["air:AirPricingInfo"])
//           ? flight?.["air:AirPricingInfo"]
//           : [flight?.["air:AirPricingInfo"]]
//         const allOptions = []
//         infos.forEach((info) => {
//           const options = Array.isArray(info?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"])
//             ? info["air:FlightOptionsList"]["air:FlightOption"]["air:Option"]
//             : [info?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"]]
//           options.forEach((option) => {
//             const flightClone = structuredClone(flight)
//             const clonedInfo = Array.isArray(flightClone["air:AirPricingInfo"])
//               ? flightClone["air:AirPricingInfo"][0]
//               : flightClone["air:AirPricingInfo"]
//             clonedInfo["air:FlightOptionsList"]["air:FlightOption"]["air:Option"] = option
//             result.push(flightClone)
//           })
//         })
//       })
//       return result
//     }

//     let processedFlightGroups = {}
//     if (tripType == "multi-city") {
//       if (isInternationalTrip) {
//         processedFlightGroups = { flights }
//       } else {
//         let count = 0
//         flights?.multiCity.forEach((groupFlights, groupKey) => {
//           count = count + 1
//           processedFlightGroups[`group${groupKey + 0}`] = getFlightData(groupFlights?.pricingSolutions)
//         })
//         setMultiCitySegments(count)
//       }
//       setIsMultiCity(true)
//     } else if (tripType == "round-trip") {
//       if (isInternationalTrip) {
//         processedFlightGroups = { flights }
//       } else {
//         processedFlightGroups = {
//           outbound: getFlightsData(flights.outbound),
//           inbound: getFlightsData(flights.return),
//           outboundSolutions: getFlightData(flights?.outboundSolutions),
//           returnSolutions: getFlightData(flights?.returnSolutions),
//         }
//       }
//       setIsMultiCity(false)
//     } else if (tripType == "one-way") {
//       if (isInternationalTrip) {
//         const flight = getAllPricePointFlights(flights)
//         processedFlightGroups = { flight }
//       } else {
//         processedFlightGroups = {
//           outbound: getFlightsData(flights.outbound),
//           outboundSolutions: getFlightData(flights?.outboundSolutions),
//         }
//       }
//       setIsMultiCity(false)
//     }
//     console.log(processedFlightGroups)
//     setFilteredFlights(processedFlightGroups)
//     setFlightsData(processedFlightGroups)
//   }, [flights, searchParams.tripType])

//   // Skeleton loading component
//   const SkeletonFlightCard = () => (
//     <div className="responsive-card animate-pulse">
//       <div className="flex flex-col sm:flex-row items-start sm:items-center">
//         <div className="mb-2 sm:mb-0 sm:mr-4 flex-shrink-0">
//           <div className="h-8 w-16 bg-gray-200 rounded"></div>
//           <div className="h-3 w-12 bg-gray-200 rounded mt-1 mx-auto"></div>
//         </div>
//         <div className="flex-grow sm:border-r border-gray-200 sm:pr-4">
//           <div className="flex items-center flex-col sm:flex-row">
//             <div className="text-center mb-2 sm:mb-0">
//               <div className="h-5 w-12 bg-gray-200 rounded mb-1"></div>
//               <div className="h-3 w-16 bg-gray-200 rounded"></div>
//             </div>
//             <div className="mx-0 sm:mx-3 flex-grow max-w-xs">
//               <div className="h-3 w-full bg-gray-200 rounded"></div>
//               <div className="flex justify-between mt-1">
//                 <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
//                 <div className="h-4 w-4 bg-gray-200 rounded"></div>
//                 <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
//               </div>
//               <div className="h-2 w-12 bg-gray-200 rounded mt-1 mx-auto"></div>
//             </div>
//             <div className="text-center">
//               <div className="h-5 w-12 bg-gray-200 rounded mb-1"></div>
//               <div className="h-3 w-16 bg-gray-200 rounded"></div>
//             </div>
//           </div>
//           <div className="mt-2">
//             <div className="h-3 w-24 bg-gray-200 rounded"></div>
//           </div>
//         </div>
//         <div className="mt-3 sm:mt-0 sm:ml-4 flex flex-col items-center sm:items-end">
//           <div className="h-5 w-16 bg-gray-200 rounded mb-1"></div>
//           <div className="h-3 w-20 bg-gray-200 rounded mb-3"></div>
//           <div className="h-8 w-24 bg-gray-200 rounded-lg"></div>
//         </div>
//       </div>
//     </div>
//   )

//   // Handle selected flights (keeping existing logic)
//   const handleSelectFlight = useCallback((selection) => {
//     setFilteredFlights(selection)
//     if (isMultiCity) {
//       if (selection.type?.startsWith("group") && selection.flight) {
//         setSelectedMultiCity((prev) => ({
//           ...prev,
//           [selection.type]: selection.flight,
//         }))
//       }
//     } else {
//       if (selection.type === "outbound") {
//         setSelectedOutbound(selection.flight)
//       } else if (selection.type === "inbound") {
//         setSelectedInbound(selection.flight)
//       }
//     }
//   }, [])

//   const handleSelectFlights = useCallback((selection) => {
//     setFilteredFlightsCombined(selection)
//     if (isMultiCity) {
//       if (selection.type?.startsWith("group") && selection.flight) {
//         setSelectedMultiCity((prev) => ({
//           ...prev,
//           [selection.type]: selection.flight,
//         }))
//       }
//     } else {
//       if (selection.type === "outbound") {
//         setSelectedOutbound(selection.flight)
//       } else if (selection.type === "inbound") {
//         setSelectedInbound(selection.flight)
//       }
//     }
//   }, [])

//   const handleFlightSelection = async (selection) => {
//     console.log(selection)
//     setIsPricingLoaded(false)
//     if (isMultiCity) {
//       if (selection.type && selection.type.startsWith("group")) {
//         setSelectedMultiCity((prev) => ({
//           ...prev,
//           [selection.type]: selection.flight,
//         }))
//       }
//     } else {
//       if (selection.type === "outbound") {
//         setSelectedOutbound(selection.flight)
//       } else if (selection.type === "inbound") {
//         setSelectedInbound(selection.flight)
//       }
//     }
//   }

//   // Handle proceed to booking (keeping existing logic but with responsive improvements)
//   const handleProceed = async () => {
//     let selectedFlights = {}
//     if (isMultiCity) {
//       const segmentKeys = Object.keys(filteredFlights).filter((key) => key.startsWith("group"))
//       const selectedSegments = Object.keys(selectedMultiCity)
//       console.log(selectedMultiCity)
//       if (selectedSegments.length < segmentKeys.length) {
//         toast.error(`Please select all ${segmentKeys.length} flight segments!`)
//         return
//       }
//       Object.keys(selectedMultiCity)
//         .filter((key) => key.startsWith("group") && selectedMultiCity[key])
//         .sort((a, b) => {
//           const numA = Number.parseInt(a.replace("group", ""), 10)
//           const numB = Number.parseInt(b.replace("group", ""), 10)
//           return numA - numB
//         })
//         .forEach((key) => {
//           selectedFlights[key] = selectedMultiCity[key]
//         })
//       console.log(selectedFlights)
//     } else if (tripType === "round-trip") {
//       if (!selectedOutbound || !selectedInbound) {
//         toast.error("Please select both outbound and return flights!")
//         return
//       }
//       selectedFlights = {
//         outbound: selectedOutbound,
//         inbound: selectedInbound,
//       }
//     } else {
//       if (!selectedOutbound) {
//         toast.error("Please select a flight!")
//         return
//       }
//       selectedFlights = {
//         outbound: selectedOutbound,
//       }
//     }

//     setProceedClicked(true)
//     const reservationFlight = []
//     const finalPricingSolution = []
//     const totalPassengers = {
//       adults: searchParams.adults,
//       children: searchParams.children,
//       infants: searchParams.infants,
//     }
//     setTotalPassengers(totalPassengers)

//     try {
//       if (isMultiCity) {
//         for (const key of Object.keys(selectedFlights)) {
//           const segment = selectedFlights[key]
//           if (!segment) continue
//           console.log(segment)
//           const bookingInfo =
//             segment.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.["air:FlightOption"][0]?.[
//               "air:Option"
//             ][0]?.["air:BookingInfo"]
//           const selectedSegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
//           const selectedSegmentFlights = []
//           selectedSegment.forEach((sf) => {
//             selectedSegmentFlights.push(sf?.segmentDetails)
//             reservationFlight.push(sf?.segmentDetails)
//           })
//           const segmentData = {
//             flights: selectedSegmentFlights,
//             cabinClass: searchParams.bookingClass,
//             adults: searchParams.adults,
//             children: searchParams.children,
//             infants: searchParams.infants,
//             traceId: traceId,
//           }
//           console.log(`Segment ${key} Data:`, segmentData)
//           const segmentResponse = await flightsPricing(segmentData)
//           const segmentPricing = segmentResponse.data
//           console.log(`Segment ${key} Pricing Solution:`, segmentPricing)
//           finalPricingSolution.push(segmentPricing)
//         }
//       } else {
//         if (selectedOutbound) {
//           const bookingInfo =
//             selectedOutbound.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.[
//               "air:FlightOption"
//             ][0]?.["air:Option"][0]?.["air:BookingInfo"]
//           const selectedObsegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
//           const selectedOutboundflights = []
//           selectedObsegment.forEach((obf) => {
//             selectedOutboundflights.push(obf?.segmentDetails)
//             reservationFlight.push(obf?.segmentDetails)
//           })
//           const outboundData = {
//             flights: selectedOutboundflights,
//             cabinClass: searchParams.bookingClass,
//             adults: searchParams.adults,
//             children: searchParams.children,
//             infants: searchParams.infants,
//             traceId: traceId,
//           }
//           console.log("Outbound Data:", outboundData)
//           const outboundResponse = await flightsPricing(outboundData)
//           const outboundPricing = outboundResponse.data
//           console.log("Outbound Pricing Solution:", outboundPricing)
//           finalPricingSolution.push(outboundPricing)
//         }
//         if (tripType === "round-trip" && selectedInbound) {
//           const bookingInfo =
//             selectedInbound.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.[
//               "air:FlightOption"
//             ][0]?.["air:Option"][0]?.["air:BookingInfo"]
//           const selectedIbsegment = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
//           const selectedReturnflights = []
//           selectedIbsegment.forEach((ibf) => {
//             selectedReturnflights.push(ibf?.segmentDetails)
//             reservationFlight.push(ibf?.segmentDetails)
//           })
//           const inboundData = {
//             flights: selectedReturnflights,
//             cabinClass: searchParams.bookingClass,
//             adults: searchParams.adults,
//             children: searchParams.children,
//             infants: searchParams.infants,
//             traceId: traceId,
//           }
//           console.log("Inbound Data:", inboundData)
//           const inboundResponse = await flightsPricing(inboundData)
//           const inboundPricing = inboundResponse.data
//           console.log("Inbound Pricing Solution:", inboundPricing)
//           finalPricingSolution.push(inboundPricing)
//         }
//       }
//       setPricingSolution(finalPricingSolution)
//       console.log("Final Pricing Solution:", finalPricingSolution)
//       console.log("Reservation Flight:", reservationFlight)
//       setReservationFlight(reservationFlight)
//       setIsPricingLoaded(true)
//       setIsSidebarOpen(true)
//       toast.success("Pricing loaded successfully! Please select your preferred fare.")
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.")
//     } finally {
//       setProceedClicked(false)
//     }
//   }

//   const [previewFlight, setPreviewFlight] = useState()
//   const handlePreviewPricing = async (selection) => {
//     console.log(selection.flight, selection.type)
//     const flightDetails = selection.flight
//     setPreviewFlight(selection.flight)
//     const direction = selection.type
//     try {
//       const segments = []
//       const airOption = Array.isArray(
//         flightDetails.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.["air:FlightOption"][0]?.[
//           "air:Option"
//         ],
//       )
//         ? flightDetails.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.["air:FlightOption"][0]?.[
//             "air:Option"
//           ]
//         : [
//             flightDetails.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.[
//               "air:FlightOption"
//             ][0]?.["air:Option"],
//           ].filter(Boolean)
//       const bookingInfo = Array.isArray(airOption[0]?.["air:BookingInfo"])
//         ? airOption[0]?.["air:BookingInfo"]
//         : [airOption[0]?.["air:BookingInfo"]].filter(Boolean)
//       bookingInfo.forEach((booking) => {
//         if (booking.segmentDetails) {
//           segments.push(booking.segmentDetails)
//         }
//       })
//       const pricingData = {
//         flights: segments,
//         cabinClass: searchParams.bookingClass,
//         adults: searchParams.adults,
//         children: searchParams.children,
//         infants: searchParams.infants,
//         traceId: traceId,
//       }
//       console.log(`${direction} Pricing Data:`, pricingData)
//       const response = await flightsPricing(pricingData)
//       const pricing = response.data
//       if (direction === "outbound") {
//         setPricingSolution([pricing])
//       } else if (direction === "inbound") {
//         setPricingSolution([pricing])
//       } else if (direction.startsWith("group")) {
//         const pricingSolutionMap = {}
//         pricingSolutionMap[direction] = pricing
//         setPricingSolution([pricingSolutionMap])
//       }
//       setReservationFlight(segments)
//       setIsSidebarOpen(true)
//     } catch (error) {
//       console.error(`Error fetching ${direction} flight pricing:`, error)
//       setError("Failed to load pricing information")
//     }
//   }

//   const handleTripTypeChange = (newTripType) => {
//     setSearchParams((prev) => ({
//       ...prev,
//       tripType: newTripType,
//     }))
//     setTripType(newTripType)
//   }

//   return (
//     <>
//       {/* Hero Section with Search Box - Responsive */}
//       <div className="w-full py-3 sm:py-4 lg:py-6 bg-white">
//         <div className="responsive-container">
//           <SearchBox
//             searchParams={searchParams}
//             setSearchParams={setSearchParams}
//             loading={loading}
//             setLoading={setLoading}
//             onSearchUpdate={handleSearchUpdate}
//           />
//         </div>
//       </div>

//       {/* Flight Results - Responsive */}
//       <div className="responsive-container py-4 sm:py-6 lg:py-8">
//         {error && (
//           <div
//             className="bg-red-50 text-red-700 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6 lg:mb-8 border border-red-200 flex items-center responsive-text-sm"
//             data-aos="fade-up"
//           >
//             <svg
//               className="h-4 w-4 sm:h-5 sm:w-5 mr-2 flex-shrink-0"
//               fill="none"
//               stroke="currentColor"
//               viewBox="0 0 24 24"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//               />
//             </svg>
//             <span>{error}</span>
//           </div>
//         )}

//         {loading && (
//           <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 lg:gap-6">
//             <div
//               className="lg:w-1/4 bg-white rounded-xl shadow-md responsive-spacing sticky top-6 animate-pulse"
//               data-aos="fade-right"
//             >
//               <div className="h-5 w-24 bg-gray-200 rounded mb-3"></div>
//               <div className="space-y-3">
//                 <div className="h-3 w-20 bg-gray-200 rounded"></div>
//                 <div className="h-8 w-full bg-gray-200 rounded"></div>
//                 <div className="h-8 w-full bg-gray-200 rounded"></div>
//                 <div className="h-3 w-20 bg-gray-200 rounded"></div>
//                 <div className="h-8 w-full bg-gray-200 rounded"></div>
//                 <div className="h-3 w-20 bg-gray-200 rounded"></div>
//                 <div className="h-3 w-16 bg-gray-200 rounded"></div>
//                 <div className="h-3 w-16 bg-gray-200 rounded"></div>
//               </div>
//             </div>
//             <div className="lg:w-3/4">
//               <div className="h-5 w-24 bg-gray-200 rounded mb-4 sm:mb-6"></div>
//               <div className="space-y-3 sm:space-y-4 lg:space-y-6">
//                 {Array(3)
//                   .fill()
//                   .map((_, index) => (
//                     <SkeletonFlightCard key={index} />
//                   ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {flights?.outbound?.length === 0 && !loading && !error && (
//           <div className="text-center py-8 sm:py-12" data-aos="fade-up">
//             <svg
//               className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-3 sm:mb-4"
//               fill="none"
//               stroke="currentColor"
//               viewBox="0 0 24 24"
//             >
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//             </svg>
//             <p className="text-gray-600 responsive-text-lg">Ready to soar? Search for flights above!</p>
//           </div>
//         )}

//         {!loading &&
//           !error &&
//           ((Array.isArray(flights) && flights.length > 0) || Object.keys(flightsData || {}).length > 0 ? (
//             <div className="w-full">
//               {/* Mobile Filter Toggle */}
//               <div className="lg:hidden mb-4 sm:mb-6" data-aos="fade-up">
//                 <button
//                   onClick={() => setIsFilterOpen(!isFilterOpen)}
//                   className="w-full bg-blue-600 text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center shadow-md responsive-text-sm"
//                 >
//                   <svg className="h-4 w-4 sm:h-5 sm:w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
//                     />
//                   </svg>
//                   {isFilterOpen ? "Hide Filters" : "Show Filters"}
//                 </button>
//               </div>

//               <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 lg:gap-6">
//                 {tripType === "round-trip" || tripType === "multi-city" ? (
//                   isInternationalTrip ? (
//                     <FlightFilterSidebarCombined
//                       flights={flightsData}
//                       loading={loading}
//                       onSelectFlight={handleSelectFlights}
//                       isOpen={isFilterOpen}
//                       tripType={tripType}
//                     />
//                   ) : (
//                     <FlightFilterSidebar
//                       flights={flightsData}
//                       loading={loading}
//                       onSelectFlight={handleSelectFlight}
//                       isOpen={isFilterOpen}
//                       tripType={tripType}
//                     />
//                   )
//                 ) : tripType === "one-way" && isInternationalTrip ? (
//                   <FlightFilterSidebarCombinedone
//                     flights={flightsData}
//                     loading={loading}
//                     onSelectFlight={handleSelectFlights}
//                     isOpen={isFilterOpen}
//                     tripType={tripType}
//                   />
//                 ) : (
//                   <FlightFilterSidebar
//                     flights={flightsData}
//                     loading={loading}
//                     onSelectFlight={handleSelectFlight}
//                     isOpen={isFilterOpen}
//                     tripType={tripType}
//                   />
//                 )}

//                 {tripType === "round-trip" || tripType === "multi-city" ? (
//                   isInternationalTrip ? (
//                     <FlightCardListCombined
//                       flightsData={filteredFlightsCombined}
//                       selectedFlight={
//                         isMultiCity
//                           ? selectedMultiCity
//                           : {
//                               outbound: selectedOutbound,
//                               inbound: selectedInbound,
//                             }
//                       }
//                       previewFlight={previewFlight}
//                       searchParams={searchParams}
//                       onSelect={handleFlightSelection}
//                       onPreviewPricing={handlePreviewPricing}
//                       isSidebarOpen={isSidebarOpen}
//                       setIsSidebarOpen={setIsSidebarOpen}
//                       tripType={searchData?.searchParams?.tripType}
//                       onProceed={handleProceed}
//                       pricingSolution={pricingSolution}
//                       totalPassengers={totalPassengers}
//                       reservationFlight={reservationFlight}
//                       multiCityData={searchParams?.multiCity}
//                       isPricingLoaded={isPricingLoaded}
//                       selectedFare={selectedFare}
//                       originAirport={originAirport}
//                       destinationAirport={destinationAirport}
//                       isInternationalTrip={isInternationalTrip}
//                     />
//                   ) : (
//                     <FlightCardList
//                       flightsData={filteredFlights}
//                       selectedFlight={
//                         isMultiCity
//                           ? selectedMultiCity
//                           : {
//                               outbound: selectedOutbound,
//                               inbound: selectedInbound,
//                             }
//                       }
//                       previewFlight={previewFlight}
//                       searchParams={searchParams}
//                       onSelect={handleFlightSelection}
//                       onPreviewPricing={handlePreviewPricing}
//                       isSidebarOpen={isSidebarOpen}
//                       setIsSidebarOpen={setIsSidebarOpen}
//                       tripType={searchData?.searchParams?.tripType}
//                       onProceed={handleProceed}
//                       pricingSolution={pricingSolution}
//                       totalPassengers={totalPassengers}
//                       reservationFlight={reservationFlight}
//                       multiCityData={searchParams?.multiCity}
//                       isPricingLoaded={isPricingLoaded}
//                       selectedFare={selectedFare}
//                       originAirport={originAirport}
//                       destinationAirport={destinationAirport}
//                       multiCitySegments={multiCitySegments}
//                       traceId={traceId}
//                       isInternationalTrip={isInternationalTrip}
//                       setPreviewFlight={setPreviewFlight}
//                       setSelectedOutbound={setSelectedOutbound}
//                       setSelectedInbound={setSelectedInbound}
//                       setSelectedMultiCity={setSelectedMultiCity}
//                     />
//                   )
//                 ) : tripType === "one-way" && isInternationalTrip ? (
//                   <FlightCardListInOne
//                     flightsData={filteredFlightsCombined}
//                     selectedFlight={
//                       isMultiCity
//                         ? selectedMultiCity
//                         : {
//                             outbound: selectedOutbound,
//                             inbound: selectedInbound,
//                           }
//                     }
//                     previewFlight={previewFlight}
//                     searchParams={searchParams}
//                     onSelect={handleFlightSelection}
//                     onPreviewPricing={handlePreviewPricing}
//                     isSidebarOpen={isSidebarOpen}
//                     setIsSidebarOpen={setIsSidebarOpen}
//                     tripType={searchData?.searchParams?.tripType}
//                     onProceed={handleProceed}
//                     pricingSolution={pricingSolution}
//                     totalPassengers={totalPassengers}
//                     reservationFlight={reservationFlight}
//                     multiCityData={searchParams?.multiCity}
//                     isPricingLoaded={isPricingLoaded}
//                     selectedFare={selectedFare}
//                     originAirport={originAirport}
//                     destinationAirport={destinationAirport}
//                     isInternationalTrip={isInternationalTrip}
//                   />
//                 ) : (
//                   <FlightCardList
//                     flightsData={filteredFlights}
//                     selectedFlight={
//                       isMultiCity
//                         ? selectedMultiCity
//                         : {
//                             outbound: selectedOutbound,
//                             inbound: selectedInbound,
//                           }
//                     }
//                     previewFlight={previewFlight}
//                     searchParams={searchParams}
//                     onSelect={handleFlightSelection}
//                     onPreviewPricing={handlePreviewPricing}
//                     isSidebarOpen={isSidebarOpen}
//                     setIsSidebarOpen={setIsSidebarOpen}
//                     tripType={searchData?.searchParams?.tripType}
//                     onProceed={handleProceed}
//                     pricingSolution={pricingSolution}
//                     totalPassengers={totalPassengers}
//                     reservationFlight={reservationFlight}
//                     multiCityData={searchParams?.multiCity}
//                     isPricingLoaded={isPricingLoaded}
//                     selectedFare={selectedFare}
//                     originAirport={originAirport}
//                     destinationAirport={destinationAirport}
//                     multiCitySegments={multiCitySegments}
//                     traceId={traceId}
//                     isInternationalTrip={isInternationalTrip}
//                     setPreviewFlight={setPreviewFlight}
//                     setSelectedOutbound={setSelectedOutbound}
//                     setSelectedInbound={setSelectedInbound}
//                     setSelectedMultiCity={setSelectedMultiCity}
//                   />
//                 )}
//               </div>
//             </div>
//           ) : null)}
//       </div>
//     </>
//   )
// }
//       {/* Hero Section with Search Box */}
//       <div className="w-full py-6 bg-white">
//         <div className="mx-auto px-8">
//           {/* Replace the old form with SearchBox component */}
//           <SearchBox
//             searchParams={searchParams}
//             setSearchParams={setSearchParams}
//             tripType={searchData?.searchParams?.tripType}
//             setTripType={setTripType}
//             handleSearch={handleSearch}
//             loading={loading}
//           />
//         </div>
//       </div>

//       {/* Flight Results */}
//       <div className="container mx-auto px-4 py-8">
//         {error && (
//           <div
//             className="bg-red-50 text-red-700 p-4 rounded-lg mb-8 max-w-5xl mx-auto border border-red-200 flex items-center"
//             data-aos="fade-up"
//           >
//             <svg className="h-5 w-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//               />
//             </svg>
//             <span>{error}</span>
//           </div>
//         )}

//         {loading && (
//           <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
//             <div
//               className="lg:w-1/4 bg-white rounded-xl shadow-md p-6 sticky top-6 animate-pulse"
//               data-aos="fade-right"
//             >
//               <div className="h-6 w-32 bg-gray-200 rounded mb-4"></div>
//               <div className="space-y-4">
//                 <div className="h-4 w-24 bg-gray-200 rounded"></div>
//                 <div className="h-10 w-full bg-gray-200 rounded"></div>
//                 <div className="h-10 w-full bg-gray-200 rounded"></div>
//                 <div className="h-4 w-24 bg-gray-200 rounded"></div>
//                 <div className="h-10 w-full bg-gray-200 rounded"></div>
//                 <div className="h-4 w-24 bg-gray-200 rounded"></div>
//                 <div className="h-4 w-20 bg-gray-200 rounded"></div>
//                 <div className="h-4 w-20 bg-gray-200 rounded"></div>
//               </div>
//             </div>
//             <div className="lg:w-3/4">
//               <div className="h-6 w-32 bg-gray-200 rounded mb-6"></div>
//               <div className="space-y-6">
//                 {Array(3)
//                   .fill()
//                   .map((_, index) => (
//                     <SkeletonFlightCard key={index} />
//                   ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {flights?.outbound?.length === 0 && !loading && !error && (
//           <div className="text-center py-12" data-aos="fade-up">
//             <svg className="h-16 w-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//             </svg>
//             <p className="text-gray-600 text-lg">Ready to soar? Search for flights above!</p>
//           </div>
//         )}

//        {(Array.isArray(flights) && flights.length > 0) || Object.keys(flightsData || {}).length > 0 ? (
//           <div className="max-w-8xl mx-auto">
//             {/* Mobile Filter Toggle */}
//             <div className="lg:hidden mb-6" data-aos="fade-up">
//               <button
//                 onClick={() => setIsFilterOpen(!isFilterOpen)}
//                 className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center shadow-md"
//               >
//                 <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth="2"
//                     d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
//                   />
//                 </svg>
//                 {isFilterOpen ? "Hide Filters" : "Show Filters"}
//               </button>
//             </div>

//             <div className="flex flex-col lg:flex-row gap-6">

//               {(tripType === "round-trip" ||
//                tripType === "multi-city") &&
//                 isInternationalTrip ? (
//                    <FlightFilterSidebarCombined                  
//                     flights={flightsData}
//                     loading={loading}
//                     onSelectFlight={handleSelectFlights}
//                     isOpen={isFilterOpen}
//                     tripType={tripType}
//                   />               
//                 ) : (
//                   <FlightFilterSidebar
//                     flights={flightsData}
//                     loading={loading}
//                     onSelectFlight={handleSelectFlight}
//                     isOpen={isFilterOpen}
//                     tripType={tripType}
//                   />  
//                 )}

//               {(tripType === "round-trip" ||
//                tripType === "multi-city") &&
//                 isInternationalTrip ? (
//                 <FlightCardListCombined
//                   flightsData={flights}
//                   selectedFlight={
//                     isMultiCity
//                       ? selectedMultiCity
//                       : {
//                           outbound: selectedOutbound,
//                           inbound: selectedInbound,
//                         }
//                   }
//                   previewFlight={previewFlight}
//                   searchParams={searchParams}
//                   onSelect={handleFlightSelection}
//                   onPreviewPricing={handlePreviewPricing}
//                   isSidebarOpen={isSidebarOpen}
//                   setIsSidebarOpen={setIsSidebarOpen}
//                   tripType={searchData?.searchParams?.tripType}
//                   onProceed={handleProceed}
//                   pricingSolution={pricingSolution}
//                   totalPassengers={totalPassengers}
//                   reservationFlight={reservationFlight}
//                   multiCityData={searchParams?.multiCity}
//                   isPricingLoaded={isPricingLoaded}
//                   selectedFare={selectedFare}
//                   onFareSelection={handleFareSelection}
//                   originAirport={originAirport}
//                   destinationAirport={destinationAirport}
//                   isInternationalTrip={isInternationalTrip}
//                 />
//               ) : (
//                 <FlightCardList
//                   flightsData={filteredFlights}
//                   selectedFlight={
//                     isMultiCity
//                       ? selectedMultiCity
//                       : {
//                           outbound: selectedOutbound,
//                           inbound: selectedInbound,
//                         }
//                   }
//                   previewFlight={previewFlight}
//                   searchParams={searchParams}
//                   onSelect={handleFlightSelection}
//                   onPreviewPricing={handlePreviewPricing}
//                   isSidebarOpen={isSidebarOpen}
//                   setIsSidebarOpen={setIsSidebarOpen}
//                   tripType={searchData?.searchParams?.tripType}
//                   onProceed={handleProceed}
//                   pricingSolution={pricingSolution}
//                   totalPassengers={totalPassengers}
//                   reservationFlight={reservationFlight}
//                   multiCityData={searchParams?.multiCity}
//                   isPricingLoaded={isPricingLoaded}
//                   selectedFare={selectedFare}
//                   onFareSelection={handleFareSelection}
//                   originAirport={originAirport}
//                   destinationAirport={destinationAirport}
//                   multiCitySegments={multiCitySegments}
//                   traceId={traceId}
//                   isInternationalTrip={isInternationalTrip}
//                 />
//               )}
//             </div>
//           </div>
//         ) : null}   
//       </div>
//     </>    
//   )
// }

// export default FlightFilterationFormSearch
  // setMultiCitySegments(groupKeys.length)   
  //       const flightGroups = {}
  //       flights?.multiCity.forEach((flight) => {
  //         const group = flight.segmentDetails[0]?.Group
  //         const uniqueKey = generateUniqueKey()
  //         flight.uniqueKey = uniqueKey
  //         if (group !== undefined) {
  //           if (!flightGroups[group]) {
  //             flightGroups[group] = []
  //           }
  //           flightGroups[group].push({ flightDetails: flight })
  //         }
  //       })   
  //       const groupKeys = Object.keys(flightGroups).sort()
  //       groupKeys.forEach((groupKey) => {
  //         processedFlightGroups[groupKey] = flightGroups[groupKey].length
  //           ? getFlightsData(flightGroups[groupKey])
  //           : { nonstop: [{ flights: [] }], oneStop: [{ flights: [] }], twoStops: [{ flights: [] }] }
  //       })
  //       // For multi-city, create a group-based structure
  //       Object.keys(flightGroups).forEach((groupKey) => {
  //         flightsData[`group${groupKey}`] = flightGroups[groupKey]
  //       })
  
  
  // {tripType === "round-trip" && searchData?.searchParams?.isInternationalTrip ? 
  //               (
  //                 <FlightCardListCombined
  //                   flightsData={flights}
  //                   selectedFlight={
  //                     isMultiCity
  //                       ? selectedMultiCity
  //                       : {
  //                           outbound: selectedOutbound,
  //                           inbound: selectedInbound,
  //                         }
  //                   }
  //                   previewFlight={previewFlight}
  //                   searchParams={searchParams}
  //                   onSelect={handleFlightSelection}
  //                   onPreviewPricing={handlePreviewPricing}
  //                   isSidebarOpen={isSidebarOpen}
  //                   setIsSidebarOpen={setIsSidebarOpen}
  //                   tripType={
  //                     isMultiCity
  //                       ? "multi-city"
  //                       : tripType === "round-trip"
  //                       ? "round-trip"
  //                       : "one-way"
  //                   }
  //                   onProceed={handleProceed}
  //                   pricingSolution={pricingSolution}
  //                   totalPassengers={totalPassengers}
  //                   reservationFlight={reservationFlight}
  //                   multiCityData={searchParams?.multiCity}
  //                   isPricingLoaded={isPricingLoaded}
  //                   selectedFare={selectedFare}
  //                   onFareSelection={handleFareSelection}
  //                   originAirport={originAirport}
  //                   destinationAirport={destinationAirport}
  //                   isInternationalTrip={true}
  //                 />
  //               ) : (
  //                 <FlightCardList
  //                   flightsData={flightsData}
  //                   selectedFlight={
  //                     isMultiCity
  //                       ? selectedMultiCity
  //                       : {
  //                           outbound: selectedOutbound,
  //                           inbound: selectedInbound,
  //                         }
  //                   }
  //                   previewFlight={previewFlight}
  //                   searchParams={searchParams}
  //                   onSelect={handleFlightSelection}
  //                   onPreviewPricing={handlePreviewPricing}
  //                   isSidebarOpen={isSidebarOpen}
  //                   setIsSidebarOpen={setIsSidebarOpen}
  //                   tripType={
  //                     isMultiCity
  //                       ? "multi-city"
  //                       : tripType === "round-trip"
  //                       ? "round-trip"
  //                       : "one-way"
  //                   }
  //                   onProceed={handleProceed}
  //                   pricingSolution={pricingSolution}
  //                   totalPassengers={totalPassengers}
  //                   reservationFlight={reservationFlight}
  //                   multiCityData={searchParams?.multiCity}
  //                   isPricingLoaded={isPricingLoaded}
  //                   selectedFare={selectedFare}
  //                   onFareSelection={handleFareSelection}
  //                   originAirport={originAirport}
  //                   destinationAirport={destinationAirport}
  //                 />
  //               )} */}

    // Handle fare selection - New function for two-step process
  // const handleFareSelection = (fareSelection) => {
  //   setSelectedFare(fareSelection)
  //   setIsSidebarOpen(false)
  //   toast.success("Fare selected! You can now continue to booking.")
  // }

   // const handleSearch = async (e) => {
  //   e.preventDefault()
  //   setLoading(true)
  //   setError(null)
  //   setFlights([])
  //   setPricingSolution({})
  //   setSelectedOutbound(null)
  //   setSelectedInbound(null)
  //   setSelectedMultiCity({})
  //   setCurrentPage(1)
  //   setIsPricingLoaded(false)
  //   setSelectedFare(null)
  //   setProceedClicked(false)

  //   // Ensure we're using airport codes for origin and destination
  //   const originCode = extractAirportCode(searchParams.origin) || searchParams.origin
  //   const destinationCode = extractAirportCode(searchParams.destination) || searchParams.destination

  //   // Get full airport details from airports data
  //   const originAirport = searchAirports(originCode).find(airport => airport.code === originCode) || { code: originCode }
  //   const destinationAirport = searchAirports(destinationCode).find(airport => airport.code === destinationCode) || { code: destinationCode }

  //   // For multi-city, get airport details for each segment
  //   const multiCityWithDetails = searchParams.multiCity.map(segment => ({
  //     ...segment,
  //     originAirport: searchAirports(segment.origin).find(airport => airport.code === extractAirportCode(segment.origin)) || { code: extractAirportCode(segment.origin) },
  //     destinationAirport: searchAirports(segment.destination).find(airport => airport.code === extractAirportCode(segment.destination)) || { code: extractAirportCode(segment.destination) }
  //   }))

  //   setOriginAirport(originAirport);
  //   setDestinationAirport(destinationAirport);

  //   // Update search params with extracted codes and full airport details
  //   const updatedSearchParams = {
  //     ...searchParams,
  //     origin: originCode,
  //     destination: destinationCode,
  //     originAirport,
  //     destinationAirport,
  //     ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
  //   }

  //   try {
  //     const payload = {
  //       ...updatedSearchParams,
  //       tripType,
  //       ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
  //     }
  //     console.log("Payload:", payload)
  //     const searchResponse = await searchFlights(payload)

  //     console.log("Search Response:", searchResponse)
  //     const tripData = searchResponse.data.trip || []
  //     const pricingOptions = searchResponse.data.pricingOptions || []
  //     const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`
  //     console.log("Trace ID:", traceId)
  //     setTraceId(traceId)
  //     setFlights(pricingOptions)

  //     // Update searchData to include airport details
  //     const searchData = {
  //       searchParams: payload,
  //       pricingData: pricingOptions,
  //       traceId: traceId,
  //     }
  //     // Update sessionStorage with new searchData
  //     sessionStorage.setItem("flightSearchData", JSON.stringify(searchData))
  //   } catch (err) {
  //     console.error("Search Error:", err.response?.data?.error || "Failed to fetch flights")
  //     setError(err.response?.data?.error || "Failed to fetch flights")
  //     toast.error(err.response?.data?.error || "Failed to fetch flights")
  //   } finally {
  //     setLoading(false)
  //   }
  // }    

  // Process flight data based on groups