"use client"
import React from "react"
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import FareSidebar from "./FareSidebar"
import { getEquipments } from "../../api/api"
import {
  Plane,
  Clock,
  MapPin,
  Users,
  CreditCard,
  CheckCircle,
  XCircle,
  Eye,
  ArrowRight,
  Luggage,
  Calendar,
  Building,
  Info,
  Loader2,
  X,
  ChevronUp,
  ChevronDown,
  CircleArrowRight,
  CircleArrowUp,
  BadgeCheck,
  CheckCheck,
  Zap
} from "lucide-react"
import notfoundImage from "../../assets/flightnotfound/flightNotFounds.png"

const FlightCardList = ({
  flightsData,
  selectedFlight,
  previewFlight,
  searchParams,
  onSelect,
  tripType,
  onProceed,
  isSidebarOpen,
  setIsSidebarOpen,
  pricingSolution,
  totalPassengers,
  reservationFlight,
  onPreviewPricing,
  multiCityData,
  multiCitySegments,
  isPricingLoaded,
  originAirport,
  destinationAirport,
  traceId,
  isInternationalTrip,
  setPreviewFlight,
  setSelectedOutbound,
  setSelectedInbound,
  setSelectedMultiCity,
  onFareSelection,
}) => {
  const navigate = useNavigate()
  const [bookingClass, setBookingClass] = useState("Economy")
  const [activeTab, setActiveTab] = useState("0")
  const [proceedClicked, setProceedClicked] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedFareTitles, setSelectedFareTitles] = useState({})
  const [proceedCalled, setProceedCalled] = useState(false)
  const [expandedFlights, setExpandedFlights] = useState({})
  const [selectedFare, setSelectedFare] = useState(null)
  const [fareNameOutbound, setFareNameOutbound] = useState()
  const [fareNameInbound, setFareNameInbound] = useState()
  const [fareNamesByGroup, setFareNamesByGroup] = useState({})
  const [farePricingOutbound, setFarePricingOutbound] = useState()
  const [farePricingInbound, setFarePricingInbound] = useState()
  const [farePricingsByGroup, setFarePricingsByGroup] = useState({})
  const [activeTabs, setActiveTabs] = React.useState("flight-details")
  const [loadingPricing, setLoadingPricing] = useState(false)
  const [globalLoading, setGlobalLoading] = useState(false)
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const [equipmentDataMap, setEquipmentDataMap] = useState({})
  const [failedEquipmentCodes, setFailedEquipmentCodes] = useState(new Set());
  const [loadingStates, setLoadingStates] = useState({})

  const sortGroupKeys = (keys) => {
    return keys.sort((a, b) => {
      const numA = parseInt(a.replace("group", ""), 10);
      const numB = parseInt(b.replace("group", ""), 10);
      return numA - numB;
    });
  };

  useEffect(() => {
    if (searchParams?.bookingClass) {
      setBookingClass(searchParams.bookingClass);
    }

    const keys = Object.keys(selectedFlight).filter((key) => key.startsWith("group"));
    const sortedKeys = sortGroupKeys(keys);

    // console.log("Sorted Group Keys:", sortedKeys);
    // You can use sortedKeys for further processing/rendering
  }, [searchParams?.bookingClass, selectedFlight]);

  useEffect(() => {
    if (tripType === "multi-city" && multiCitySegments > 0) {
      setActiveTab("group0")
    }
  }, [tripType, multiCitySegments, searchParams])

  useEffect(() => {
    if (tripType === "multi-city" && flightsData && Object.keys(flightsData).length > 0) {
      const firstGroupKey = Object.keys(flightsData).find((key) => key.startsWith("group"))
      if (firstGroupKey) {
        setActiveTab(firstGroupKey)
      }
    }
  }, [flightsData, tripType])

  const getFlattenedFlights = (data) => {
    if (!data) return []
    return [...(data.nonstop || []), ...(data.oneStop || []), ...(data.twoStops || [])]
  }

  const getFlightsByTripType = () => {
    if (tripType === "multi-city") {
      const activeTabFlights = getFlattenedFlights(flightsData[activeTab]) || []
      return {
        flights: activeTabFlights,
      }
    } else {
      return {
        outbound: {
          flights: getFlattenedFlights(flightsData?.outboundSolutions),
        },
        inbound: {
          flights: tripType === "round-trip" ? getFlattenedFlights(flightsData?.returnSolutions) : [],
        },
      }
    }
  }

  const flightsByTripType = getFlightsByTripType()

  const getAllFlights = () => {
    if (tripType === "multi-city") {
      const activeTabFlights = getFlattenedFlights(flightsData[activeTab])
      return {
        flights: activeTabFlights,
      }
    } else {
      return {
        outbound: {
          flights: flightsByTripType.outbound.flights,
        },
        inbound: {
          flights: flightsByTripType.inbound.flights,
        },
      }
    }
  }

  const allFlights = getAllFlights()

  const handleSelectFlight = (direction, flight) => {
    console.log(previewFlight)
    console.log(flight)
    onSelect({
      type: direction,
      flight: flight,
    })
    setPreviewFlight({})
    toast.success("Flight selected successfully!")
  }

  const handlePreviewPricing = (direction, flightDetails) => {
    setLoadingPricing(true)
    setGlobalLoading(true)

    onPreviewPricing({
      type: direction,
      flight: flightDetails,
    })

    setTimeout(() => {
      setLoadingPricing(false)
      setGlobalLoading(false)
      toast.success("Flight pricing loaded successfully!")
    }, 2000)
  }

  const handleSelectFare = (selection) => {
    console.log(selection)
    setSelectedFare(selection)
    if (!selection.isPreview) {
      gotoanotherpage(selection)
    }
    setIsSidebarOpen(false)
    if (!selection.isPreview) {
      toast.success("Fare selected! You can now continue to booking.")
    }
  }

  const handleSelectFaress = (selection) => {
    console.log(selection)
    const dynamicFareNames = {}
    const dynamicFarePricings = {}

    if (selection.selectedPricingSolutions[0].flight.flightDetails.segmentDetails[0].Group === "0") {
      setFareNameOutbound(selection.selectedPricingSolutions[0].fareName)
      setFarePricingOutbound(selection.selectedPricingSolutions[0].selectedPricing)
    } else if (selection.selectedPricingSolutions[0].flight.flightDetails.segmentDetails[0].Group === "1") {
      setFareNameInbound(selection.selectedPricingSolutions[0].fareName)
      setFarePricingInbound(selection.selectedPricingSolutions[0].selectedPricing)
    }

    if (selection.selectedPricingSolutions[1]) {
      setFareNameInbound(selection.selectedPricingSolutions[1].fareName)
      setFarePricingInbound(selection.selectedPricingSolutions[1].selectedPricing)
    }

    if (tripType === "multi-city") {
      selection.selectedPricingSolutions.forEach((solution, index) => {
        const idx = solution.flight.flightDetails.segmentDetails[0].Group
        dynamicFareNames[`group${idx}`] = solution.fareName
        dynamicFarePricings[`group${idx}`] = solution.selectedPricing
      })
      setFareNamesByGroup(dynamicFareNames)
      setFarePricingsByGroup(dynamicFarePricings)
    }

    setSelectedFare(selection)
    if (onFareSelection) {
      onFareSelection(selection)
    }

    if (selection && selection.outbound) {
      setSelectedFareTitles((prev) => ({
        ...prev,
        [selection.outbound.id]: selection.outbound.title,
      }))
    }

    if (selection && selection.return) {
      setSelectedFareTitles((prev) => ({
        ...prev,
        [selection.return.id]: selection.return.title,
      }))
    }
  }

  const gotoanotherpage = (selectedFare) => {
    const airItinerary = []
    const adults = totalPassengers?.adults || 1
    const children = totalPassengers?.children || 0
    const infants = totalPassengers?.infants || 0

    console.log(pricingSolution)
    const flightsPerSolutions = []

    if (pricingSolution && Array.isArray(pricingSolution)) {
      pricingSolution.forEach((p) => {
        const segments = p?.airItinerary?.["air:AirSegment"]
        flightsPerSolutions.push(segments)
        if (segments) {
          if (Array.isArray(segments)) {
            segments.forEach((seg) => airItinerary.push(seg))
          } else {
            airItinerary.push(segments)
          }
        }
      })
    }

    console.log(selectedFare)
    const data = {
      flightsPerSolutions,
      flights: reservationFlight,
      selectedPricingSolutions: selectedFare,
      airItinerary: airItinerary,
      traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
      adults: adults,
      children: children,
      infants: infants,
      tripType: tripType,
      originAirport: originAirport,
      destinationAirport: destinationAirport,
      isInternational: isInternationalTrip,
      searchParams: searchParams,
    }

    console.log(data)
    navigate("/travelerDetails", { state: { data } })
  }

  const handleCloseFareSidebar = () => {
    setSelectedOutbound({})
    setSelectedInbound({})
    setSelectedMultiCity({})
    setIsSidebarOpen(false)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const calculateDuration = (departureTime, arrivalTime) => {
    const departure = new Date(departureTime)
    const arrival = new Date(arrivalTime)
    const durationMs = arrival - departure
    const hours = Math.floor(durationMs / (1000 * 60 * 60))
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  const formatDistance = (distance) => {
    if (!distance) return "N/A"
    return `${distance} km`
  }

  const stripCurrency = (priceString) => {
    if (!priceString) return 0
    return Number.parseFloat(priceString.replace(/[^\d.]/g, ""))
  }

  const getAirlineLogo = (carrier) => {
    return `https://pics.avs.io/al_square/120/120/${carrier}.png`
  }

  if (
    (!flightsData.outboundSolutions || flightsData.outboundSolutions.length === 0) &&
    (!flightsData.group0 || flightsData.group0.length === 0)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
                <div className="text-center max-w-3xl mx-auto">
                  <div className="w-full h-full mx-auto mb-6 ml-6">
                    <img
                      src={notfoundImage}
                      alt="No flights available"
                      className="w-full h-full object-contain animate-fadeIn"
                    />
                  </div>
                  {/* <h3 className="text-2xl font-semibold text-slate-900 mb-3">No Flights Available</h3>
                  <p className="text-lg text-slate-600">
                    We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
                  </p> */}
                </div>
              </div>
    )
  }

  const handleBookNow = () => {
    if (onProceed && !proceedCalled) {
      onProceed()
      setProceedCalled(true)
    }
    setSidebarOpen(true)
  }

  const getColorScheme = (bookingClass) => {
    return {
      primary: "slate",
      accentColor: "text-slate-700",
      accentBg: "bg-slate-600",
      accentBorder: "border-slate-200",
      accentHover: "hover:bg-slate-50",
      accentGradient: "from-slate-600 to-slate-700",
      baseStyle: "bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200",
      headerStyle: "bg-slate-50 border-b border-slate-200",
    }
  }

  const getCardStyle = (bookingClass) => {
    const colorScheme = getColorScheme(bookingClass)
    return {
      baseStyle: colorScheme.baseStyle,
      headerStyle: colorScheme.headerStyle,
    }
  }

  const hasValidGroups = (flight) => {
    if (!flight || typeof flight !== "object") return false
    return Object.keys(flight).some((key) => key.startsWith("group") && flight[key]?.flightDetails)
  }

  const getEquipment = async (equipmentCode) => {
    try {
      const response = await getEquipments(equipmentCode)
      return response
    } catch (error) {
      console.error("Error fetching equipment:", error.message)
      return null
    }
  }

  function getTimeAndDateParts(isoString) {
    const [datePart, timePartWithOffset] = isoString.split("T")
    const [year, month, day] = datePart.split("-")
    const [hour, minute] = timePartWithOffset.split(":")

    const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    const formattedMonth = monthNames[Number.parseInt(month) - 1]

    return {
      time: `${hour}:${minute}`,
      date: `${day} ${formattedMonth} ${year}`,
    }
  }
  
  const renderFlightCard = (pricing, index, direction) => {
    if (!pricing) {
      return null
    }

    const pricingInfo = Array.isArray(pricing?.["air:AirPricingInfo"]) ? pricing?.["air:AirPricingInfo"] : [pricing?.["air:AirPricingInfo"]]
    const flightOption = Array.isArray(pricingInfo[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]) ?  pricingInfo[0]?.["air:FlightOptionsList"]?.["air:FlightOption"] : [ pricingInfo[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]]
    const airOption = Array.isArray(flightOption[0]?.["air:Option"]) ? flightOption[0]?.["air:Option"] : [flightOption[0]?.["air:Option"]]
    const bookingInfo = Array.isArray(airOption[0]?.["air:BookingInfo"]) ? airOption[0]?.["air:BookingInfo"] : [airOption[0]?.["air:BookingInfo"]]

    let tripKey = 0
    bookingInfo.forEach((info) => {
      tripKey = tripKey + info?.segmentDetails.Key
    })

    // console.log(flightOption)

    const flightId = `${direction}-${bookingInfo[0]?.segmentDetails.Key}-${index}`
    const isExpanded = expandedFlights[flightId] || false
    const { baseStyle, headerStyle } = getCardStyle(bookingClass)

    // console.log(bookingInfo)

    // console.log(bookingInfo.length - 1)

    const departureTime = bookingInfo[0]?.segmentDetails?.DepartureTime
    const arrivalTime = bookingInfo[bookingInfo.length - 1].segmentDetails?.ArrivalTime
    const duration = calculateDuration(departureTime, arrivalTime)

    const isSelected = (() => {
      if (tripType === "multi-city") {
        return selectedFlight && selectedFlight[direction] && selectedFlight[direction].flightDetails === pricing
      } else {
        return (
          selectedFlight &&
          ((direction === "outbound" && selectedFlight.outbound?.flightDetails === pricing) ||
            (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
        )
      }
    })()

    const TotalPrice = stripCurrency(pricing.TotalPrice)
    const BasePrice = stripCurrency(pricing.ApproximateBasePrice)
    const taxes = stripCurrency(pricing.Taxes)

    const getDisplayedFareName = () => {
      return bookingClass
    }

    const getDisplayedFarePricing = () => {
      return TotalPrice.toLocaleString()
    }

    const handleCardClick = async (e) => {
      // if (e.target.closest("button") || e.target.closest(".price-container")) {
      //   return
      // }
      if (isSelected) {
        handleSelectFlight(direction, null)
      } else {
        handleSelectFlight(direction, { flightDetails: pricing })
      }

      // Fetch equipment data only for missing codes
      const equipmentCodes = bookingInfo
        .map((booking) => booking?.segmentDetails?.Equipment)
        .filter((code) => code && !equipmentDataMap[code] && !pendingEquipmentRequests.has(code));

      if (equipmentCodes.length > 0) {
        await Promise.all(equipmentCodes.map((code) => fetchMissingEquipment(code)));
      }
    }

    const pendingEquipmentRequests = new Map();

    // const fetchMissingEquipment = async (equipmentCode) => {
    //   if (!equipmentCode || equipmentDataMap[equipmentCode] || pendingEquipmentRequests.has(equipmentCode)) {
    //     return;
    //   }

    //   pendingEquipmentRequests.set(equipmentCode, true);
    //   try {
    //     const data = await getEquipment(equipmentCode);
    //     setEquipmentDataMap((prev) => ({ ...prev, [equipmentCode]: data }));
    //   } catch (error) {
    //     console.error(`Error fetching equipment for code ${equipmentCode}:`, error);
    //   } finally {
    //     pendingEquipmentRequests.delete(equipmentCode);
    //   }
    // };
    const fetchMissingEquipment = async (equipmentCode) => {
      if (
        !equipmentCode ||
        equipmentDataMap[equipmentCode] ||
        failedEquipmentCodes.has(equipmentCode) ||
        pendingEquipmentRequests.has(equipmentCode)
      ) {
        return;
      }
      pendingEquipmentRequests.set(equipmentCode, true);
      try {
        const data = await getEquipment(equipmentCode);

        if (data) {
          setEquipmentDataMap((prev) => ({ ...prev, [equipmentCode]: data }));
        } else {
          setFailedEquipmentCodes((prev) => new Set(prev).add(equipmentCode));
        }
      } catch (error) {
        console.error(`Error fetching equipment for code ${equipmentCode}:`, error);
        setFailedEquipmentCodes((prev) => new Set(prev).add(equipmentCode));
      } finally {
        pendingEquipmentRequests.delete(equipmentCode);
      }
    };
 
    // Trigger equipment fetch when details are open
    if (isSelected) {
      bookingInfo.forEach((booking) => {
        const code = booking?.segmentDetails?.Equipment;
        if (code && !equipmentDataMap[code] && !pendingEquipmentRequests.has(code)) {
          fetchMissingEquipment(code);
        }
      });
    }

    const isLoading = loadingStates[airOption.Key]

    const handleToggleDetails = async () => {
     setExpandedFlights((prev) => ({
            ...prev,
        [flightId]: !isExpanded,
      }));
      // Fetch equipment data only for missing codes
      const equipmentCodes = bookingInfo
        .map((booking) => booking?.segmentDetails?.Equipment)
        .filter((code) => code && !equipmentDataMap[code] && !pendingEquipmentRequests.has(code));

      if (equipmentCodes.length > 0) {
        await Promise.all(equipmentCodes.map((code) => fetchMissingEquipment(code)));
      }
    };

    return (
      <div
        key={`${direction}-${tripKey}-${index}`}
        className={`relative ${baseStyle} ${isSelected ? "ring-2 ring-blue-500 shadow-md bg-blue-50" : ""} overflow-hidden`}       
      >

        <div  onClick={handleCardClick}>
        <div className="absolute top-0 right-0">
          <span className="bg-purple-100 text-purple-700 border border-purple-200 border-r border-l-none px-4 py-1 rounded-tr-lg rounded-tl-sm rounded-br-none rounded-bl-2xl text-sm font-medium">
             {bookingInfo[0]?.BookingCount} seats left
          </span>
        </div>

        {/* Header */}
        <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
          <div className="flex items-center space-x-3">
            <div className="h-15 w-15 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center">
              <img
                src={getAirlineLogo(bookingInfo[0]?.segmentDetails?.Carrier) || "/placeholder.svg"}
                alt={bookingInfo[0]?.segmentDetails?.Carrier}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <p className="text-sm font-semibold text-slate-900">
                  {bookingInfo[0]?.segmentDetails?.Carrier} {bookingInfo[0]?.segmentDetails?.FlightNumber}
                  {bookingInfo[1]?.segmentDetails && ` • ${bookingInfo[1]?.segmentDetails?.FlightNumber}`}
                </p>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    pricing?.["air:AirPricingInfo"][0]?.Refundable
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {pricing?.["air:AirPricingInfo"][0]?.Refundable ? "Refundable" : "Non-refundable"}
                </span>
              </div>
              <div className="flex items-center text-xs text-blue-600 mt-1">
                {/* <MapPin className="h-3 w-3 " /> */}             
                <span
                  className={`p-1 rounded-full text-sm font-medium`}
                 >
                  {bookingInfo.length > 1
                    ? <>  <div className="bg-amber-100 flex items-center px-2 rounded  text-xs text-amber-600">
                          {/* <MapPin className="h-3 w-3 " /> */}
                          <svg  xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor" >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                          </svg>
                          <span className={`p-1 rounded-full text-xs font-medium`}
                          >
                            {/* {stops} stop{stops > 1 ? "s" : ""} */}
                            {bookingInfo.length - 1} stop{bookingInfo.length > 2 ? "s" : ""}
                          </span>
                        </div></>
                    :  <>
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
                          <Zap className="w-3 h-3" />
                          <span>Direct</span>
                        </span>
                        </>}
                </span>              

                {/* <svg  xmlns="http://www.w3.org/2000/svg"
                  className="h-3 w-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor" >
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg> */}
                <span>•</span>
                <span
                  className={`p-1 rounded-full text-sm font-medium`}
                 >  {getDisplayedFareName()}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right mt-4 price-container">
            <p className="text-xl font-bold text-slate-900">₹{getDisplayedFarePricing()}</p>
            {/* <p className="text-xs text-blue-600 flex items-center justify-end">
              <CreditCard className="h-3 w-3 mr-1" />
              Total
              
            </p> */}
                  <div className="text-xs text-blue-500">Total for all passengers</div>

          </div>
        </div>

        {/* Flight Route */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            {/* Departure */}
            <div className="text-center">

               <div className="flex items-center justify-center">
                {/* <Clock className="h-5 w-5 text-orange-500 mr-1" /> */}
                <p className="text-lg font-bold text-gray-900">
                  {/* {new Date(bookingInfo[0].segmentDetails?.DepartureTime).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })} */}
                  {getTimeAndDateParts(bookingInfo[0].segmentDetails?.DepartureTime).time}
                </p>
              </div>

              <div className="flex items-center justify-center my-1">
                <MapPin className="h-5 w-5 text-blue-600 mr-1" />
                <p className="text-md font-medium text-slate-900">{bookingInfo[0]?.segmentDetails.Origin}</p>
              </div>
               
              <div className="text-center">
                <p className="text-sm text-slate-600 flex items-center justify-center">
                  {/* <Calendar className="h-3 w-3 text-slate-600" /> */}
                  <span className="px-2 py-1 text-gray-500 rounded-full text-sm font-medium">
                    {/* {formatDate(bookingInfo[0]?.segmentDetails?.DepartureTime)} */}
                    {getTimeAndDateParts(bookingInfo[0]?.segmentDetails?.DepartureTime).date}
                  </span>
                </p>
              </div>
            </div>

            {/* Flight Path */}
            <div className="flex-1 mx-4 relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-dashed border-slate-300"></div>
              </div>
              <div className="relative flex justify-center">
                <div className="bg-white px-2">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full flex items-center font-medium">
                    <Clock className="h-3 w-3 mr-1" />
                    {duration}
                  </span>
                </div>
              </div>
            </div>

            {/* Arrival */}
            <div className="text-center">
               <div className="flex items-center justify-center">
                {/* <Clock className="h-5 w-5 text-orange-500 mr-1" /> */}
                <p className="text-lg font-bold text-gray-900">
                  {/* {new Date(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).toLocaleTimeString(
                    "en-US",
                    {
                      hour: "2-digit",
                      minute: "2-digit",
                    },
                  )} */}
                  {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
                </p>
              </div>
              <div className="flex items-center justify-center my-1">
                <MapPin className="h-5 w-5 text-blue-600 mr-1" />
                <p className="text-md font-medium text-slate-900">
                  {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
                </p>
              </div>

              
               
               <div className="text-center">
                <p className="text-sm text-slate-600 flex items-center justify-center">
                  {/* <Calendar className="h-3 w-3 text-slate-600" /> */}
                  <span className="px-2 py-1 text-gray-500 rounded-full text-sm font-medium">
                    {/* {formatDate(bookingInfo[bookingInfo.length - 1]?.segmentDetails?.ArrivalTime)} */}
                     {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).date}
                  </span>
                </p>
              </div>
            </div>
          </div>
          {/* <div className="mt-3 text-center">
            <p className="text-xs text-slate-600 flex items-center justify-center">
              <Calendar className="h-3 w-3 text-slate-600" />
              <span className="px-2 py-1 text-black-700 rounded-full text-xs font-medium">
                {formatDate(bookingInfo[0]?.segmentDetails?.DepartureTime)}
              </span>
            </p>
          </div> */}
        </div>

        {/* Layovers */}
        {bookingInfo.length > 1 && (
          <div className="px-4 pb-2">
            {bookingInfo.slice(0, -1).map((leg, index) => {
              const nextLeg = bookingInfo[index + 1]
              const layoverDuration = calculateDuration(
                leg?.segmentDetails?.ArrivalTime,
                nextLeg?.segmentDetails?.DepartureTime,
              )
              return (
                <div
                  key={index}
                  className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-md p-2 mb-2"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <Clock className="h-4 w-4 text-amber-600" />
                    <p className="text-sm font-medium text-amber-800">Layover in {leg?.segmentDetails?.Destination}</p>
                  </div>
                  <p className="text-sm text-amber-700 text-center font-medium">{layoverDuration}</p>
                </div>
              )
            })}
          </div>
        )}
           {/* <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100 p-4">
           <button
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
            className="w-full flex items-center justify-center space-x-2 text-xs text-gray-600 hover:text-gray-800 transition-colors rounded hover:border-gray-300"
          >
            <Info className="w-3 h-3" />
            <span className="font-medium">{isSelected ? "Hide details" : "Show details"}</span>
            {isSelected ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
         </button> 

            <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (isSelected) {
                    handleSelectFlight(direction, null)
                  } else {
                    handleSelectFlight(direction, { flightDetails: pricing })
                  }
                }}
                className={`font-medium text-md px-3 py-1 rounded-md transition-colors flex items-center ${
                  isSelected
                    ? "bg-purple-600 text-white hover:from-green-700 hover:to-green-800"
                    : "bg-purple-500 text-white hover:from-slate-800 hover:to-slate-700"
                }`}
              >
                {isSelected ? (
                  <> Selected <BadgeCheck className="h-5 w-5 ml-1" />
                  </>
                ) : (
                  <>                   
                    Select <CheckCheck className="h-5 w-5 ml-1" />
                  </>
                )}
             </button>
        </div> */}


           <div className="flex mb-3 items-center justify-between w-full">
            {/* Left Spacer (optional for symmetry) */}
            <div className="w-1/3" />

            {/* Centered Button */}
            <div className="w-1/3 flex justify-center">
              <button
              onClick={(e) => {
                e.stopPropagation();               
              handleToggleDetails()}}

//  setExpandedFlights((prev) => ({
//                   ...prev,
//                   [flightId]: !isExpanded,
//                 }));
              className="w-full flex items-center justify-center space-x-2 text-xs text-gray-600 hover:text-gray-800 transition-colors rounded hover:border-gray-300"
            >
              <Info className="w-3 h-3" />
              <span className="font-medium">{isExpanded ? "Hide details" : "Show details"}</span>
              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            </div>

            {/* Book Now Button on the right */}
            <div className="w-1/3 flex justify-end mr-4">
              {tripType === "one-way" ?       
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handlePreviewPricing(direction, { flightDetails: pricing })
                  }}
                  disabled={loadingPricing || globalLoading}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center space-x-1 ${
                    loadingPricing || globalLoading
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-purple-500 text-white hover:bg-purple-700"
                  }`}                 
                >
                  {loadingPricing || globalLoading ? (
                  <>
                    {/* <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                    Loading... */}
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                   <span className="text-sm">Book Now</span>
                  <CircleArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>              
                :
               <button
              onClick={(e) => {
                e.stopPropagation();
                if (isSelected) {
                  handleSelectFlight(direction, null);
                } else {
                  handleSelectFlight(direction, { flightDetails: pricing })
                }
              }}
              className={`font-medium text-md px-3 py-1 rounded-md transition-colors flex items-center ${
                isSelected
                  ? "bg-purple-600 text-white hover:from-green-700 hover:to-green-800"
                  : "bg-purple-500 text-white hover:from-slate-800 hover:to-slate-700"
              }`}
            >
              {isSelected ? (
                <>
                  Selected <BadgeCheck className="h-5 w-5 ml-1" />
                </>
              ) : (
                <>
                  Select <CheckCheck className="h-5 w-5 ml-1" />
                </>
              )}
            </button>}                         
            </div>
          </div>
        </div>
{/* 
        {/* Actions 
        <div className="px-4 pb-4">
          <div className="flex justify-between items-center">
            {/* <span className="text-xs font-medium py-1 px-3 rounded-full bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 flex items-center">
              {/* <Building className="h-3 w-3 mr-1" /> 
              {getDisplayedFareName()}
            </span> 
            <div className="flex space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handlePreviewPricing(direction, { flightDetails: pricing })
                }}
                disabled={loadingPricing || globalLoading}
                className={`text-sm font-medium px-3 py-1 rounded-md transition-colors flex items-center ${
                  loadingPricing || globalLoading
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 border border-slate-200 hover:from-slate-200 hover:to-slate-300"
                }`}
              >
                {loadingPricing || globalLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-1" />
                    View Pricing
                  </>
                )}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (isSelected) {
                    handleSelectFlight(direction, null)
                  } else {
                    handleSelectFlight(direction, { flightDetails: pricing })
                  }
                }}
                className={`text-sm font-medium px-3 py-1 rounded-md transition-colors flex items-center ${
                  isSelected
                    ? "bg-purple-600 text-white hover:from-green-700 hover:to-green-800"
                    : "bg-purple-500 text-white hover:from-slate-800 hover:to-slate-700"
                }`}
              >
                {isSelected ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Selected
                  </>
                ) : (
                  <>
                    <Plane className="h-4 w-4 mr-1" />
                    Select
                  </>
                )}
              </button>
            </div>
          </div>
        </div> */}

        {/* Expanded Details */}
        {isExpanded && (
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-t border-slate-200 p-4">
            <div className="flex border-b border-slate-200 mb-4">
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTabs === "flight-details"
                    ? "border-b-2 border-blue-500 text-blue-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setActiveTabs("flight-details")}
              >
                Flight Details
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTabs === "baggage-details"
                    ? "border-b-2 border-blue-500 text-blue-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setActiveTabs("baggage-details")}
              >
                Baggage Details
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTabs === "passenger-details"
                    ? "border-b-2 border-blue-500 text-blue-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setActiveTabs("passenger-details")}
              >
                Passenger Details
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTabs === "cancellation-details"
                    ? "border-b-2 border-blue-500 text-blue-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setActiveTabs("cancellation-details")}
              >
                Policies
              </button>
            </div>

            {activeTabs === "flight-details" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center">
                  <Info className="h-4 w-4 mr-2 text-blue-600" />
                  Flight Details
                </h3>
                {bookingInfo.map((leg, legIndex) => {
                  const airbusData = equipmentDataMap[leg?.segmentDetails?.Equipment];
                  return (
                  <div key={leg.segmentDetails.Key} className="bg-white rounded-lg p-3 border border-slate-200">
                    <div className="flex items-start space-x-3">
                      <div className="h-6 w-6 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-medium text-white">{legIndex + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium text-slate-900 text-sm flex items-center">
                              <Plane className="h-4 w-4 mr-1 text-blue-600" />
                              {leg.segmentDetails.Origin} → {leg.segmentDetails.Destination}
                            </p>
                            <p className="text-xs text-slate-600 mt-1">
                              {leg.segmentDetails.Carrier} {leg.segmentDetails.FlightNumber} •{" "}
                              {leg.segmentDetails.Equipment || "N/A"}
                            </p>
                          </div>
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded flex items-center font-medium">
                            <Clock className="h-3 w-3 mr-1" />
                            {calculateDuration(leg.segmentDetails.DepartureTime, leg.segmentDetails.ArrivalTime)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-2 rounded border border-blue-200">
                            <p className="text-xs text-blue-700 flex items-center">
                              <ArrowRight className="h-3 w-3 mr-1 rotate-[-45deg]" />
                              Departure
                            </p>
                            <p className="text-sm font-medium text-blue-800">
                              {new Date(leg.segmentDetails.DepartureTime).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                            <p className="text-sm font-medium text-blue-800"> {formatDate(leg.segmentDetails.DepartureTime)}</p>
                          </div>
                          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-2 rounded border border-blue-200">
                            <p className="text-xs text-blue-700 flex items-center">
                              <ArrowRight className="h-3 w-3 mr-1 rotate-[135deg]" />
                              Arrival
                            </p>
                            <p className="text-sm font-medium text-blue-800">
                              {new Date(leg.segmentDetails.ArrivalTime).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                             <p className="text-sm font-medium text-blue-800"> {formatDate(leg.segmentDetails.ArrivalTime)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {legIndex < bookingInfo.length - 1 && (
                      <div className="mt-3 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded p-2">
                        <div className="flex items-center justify-center space-x-2">
                          <Clock className="h-4 w-4 text-amber-600" />
                          <p className="text-sm font-medium text-amber-800">
                            Layover in {leg?.segmentDetails?.Destination}
                          </p>
                        </div>
                        <p className="text-sm text-amber-700 text-center">
                          {calculateDuration(
                            leg?.segmentDetails?.ArrivalTime,
                            bookingInfo[legIndex + 1]?.segmentDetails?.DepartureTime,
                          )}
                        </p>
                      </div>
                    )}
                     {airbusData && (
                      <div className="flex items-center justify-center space-x-2 text-emerald-600 rounded p-2 mb-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-plane-takeoff"
                        >
                          <path d="M2 22h20" />
                          <path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z" />
                        </svg>
                        <span className="ml-1 text-sm">{airbusData?.fullData?.[0]?.description}</span>
                      </div>
                    )}
                  </div>
                )})}
                {TotalPrice && (
                  <div className="bg-white rounded-lg p-3 border border-slate-200">
                    <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center">
                      <CreditCard className="h-4 w-4 mr-2 text-blue-600" />
                      Price Breakdown
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Base Fare</span>
                        <span className="font-medium text-gray-700">₹{BasePrice.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Taxes & Fees</span>
                        <span className="font-medium text-gray-700">₹{taxes.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm font-semibold pt-2 border-t border-slate-200">
                        <span className="text-slate-900">Total</span>
                        <span className="text-blue-700">₹{TotalPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTabs === "baggage-details" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center">
                  <Luggage className="h-4 w-4 mr-2 text-purple-600" />
                  Baggage Details
                </h3>
                {pricing?.["air:AirPricingInfo"].map((info, infoIndex) => (
                  <div key={info.Key} className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                    <div className="bg-gradient-to-r from-purple-50 to-purple-100 px-4 py-2 border-b border-purple-200">
                      <p className="text-sm font-medium text-purple-900">
                        {info?.["air:PassengerType"]?.Code === "ADT"
                          ? "Adult"
                          : info?.["air:PassengerType"]?.Code === "CNN"
                            ? "Child"
                            : "Infant"}
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-gradient-to-r from-slate-50 to-slate-100">
                            <th className="px-4 py-2 text-xs font-medium text-slate-700 border-b border-slate-200">
                              Flight
                            </th>
                            <th className="px-4 py-2 text-xs font-medium text-slate-700 border-b border-slate-200">
                              Check-in Baggage
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {(Array.isArray(info?.["air:FlightOptionsList"]?.["air:FlightOption"])
                            ? info["air:FlightOptionsList"]["air:FlightOption"]
                            : [info["air:FlightOptionsList"]?.["air:FlightOption"]]
                          ).flatMap((flightOption) =>
                            (Array.isArray(flightOption?.["air:Option"])
                              ? flightOption["air:Option"]
                              : [flightOption?.["air:Option"]]
                            ).flatMap((option) =>
                              (Array.isArray(option?.["air:BookingInfo"])
                                ? option["air:BookingInfo"]
                                : [option?.["air:BookingInfo"]]
                              ).map((booking, bookingIndex) => (
                                <tr key={booking.SegmentRef} className="border-b border-slate-100">
                                  <td className="px-4 py-2 text-xs text-slate-700">
                                    {booking.segmentDetails?.Origin || "N/A"} →{" "}
                                    {booking.segmentDetails?.Destination || "N/A"}
                                    <br />
                                    <span className="inline-flex items-center justify-center text-xs font-medium bg-gradient-to-r from-blue-600 to-blue-700 rounded px-2 py-0.5 text-white mt-1">
                                      {booking.segmentDetails?.FlightNumber || "Flight #"}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2 text-xs">
                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                                      {booking.fareInfoDetails?.["air:BaggageAllowance"]?.["air:MaxWeight"]?.Value
                                        ? `${booking.fareInfoDetails["air:BaggageAllowance"]["air:MaxWeight"].Value} ${booking.fareInfoDetails["air:BaggageAllowance"]["air:MaxWeight"].Unit}`
                                        : "0 Kgs"}
                                    </span>
                                  </td>
                                </tr>
                              )),
                            ),
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTabs === "passenger-details" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center">
                  <Users className="h-4 w-4 mr-2 text-indigo-600" />
                  Passenger Details
                </h3>
                {pricing?.["air:AirPricingInfo"]
                  .slice()
                  .sort((a, b) => {
                    const order = { ADT: 1, CNN: 2, INF: 3 }
                    return order[a?.["air:PassengerType"]?.Code] - order[b?.["air:PassengerType"]?.Code]
                  })
                  .map((info, infoIndex) => (
                    <div key={info.Key} className="bg-white rounded-lg p-3 border border-slate-200">
                      <p className="text-sm font-medium text-slate-900 mb-2 flex items-center">
                        <span
                          className={`w-3 h-3 rounded-full mr-2 ${
                            info?.["air:PassengerType"]?.Code === "ADT"
                              ? "bg-blue-500"
                              : info?.["air:PassengerType"]?.Code === "CNN"
                                ? "bg-green-500"
                                : "bg-purple-500"
                          }`}
                        ></span>
                        {info?.["air:PassengerType"]?.Code === "ADT"
                          ? `Adult (${searchParams.adults || 1})`
                          : info?.["air:PassengerType"]?.Code === "CNN"
                            ? `Child (${searchParams.children || 0})`
                            : `Infant (${searchParams.infants || 0})`}
                      </p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Base Fare</span>
                          <span className="font-medium text-green-700">
                            ₹{stripCurrency(info.BasePrice).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Taxes & Fees</span>
                          <span className="font-medium text-orange-700">
                            ₹{stripCurrency(info.Taxes).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm font-semibold pt-2 border-t border-slate-200">
                          <span className="text-slate-900">Total</span>
                          <span className="text-blue-700">₹{stripCurrency(info.TotalPrice).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {activeTabs === "cancellation-details" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center">
                  <XCircle className="h-4 w-4 mr-2 text-red-600" />
                  Cancellation & Change Policies
                </h3>
                {pricing?.["air:AirPricingInfo"].map((info, infoIndex) => (
                  <div key={info.Key} className="bg-white rounded-lg p-3 border border-slate-200">
                    <p className="text-sm font-medium text-slate-900 mb-2 flex items-center">
                      <span
                        className={`w-3 h-3 rounded-full mr-2 ${
                          info?.["air:PassengerType"]?.Code === "ADT"
                            ? "bg-blue-500"
                            : info?.["air:PassengerType"]?.Code === "CNN"
                              ? "bg-green-500"
                              : "bg-purple-500"
                        }`}
                      ></span>
                      {info?.["air:PassengerType"]?.Code === "ADT"
                        ? `Adult (${searchParams.adults || 1})`
                        : info?.["air:PassengerType"]?.Code === "CNN"
                          ? `Child (${searchParams.children || 0})`
                          : `Infant (${searchParams.infants || 0})`}
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Cancellation Fee</span>
                        <span className="font-medium text-red-700">
                          {info?.["air:CancelPenalty"]?.["air:Amount"]
                            ? `₹${stripCurrency(info["air:CancelPenalty"]["air:Amount"]).toLocaleString()}`
                            : "Contact airline"}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Change Fee</span>
                        <span className="font-medium text-amber-700">
                          {info?.["air:ChangePenalty"]?.["air:Amount"]
                            ? `₹${stripCurrency(info["air:ChangePenalty"]["air:Amount"]).toLocaleString()}`
                            : "Contact airline"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* {TotalPrice && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleBookNow()
                  }}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-colors flex items-center justify-center shadow-lg"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Book Now
                </button>
              </div>
            )} */}
          </div>
        )}
      </div>
    )
  }

  const renderMultiCityTabs = () => {
    if (tripType !== "multi-city") return null

    const segmentKeys = Object.keys(flightsData)
      .filter((key) => key.startsWith("group"))
      .sort()

    return (
      <div className="mb-6 border-b border-slate-200">
        <div className="flex overflow-x-auto scrollbar-hide">
          {segmentKeys.map((segmentKey) => {
            const segmentIndex = segmentKey.replace("group", "")
            const segmentName =
              multiCityData && multiCityData[segmentIndex]
                ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
                : `Segment ${Number.parseInt(segmentIndex) + 1}`
            const isSelected = activeTab === segmentKey
            const isComplete = selectedFlight && selectedFlight[segmentKey]

            return (
              <button
                key={segmentKey}
                onClick={() => setActiveTab(segmentKey)}
                className={`px-4 py-3 whitespace-nowrap font-medium text-sm transition-all duration-200 relative ${
                  isSelected ? "text-blue-600 border-b-2 border-blue-500" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {segmentName}
                {isComplete && <span className="absolute top-2 right-1 h-2 w-2 bg-green-500 rounded-full"></span>}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // Enhanced sticky bottom flight summary
  const renderSelectedFlightsSummary = () => {

    // console.log(selectedFlight)
    const hasSelectedFlights = (() => {
      if (tripType === "multi-city") {
        return (
          selectedFlight && Object.keys(selectedFlight).some((key) => key.startsWith("group") && selectedFlight[key])
        )
      } else {
        return selectedFlight && selectedFlight.outbound || selectedFlight.inbound
      }
    })()
    // console.log(hasSelectedFlights)
    if(tripType === "multi-city"){
       if (!hasSelectedFlights || Object.keys(selectedFlight).length === 0) return null
    }else{
      if (!hasSelectedFlights || Object.keys(hasSelectedFlights).length === 0) return null
    }

    const getTotalPrice = () => {
      let totalPrice = 0
      if (tripType === "multi-city") {
        Object.keys(selectedFlight).forEach((key) => {
          if (key.startsWith("group") && selectedFlight[key]?.flightDetails) {
            totalPrice = stripCurrency(selectedFlight[key].flightDetails.TotalPrice || "0")
          }
        })
      } else {
        if (selectedFlight?.outbound?.flightDetails) {
          totalPrice += stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice || "0")
        }
        if (selectedFlight?.inbound?.flightDetails) {
          totalPrice += stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice || "0")
        }
      }
      return totalPrice
    }

    const getMultiCityTotalPrice = () => {
      let totalPrice = 0
      Object.keys(selectedFlight).forEach((key) => {
        if (key.startsWith("group") && selectedFlight[key]?.flightDetails?.["air:AirPricingInfo"]) {
          selectedFlight[key].flightDetails?.["air:AirPricingInfo"].forEach((pricing) => {
            totalPrice += stripCurrency(pricing.TotalPrice || "0")
          })
        }
      })
      return totalPrice.toFixed(2)
    }

    const getDisplayedFarePricing = (direction) => {
      if (direction === "outbound") {
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice)
        }
        const match = selectedFare.selectedPricingSolutions.find(
          (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
        )
        if (!match) {
          return stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice)
        }
        return farePricingOutbound || stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice)
      }
      if (direction === "inbound") {
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice || 0)
        }
        const match = selectedFare.selectedPricingSolutions.find(
          (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.inbound.flightDetails.uniqueKey,
        )
        if (!match) {
          return stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice || 0)
        }
        return farePricingInbound || stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice)
      }
      if (tripType === "multi-city") {
        return farePricingsByGroup[direction]
      }
    }

    let BookingInfos = null
    if (selectedFlight.outbound) {
      const BookingInfo =
        selectedFlight.outbound.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.[
          "air:FlightOption"
        ][0]?.["air:Option"][0]?.["air:BookingInfo"]
      BookingInfos = Array.isArray(BookingInfo) ? BookingInfo : [BookingInfo]
    }

    let BookingInfosIB = null
    if (selectedFlight.inbound) {
      const BookingInfoIB =
        selectedFlight.inbound.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.[
          "air:FlightOption"
        ][0]?.["air:Option"][0]?.["air:BookingInfo"]
      BookingInfosIB = Array.isArray(BookingInfoIB) ? BookingInfoIB : [BookingInfoIB]
    }

    return (
      <div className="fixed bottom-0 left-170 right-40 z-50 bg-gray-50 border border-slate-200 rounded-lg shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-2">
          {/* Main summary bar */}
          <div className="flex items-center justify-between mb-2">
            {/* Left side - Flight summary */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-sm p-1 font-semibold text-slate-900">Flights Selected</div>
                  <div className="text-xs  text-slate-600">
                    {tripType === "multi-city" ? (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-md text-xs font-medium">
                        Multi-City Journey
                      </span>
                    ) : (
                      <div className="flex items-center space-x-2">
                        {selectedFlight.outbound && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-medium">
                            Outbound
                          </span>
                        )}
                        {selectedFlight.inbound?.flightDetails && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-md text-xs font-medium">
                            Return
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Passenger count */}
              <div className="hidden md:flex items-center space-x-2 px-3 py-3 bg-slate-50 rounded-lg">
                <Users className="w-4 h-4 text-slate-600" />
                <span className="text-sm text-slate-700">
                  {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
                </span>
              </div>

              {/* Trip type */}
              <div className="hidden md:flex items-center space-x-2 px-3 py-3 bg-indigo-50 rounded-lg">
                <Plane className="w-4 h-4 text-indigo-600" />
                <span className="text-sm text-indigo-700 font-medium">
                  {tripType === "round-trip" ? "Round Trip" : tripType === "multi-city" ? "Multi-City" : "One Way"}
                </span>
              </div>
            </div>

            {/* Right side - Price and actions */}
            <div className="flex items-center space-x-4">
              {/* Price display */}
              <div className="text-right">
                <div className="text-2xl font-bold text-slate-900">
                  {selectedFare
                    ? `₹${selectedFare.totalAmount?.toLocaleString("en-IN") || "0"}`
                    : tripType === "multi-city"
                      ? `₹${getMultiCityTotalPrice()}`
                      : `₹${getTotalPrice().toLocaleString()}`}
                </div>
                <div className="text-xs text-slate-500">Total for all passengers</div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center space-x-3">
                {/* Clear selection */}
                <button
                  onClick={() => setSummaryExpanded(!summaryExpanded)}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                  title={summaryExpanded ? "Hide details" : "Show details"}
                >
                  {summaryExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => {
                    setSelectedOutbound({})
                    setSelectedInbound({})
                    setSelectedMultiCity({})
                    toast.success("Selection cleared!")
                  }}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Clear selection"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Step 1: Proceed Button - Show when flights selected but pricing not loaded */}
                {!isPricingLoaded && (
                  <button
                    onClick={() => {
                      setProceedClicked(true)
                      onProceed().finally(() => setProceedClicked(false))
                    }}
                    disabled={proceedClicked || globalLoading}
                    className={`px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center space-x-2 ${
                      proceedClicked || globalLoading
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    }`}
                  >
                    {proceedClicked || globalLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Loading Pricing...</span>
                      </>
                    ) : (
                     <>
                      <span>Book Now</span>
                     <CircleArrowRight className="w-4 h-4" />  
                    </>
                    )}
                  </button>
                )}

                {/* Step 3: Continue to Booking - Show only when pricing loaded AND fare selected */}
                {isPricingLoaded && selectedFare && (
                  <button
                    onClick={() => gotoanotherpage()}
                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg text-sm font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <span>Continue to Booking</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Detailed flight information */}
          {summaryExpanded && (       
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            {/* Flight Details */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Selected Flight Details</h3>
              <div className="space-x-3 flex">
                {/* Multi-city flight summaries */}
                {/* {tripType === "multi-city" &&
                  Object.keys(selectedFlight)
                    .filter((key) => key.startsWith("group") && selectedFlight[key])
                    .map((segmentKey, index) => {
                      const segment = selectedFlight[segmentKey]
                      const bookingInfo =
                        segment.flightDetails?.["air:AirPricingInfo"][0]?.["air:FlightOptionsList"]?.[
                          "air:FlightOption"
                        ][0]?.["air:Option"][0]?.["air:BookingInfo"]
                      const bookingInfos = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]

                      if (!segment) return null

                      const segmentIndex = segmentKey.replace("group", "")
                      const segmentName =
                        multiCityData && multiCityData[segmentIndex]
                          ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
                          : `Segment ${Number.parseInt(segmentIndex) + 1}`

                      return (
                        <div
                          key={segmentKey}
                          className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-purple-900">{segmentName}</span>
                            <span className="text-xs text-purple-600">
                              {bookingInfos.length > 1 ? `${bookingInfos.length - 1} stop(s)` : "Nonstop"}
                            </span>
                          </div>

                          {bookingInfos.map((booking, bookingIndex) => {
                            const segment = booking?.segmentDetails
                            if (!segment) return null

                            return (
                              <div key={bookingIndex} className="flex items-center justify-between text-xs space-x-4">
                                <div className="flex items-center space-x-3">
                                  <img
                                    src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
                                    alt={`${segment.Carrier} logo`}
                                    className="w-6 h-6 rounded-full bg-white"
                                    onError={(e) => {
                                      e.target.src = "/placeholder.svg?height=24&width=24&text=" + segment.Carrier
                                    }}
                                  />
                                  <span className="font-medium text-purple-800">
                                    {segment.Carrier} {segment.FlightNumber}
                                  </span>
                                </div>
                                <div className="flex items-center space-x-4 text-purple-700">
                                  <div className="text-center">
                                    <div className="font-medium">
                                      {new Date(segment.DepartureTime).toLocaleTimeString("en-US", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </div>
                                    <div className="text-xs">{segment.Origin}</div>
                                  </div>
                                  <div className="text-purple-400">→</div>
                                  <div className="text-center">
                                    <div className="font-medium">
                                      {new Date(segment.ArrivalTime).toLocaleTimeString("en-US", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </div>
                                    <div className="text-xs">{segment.Destination}</div>
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )
                    })} */}
                {tripType === "multi-city" &&
                Object.keys(selectedFlight)
                  .filter((key) => key.startsWith("group") && selectedFlight[key])
                  .sort((a, b) => {
                    // Extract numeric part after "group"
                    const numA = parseInt(a.replace("group", ""), 10);
                    const numB = parseInt(b.replace("group", ""), 10);
                    return numA - numB;
                  })
                  .map((segmentKey, index) => {
                    const segment = selectedFlight[segmentKey];
                    if (!segment) return null;

                    const bookingInfo =
                      segment.flightDetails?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.[
                        "air:FlightOption"
                      ]?.[0]?.["air:Option"]?.[0]?.["air:BookingInfo"];
                    const bookingInfos = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo];

                    const segmentIndex = segmentKey.replace("group", "");
                    const segmentName =
                      multiCityData && multiCityData[segmentIndex]
                        ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
                        : `Segment ${Number.parseInt(segmentIndex) + 1}`;

                    return (
                      <div
                        key={segmentKey}
                        className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-purple-900">{segmentName}</span>
                          <span className="text-xs text-purple-600">
                            {bookingInfos.length > 1 ? `${bookingInfos.length - 1} stop(s)` : "Nonstop"}
                          </span>
                        </div>

                        {bookingInfos.map((booking, bookingIndex) => {
                          const segment = booking?.segmentDetails;
                          if (!segment) return null;

                          return (
                            <div
                              key={bookingIndex}
                              className="flex items-center justify-between text-xs space-x-4"
                            >
                              <div className="flex items-center space-x-3">
                                <img
                                  src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
                                  alt={`${segment.Carrier} logo`}
                                  className="w-6 h-6 rounded-full bg-white"
                                  onError={(e) => {
                                    e.target.src =
                                      "/placeholder.svg?height=24&width=24&text=" + segment.Carrier;
                                  }}
                                />
                                <span className="font-medium text-purple-800">
                                  {segment.Carrier} {segment.FlightNumber}
                                </span>
                              </div>
                              <div className="flex items-center space-x-4 text-purple-700">
                                <div className="text-center">
                                  <div className="font-medium">
                                    {new Date(segment.DepartureTime).toLocaleTimeString("en-US", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </div>
                                  <div className="text-xs">{segment.Origin}</div>
                                </div>
                                <div className="text-purple-400">→</div>
                                <div className="text-center">
                                  <div className="font-medium">
                                    {new Date(segment.ArrivalTime).toLocaleTimeString("en-US", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </div>
                                  <div className="text-xs">{segment.Destination}</div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}

                {/* Outbound Flight Details */}
                {selectedFlight.outbound && (
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-2 border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-blue-900">Outbound Flight</span>
                      <span className="text-xs text-blue-600">
                        {BookingInfos.length > 1 ? `${BookingInfos.length - 1} stop(s)` : "Nonstop"}
                      </span>
                    </div>

                    {BookingInfos.map((booking, bookingIndex) => {
                      const segment = booking?.segmentDetails
                      if (!segment) return null

                      return (
                        <div key={bookingIndex} className="flex items-center justify-between text-xs space-x-6">
                          <div className="flex items-center space-x-3">
                            <img
                              src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
                              alt={`${segment.Carrier} logo`}
                              className="w-6 h-6 rounded-full bg-white"
                              onError={(e) => {
                                e.target.src = "/placeholder.svg?height=24&width=24&text=" + segment.Carrier
                              }}
                            />
                            <span className="font-medium text-blue-800">
                              {segment.Carrier} {segment.FlightNumber}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-blue-700">
                            <div className="text-center">
                              <div className="font-medium">
                                {new Date(segment.DepartureTime).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="text-xs">{segment.Origin}</div>
                            </div>
                            <div className="text-blue-400">→</div>
                            <div className="text-center">
                              <div className="font-medium">
                                {new Date(segment.ArrivalTime).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="text-xs">{segment.Destination}</div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Inbound Flight Details */}
                {tripType === "round-trip" && selectedFlight?.inbound?.flightDetails && (
                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-2 border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-green-900">Return Flight</span>
                      <span className="text-xs text-green-600">
                        {BookingInfosIB.length > 1 ? `${BookingInfosIB.length - 1} stop(s)` : "Nonstop"}
                      </span>
                    </div>

                    {BookingInfosIB.map((booking, bookingIndex) => {
                      const segment = booking?.segmentDetails
                      if (!segment) return null

                      return (
                        <div key={bookingIndex} className="flex items-center justify-between text-xs space-x-6">
                          <div className="flex items-center space-x-3">
                            <img
                              src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
                              alt={`${segment.Carrier} logo`}
                              className="w-6 h-6 rounded-full bg-white"
                              onError={(e) => {
                                e.target.src = "/placeholder.svg?height=24&width=24&text=" + segment.Carrier
                              }}
                            />
                            <span className="font-medium text-green-800">
                              {segment.Carrier} {segment.FlightNumber}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-green-700">
                            <div className="text-center">
                              <div className="font-medium">
                                {new Date(segment.DepartureTime).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="text-xs">{segment.Origin}</div>
                            </div>
                            <div className="text-green-400">→</div>
                            <div className="text-center">
                              <div className="font-medium">
                                {new Date(segment.ArrivalTime).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="text-xs">{segment.Destination}</div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Pricing Breakdown */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Pricing Breakdown</h3>
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-3 space-y-2 border border-slate-200">
                {/* Passenger breakdown */}
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center space-x-2">
                    <Users className="w-3 h-3 text-blue-500" />
                    <span className="text-slate-700">Adults ({searchParams.adults || 1})</span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-900">
                      ₹{Math.floor(getTotalPrice() * 0.7).toLocaleString()}
                    </div>
                  </div>
                </div>

                {searchParams.children > 0 && (
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                      <Users className="w-3 h-3 text-green-500" />
                      <span className="text-slate-700">Children ({searchParams.children})</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-slate-900">
                        ₹{Math.floor(getTotalPrice() * 0.2).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                {searchParams.infants > 0 && (
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                      <Users className="w-3 h-3 text-purple-500" />
                      <span className="text-slate-700">Infants ({searchParams.infants})</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-slate-900">
                        ₹{Math.floor(getTotalPrice() * 0.1).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                <div className="border-t border-slate-200 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-slate-900">Total</span>
                    <span className="text-lg font-bold text-blue-700">
                      {selectedFare
                        ? `₹${selectedFare.totalAmount?.toLocaleString("en-IN") || "0"}`
                        : tripType === "multi-city"
                          ? `₹${getMultiCityTotalPrice()}`
                          : `₹${getTotalPrice().toLocaleString()}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Status indicators */}
          {/* <div className="mt-1 pt-2 border-t border-slate-100">
            {/* Step 2: Pricing loaded message - Show when pricing loaded but fare not selected */}
            {isPricingLoaded && !selectedFare && (
              <div className="flex items-center justify-center">
                <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-lg p-4 max-w-md text-center">
                  <div className="flex items-center justify-center mb-2">
                    <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
                    <span className="text-green-800 font-semibold">Pricing Loaded!</span>
                  </div>
                  <p className="text-green-700 text-sm">
                    Please select your preferred fare from the pricing options to continue.
                  </p>
                </div>
              </div>
            )}

            {/* Ready to book indicator 
            {isPricingLoaded && selectedFare && (
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-600">
                  Pricing loaded successfully. Ready to proceed with booking.
                </div>
                <div className="flex items-center space-x-2 text-xs text-green-600">
                  <CheckCircle className="w-3 h-3" />
                  <span>Ready to book</span>
                </div>
              </div>
            )}
          </div> */}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6 pb-80">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">
          {tripType === "round-trip"
            ? "Round Trip Flights"
            : tripType === "multi-city"
              ? "Multi-City Flights"
              : "One Way Flights"}
        </h2>
        <div className="text-sm text-slate-600">
          {tripType === "round-trip" && <span>Select outbound and return flights</span>}
          {tripType === "multi-city" && <span>Select flights for each segment</span>}
          {tripType === "one-way" && <span>Select your preferred flight</span>}
        </div>
      </div>

      {/* Multi-city tabs */}
      {tripType === "multi-city" && renderMultiCityTabs()}

      {tripType === "multi-city" ? (
        // Multi-city layout with tabs
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-900">
              {multiCityData && multiCityData[activeTab.replace("group", "")]
                ? `${multiCityData[activeTab.replace("group", "")].origin} → ${multiCityData[activeTab.replace("group", "")].destination}`
                : `Segment ${Number.parseInt(activeTab.replace("group", "")) + 1} Flights`}
            </h3>
          </div>
          {allFlights?.flights && allFlights?.flights.length > 0 ? (
            <div className="space-y-4">
              {allFlights.flights.map((flight, index) => renderFlightCard(flight, index, activeTab))}
            </div>
          ) : (
            <div className="min-h-screen flex items-center justify-center">
                      <div className="text-center max-w-3xl mx-auto">
                        <div className="w-full h-full mx-auto mb-6 ml-6">
                          <img
                            src={notfoundImage}
                            alt="No flights available"
                            className="w-full h-full object-contain animate-fadeIn"
                          />
                        </div>
                        {/* <h3 className="text-2xl font-semibold text-slate-900 mb-3">No Flights Available</h3>
                        <p className="text-lg text-slate-600">
                          We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
                        </p> */}
                      </div>
                    </div>
          )}
        </div>
      ) : tripType === "round-trip" ? (
        // Round Trip Layout
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 ">
          {/* Outbound Column */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                <Plane className="h-5 w-5 mr-2 rotate-45 text-blue-600" />
                Outbound Flight
              </h3>
            </div>
            {allFlights.outbound.flights.length > 0 ? (
              <div className="space-y-4">
                {allFlights.outbound.flights.map((flight, index) => renderFlightCard(flight, index, "outbound"))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <Plane className="h-12 w-12 text-slate-400 mb-4" />
                <p className="text-slate-600">No outbound flights available</p>
              </div>
            )}
          </div>
          {/* Inbound Column */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                <Plane className="h-5 w-5 mr-2 -rotate-45 text-green-600" />
                Return Flight
              </h3>
            </div>
            {allFlights.inbound.flights.length > 0 ? (
              <div className="space-y-4">
                {allFlights.inbound.flights.map((flight, index) => renderFlightCard(flight, index, "inbound"))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <Plane className="h-12 w-12 text-slate-400 mb-4" />
                <p className="text-slate-600">No return flights available</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        // One Way Layout
        <div className="space-y-6 ">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-900">Available Flights</h3>
          </div>
          {allFlights.outbound.flights.length > 0 ? (
            <div className="space-y-4">
              {allFlights.outbound.flights.map((flight, index) => renderFlightCard(flight, index, "outbound"))}
            </div>
          ) : (
            // <div className="flex flex-col items-center justify-center py-12">
            //   <Plane className="h-12 w-12 text-slate-400 mb-4" />
            //   <p className="text-slate-600">No flights available</p>
            // </div>
            <div className="min-h-screen flex items-center justify-center">
                      <div className="text-center max-w-3xl mx-auto">
                        <div className="w-full h-full mx-auto mb-6 ml-6">
                          <img
                            src={notfoundImage}
                            alt="No flights available"
                            className="w-full h-full object-contain animate-fadeIn"
                          />
                        </div>
                        {/* <h3 className="text-2xl font-semibold text-slate-900 mb-3">No Flights Available</h3>
                        <p className="text-lg text-slate-600">
                          We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
                        </p> */}
                      </div>
                    </div>
          )}
        </div>
      )}

      {/* Selected Flights Summary Section - Now Sticky */}
      {renderSelectedFlightsSummary()}

      {/* Fare Sidebar */}
      {isSidebarOpen && (
        <FareSidebar
          isOpen={isSidebarOpen}
          onClose={handleCloseFareSidebar}
          segmentDetails={
            previewFlight
            ? previewFlight
            : selectedFlight?.outbound || selectedFlight?.inbound
            ? selectedFlight : hasValidGroups(selectedFlight)  ? selectedFlight : selectedFlight
          }
          onSelectFare={handleSelectFare}
          onBookNow={handleBookNow}
          pricingSolution={pricingSolution}
          isMultiCity={tripType === "multi-city"}
          isInternational={false}
          tripType={tripType}
          //isPreview={!!previewFlight && Object.keys(previewFlight).length > 0}
        />
      )}
    </div>
  )
}

export default FlightCardList





// "use client"
// import React from "react";
// import { useState, useEffect } from "react"
// import { useNavigate } from "react-router-dom"
// import toast from "react-hot-toast"
// import FareSidebar from "./FareSidebar"
// import { searchFlights, flightsPricing } from "../../api/api"
// import {
//   Plane,
//   Clock,
//   MapPin,
//   Users,
//   CreditCard,
//   CheckCircle,
//   XCircle,
//   ChevronLeft,
//   ChevronRight,
//   Eye,
//   ArrowRight,
//   Luggage,
//   Calendar,
//   Building,
// } from "lucide-react"
// import { isEmpty } from "airline-codes";

// const FlightCardList = ({
//   flightsData,
//   selectedFlight,
//   previewFlight,
//   searchParams,
//   onSelect,
//   tripType,
//   onProceed,
//   isSidebarOpen,
//   setIsSidebarOpen,
//   pricingSolution,
//   totalPassengers,
//   reservationFlight,
//   onPreviewPricing,
//   multiCityData,
//   multiCitySegments,
//   isPricingLoaded,
//   originAirport,
//   destinationAirport,
//   traceId,
//   isInternationalTrip,
//   setPreviewFlight,
//   setSelectedOutbound,
//   setSelectedInbound,
//   setSelectedMultiCity,
// }) => {
//   // console.log("Outbound ",flightsData?.outboundSolutions)
//   // console.log("Return ",flightsData?.returnSolutions)
//   // console.log(flightsData)
//   const navigate = useNavigate()
//   const [outboundPage, setOutboundPage] = useState(1)
//   const [inboundPage, setInboundPage] = useState(1)
//   const [multiCityPages, setMultiCityPages] = useState({})
//   const [bookingClass, setBookingClass] = useState("Economy")
//   const itemsPerPage = 5
//   const [activeTab, setActiveTab] = useState("0")
//   const [proceedClicked, setProceedClicked] = useState(false)

//   const [sidebarOpen, setSidebarOpen] = useState(false)
//   const [selectedFareTitles, setSelectedFareTitles] = useState({})
//   const [proceedCalled, setProceedCalled] = useState(false)
//   const [expandedFlights, setExpandedFlights] = useState({})
//   const [selectedFare, setSelectedFare] = useState(null)
//   const [fareNameOutbound, setFareNameOutbound] = useState()
//   const [fareNameInbound, setFareNameInbound] = useState()
//   const [fareNamesByGroup, setFareNamesByGroup] = useState({})
//   const [farePricingOutbound, setFarePricingOutbound] = useState()
//   const [farePricingInbound, setFarePricingInbound] = useState()
//   const [farePricingsByGroup, setFarePricingsByGroup] = useState({})
//   const [activeTabs, setActiveTabs] = React.useState('flight-details');

//   // ... (existing useEffect hooks remain unchanged)
//   useEffect(() => {
//     if (searchParams?.bookingClass) {
//       setBookingClass(searchParams.bookingClass)
//     }
//   }, [searchParams?.bookingClass])

//   useEffect(() => {
//     if (tripType === "multi-city" && multiCitySegments > 0) {
//       const initialPages = {}
//       for (let i = 0; i < multiCitySegments; i++) {
//         initialPages[`group${i}`] = 1
//       }
//       setMultiCityPages(initialPages)
//       setActiveTab("group0")
//     }
//   }, [tripType, multiCitySegments, searchParams])

//   useEffect(() => {
//     if (tripType === "multi-city" && flightsData && Object.keys(flightsData).length > 0) {
//       const firstGroupKey = Object.keys(flightsData).find((key) => key.startsWith("group"))
//       if (firstGroupKey) {
//         setActiveTab(firstGroupKey)
//       }
//     }
//   }, [flightsData, tripType])

//   const paginateFlights = (flights, page) => {
//     if (!flights || !Array.isArray(flights)) return []    
//     const startIndex = (page - 1) * itemsPerPage
//     return flights.slice(startIndex, startIndex + itemsPerPage)
//   }

//   const getFlattenedFlights = (data) => {
//     if (!data) return [];
//     return [
//       ...(data.nonstop || []),
//       ...(data.oneStop || []),
//       ...(data.twoStops || []),
//     ];
//   };

//   const getFlightsByTripType = () => {
//     if (tripType === "multi-city") {
//       const activeTabFlights = getFlattenedFlights(flightsData[activeTab]) || [];
//       return {
//         flights: activeTabFlights,
//         page: multiCityPages[activeTab] || 1,
//         setPage: (page) => setMultiCityPages((prev) => ({ ...prev, [activeTab]: page })),
//         totalPages: Math.ceil((activeTabFlights.length || 0) / itemsPerPage),
//       };
//     } else {
//       return {
//         outbound: {
//           flights: getFlattenedFlights(flightsData?.outboundSolutions),
//           page: outboundPage,
//           setPage: setOutboundPage,
//           totalPages: Math.ceil((getFlattenedFlights(flightsData?.outboundSolutions).length || 0) / itemsPerPage),
//         },
//         inbound: {
//           flights: tripType === "round-trip" ? getFlattenedFlights(flightsData?.returnSolutions) : [],
//           page: inboundPage,
//           setPage: setInboundPage,
//           totalPages: Math.ceil((getFlattenedFlights(flightsData?.returnSolutions).length || 0) / itemsPerPage),
//         },
//       };
//     }
//   };

//   const flightsByTripType = getFlightsByTripType()

//   // Get paginated flights
//   const getPaginatedFlights = () => {
//     if (tripType === "multi-city") {
//       const activeTabFlights = getFlattenedFlights(flightsData[activeTab]);
//       return {
//         flights: paginateFlights(activeTabFlights, multiCityPages[activeTab] || 1),
//         totalPages: Math.ceil((activeTabFlights.length || 0) / itemsPerPage),
//       }
//     } else {
//       return {
//         outbound: {
//           flights: paginateFlights(flightsByTripType.outbound.flights, flightsByTripType.outbound.page),
//           totalPages: flightsByTripType.outbound.totalPages,
//         },
//         inbound: {
//           flights: paginateFlights(flightsByTripType.inbound.flights, flightsByTripType.inbound.page),
//           totalPages: flightsByTripType.inbound.totalPages,
//         },
//       }
//     }
//   }

//   const paginatedFlights = getPaginatedFlights()  
//   // Handle flight selection with toggle behavior for multi-city
//   const handleSelectFlight = (direction, flight) => {

//     // if (tripType === "multi-city") {
//     //   // Check if this flight is already selected for this segment
//     //   const isCurrentlySelected = selectedFlight && selectedFlight[direction] && selectedFlight[direction].flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'].segmentDetails.Key  === flight?.flightDetails.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'].segmentDetails.Key

//     //   if (isCurrentlySelected) {
//     //     // Deselect the flight
//     //     // console.log(flight?.flightDetails.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'].segmentDetails.Key)
//     //     // console.log(selectedFlight[direction].flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'].segmentDetails.Key)
//     //     onSelect({
//     //       type: direction,
//     //       flight: null,
//     //     })
//     //     toast.success("Flight deselected!")
//     //   } else {
//     //     // Select the flight
//     //     onSelect({
//     //       type: direction,
//     //       flight: flight,
//     //     })
//     //     toast.success("Flight selected successfully!")
//     //   }
//     // } else {
//       // For one-way and round-trip, maintain existing behavior
     
//       console.log(previewFlight)
//       console.log(flight)
//       onSelect({
//         type: direction,
//         flight: flight,
//       })
//       setPreviewFlight({}) // Reassigns to empty object
//       toast.success("Flight selected successfully!")
//     // }
//   }

//   const handlePreviewPricing = (direction, flightDetails) => {   
//     onPreviewPricing({
//       type: direction,
//       flight: flightDetails,
//     })  
//     toast.success("Flight pricing loaded successfully!")
//   }
  
//   const handleSelectFare = (selection) => {
//     console.log(selection)
//     setSelectedFare(selection)

//     if(!selection.isPreview){
//       gotoanotherpage(selection)
//     }
//     setIsSidebarOpen(false)   
//     if(!selection.isPreview){
//       toast.success("Fare selected! You can now continue to booking.")
//     }
   
//     // Call the parent's fare selection handler
//     // if (onFareSelection) {
//     //   onFareSelection(selection)
//     // }
//   }

//   // Handle fare selection - New function for two-step process
//   // const handleFareSelection = (fareSelection) => {
//   //   setSelectedFare(fareSelection)
//   //   setIsSidebarOpen(false)   
//   // }

//   const handleSelectFaress = (selection) => {

//     console.log(selection)
//     // Build a dynamic map of fare names per group index
//     const dynamicFareNames = {}
//     const dynamicFarePricings = {}

//     if (selection.selectedPricingSolutions[0].flight.flightDetails.segmentDetails[0].Group === "0") {
//       setFareNameOutbound(selection.selectedPricingSolutions[0].fareName)
//       setFarePricingOutbound(selection.selectedPricingSolutions[0].selectedPricing)
//     } else if (selection.selectedPricingSolutions[0].flight.flightDetails.segmentDetails[0].Group === "1") {
//       setFareNameInbound(selection.selectedPricingSolutions[0].fareName)
//       setFarePricingInbound(selection.selectedPricingSolutions[0].selectedPricing)
//     }

//     if (selection.selectedPricingSolutions[1]) {
//       setFareNameInbound(selection.selectedPricingSolutions[1].fareName)
//       setFarePricingInbound(selection.selectedPricingSolutions[1].selectedPricing)
//     }
//     if (tripType === "multi-city") {
//       selection.selectedPricingSolutions.forEach((solution, index) => {
//         const idx = solution.flight.flightDetails.segmentDetails[0].Group
//         dynamicFareNames[`group${idx}`] = solution.fareName
//         dynamicFarePricings[`group${idx}`] = solution.selectedPricing
//       })
//       setFareNamesByGroup(dynamicFareNames)
//       setFarePricingsByGroup(dynamicFarePricings)
//     }
//     setSelectedFare(selection)
//     // Call the parent's fare selection handler
//     if (onFareSelection) {
//       onFareSelection(selection)
//     }
//     if (selection && selection.outbound) {
//       setSelectedFareTitles((prev) => ({
//         ...prev,
//         [selection.outbound.id]: selection.outbound.title,
//       }))
//     }
//     if (selection && selection.return) {
//       setSelectedFareTitles((prev) => ({
//         ...prev,
//         [selection.return.id]: selection.return.title,
//       }))
//     }
    
//   }

//   const gotoanotherpage = (selectedFare) => {
//     const airItinerary = []
//     const adults = totalPassengers?.adults || 1
//     const children = totalPassengers?.children || 0
//     const infants = totalPassengers?.infants || 0

//     console.log(pricingSolution)
//     const flightsPerSolutions = []

//     if (pricingSolution && Array.isArray(pricingSolution)) {
//       pricingSolution.forEach((p) => {
//         const segments = p?.airItinerary?.["air:AirSegment"]
//         flightsPerSolutions.push(segments)
//         if (segments) {
//           if (Array.isArray(segments)) {
//             segments.forEach((seg) => airItinerary.push(seg))
//           } else {
//             airItinerary.push(segments)
//           }
//         }
//       })
//     }

//     console.log(selectedFare)
//     const data = {
//       flightsPerSolutions,
//       flights: reservationFlight,
//       selectedPricingSolutions: selectedFare,
//       airItinerary: airItinerary,
//       traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
//       adults: adults,
//       children: children,
//       infants: infants,
//       tripType: tripType,
//       originAirport: originAirport,
//       destinationAirport: destinationAirport,
//       isInternational:isInternationalTrip
//     }

//     console.log(data)
//     navigate("/travelerDetails", { state: { data } })
//   }

//   const handleCloseFareSidebar = () => {
//     setSelectedOutbound({})
//     setSelectedInbound({})
//     setSelectedMultiCity({})
//     setIsSidebarOpen(false)
//   }

//   // Helper functions
//   const formatDate = (dateString) => {
//     const date = new Date(dateString)
//     return date.toLocaleDateString("en-US", {
//       weekday: "short",
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     })
//   }

//   const calculateDuration = (departureTime, arrivalTime) => {
//     const departure = new Date(departureTime)
//     const arrival = new Date(arrivalTime)
//     const durationMs = arrival - departure
//     const hours = Math.floor(durationMs / (1000 * 60 * 60))
//     const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60))
//     return `${hours}h ${minutes}m`
//   }

//   const formatDistance = (distance) => {
//     if (!distance) return "N/A"
//     return `${distance} km`
//   }

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""))
//   }

//   // Get airline logo by carrier code
//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`;
//     // return `https://content.airhex.com/content/logos/airlines_${carrier}_150_50_r.png`;
//   };

//   // Check if we have flight data
//   if (
//     (!flightsData.outboundSolutions || flightsData.outboundSolutions.length === 0) &&
//     (!flightsData.group0 || flightsData.group0.length === 0)
//   ) {
//     return <p className="text-center text-gray-600 py-8">No flight data available</p>
//   }

//    const handleBookNow = () => {
//     if (onProceed && !proceedCalled) {
//       onProceed()
//       setProceedCalled(true)
//     }
//     setSidebarOpen(true)
//   }

//   // Get color scheme based on booking class
//   const getColorScheme = (bookingClass) => {
//     switch (bookingClass) {
//       case "Economy":
//         return {
//           primary: "blue",
//           accentColor: "text-blue-600",
//           accentBg: "bg-blue-600",
//           accentBorder: "border-blue-200",
//           accentHover: "hover:bg-blue-100",
//           accentGradient: "from-blue-500 to-blue-600",
//           baseStyle:
//             "bg-gradient-to-br from-white to-blue-50 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-blue-100 hover:shadow-lg",
//           headerStyle: "bg-gradient-to-r from-blue-100 to-blue-50 border-b border-blue-100",
//         }
//       case "First":
//         return {
//           primary: "orange",
//           accentColor: "text-orange-700",
//           accentBg: "bg-orange-700",
//           accentBorder: "border-orange-300",
//           accentHover: "hover:bg-orange-200",
//           accentGradient: "from-orange-600 to-orange-700",
//           baseStyle:
//             "bg-gradient-to-br from-white to-orange-100 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-orange-200 hover:shadow-lg",
//           headerStyle: "bg-gradient-to-r from-orange-200 to-orange-100 border-b border-orange-200",
//         }
//       default: // Premium/Business
//         return {
//           primary: "orange",
//           accentColor: "text-orange-500",
//           accentBg: "bg-orange-500",
//           accentBorder: "border-orange-200",
//           accentHover: "hover:bg-orange-100",
//           accentGradient: "from-orange-500 to-amber-500",
//           baseStyle:
//             "bg-gradient-to-br from-white to-orange-50 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-orange-100 hover:shadow-lg",
//           headerStyle: "bg-gradient-to-r from-orange-100 to-amber-100 border-b border-orange-100",
//         }
//     }
//   }

//   const getCardStyle = (bookingClass) => {
//     const colorScheme = getColorScheme(bookingClass)
//     return {
//       baseStyle: colorScheme.baseStyle,
//       headerStyle: colorScheme.headerStyle,
//     }
//   }

//   const hasValidGroups = (flight) => {
//     if (!flight || typeof flight !== "object") return false
//     return Object.keys(flight).some((key) => key.startsWith("group") && flight[key]?.flightDetails)
//   }
  
//   // Render pagination controls
//   const renderPagination = (direction, currentPage, totalPages, setPage) => {
//     if (totalPages <= 1) return null

//     const getVisiblePages = () => {
//       const visibleCount = Math.min(5, totalPages)
//       let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2))
//       const endPage = Math.min(totalPages, startPage + visibleCount - 1)

//       if (endPage - startPage + 1 < visibleCount) {
//         startPage = Math.max(1, endPage - visibleCount + 1)
//       }

//       return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
//     }

//     const visiblePages = getVisiblePages()
//     const colorScheme = getColorScheme(bookingClass)
//     const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

//     return (
//       <div className="mt-4 flex justify-center items-center space-x-2" data-aos="fade-up">
//         {currentPage > 3 && (
//           <button
//             onClick={() => setPage(1)}
//             className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
//           >
//             <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
//             </svg>
//           </button>
//         )}

//         <button
//           onClick={() => setPage(currentPage - 1)}
//           disabled={currentPage === 1}
//           className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
//         >
//           <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
//           </svg>
//         </button>

//         {visiblePages[0] > 1 && (
//           <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
//             <span>...</span>
//           </div>
//         )}

//         <div className="flex items-center space-x-2 overflow-hidden transition-all duration-300 relative">
//           {visiblePages.map((page) => (
//             <button
//               key={page}
//               onClick={() => setPage(page)}
//               className={`h-10 w-10 rounded-md flex items-center justify-center transition-all duration-300 transform ${
//                 currentPage === page
//                   ? `bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md scale-105`
//                   : `${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} ${accentHover} ${accentBorder}`
//               }`}
//             >
//               {page}
//             </button>
//           ))}
//         </div>

//         {visiblePages[visiblePages.length - 1] < totalPages && (
//           <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
//             <span>...</span>
//           </div>
//         )}

//         <button
//           onClick={() => setPage(currentPage + 1)}
//           disabled={currentPage === totalPages}
//           className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
//         >
//           <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
//           </svg>
//         </button>

//         {currentPage < totalPages - 2 && (
//           <button
//             onClick={() => setPage(totalPages)}
//             className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
//           >
//             <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
//             </svg>
//           </button>
//         )}
//       </div>
//     )
//   }

//   // Updated renderMultiCityPagination to use consistent itemsPerPage
//   const renderMultiCityPagination = (segmentKey) => {
//     const currentPage = multiCityPages[segmentKey] || 1
//     const activeTabFlights = getFlattenedFlights(flightsData[segmentKey]) || [];
//     const totalPages = Math.ceil((activeTabFlights.length || 0) / itemsPerPage)

//     if (totalPages <= 1) return null

//     const getVisiblePages = () => {
//       const visibleCount = Math.min(5, totalPages)
//       let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2))
//       const endPage = Math.min(totalPages, startPage + visibleCount - 1)

//       if (endPage - startPage + 1 < visibleCount) {
//         startPage = Math.max(1, endPage - visibleCount + 1)
//       }

//       return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
//     }

//     const visiblePages = getVisiblePages()
//     const colorScheme = getColorScheme(bookingClass)
//     const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

//     return (
//       <div className="mt-4 flex justify-center items-center space-x-2" data-aos="fade-up">
//         {currentPage > 3 && (
//           <button
//             onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: 1 }))}
//             className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
//           >
//             <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
//             </svg>
//           </button>
//         )}

//         <button
//           onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: currentPage - 1 }))}
//           disabled={currentPage === 1}
//           className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
//         >
//           <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
//           </svg>
//         </button>

//         {visiblePages[0] > 1 && (
//           <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
//             <span>...</span>
//           </div>
//         )}

//         <div className="flex items-center space-x-2 overflow-hidden transition-all duration-300 relative">
//           {visiblePages.map((page) => (
//             <button
//               key={page}
//               onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: page }))}
//               className={`h-10 w-10 rounded-md flex items-center justify-center transition-all duration-300 transform ${
//                 currentPage === page
//                   ? `bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md scale-105`
//                   : `${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} ${accentHover} ${accentBorder}`
//               }`}
//             >
//               {page}
//             </button>
//           ))}
//         </div>

//         {visiblePages[visiblePages.length - 1] < totalPages && (
//           <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
//             <span>...</span>
//           </div>
//         )}

//         <button
//           onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: currentPage + 1 }))}
//           disabled={currentPage === totalPages}
//           className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
//         >
//           <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
//           </svg>
//         </button>

//         {currentPage < totalPages - 2 && (
//           <button
//             onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: totalPages }))}
//             className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
//           >
//             <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
//             </svg>
//           </button>
//         )}
//       </div>
//     )
//   }

//   const renderFlightCard = (pricing, index, direction) => {
//     if (!pricing) {
//       return null;
//     }

//     const bookingInfo = Array.isArray(pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']) 
//         ? pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'] 
//         : [pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']];
    
//     let tripKey = 0;
//     bookingInfo.forEach((info) => {
//       tripKey = tripKey + info?.segmentDetails.Key;
//     });

//     const flightId = `${direction}-${bookingInfo[0]?.segmentDetails.Key}-${index}`;
//     const isExpanded = expandedFlights[flightId] || false;

//     const { baseStyle, headerStyle } = getCardStyle(bookingClass);
//     const colorScheme = getColorScheme(bookingClass);
//     const { accentColor, accentBg, accentBorder, accentGradient, accentHover } = colorScheme;

//     const departureTime = bookingInfo[0]?.segmentDetails?.DepartureTime;
//     const arrivalTime = bookingInfo[bookingInfo.length - 1].segmentDetails?.ArrivalTime;

//     const duration = calculateDuration(departureTime, arrivalTime);

//     const isSelected = (() => {
//       if (tripType === "multi-city") {
//         return (
//           selectedFlight &&
//           selectedFlight[direction] &&
//           selectedFlight[direction].flightDetails === pricing
//         );
//       } else {
//         return (
//           selectedFlight &&
//           ((direction === "outbound" && selectedFlight.outbound?.flightDetails === pricing) ||
//            (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
//         );
//       }
//     })();

//     let price = 0;
//     let TotalPrice = stripCurrency(pricing.TotalPrice);
//     let BasePrice = stripCurrency(pricing.ApproximateBasePrice);
//     let taxes = stripCurrency(pricing.Taxes);

//     const getDisplayedFareName = () => {
//         // if (!selectedFare || !selectedFare.selectedPricingSolutions) {
//         //   return bookingClass;
//         // }
//         // const targetSegmentRefs = pricing.segmentRefs;
//         // const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
//         //   const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
//         //   const sortedCurrent = [...currentSegmentRefs].sort();
//         //   const sortedTarget = [...targetSegmentRefs].sort();
//         //   return (
//         //     Array.isArray(sortedCurrent) &&
//         //     sortedCurrent.length === sortedTarget.length &&
//         //     sortedCurrent.every((ref, index) => ref === sortedTarget[index])
//         //   );
//         // });
//         // const match = selectedFare.selectedPricingSolutions.find(
//         //   (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
//         // );
//         // if (!match) return bookingClass;
//         // if (tripType === "multi-city" && matchedSegment) {
//         //   return fareNamesByGroup[direction] || bookingClass;
//         // } else {
//         //   if (direction === "outbound" && matchedSegment) {
//         //     return fareNameOutbound || bookingClass;
//         //   } else if (direction === "inbound" && matchedSegment) {
//         //     return fareNameInbound || bookingClass;
//         //   }
//         // }
//         return bookingClass;
//     };

//     const getDisplayedFarePricing = () => {
//         // if (!selectedFare || !selectedFare.selectedPricingSolutions) {
//         //   return TotalPrice.toLocaleString();
//         // }
//         // const targetSegmentRefs = pricing.segmentRefs;
//         // const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
//         //   const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
//         //   const sortedCurrent = [...currentSegmentRefs].sort();
//         //   const sortedTarget = [...targetSegmentRefs].sort();
//         //   return (
//         //     Array.isArray(sortedCurrent) &&
//         //     sortedCurrent.length === sortedTarget.length &&
//         //     sortedCurrent.every((ref, index) => ref === sortedTarget[index])
//         //   );
//         // });
//         // const match = selectedFare.selectedPricingSolutions.find(
//         //   (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
//         // );
//         // if (!match) return TotalPrice.toLocaleString();
//         // if (tripType === "multi-city" && matchedSegment) {
//         //   return farePricingsByGroup[direction] || TotalPrice.toLocaleString();
//         // } else {
//         //   if (direction === "outbound" && matchedSegment) {
//         //     return farePricingOutbound || TotalPrice.toLocaleString();
//         //   } else if (direction === "inbound" && matchedSegment) {
//         //     return farePricingInbound || TotalPrice.toLocaleString();
//         //   }
//         // }
//         return TotalPrice.toLocaleString();
//     };

//     const handleCardClick = async (e) => {
//       if (e.target.closest("button") || e.target.closest(".price-container")) {
//         return;
//       }
//       if (isSelected) {
//         handleSelectFlight(direction, null);
//       } else {
//         handleSelectFlight(direction, { flightDetails: pricing });
//       }
//     };
    
//     return (
//         <div
//           key={`${direction}-${tripKey}-${index}`}
//           className={`${baseStyle} ${isSelected ? `ring-2 ${
//                 colorScheme.primary === "blue"
//                   ? "ring-blue-500"
//                   : colorScheme.primary === "orange" && bookingClass === "First"
//                   ? "ring-orange-500"
//                   : "ring-orange-500"
//               }` : ""}`}
//           data-aos="fade-up"
//           onClick={handleCardClick}
//         >
//           {/* Header with airline and price */}
//           <div className={`flex justify-between items-center p-3 ${headerStyle}`}>
//             <div className="flex items-center">
//               <div
//                 className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
//               >
//                 <img
//                   src={getAirlineLogo(bookingInfo[0]?.segmentDetails?.Carrier) || "/placeholder.svg"}
//                   alt={bookingInfo[0]?.segmentDetails?.Carrier}
//                   className="h-8 w-full object-contain"
//                 />
//               </div>
//               <div>
//                <div className="flex items-center">
//                   <p className={`text-xs font-semibold ${accentColor} uppercase tracking-wider`}>
//                     {bookingInfo[0]?.segmentDetails?.Carrier} •{" "}
//                     {bookingInfo[0]?.segmentDetails?.FlightNumber}
//                     {bookingInfo[1]?.segmentDetails && ` • ${bookingInfo[1]?.segmentDetails?.FlightNumber}`}
//                   </p>

//                   <span
//                     className={`ml-2 text-xs px-2 py-0.5 rounded-full text-white ${
//                       pricing?.['air:AirPricingInfo'][0]?.Refundable
//                         ? "bg-green-600"
//                         : "bg-red-500"
//                     }`}
//                   >
//                     {pricing?.['air:AirPricingInfo'][0]?.Refundable ? "Refundable" : "Non Refundable"}
//                   </span>
//                 </div>
              
//                 <div className={`flex items-center text-xs ${accentColor} mt-0.5`}>
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-3 w-3 mr-1"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
//                   </svg>
//                   {bookingInfo.length > 1
//                     ? `Stops in ${bookingInfo
//                         .slice(0, -1)
//                         .map((leg) => leg?.segmentDetails?.Destination)
//                         .join(", ")}`
//                     : "Nonstop"}
//                 </div>
//               </div>
//             </div>
      
//             <div className="text-right price-container">
//               {TotalPrice ? (
//                 <div>
//                   <p
//                     className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")}`}
//                   >
//                     ₹{getDisplayedFarePricing()}
//                   </p>
//                   <p className={`flex items-center justify-end text-xs ${accentColor}`}>
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3 w-3 mr-1"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                       />
//                     </svg>
//                     Total
//                   </p>
//                 </div>
//               ) : (
//                 <div className="flex items-center">
//                   <svg className={`animate-spin h-3 w-3 ${accentColor} mr-1`} viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                   <span className={`text-xs ${accentColor}`}>Loading...</span>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Flight route */}
//           <div className="p-3">
//             <div className="flex items-center justify-between">
//               <div className="text-center">
//                 <div className="flex items-center justify-center mb-0.5">
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className={`h-4 w-4 ${accentColor} mr-1`}
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                     />
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                     />
//                   </svg>
//                   <p className="text-base font-bold text-gray-800">{bookingInfo[0]?.segmentDetails.Origin}</p>
//                 </div>
//                 <div className="flex items-center justify-center">
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className={`h-3 w-3 ${accentColor} mr-1`}
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                     />
//                   </svg>
//                   <p className="text-xs text-gray-600">
//                     {new Date(bookingInfo[0].segmentDetails?.DepartureTime).toLocaleTimeString("en-US", {
//                       hour: "2-digit",
//                       minute: "2-digit",
//                     })}
//                   </p>
//                 </div>
//               </div>

//               <div className="mx-2 flex-1 relative">
//                 <div className="absolute inset-0 flex items-center">
//                   <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
//                 </div>
//                 <div className="relative flex justify-center">
//                   <div
//                     className={`${
//                       colorScheme.primary === "blue" ? "bg-blue-50" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100" : "bg-orange-50"
//                     } p-0.5`}
//                   >
//                     <span
//                       className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
//                     >
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className="h-3 w-3 mr-0.5"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                         />
//                       </svg>
//                       {duration}
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               <div className="text-center">
//                 <div className="flex items-center justify-center mb-0.5">
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className={`h-4 w-4 ${accentColor} mr-1`}
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                     />
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                     />
//                   </svg>
//                   <p className="text-base font-bold text-gray-800">
//                     {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
//                   </p>
//                 </div>
//                 <div className="flex items-center justify-center">
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className={`h-3 w-3 ${accentColor} mr-1`}
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                     />
//                   </svg>
//                   <p className="text-xs text-gray-600">
//                     {new Date(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).toLocaleTimeString(
//                       "en-US",
//                       {
//                         hour: "2-digit",
//                         minute: "2-digit",
//                       }
//                     )}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="mt-2 text-center">
//               <p className={`text-xs ${accentColor} flex items-center justify-center`}>
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-3 w-3 mr-1"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                   />
//                 </svg>
//                 {formatDate(bookingInfo[0]?.segmentDetails?.DepartureTime)}
//               </p>
//             </div>
//           </div>

//           {bookingInfo.length > 1 && (
//             <div className="mt-2 space-y-2">
//               {bookingInfo.slice(0, -1).map((leg, index) => {
//                 const nextLeg = bookingInfo[index + 1];
//                 const layoverDuration = calculateDuration(
//                   leg?.segmentDetails?.ArrivalTime,
//                   nextLeg?.segmentDetails?.DepartureTime
//                 );

//                 return (
//                   <div
//                     key={index}
//                     className="p-2 rounded-md"
//                   >
//                     <div className="flex items-center justify-center space-x-2">
//                       <Clock className="h-4 w-4 text-orange-600" />
//                       <p className="text-sm font-semibold text-orange-700">
//                         Layover in {leg?.segmentDetails?.Destination}
//                       </p>
//                     </div>
//                     <p className="text-sm flex items-center justify-center font-medium">{layoverDuration}</p>
//                   </div>
//                 );
//               })}
//             </div>
//           )}

//           <div className="px-3 pb-3">
//             <div className="flex justify-between items-center">
//               <span
//                 className={`text-xs font-semibold py-1 px-2 rounded-full bg-gradient-to-r ${accentGradient} text-white flex items-center shadow-xs`}
//               >
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-3 w-3 mr-0.5"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
//                   />
//                 </svg>
//                 {getDisplayedFareName()}
//               </span>

//               <div className="flex space-x-2">
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     handlePreviewPricing(direction, { flightDetails: pricing });
//                   }}
//                   className={`text-xs ${
//                     colorScheme.primary === "blue"
//                       ? "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100"
//                       : colorScheme.primary === "orange" && bookingClass === "First"
//                       ? "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200"
//                       : "bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100"
//                   } font-medium px-2 py-1 rounded-md hover:shadow-xs transition flex items-center border`}
//                 >
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-3 w-3 mr-0.5"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                     />
//                   </svg>
//                   Pricing
//                 </button>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     if (isSelected) {
//                       handleSelectFlight(direction, null);
//                     } else {
//                       handleSelectFlight(direction, { flightDetails: pricing});
//                     }
//                   }}
//                   className={`text-xs font-medium px-3 py-1.5 rounded-md hover:shadow-sm transition flex items-center ${
//                     isSelected ? "bg-green-500 text-white" : `bg-gradient-to-r ${accentGradient} text-white`
//                   }`}
//                 >
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-3 w-3 mr-0.5"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d={isSelected ? "M5 13l4 4L19 7" : "M12 19l9 2-9-18-9 18 9-2zm0 0v-8"}
//                     />
//                   </svg>
//                   {isSelected ? "Selected" : "Select"}
//                 </button>
//               </div>
//             </div>
//           </div>

//           {isSelected && (
//             <div
//               className={`${
//                 colorScheme.primary === "blue"
//                   ? "bg-blue-50 border-blue-100"
//                   : colorScheme.primary === "orange" && bookingClass === "First"
//                   ? "bg-orange-100 border-orange-200"
//                   : "bg-orange-50 border-orange-100"
//               } border-t p-3 transition-all duration-300`}
//             >
//               <div className="flex border-b border-gray-200 mb-4">
//                 <button
//                   className={`px-4 py-2 text-sm font-medium ${activeTabs === 'flight-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
//                   onClick={() => setActiveTabs('flight-details')}
//                 >
//                   Flight Details
//                 </button>
//                 <button
//                   className={`px-4 py-2 text-sm font-medium ${activeTabs === 'baggage-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
//                   onClick={() => setActiveTabs('baggage-details')}
//                 >
//                   Baggage Details
//                 </button>
//                 <button
//                   className={`px-4 py-2 text-sm font-medium ${activeTabs === 'passenger-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
//                   onClick={() => setActiveTabs('passenger-details')}
//                 >
//                   Passenger Details
//                 </button>
//                 <button
//                   className={`px-4 py-2 text-sm font-medium ${activeTabs === 'cancellation-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
//                   onClick={() => setActiveTabs('cancellation-details')}
//                 >
//                   Cancellation & Change
//                 </button>
//               </div>

//               {activeTabs === 'flight-details' && (
//                 <div>
//                   <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                       />
//                     </svg>
//                     Flight Details
//                   </h3>
//                   {bookingInfo.map((leg, legIndex) => (
//                     <div key={leg.segmentDetails.Key} className="mb-3 last:mb-0">
//                       <div className="flex items-start">
//                         <div
//                           className={`h-5 w-5 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center mr-2 mt-0.5`}
//                         >
//                           <span className="text-[10px] font-medium text-white">{legIndex + 1}</span>
//                         </div>
//                         <div className="flex-1">
//                           <div className="flex justify-between items-start">
//                           <div>
//                             <p className="font-medium text-gray-800 text-xs flex items-center">
//                               <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 className={`h-3.5 w-3.5 mr-1 ${accentColor}`}
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 stroke="currentColor"
//                               >
//                                 <path
//                                   strokeLinecap="round"
//                                   strokeLinejoin="round"
//                                   strokeWidth={2}
//                                   d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
//                                 />
//                               </svg>
//                               {leg.segmentDetails.Origin}
//                               {leg?.segmentDetails?.['air:FlightDetailsRef']?.FlightDetail?.OriginTerminal &&
//                                 ` (Terminal ${leg.segmentDetails['air:FlightDetailsRef'].FlightDetail.OriginTerminal})`}
//                               &nbsp;→&nbsp;
//                               {leg.segmentDetails.Destination}
//                               {leg?.segmentDetails?.['air:FlightDetailsRef']?.FlightDetail?.DestinationTerminal &&
//                                 ` (Terminal ${leg.segmentDetails['air:FlightDetailsRef'].FlightDetail.DestinationTerminal})`}
//                             </p>

//                             <p className={`text-[11px] ${accentColor} flex items-center mt-0.5`}>
//                               <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 className="h-2.5 w-2.5 mr-0.5"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 stroke="currentColor"
//                               >
//                                 <path
//                                   strokeLinecap="round"
//                                   strokeLinejoin="round"
//                                   strokeWidth={2}
//                                   d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                                 />
//                               </svg>
//                               {leg.segmentDetails.Carrier} {leg.segmentDetails.FlightNumber} •{" "}
//                               {leg.segmentDetails.Equipment || "N/A"}
//                             </p>
//                           </div>
//                             <span
//                               className={`text-[11px] ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-1.5 py-0.5 rounded flex items-center font-medium`}
//                             >
//                               <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 className="h-2.5 w-2.5 mr-0.5"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 stroke="currentColor"
//                               >
//                                 <path
//                                   strokeLinecap="round"
//                                   strokeLinejoin="round"
//                                   strokeWidth={2}
//                                   d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                                 />
//                               </svg>
//                               {calculateDuration(leg.segmentDetails.DepartureTime, leg.segmentDetails.ArrivalTime)}
//                             </span>
//                           </div>
//                           <div className="mt-2 grid grid-cols-2 gap-2">
//                             <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
//                               <p className={`text-[11px] ${accentColor} flex items-center`}>
//                                 <svg
//                                   xmlns="http://www.w3.org/2000/svg"
//                                   className="h-2.5 w-2.5 mr-0.5 transform rotate-45"
//                                   fill="none"
//                                   viewBox="0 0 24 24"
//                                   stroke="currentColor"
//                                 >
//                                   <path
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     strokeWidth={2}
//                                     d="M5 10l7-7m0 0l7 7m-7-7v18"
//                                   />
//                                 </svg>
//                                 Departure
//                               </p>
//                               <p className="text-xs font-medium text-gray-800 mt-0.5">
//                                 {new Date(leg.segmentDetails.DepartureTime).toLocaleTimeString("en-US", {
//                                   hour: "2-digit",
//                                   minute: "2-digit",
//                                 })}
//                               </p>
//                             </div>
//                             <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
//                               <p className={`text-[11px] ${accentColor} flex items-center`}>
//                                 <svg
//                                   xmlns="http://www.w3.org/2000/svg"
//                                   className="h-2.5 w-2.5 mr-0.5 transform -rotate-45"
//                                   fill="none"
//                                   viewBox="0 0 24 24"
//                                   stroke="currentColor"
//                                 >
//                                   <path
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     strokeWidth={2}
//                                     d="M19 14l-7 7m0 0l-7-7m7 7V3"
//                                   />
//                                 </svg>
//                                 Arrival
//                               </p>
//                               <p className="text-xs font-medium text-gray-800 mt-0.5">
//                                 {new Date(leg.segmentDetails.ArrivalTime).toLocaleTimeString("en-US", {
//                                   hour: "2-digit",
//                                   minute: "2-digit",
//                                 })}
//                               </p>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                       {legIndex < bookingInfo.length - 1 && (
//                         <div className="p-2 rounded-md mt-2">
//                           <div className="flex items-center justify-center space-x-2">
//                             <Clock className="h-4 w-4 text-orange-600" />
//                             <p className="text-sm font-semibold text-orange-700">
//                               Layover in {leg?.segmentDetails?.Destination}
//                             </p>
//                           </div>
//                           <p className="text-sm flex items-center justify-center font-medium">
//                             {calculateDuration(leg?.segmentDetails?.ArrivalTime, bookingInfo[legIndex + 1]?.segmentDetails?.DepartureTime)}
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                   {TotalPrice && (
//                     <div className={`mt-3 pt-3 border-t ${accentBorder}`}>
//                       <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
//                         <svg
//                           xmlns="http://www.w3.org/2000/svg"
//                           className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
//                           fill="none"
//                           viewBox="0 0 24 24"
//                           stroke="currentColor"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth={2}
//                             d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                           />
//                         </svg>
//                         Price Breakdown
//                       </h3>
//                       <div className="space-y-1.5">
//                         <div className="flex justify-between text-xs">
//                           <span className={`${accentColor}`}>Base Fare</span>
//                           <span className="font-medium">₹{BasePrice}</span>
//                         </div>
//                         <div className="flex justify-between text-xs">
//                           <span className={`${accentColor}`}>Taxes & Fees</span>
//                           <span className="font-medium">₹{taxes}</span>
//                         </div>
//                         <div className={`flex justify-between text-xs font-semibold pt-2 mt-1 border-t ${accentBorder}`}>
//                           <span className="text-gray-800">Total</span>
//                           <span className={accentColor.replace("text-", "text-")}>₹{TotalPrice}</span>
//                         </div>
//                         {/* <div className="text-xs mt-2">
//                           <p className={`${accentColor}`}>
//                             Equipment: {bookingInfo.map((leg) => leg.segmentDetails.Equipment || "N/A").join(", ")}
//                           </p>
//                           <p className={`${accentColor}`}>
//                             Total Travel Time: {pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.TravelTime || duration}
//                           </p>
//                         </div> */}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               )}
        
//               {activeTabs === 'baggage-details' && (
//                 <div>
//                   <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M12 11c0-1.1.9-2 2-2h2a2 2 0 012 2v3a2 2 0 01-2 2h-2a2 2 0 01-2-2v-3zm0 0V7a4 4 0 00-4-4H6a4 4 0 00-4 4v10a4 4 0 004 4h2a4 4 0 004-4v-4"
//                       />
//                     </svg>
//                     Baggage Details
//                   </h3>
//                   {pricing?.['air:AirPricingInfo'].map((info, infoIndex) => (
//                     <div key={info.Key} className="mb-4">
//                       <p className="text-sm font-semibold text-gray-800 mb-2">
//                         {info?.['air:PassengerType']?.Code === 'ADT'
//                           ? 'Adult'
//                           : info?.['air:PassengerType']?.Code === 'CNN'
//                           ? 'Child'
//                           : 'Infant'}
//                       </p>
//                       <div className="overflow-x-auto">
//                         <table className={`w-full text-left border-collapse ${accentBorder}`}>
//                           <thead>
//                             <tr className="bg-gray-50">
//                               <th className={`px-4 py-2 text-xs font-medium ${accentColor} border-b`}>Flight</th>
//                               <th className={`px-4 py-2 text-xs font-medium ${accentColor} border-b`}>Check-in Baggage</th>
//                               {/* <th className={`px-4 py-2 text-xs font-medium ${accentColor} border-b`}>Check-in Pieces</th> */}
//                               {/* <th className={`px-4 py-2 text-xs font-medium ${accentColor} border-b`}>Additional Fees</th> */}
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {(Array.isArray(info?.['air:FlightOptionsList']?.['air:FlightOption']) 
//                               ? info['air:FlightOptionsList']['air:FlightOption'] 
//                               : [info['air:FlightOptionsList']?.['air:FlightOption']]
//                             ).flatMap((flightOption) =>
//                               (Array.isArray(flightOption?.['air:Option']) 
//                                 ? flightOption['air:Option'] 
//                                 : [flightOption?.['air:Option']]
//                               ).flatMap((option) => 
//                                 (Array.isArray(option?.['air:BookingInfo']) 
//                                   ? option['air:BookingInfo'] 
//                                   : [option?.['air:BookingInfo']]
//                                 ).map((booking, bookingIndex) =>{
//                                   // console.log( booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:NumberOfPieces'] )
//                                   return (
//                                   <tr key={booking.SegmentRef} className="border-b">
//                                   <td className={`px-4 py-2 text-xs ${accentColor}`}>
//                                       {booking.segmentDetails?.Origin || 'N/A'} → {booking.segmentDetails?.Destination || 'N/A'}
//                                       <br />
//                                       <span className="inline-flex items-center justify-center text-[10px] font-normal bg-blue-600 rounded px-2 py-0.5 text-white mt-1">
//                                         {booking.segmentDetails?.FlightNumber || 'Flight #'}
//                                       </span>
//                                     </td>
//                                     <td className={`px-4 py-2 text-xs ${accentColor}`}>
//                                       {booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Value 
//                                         ? `${booking.fareInfoDetails['air:BaggageAllowance']['air:MaxWeight'].Value} ${booking.fareInfoDetails['air:BaggageAllowance']['air:MaxWeight'].Unit}` 
//                                         : "0 Kgs"}
//                                     </td>
//                                     {/* <td className={`px-4 py-2 text-xs ${accentColor}`}>
//                                       {booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:NumberOfPieces']?.Value 
//                                         ? `${booking.fareInfoDetails['air:BaggageAllowance']['air:NumberOfPieces'].Value} ${booking.fareInfoDetails['air:BaggageAllowance']['air:NumberOfPieces'].Unit}` 
//                                         : "0 Pieces"}
//                                     </td> */}
//                                     {/* <td className={`px-4 py-2 text-xs ${accentColor}`}>
//                                       {pricing.baggageInfo?.additionalFees || "Additional fees may apply for extra baggage. Contact airline for details."}
//                                     </td> */}
//                                   </tr>
//                                 )})
//                               )
//                             )}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {activeTabs === 'passenger-details' && (
//                 <div>
//                   <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M12 4.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 0c2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4 1.79-4 4-4zm0 10.5c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
//                       />
//                     </svg>
//                     Passenger Details
//                   </h3>
//                   {pricing?.['air:AirPricingInfo']
//                     // Sort by type: ADT → CNN → INF
//                     .slice() // avoid mutating original
//                     .sort((a, b) => {
//                       const order = { 'ADT': 1, 'CNN': 2, 'INF': 3 };
//                       return order[a?.['air:PassengerType']?.Code] - order[b?.['air:PassengerType']?.Code];
//                     })
//                     .map((info, infoIndex) => (
//                       <div key={info.Key} className="mb-4">
//                         <p className="text-sm font-semibold text-gray-800 mb-2">
//                           {info?.['air:PassengerType']?.Code === 'ADT'
//                             ? `Adult (${searchParams.adults || 1})`
//                             : info?.['air:PassengerType']?.Code === 'CNN'
//                             ? `Child (${searchParams.children || 0})`
//                             : `Infant (${searchParams.infants || 0})`}
//                         </p>

//                         <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
//                           <div className="space-y-1.5">
//                             <div className="flex justify-between text-xs">
//                               <span className={`${accentColor}`}>Base Fare</span>
//                               <span className="font-medium">₹{stripCurrency(info.BasePrice)}</span>
//                             </div>
//                             <div className="flex justify-between text-xs">
//                               <span className={`${accentColor}`}>Taxes & Fees</span>
//                               <span className="font-medium">₹{stripCurrency(info.Taxes)}</span>
//                             </div>
//                             <div className={`flex justify-between text-xs font-semibold pt-2 mt-1 border-t ${accentBorder}`}>
//                               <span className="text-gray-800">Total</span>
//                               <span className={accentColor.replace("text-", "text-")}>₹{stripCurrency(info.TotalPrice)}</span>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     ))}

//                 </div>
//               )}

//              {activeTabs === 'cancellation-details' && (
//                 <div>
//                   <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
//                       />
//                     </svg>
//                     Cancellation & Change Details
//                   </h3>
//                   {pricing?.['air:AirPricingInfo'].map((info, infoIndex) => (
//                     <div key={info.Key} className="mb-4">
//                       <p className="text-sm font-semibold text-gray-800 mb-2">
//                         {info?.['air:PassengerType']?.Code === 'ADT'
//                           ? `Adult (${searchParams.adults || 1})`
//                           : info?.['air:PassengerType']?.Code === 'CNN'
//                           ? `Child (${searchParams.children || 0})`
//                           : `Infant (${searchParams.infants || 0})`}
//                       </p>
//                       <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
//                         <div className="space-y-1.5">
//                           <div className="flex justify-between text-xs">
//                             <span className={`${accentColor}`}>Cancellation Fee</span>
//                             <span className="font-medium">
//                               {info?.['air:CancelPenalty']?.['air:Amount']
//                                 ? `₹${stripCurrency(info['air:CancelPenalty']['air:Amount'])}`
//                                 : "Contact airline for details"}
//                             </span>
//                           </div>
//                           <div className="flex justify-between text-xs">
//                             <span className={`${accentColor}`}>Change Fee</span>
//                             <span className="font-medium">
//                               {info?.['air:ChangePenalty']?.['air:Amount']
//                                 ? `₹${stripCurrency(info['air:ChangePenalty']['air:Amount'])}`
//                                 : "Contact airline for details"}
//                             </span>
//                           </div>
//                           {/* <div className="flex justify-between text-xs">
//                             <span className={`${accentColor}`}>Refund Eligibility</span>
//                             <span className="font-medium">
//                               {info?.Refundable ? "Refundable subject to fare rules" : "Non-refundable"}
//                             </span>
//                           </div> */}
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {TotalPrice && (
//                 <div className={`mt-3 pt-3 border-t ${accentBorder}`}>
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handleBookNow();
//                     }}
//                     className={`w-full bg-gradient-to-r ${accentGradient} text-white py-2 rounded-md font-medium hover:shadow-sm transition flex items-center justify-center text-sm ${accentHover}`}
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3.5 w-3.5 mr-1.5"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
//                       />
//                     </svg>
//                     Book Now
//                   </button>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>
//     );
//   };

//   // Render multi-city tabs
//   const renderMultiCityTabs = () => {
//     if (tripType !== "multi-city") return null

//     const segmentKeys = Object.keys(flightsData)
//       .filter((key) => key.startsWith("group"))
//       .sort()

//     return (
//       <div className="mb-6 border-b border-gray-200">
//         <div className="flex overflow-x-auto scrollbar-hide">
//           {segmentKeys.map((segmentKey) => {
//             const segmentIndex = segmentKey.replace("group", "")
//             const segmentName =
//               multiCityData && multiCityData[segmentIndex]
//                 ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
//                 : `Segment ${Number.parseInt(segmentIndex) + 1}`

//             const isSelected = activeTab === segmentKey
//             const isComplete = selectedFlight && selectedFlight[segmentKey]

//             return (
//               <button
//                 key={segmentKey}
//                 onClick={() => setActiveTab(segmentKey)}
//                 className={`px-4 py-3 whitespace-nowrap font-medium text-sm transition-all duration-300 relative ${
//                   isSelected ? "text-orange-600 border-b-2 border-orange-500" : "text-gray-600 hover:text-orange-500"
//                 }`}
//               >
//                 {segmentName}
//                 {isComplete && <span className="absolute top-2 right-1 h-2 w-2 bg-green-500 rounded-full"></span>}
//               </button>
//             )
//           })}
//         </div>
//       </div>
//     )
//   }
//     // Render selected flights summary with booking class colors
//   const renderSelectedFlightsSummary = () => {

//     const hasSelectedFlights = (() => {
//       if (tripType === "multi-city") {
//         return (
//           selectedFlight && Object.keys(selectedFlight).some((key) => key.startsWith("group") && selectedFlight[key])
//         )
//       } else {
//         return selectedFlight && (selectedFlight.outbound || selectedFlight.inbound)
//       }
//     })()

//     // if (!hasSelectedFlights) return null
//     if (!hasSelectedFlights || Object.keys(hasSelectedFlights).length === 0) return null;

//     const colorScheme = getColorScheme(bookingClass)
//     const { baseStyle, headerStyle } = getCardStyle(bookingClass)
//     const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

//     // Helper function to calculate total price
//     const getTotalPrice = () => {
//       let totalPrice = 0

//       if (tripType === "multi-city") {
//         Object.keys(selectedFlight).forEach((key) => {
//           if (key.startsWith("group") && selectedFlight[key]?.flightDetails) {
//             totalPrice = stripCurrency(selectedFlight[key].flightDetails.TotalPrice || "0")         
//           }
//         })
//       } else {
//         if (selectedFlight?.outbound?.flightDetails) {
//           totalPrice += stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice || "0")         
//         }
//         if (selectedFlight?.inbound?.flightDetails) {         
//           totalPrice += stripCurrency( selectedFlight.inbound.flightDetails.TotalPrice || "0")          
//         }
//       }
//       return totalPrice
//     }

//     const getMultiCityTotalPrice = () => {
//       let totalPrice = 0
//       Object.keys(selectedFlight).forEach((key) => {
//         if (key.startsWith("group") && selectedFlight[key]?.flightDetails?.['air:AirPricingInfo']) {
//           selectedFlight[key].flightDetails?.['air:AirPricingInfo'].forEach((pricing) => {
//             totalPrice += stripCurrency(pricing.TotalPrice || "0")
//           })
//         }
//       })
//       return totalPrice.toFixed(2)
//     }
     
//     // console.log(selectedFlight)
//      const getDisplayedFareName = () => {
//       if (!selectedFare || !selectedFare.selectedPricingSolutions) {
//         return bookingClass
//       }
      
//       if(selectedFlight.outbound){
//         const match = selectedFare.selectedPricingSolutions.find(
//         (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
//         )
//         if (!match) {
//         return bookingClass
//         }
//         return fareNameOutbound || bookingClass
//       }else if(selectedFlight.inbound){
//         const match = selectedFare.selectedPricingSolutions.find(
//         (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.inbound.flightDetails.uniqueKey,
//         )
//         if (!match) {
//         return bookingClass
//         }
//         return fareNameInbound || bookingClass
//       }

//       // const match = selectedFare.selectedPricingSolutions.find(
//       //   (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
//       // )
//       // if (tripType === "multi-city") {
//       //   return fareNamesByGroup[direction] || bookingClass
//       // } else {
//       //   if (selectedFlight.outbound) {
          
//       //   } else if (selectedFlight.inbound) {
//       //     return fareNameInbound || bookingClass
//       //   }
//       // }

//       return bookingClass
//     }

//     const getDisplayedFarePricing = (direction) => {
     
//       if(direction === "outbound"){
//         if (!selectedFare || !selectedFare.selectedPricingSolutions) {
//           return stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice)
//         }
//           console.log(selectedFare)
//           console.log(selectedFlight)

//           const match = selectedFare.selectedPricingSolutions.find(
//           (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
//           )
//           console.log(match)
//           if (!match) {
//           return stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice)
//           }
//           return farePricingOutbound || stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice)
//       }
//       if(direction === "inbound"){
//         if (!selectedFare || !selectedFare.selectedPricingSolutions) {
//           return stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice)
//         }
//         console.log(selectedFare)
//         console.log(selectedFlight)
          
//         const match = selectedFare.selectedPricingSolutions.find(
//         (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.inbound.flightDetails.uniqueKey,
//         )
//         console.log(match)

//         if (!match) {
//         return stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice)
//         }
//         return farePricingInbound || stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice)
//       }
//       if(tripType === "multi-city"){
//         return farePricingsByGroup[direction]       
//       }
//       if (tripType === "multi-city") {
//         return farePricingsByGroup[direction] 
//       } else {
//         if (direction === "outbound") {
//           return farePricingOutbound || stripCurrency(selectedFlight.outbound.flightDetails.TotalPrice)
//         } else if (direction === "inbound") {
//           return farePricingInbound || stripCurrency(selectedFlight.inbound.flightDetails.TotalPrice)
//         }
//       }
//     }

//     let BookingInfos = null;
//     if(selectedFlight.outbound){
//       const BookingInfo = selectedFlight.outbound.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
//       BookingInfos = Array.isArray(BookingInfo) ? BookingInfo : [BookingInfo];
//     }   
//     let BookingInfosIB = null    
//     if(selectedFlight.inbound){
//       const BookingInfoIB = selectedFlight.inbound.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']
//       BookingInfosIB = Array.isArray(BookingInfoIB) ? BookingInfoIB : [BookingInfoIB];
//     }
    
//     return (
//       <div className={`mt-8 ${baseStyle} ${headerStyle} p-6`} data-aos="fade-up">
//         <h2 className={`text-2xl font-bold text-gray-800 mb-6 pb-3 border-b ${accentBorder} flex items-center`}>
//           <svg className={`h-6 w-6 ${accentColor} mr-2`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
//             />
//           </svg>
//           Selected Flights Summary
//         </h2>
              
//         <div
//           className={`grid grid-cols-1 ${
//             tripType === "round-trip" && selectedFlight.outbound && selectedFlight.inbound
//               ? "lg:grid-cols-2"
//               : "lg:grid-cols-1 gap-6"
//           } gap-6`}
//         >
//           {/* Multi-city flight summaries */}
//           {tripType === "multi-city" &&
//             Object.keys(selectedFlight)
//               .filter((key) => key.startsWith("group") && selectedFlight[key])
//               .map((segmentKey, index) => {

//                 const segment = selectedFlight[segmentKey]
//                 const bookingInfo = segment.flightDetails?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']

//                 const bookingInfos = Array.isArray(bookingInfo) ? bookingInfo : [bookingInfo]
         
//                 if (!segment) return null

//                 const segmentIndex = segmentKey.replace("group", "")
//                 const segmentName = multiCityData && multiCityData[segmentIndex]
//                     ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
//                     : `Segment ${Number.parseInt(segmentIndex) + 1}`
//                 // console.log(segmentKey)
//                 return (
//                   <div key={segmentKey} className={`${baseStyle}`}>
//                     <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
//                       <div className="flex items-center">
//                         <div
//                           className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
//                         >
//                           <img
//                             src={getAirlineLogo(bookingInfos[0]?.segmentDetails.Carrier) || "/placeholder.svg"}
//                             alt={bookingInfos[0]?.segmentDetails.Carrier}
//                             className="h-8 w-full object-contain"
//                           />
//                         </div>
//                         <div>
//                           <p
//                             className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
//                           >
//                             {segmentName}
//                           </p>
//                           <p
//                             className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
//                           >
//                             {bookingInfos[0]?.segmentDetails.Carrier} •{" "}
//                             {bookingInfos[0]?.segmentDetails.FlightNumber}
//                           </p>
//                           <div
//                             className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
//                           >
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               className="h-3 w-3 mr-1"
//                               fill="none"
//                               viewBox="0 0 24 24"
//                               stroke="currentColor"
//                             >
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 strokeWidth={2}
//                                 d="M13 5l7 7-7 7M5 5l7 7-7 7"
//                               />
//                             </svg>
//                             {bookingInfos.length === 1
//                               ? "Nonstop"
//                               : `${bookingInfos.length - 1} stop${bookingInfos.length > 2 ? "s" : ""}`}
//                           </div>
//                         </div>
//                       </div>

//                       <div className="text-right">
//                         <p
//                           className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
//                         >
//                           {selectedFare
//                             ? getDisplayedFarePricing(segmentKey)
//                             : segment.flightDetails?.['air:AirPricingInfo'] &&
//                                 segment.flightDetails?.['air:AirPricingInfo'].length > 0
//                               ? `₹${stripCurrency(segment.flightDetails.TotalPrice)}`
//                               : "Price unavailable"}                            
//                         </p>
//                         <p
//                           className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             className="h-3 w-3 mr-1"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             stroke="currentColor"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth={2}
//                               d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                             />
//                           </svg>
//                           Total
//                         </p>
//                       </div>
//                     </div>

//                     <div className="p-4">
//                       <div className="flex items-center justify-between">
//                         {/* Departure */}
//                         <div className="text-center">
//                           <div className="flex items-center justify-center mb-1">
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               className={`h-4 w-4 ${accentColor} mr-1`}
//                               fill="none"
//                               viewBox="0 0 24 24"
//                               stroke="currentColor"
//                             >
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 strokeWidth={2}
//                                 d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                               />
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 strokeWidth={2}
//                                 d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                               />
//                             </svg>
//                             <p className="text-base font-bold text-gray-800">
//                               {bookingInfos[0]?.segmentDetails.Origin}
//                             </p>
//                           </div>
//                           <div className="flex items-center justify-center">
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-400").replace("-500", "-400")} mr-1`}
//                               fill="none"
//                               viewBox="0 0 24 24"
//                               stroke="currentColor"
//                             >
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 strokeWidth={2}
//                                 d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                               />
//                             </svg>
//                             <p className="text-xs text-gray-600">
//                               {new Date(bookingInfos[0]?.segmentDetails.DepartureTime).toLocaleTimeString(
//                                 "en-US",
//                                 {
//                                   hour: "2-digit",
//                                   minute: "2-digit",
//                                 },
//                               )}
//                             </p>
//                           </div>
//                         </div>

//                         {/* Flight path */}
//                         <div className="mx-2 flex-1 relative">
//                           <div className="absolute inset-0 flex items-center">
//                             <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
//                           </div>
//                           <div className="relative flex justify-center">
//                             <div className={`${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} p-0.5`}>
//                               <span
//                                 className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} px-2 py-0.5 rounded-full flex items-center font-medium`}
//                               >
//                                 <svg
//                                   xmlns="http://www.w3.org/2000/svg"
//                                   className="h-3 w-3 mr-0.5"
//                                   fill="none"
//                                   viewBox="0 0 24 24"
//                                   stroke="currentColor"
//                                 >
//                                   <path
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     strokeWidth={2}
//                                     d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                                   />
//                                 </svg>
//                                 {calculateDuration(
//                                   bookingInfos[0]?.segmentDetails.DepartureTime,
//                                   bookingInfos[bookingInfos.length - 1]?.segmentDetails.ArrivalTime,
//                                 )}
//                               </span>
//                             </div>
//                           </div>
//                         </div>

//                         {/* Arrival */}
//                         <div className="text-center">
//                           <div className="flex items-center justify-center mb-1">
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               className={`h-4 w-4 ${accentColor} mr-1`}
//                               fill="none"
//                               viewBox="0 0 24 24"
//                               stroke="currentColor"
//                             >
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 strokeWidth={2}
//                                 d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                               />
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 strokeWidth={2}
//                                 d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                               />
//                             </svg>
//                             <p className="text-base font-bold text-gray-800">
//                               {
//                                 bookingInfos[bookingInfos.length - 1]?.segmentDetails.Destination
//                               }
//                             </p>
//                           </div>
//                           <div className="flex items-center justify-center">
//                             <svg
//                               xmlns="http://www.w3.org/2000/svg"
//                               className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-500").replace("-500", "-500")} mr-1`}
//                               fill="none"
//                               viewBox="0 0 24 24"
//                               stroke="currentColor"
//                             >
//                               <path
//                                 strokeLinecap="round"
//                                 strokeLinejoin="round"
//                                 strokeWidth={2}
//                                 d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                               />
//                             </svg>
//                             <p className="text-xs text-gray-600">
//                               {new Date(
//                                bookingInfos[bookingInfos.length - 1]?.segmentDetails.ArrivalTime,
//                               ).toLocaleTimeString("en-US", {
//                                 hour: "2-digit",
//                                 minute: "2-digit",
//                               })}
//                             </p>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="mt-2 text-center">
//                         <p
//                           className={`text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")} flex items-center justify-center`}
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             className="h-3 w-3 mr-1"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             stroke="currentColor"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth={2}
//                               d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                             />
//                           </svg>
//                           {formatDate(bookingInfos[0]?.segmentDetails.DepartureTime)}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 )
//               })}

//           {/* Outbound Flight Summary */}
//           {selectedFlight.outbound && (
//             <div className={baseStyle}>
//               <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
//                 <div className="flex items-center">
//                   <div
//                     className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
//                   >
//                     <img
//                       src={
//                         getAirlineLogo(BookingInfos[0]?.segmentDetails.Carrier) ||
//                         "/placeholder.svg" ||
//                         "/placeholder.svg"
//                       }
//                       alt={BookingInfos[0]?.segmentDetails.Carrier}
//                       className="h-8 w-full object-contain"
//                     />
//                   </div>
//                   <div>
//                     <p
//                       className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
//                     >
//                       {BookingInfos[0]?.segmentDetails.Carrier} •{" "}
//                       {BookingInfos[0]?.segmentDetails.FlightNumber}
//                     </p>
//                     <div
//                       className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
//                     >
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className="h-3 w-3 mr-1"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M13 5l7 7-7 7M5 5l7 7-7 7"
//                         />
//                       </svg>
//                       {BookingInfos.length === 1
//                         ? "Nonstop"
//                         : `${BookingInfos?.length - 1} stop${BookingInfos?.length > 2 ? "s" : ""}`}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="text-right">
//                   <p
//                     className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
//                   >
//                     {/* {selectedFare && selectedFare.outbound
//                       ? `${selectedFare.outbound.amount.toLocaleString("en-IN")}`
//                       : selectedFlight.outbound.flightDetails.pricingInfoDetails &&
//                           selectedFlight.outbound.flightDetails.pricingInfoDetails.length > 0
//                         ? `₹${stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)}`
//                         : "Price unavailable"} */}

//                         ₹{getDisplayedFarePricing("outbound")}
//                   </p>
//                   <p
//                     className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3 w-3 mr-1"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                       />
//                     </svg>
//                     Total
//                   </p>
//                 </div>
//               </div>

//               <div className="p-4">
//                 <div className="flex items-center justify-between">
//                   {/* Departure */}
//                   <div className="text-center">
//                     <div className="flex items-center justify-center mb-1">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-4 w-4 ${accentColor} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                         />
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                         />
//                       </svg>
//                       <p className="text-base font-bold text-gray-800">
//                         {BookingInfos[0]?.segmentDetails.Origin}
//                       </p>
//                     </div>
//                     <div className="flex items-center justify-center">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-400").replace("-500", "-400")} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                         />
//                       </svg>
//                       <p className="text-xs text-gray-600">
//                         {new Date(
//                           BookingInfos[0]?.segmentDetails.DepartureTime,
//                         ).toLocaleTimeString("en-US", {
//                           hour: "2-digit",
//                           minute: "2-digit",
//                         })}
//                       </p>
//                     </div>
//                   </div>

//                   {/* Flight path */}
//                   <div className="mx-2 flex-1 relative">
//                     <div className="absolute inset-0 flex items-center">
//                       <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
//                     </div>
//                     <div className="relative flex justify-center">
//                       <div className={`${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} p-0.5`}>
//                         <span
//                           className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} px-2 py-0.5 rounded-full flex items-center font-medium`}
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             className="h-3 w-3 mr-0.5"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             stroke="currentColor"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth={2}
//                               d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                             />
//                           </svg>
//                           {calculateDuration(
//                             BookingInfos[0]?.segmentDetails.DepartureTime,
//                             BookingInfos[0]?.segmentDetails.ArrivalTime,
//                           )}
//                         </span>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Arrival */}
//                   <div className="text-center">
//                     <div className="flex items-center justify-center mb-1">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-4 w-4 ${accentColor} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                         />
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                         />
//                       </svg>
//                       <p className="text-base font-bold text-gray-800">
//                         {BookingInfos[BookingInfos.length - 1]?.segmentDetails.Destination}
//                         {/* { BookingInfos[0]?.segmentDetails.Destination} */}
//                       </p>
//                     </div>
//                     <div className="flex items-center justify-center">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-500").replace("-500", "-500")} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                         />
//                       </svg>
//                       <p className="text-xs text-gray-600">
//                         {new Date(BookingInfos[BookingInfos.length - 1]?.segmentDetails.ArrivalTime).toLocaleTimeString("en-US", {
//                           hour: "2-digit",
//                           minute: "2-digit",
//                         })}
//                 {/* {new Date(
//                           selectedFlight.outbound.flightDetails.segmentDetails[
//                             selectedFlight.outbound.flightDetails.segmentDetails.length - 1
//                           ].ArrivalTime,
//                         ).toLocaleTimeString("en-US", {
//                           hour: "2-digit",
//                           minute: "2-digit",
//                         })} */}                        
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mt-2 text-center">
//                   <p
//                     className={`text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")} flex items-center justify-center`}
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3 w-3 mr-1"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                       />
//                     </svg>
//                     {formatDate(BookingInfos[0]?.segmentDetails.DepartureTime)}
//                   </p>
//                 </div>
//               </div>

//               <div className="px-4 pb-4">
//                 <div className="flex justify-between items-center">
//                   <span
//                     className={`text-xs font-semibold py-1 px-2 rounded-full ${accentBg} text-white flex items-center shadow-xs`}
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3 w-3 mr-0.5"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
//                       />
//                     </svg>
//                     {/* {fareNameOutbound || bookingClass} */}
//                     {getDisplayedFareName()}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Inbound Flight Summary */}
//           {tripType === "round-trip" && selectedFlight.inbound && (
//             <div className={baseStyle}>
//               <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
//                 <div className="flex items-center">
//                   <div
//                     className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
//                   >
//                     <img
//                       src={
//                         getAirlineLogo(BookingInfosIB[0]?.segmentDetails.Carrier) ||
//                         "/placeholder.svg" ||
//                         "/placeholder.svg"
//                       }
//                       alt={BookingInfosIB[0]?.segmentDetails.Carrier}
//                       className="h-8 w-full object-contain"
//                     />
//                   </div>
//                   <div>
//                     <p
//                       className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
//                     >
//                       {BookingInfosIB[0]?.segmentDetails.Carrier} •{" "}
//                       {BookingInfosIB[0]?.segmentDetails.FlightNumber}
//                     </p>
//                     <div
//                       className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
//                     >
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className="h-3 w-3 mr-1"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M13 5l7 7-7 7M5 5l7 7-7 7"
//                         />
//                       </svg>
//                       {BookingInfosIB.length === 1
//                         ? "Nonstop"
//                         : `${BookingInfosIB.length - 1} stop${BookingInfosIB.length > 2 ? "s" : ""}`}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="text-right">
//                   <p
//                     className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
//                   >
//                     {/* {selectedFare && selectedFare.return
//                       ? `₹${selectedFare.return.amount.toLocaleString("en-IN")}`
//                       : selectedFlight.inbound.flightDetails.pricingInfoDetails &&
//                           selectedFlight.inbound.flightDetails.pricingInfoDetails.length > 0
//                         ? `₹${stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)}`
//                         : "Price unavailable"} */}
//                         ₹{getDisplayedFarePricing("inbound")}
//                   </p>
//                   <p
//                     className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3 w-3 mr-1"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                       />
//                     </svg>
//                     Total
//                   </p>
//                 </div>
//               </div>

//               <div className="p-4">
//                 <div className="flex items-center justify-between">
//                   {/* Departure */}
//                   <div className="text-center">
//                     <div className="flex items-center justify-center mb-1">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-4 w-4 ${accentColor} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                         />
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                         />
//                       </svg>
//                       <p className="text-base font-bold text-gray-800">
//                         {BookingInfosIB[0]?.segmentDetails.Origin}
//                       </p>
//                     </div>
//                     <div className="flex items-center justify-center">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-400").replace("-500", "-400")} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                         />
//                       </svg>
//                       <p className="text-xs text-gray-600">
//                         {new Date(
//                           BookingInfosIB[0]?.segmentDetails.DepartureTime,
//                         ).toLocaleTimeString("en-US", {
//                           hour: "2-digit",
//                           minute: "2-digit",
//                         })}
//                       </p>
//                     </div>
//                   </div>

//                   {/* Flight path */}
//                   <div className="mx-2 flex-1 relative">
//                     <div className="absolute inset-0 flex items-center">
//                       <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
//                     </div>
//                     <div className="relative flex justify-center">
//                       <div className={`${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} p-0.5`}>
//                         <span
//                           className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} px-2 py-0.5 rounded-full flex items-center font-medium`}
//                         >
//                           <svg
//                             xmlns="http://www.w3.org/2000/svg"
//                             className="h-3 w-3 mr-0.5"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                             stroke="currentColor"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth={2}
//                               d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                             />
//                           </svg>
//                           {calculateDuration(
//                             BookingInfosIB[0]?.segmentDetails.DepartureTime,
//                             BookingInfosIB[
//                               BookingInfosIB.length - 1
//                             ]?.segmentDetails.ArrivalTime,
//                           )}
//                         </span>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Arrival */}
//                   <div className="text-center">
//                     <div className="flex items-center justify-center mb-1">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-4 w-4 ${accentColor} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                         />
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                         />
//                       </svg>
//                       <p className="text-base font-bold text-gray-800">
//                         {
//                          BookingInfosIB[
//                             BookingInfosIB.length - 1
//                           ]?.segmentDetails.Destination
//                         }
//                       </p>
//                     </div>
//                     <div className="flex items-center justify-center">
//                       <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-500").replace("-500", "-500")} mr-1`}
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         stroke="currentColor"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth={2}
//                           d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                         />
//                       </svg>
//                       <p className="text-xs text-gray-600">
//                         {new Date(
//                           BookingInfosIB[
//                             BookingInfosIB.length - 1
//                           ]?.segmentDetails.ArrivalTime,
//                         ).toLocaleTimeString("en-US", {
//                           hour: "2-digit",
//                           minute: "2-digit",
//                         })}
//                       </p>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mt-2 text-center">
//                   <p
//                     className={`text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")} flex items-center justify-center`}
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3 w-3 mr-1"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                       />
//                     </svg>
//                     {formatDate(BookingInfosIB[0]?.segmentDetails.DepartureTime)}
//                   </p>
//                 </div>
//               </div>

//               <div className="px-4 pb-4">
//                 <div className="flex justify-between items-center">
//                   <span
//                     className={`text-xs font-semibold py-1 px-2 rounded-full ${accentBg} text-white flex items-center shadow-xs`}
//                   >
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-3 w-3 mr-0.5"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={2}
//                         d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
//                       />
//                     </svg>
//                     {/* {fareNameInbound || bookingClass} */}
//                      {getDisplayedFareName()}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Total Price Summary */}
//         <div className={`mt-6 pt-6 border-t ${accentBorder}`}>
//           <div
//             className={`flex justify-between items-center ${colorScheme.primary === "blue" ? "bg-gradient-to-r from-blue-50 to-blue-50" : "bg-gradient-to-r from-orange-50 to-amber-50"} p-4 rounded-lg border ${accentBorder}`}
//           >
//             <div>
//               <p className="font-semibold text-gray-800">Total Price</p>
//               <p
//                 className={`text-sm ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
//               >
//                 All taxes and fees included
//               </p>
//             </div>
//             <div className="text-right">
//               <p
//                 className={`text-2xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
//               >
//                 {selectedFare
//                   ? `₹${selectedFare.totalAmount?.toLocaleString("en-IN") || "0"}`
//                   : tripType === "multi-city"
//                     ? `₹${getMultiCityTotalPrice()}`
//                     : `₹${getTotalPrice()}`}
//               </p>
//               <p
//                 className={`text-sm ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
//               >
//                 For all passengers
//               </p>
//             </div>
//           </div>

//           {/* Step 1: Proceed Button - Show when flights selected but pricing not loaded */}
//           {!isPricingLoaded && (
//             <div className="mt-6 flex justify-center">
//               <button
//                 onClick={() => {
//                   setProceedClicked(true)
//                   onProceed().finally(() => setProceedClicked(false))
//                 }}
//                 disabled={proceedClicked}
//                 className={`px-8 py-4 ${
//                   proceedClicked
//                     ? "bg-gray-400"
//                     : `${accentBg} hover:${accentBg.replace("bg-", "bg-").replace("-600", "-700").replace("-500", "-600")}`
//                 } text-white font-semibold rounded-lg transition shadow-lg flex items-center`}
//               >
//                 {proceedClicked ? (
//                   <>
//                     <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
//                       <circle
//                         className="opacity-25"
//                         cx="12"
//                         cy="12"
//                         r="10"
//                         stroke="currentColor"
//                         strokeWidth="4"
//                       ></circle>
//                       <path
//                         className="opacity-75"
//                         fill="currentColor"
//                         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                       ></path>
//                     </svg>
//                     Loading Pricing...
//                   </>
//                 ) : (
//                   <>
//                     <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
//                     </svg>
//                     Proceed with selected flights
//                   </>
//                 )}
//               </button>
//             </div>
//           )}

//           {/* Step 2: Pricing loaded message - Show when pricing loaded but fare not selected */}
//           {isPricingLoaded && !selectedFare && (
//             <div className="mt-6 flex justify-center">
//               <div className="bg-green-50 border border-green-200 rounded-lg p-4 max-w-md text-center">
//                 <div className="flex items-center justify-center mb-2">
//                   <svg className="h-6 w-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
//                     />
//                   </svg>
//                   <span className="text-green-800 font-semibold">Pricing Loaded!</span>
//                 </div>
//                 <p className="text-green-700 text-sm">
//                   Please select your preferred fare from the pricing options to continue.
//                 </p>
//               </div>
//             </div>
//           )}

//           {/* Step 3: Continue to Booking - Show only when pricing loaded AND fare selected */}
//           {isPricingLoaded && selectedFare && (
//             <div className="mt-6 flex justify-end">
//               <button
//                 onClick={() => gotoanotherpage()}
//                 className={`bg-gradient-to-r ${accentGradient} text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 
//                         focus:ring-2 focus:ring-${colorScheme.primary}-500 focus:outline-none shadow-md flex items-center`}
//               >
//                 Continue to Booking
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   className="h-4 w-4 ml-2"
//                   fill="none"
//                   viewBox="0 0 24 24"
//                   stroke="currentColor"
//                 >
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
//                 </svg>
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     )
//   }

//   // ... (renderFlightCard, renderMultiCityTabs, renderSelectedFlightsSummary, and other helper functions remain unchanged)
//   return (
//     <div className="w-full">
//       <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6" data-aos="fade-up">
//         {tripType === "round-trip"
//           ? "Round Trip Flights" : tripType === "multi-city" ? "Multi-City Flights" : "One Way Flights"}
//       </h2>
//       {/* Multi-city tabs */}
//       {tripType === "multi-city" && renderMultiCityTabs()}

//       {tripType === "multi-city" ? (
//         // Multi-city layout with tabs
//         <div className="space-y-6">
//           <div className="flex justify-between items-center">
//             <h3 className="text-xl font-semibold text-gray-700">
//               {multiCityData && multiCityData[activeTab.replace("group", "")]
//                 ? `${multiCityData[activeTab.replace("group", "")].origin} → ${multiCityData[activeTab.replace("group", "")].destination}`
//                 : `Segment ${Number.parseInt(activeTab.replace("group", "")) + 1} Flights`}
//             </h3>
//             {flightsData[activeTab] && (
//               <span className="text-sm text-gray-500">
//                 Page {multiCityPages[activeTab] || 1} of {Math.ceil((getFlattenedFlights(flightsData[activeTab]).length || 0) / itemsPerPage)}
//               </span>
//             )}
//           </div>
//           {paginatedFlights?.flights && paginatedFlights?.flights.length > 0 ? (
//             <>
//               {paginatedFlights.flights.map((flight, index) =>
//                 renderFlightCard(flight, index, activeTab),
//               )}
//               {renderMultiCityPagination(activeTab)}
//             </>
//           ) : (
//             <p className="text-center text-gray-600 py-8">No flights available for this segment</p>
//           )}
//         </div>
//       ) : tripType === "round-trip" ? (
//         // Round Trip Layout with separate pagination
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* Outbound Column */}
//           <div className="space-y-6">
//             <div className="flex justify-between items-center">
//               <h3 className="text-xl font-semibold text-gray-700">Outbound Flight</h3>
//               {flightsByTripType.outbound.totalPages > 1 && (
//                 <span className="text-sm text-gray-500">
//                   Page {outboundPage} of {flightsByTripType.outbound.totalPages}
//                 </span>
//               )}
//             </div>

//             {paginatedFlights.outbound.flights.length > 0 ? (
//               <>
//                 {paginatedFlights.outbound.flights.map((flight, index) => renderFlightCard(flight, index, "outbound"))}
//                 {renderPagination("outbound", outboundPage, flightsByTripType.outbound.totalPages, setOutboundPage)}
//               </>
//             ) : (
//               <p className="text-gray-600 py-4">No outbound flights available</p>
//             )}
//           </div>

//           {/* Inbound Column */}
//           <div className="space-y-6">
//             <div className="flex justify-between items-center">
//               <h3 className="text-xl font-semibold text-gray-700">Return Flight</h3>
//               {flightsByTripType.inbound.totalPages > 1 && (
//                 <span className="text-sm text-gray-500">
//                   Page {inboundPage} of {flightsByTripType.inbound.totalPages}
//                 </span>
//               )}
//             </div>

//             {paginatedFlights.inbound.flights.length > 0 ? (
//               <>
//                 {paginatedFlights.inbound.flights.map((flight, index) => renderFlightCard(flight, index, "inbound"))}
//                 {renderPagination("inbound", inboundPage, flightsByTripType.inbound.totalPages, setInboundPage)}
//               </>
//             ) : (
//               <p className="text-gray-600 py-4">No return flights available</p>
//             )}
//           </div>
//         </div>
//       ) : (
//         // One Way Layout (single pagination)
//         <div className="space-y-6">
//           <div className="flex justify-between items-center">
//             <h3 className="text-xl font-semibold text-gray-700">Available Flights</h3>
//             {paginatedFlights.outbound.totalPages > 1 && (
//               <span className="text-sm text-gray-500">
//                 Page {outboundPage} of {paginatedFlights.outbound.totalPages}
//               </span>
//             )}
//           </div>

//           {paginatedFlights.outbound.flights.length > 0 ? (
//             <>
//               {paginatedFlights.outbound.flights.map((flight, index) => renderFlightCard(flight, index, "outbound"))}
//               {renderPagination("outbound", outboundPage, flightsByTripType.outbound.totalPages, setOutboundPage)}
//             </>
//           ) : (
//             <p className="text-center text-gray-600 py-8">No flights available</p>
//           )}
//         </div>
//       )}

//       {/* Selected Flights Summary Section */}
//       {renderSelectedFlightsSummary()}

//       {/* Fare Sidebar */}      
//       {/* isPreview = {previewFlight ? true : false} */}
//       {isSidebarOpen && (
//         <FareSidebar
//           isOpen={isSidebarOpen}
//           onClose={handleCloseFareSidebar}
//           segmentDetails={previewFlight ? previewFlight : selectedFlight?.outbound || selectedFlight?.inbound ? selectedFlight : hasValidGroups(selectedFlight) ? selectedFlight : selectedFlight}
//           onSelectFare={handleSelectFare}
//           onBookNow={handleBookNow}
//           pricingSolution={pricingSolution}
//           isMultiCity={tripType === "multi-city"}
//           isInternational={false}
//           tripType={tripType}
//           isPreview={!!previewFlight && Object.keys(previewFlight).length > 0}
//         />
//       )}
//     </div>
//   )
// }
// export default FlightCardList
    