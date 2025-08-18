"use client"
import React from "react"
import { useState, useEffect } from "react"
import toast from "react-hot-toast"
import FareSidebar from "./FareSidebar"
import { useNavigate } from "react-router-dom"
import { flightsPricing, getEquipments } from "../../api/api"
import notfoundImage from "../../assets/flightnotfound/flightNotFounds.png"

import {
  Plane,
  Clock,
  Users,
  CreditCard,
  CheckCircle,
  ArrowRight,
  Luggage,
  Info,
  ChevronDown,
  ChevronUp,
  Shield,
  Zap,
  X,
  MapPin,
  CircleArrowRight,
  XCircle
} from "lucide-react"

const FlightCardListInOne = ({
  flightsData,
  searchParams,
  onSelect,
  tripType,
  onPreviewPricing,
  originAirport,
  destinationAirport,
  isInternationalTrip
}) => {
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1)
  const [bookingClass, setBookingClass] = useState("Economy")
  const [proceedClicked, setProceedClicked] = useState(false)
  const [expandedOptions, setExpandedOptions] = useState({})
  const [selectedFare, setSelectedFare] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [selectedOption, setSelectedOption] = useState(null) // Changed to store single selection
  const [isPricingLoaded, setIsPricingLoaded] = useState(false)
  const [pricingSolution, setPricingSolution] = useState({})
  const [reservationFlight, setReservationFlight] = useState([])
  const [totalPassengers, setTotalPassengers] = useState()
  const [detailsOpenStates, setDetailsOpenStates] = useState({})
  const [showPricingDetails, setShowPricingDetails] = useState({})
  const [loadingStates, setLoadingStates] = useState({})
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const [equipmentDataMap, setEquipmentDataMap] = useState({})
  const [failedEquipmentCodes, setFailedEquipmentCodes] = useState(new Set());
  const [activeTabs, setActiveTabs] = React.useState("flight-details")  

  // const itemsPerPage = 10
  useEffect(() => {
    if (searchParams?.bookingClass) {
      setBookingClass(searchParams.bookingClass)
    }
  }, [searchParams?.bookingClass])

  const stripCurrency = (priceString) => {
    if (!priceString) return 0
    const price = typeof priceString === "string" ? priceString : String(priceString)
    return Number.parseFloat(price.replace(/[^\d.]/g, ""))
  }

  const extractFlightSegments = (flightOption) => {
    if (!flightOption?.air?.FlightOptionsList?.air?.FlightOption) {
      return []
    }

    const flightOptions = Array.isArray(flightOption.air.FlightOptionsList.air.FlightOption)
      ? flightOption.air.FlightOptionsList.air.FlightOption
      : [flightOption.air.FlightOptionsList.air.FlightOption]

    const segments = []
    flightOptions.forEach((option) => {
      if (option.air?.BookingInfo) {
        const bookingInfos = Array.isArray(option.air.BookingInfo) ? option.air.BookingInfo : [option.air.BookingInfo]
        bookingInfos.forEach((booking) => {
          if (booking.segmentDetails) {
            segments.push(booking.segmentDetails)
          }
        })
      }
    })

    return segments
  }

  const processFlightData = (flight) => {
    const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
      ? flight["air:AirPricingInfo"]
      : [flight["air:AirPricingInfo"]].filter(Boolean)

    let totalPrice = 0
    pricingInfoList.forEach((pricing) => {
      const passengerType = pricing["air:PassengerType"]?.Code || "ADT"
      const total = stripCurrency(pricing.TotalPrice) || 0
      totalPrice += total
    })

    const segments = extractFlightSegments(flight)

    return {
      ...flight,
      id: flight.Key || `flight-${Math.random().toString(36).substr(2, 9)}`,
      segments,
      pricePoint: {
        TotalPrice: totalPrice.toString(),
      },
    }
  }

  const processedFlights = flightsData?.map(processFlightData) || []
  const paginatedFlights = processedFlights

  // const handleSelectFlight = (flight, airOption, optionIndex, optIndex) => {

  //   console.log(flight)
  //   const flightId = flight.Key
  //   const optionKey = airOption.Key
  //   const newSelection = { flightId, optionKey, optionIndex, optIndex }
  //   console.log(selectedOption)

  //   if (selectedOption && selectedOption.flightId === flightId && selectedOption.optionIndex === optionIndex && selectedOption.optIndex === optIndex) {
  //     // Deselect if clicking the same option
  //     setSelectedOption(null)
  //     onSelect(null)
  //     toast.success("Flight option deselected", {
  //       style: {
  //         background: "#f8fafc",
  //         color: "#475569",
  //         border: "1px solid #e2e8f0",
  //       },
  //     })
  //   } else {
  //     // Select new option, deselecting any previous
  //     setSelectedOption(newSelection)
  //     onSelect({ ...flight, ...airOption, selectedOptions: { [optionIndex]: { optIndex } } })
  //     toast.success("Flight selected successfully", {
  //       style: {
  //         background: "#f0f9ff",
  //         color: "#0369a1",
  //         border: "1px solid #bae6fd",
  //       },
  //     })
  //   }
  // }

  const handleSelectFlight = (flight, airOption, optionIndex, optIndex) => {
    const flightId = flight.id // Use processed flight id
    const optionKey = airOption.Key
    const newSelection = { flightId, optionKey, optionIndex, optIndex }

    if (
      selectedOption?.flightId === flightId &&
      selectedOption?.optionKey === optionKey &&
      selectedOption?.optionIndex === optionIndex &&
      selectedOption?.optIndex === optIndex
    ) {
      // Deselect if clicking the same option
      setSelectedOption(null)
      setDetailsOpenStates((prev) => ({ ...prev, [optionKey]: false }))
      onSelect(null)
      toast.success("Flight option deselected", {
        style: {
          background: "#f8fafc",
          color: "#475569",
          border: "1px solid #e2e8f0",
        },
      })
    } else {
      // Select new option
      setSelectedOption(newSelection)
      setDetailsOpenStates((prev) => ({ ...prev, [optionKey]: true }))
      onSelect({ ...flight, ...airOption, selectedOptions: { [optionIndex]: { optIndex } } })
      toast.success("Flight selected successfully", {
        style: {
          background: "#f0f9ff",
          color: "#0369a1",
          border: "1px solid #bae6fd",
        },
      })
    }
}

  const handleSelectFare = (selection) => {
    setSelectedFare(selection)
    gotoanotherpage(selection)
    setIsSidebarOpen(false)
    toast.success("Fare selected! Continue to booking.", {
      style: {
        background: "#f0fdf4",
        color: "#166534",
        border: "1px solid #bbf7d0",
      },
    })
  }

  const handleCloseFareSidebar = () => {
    setIsPricingLoaded(false)
    setSelectedOption(null)
    setIsSidebarOpen(false)
  }

  const gotoanotherpage = (selectedFare) => {
    const adults = totalPassengers?.adults || 1
    const children = totalPassengers?.children || 0
    const infants = totalPassengers?.infants || 0

    const selectedFlightId = selectedOption?.flightId
    const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)

    const data = {
      selectedPricingSolutions: selectedFare,
      adults,
      children,
      infants,
      tripType,
      originAirport,
      destinationAirport,
      isInternational: isInternationalTrip,
      airItinerary: selectedFare.selectedPricingSolutions[0]?.airItinerary?.["air:AirSegment"] || null,
      traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
      searchParams: searchParams,
    }

    navigate("/travelerDetails", { state: { data } })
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

  const getAirlineLogo = (carrier) => {
    return `https://pics.avs.io/al_square/120/120/${carrier}.png`
  }

  function formatTravelTimes(minutes) {
    const hrs = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hrs}h ${mins}m`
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

  // const [equipments, setEquipments] = useState()

  const getEquipment = async (equipmentCode) => {
    try {
      const response = await getEquipments(equipmentCode)
      return response
    } catch (error) {
      console.error("Error fetching equipment:", error.message)
      return null
    }
  }

  // const renderFlightCard = (flight, legIndex, airOption, flightOption) => {
  //   // if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !airOption) {
  //   //   return null
  //   // }
  //   // const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"]) ? flight["air:AirPricingInfo"] : [flight["air:AirPricingInfo"]].filter(Boolean)
  //   // const isRefundable = pricingInfoList[0]?.Refundable
  //   // const flightId = flight.id

  //   // // const optionKey = airOption?.Key
  //   // const optionKey = airOption.Key//`${flightId}-option-${optIndex}`  
  //   // const isSelected = selectedOption?.flightId === optionKey && selectedOption?.optionIndex === legIndex
  //   // const optIndex = 0
  //   // // const optionKey = airOption.Key//`${flightId}-option-${optIndex}`
  //   // const isOptSelected = isSelected && selectedOption?.optIndex === optIndex
  //   // const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected
  //   // const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"])
  //   //   ? airOption["air:BookingInfo"]
  //   //   : [airOption?.["air:BookingInfo"]].filter(Boolean)

  //   //   console.log(isOptSelected)
  //   // const stops = bookingInfo.length - 1
  //   // const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination)

  //   // const handleToggleDetails = async () => {
  //   //   setDetailsOpenStates((prev) => ({
  //   //     ...prev,
  //   //     [optionKey]: !prev[airOption.Key],
  //   //   }))

  //   //   for (const booking of bookingInfo) {
  //   //     const segment = booking?.segmentDetails
  //   //     const code = segment?.Equipment
  //   //     if (code && !equipmentDataMap[code]) {
  //   //       const data = await getEquipment(code)
  //   //       setEquipmentDataMap((prev) => ({ ...prev, [code]: data }))
  //   //     }
  //   //   }
  //   // }

  //   // console.log(selectedFlight)

  //   if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !airOption) {
  //     return null
  //   }
  //   const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"]) ? flight["air:AirPricingInfo"] : [flight["air:AirPricingInfo"]].filter(Boolean)
  //   const isRefundable = pricingInfoList[0]?.Refundable
  //   const flightId = flight.id
  //   const optionKey = airOption.Key
  //   const isSelected = selectedOption?.flightId === flightId && selectedOption?.optionKey === optionKey
  //   const isDetailsOpen = detailsOpenStates[optionKey] || isSelected
  //   const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"]) ? airOption["air:BookingInfo"] : [airOption?.["air:BookingInfo"]].filter(Boolean)

  //   const stops = bookingInfo.length - 1
  //   const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination)

  //   const handleToggleDetails = async () => {
  //     setDetailsOpenStates((prev) => ({
  //       ...prev,
  //       [optionKey]: !prev[optionKey],
  //     }))

  //     for (const booking of bookingInfo) {
  //       const segment = booking?.segmentDetails
  //       const code = segment?.Equipment
  //       if (code && !equipmentDataMap[code]) {
  //         const data = await getEquipment(code)
  //         setEquipmentDataMap((prev) => ({ ...prev, [code]: data }))
  //       }
  //     }
  //   }

  //   if (isDetailsOpen) {
  //     const fetchMissingEquipment = async () => {
  //       const newEquipmentMap = {};

  //       for (const booking of bookingInfo) {
  //         const segment = booking?.segmentDetails;
  //         const code = segment?.Equipment;

  //         if (code && !equipmentDataMap[code] && !newEquipmentMap[code]) {
  //           try {
  //             const data = await getEquipment(code);
  //             newEquipmentMap[code] = data;
  //           } catch (error) {
  //             console.error(`Error fetching equipment for code ${code}:`, error);
  //           }
  //         }
  //       }

  //       if (Object.keys(newEquipmentMap).length > 0) {
  //         setEquipmentDataMap((prev) => ({ ...prev, ...newEquipmentMap }));
  //       }
  //     };

  //     fetchMissingEquipment();
  //   }
  //   return (
  //     <div
  //       key={optionKey}
  //       className={`group relative bg-white transition-all duration-200 cursor-pointer rounded-lg ${
  //         isSelected ? "border-3 border-purple-500 bg-blue-50" : "boder-2 border-gray-200 hover:border-gray-400"
  //       } `}
  //       onClick={() => handleSelectFlight(flight, airOption, legIndex, 0)}
  //       role="button"
  //       tabIndex={0}
  //       onKeyDown={(e) => {
  //         if (e.key === "Enter" || e.key === " ") {
  //           handleSelectFlight(flight, airOption, legIndex, 0)
  //         }
  //       }}>
  //       {/* {isSelected && (
  //         <div className="top-[-2] left-[-2] w-5 h-5 bg-blue-600 rounded-full flex items-end justify-center">
  //           <CheckCircle className="w-3 h-3 text-black" />
  //         </div>
  //       )} */}
  //       <div>    
  //         <div className="bg-gray-50 border-b border-gray-200 p-4 relative rounded-lg">
  //           <div className="absolute top-0 right-0">
  //             <span className="bg-purple-100 text-purple-700 border border-purple-200 border-r border-l-none px-4 pb-1 pt-3 rounded-tr-lg rounded-tl-sm rounded-br-none rounded-bl-2xl text-sm font-medium">
  //               {bookingInfo[0]?.BookingCount} seats left
  //             </span>
  //           </div>
  //             <div className="flex items-center pt-4 justify-between">
            
  //               <div className="flex items-center space-x-3">
  //                 <div className="relative">
  //                   <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
  //                     <img
  //                       src={getAirlineLogo(bookingInfo[0].segmentDetails.Carrier) || "/placeholder.svg"}
  //                       alt={`${bookingInfo[0].segmentDetails.Carrier} logo`}
  //                       className="w-16 h-12 rounded object-cover"
  //                       onError={(e) => {
  //                         e.target.src = "/placeholder.svg?height=24&width=24&text=" + bookingInfo[0].segmentDetails.Carrier
  //                       }}
  //                     />
  //                   </div>
  //                 </div>
  //                 <div>
  //                   <div className="text-base font-semibold text-gray-900 mb-1">
  //                     {bookingInfo[0].segmentDetails.Origin} →{" "}
  //                     {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
  //                   </div>
  //                   <div className="flex items-center space-x-1 text-xs text-blue-600">
  //                     <span className="font-medium">{bookingInfo[0].segmentDetails.Carrier}</span>
  //                     <span className="text-blue-400">•</span>
  //                     <span>{bookingInfo[0].segmentDetails.FlightNumber}</span>
  //                     {bookingInfo[1]?.segmentDetails && (
  //                       <>
  //                         <span className="text-blue-600">
  //                           <svg
  //                             xmlns="http://www.w3.org/2000/svg"
  //                             className="h-3 w-3"
  //                             fill="none"
  //                             viewBox="0 0 24 24"
  //                             stroke="currentColor"
  //                           >
  //                             <path
  //                               strokeLinecap="round"
  //                               strokeLinejoin="round"
  //                               strokeWidth={2}
  //                               d="M13 5l7 7-7 7M5 5l7 7-7 7"
  //                             />
  //                           </svg>
  //                         </span>
  //                         <span>{bookingInfo[1]?.segmentDetails.FlightNumber}</span>
  //                       </>
  //                     )}
  //                   </div>
  //                   <div className="flex items-center space-x-2 text-sm text-emerald-500 mt-1">
  //                     <span className="font-medium">One Way</span>
  //                     <span className="text-gray-400">•</span>
  //                     <span className="text-blue-700 rounded-full px-3 py-1 font-medium bg-blue-100">
  //                       {bookingClass}
  //                     </span>
  //                     <div className={`px-3 py-1 rounded-full text-xs font-medium ${ isRefundable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
  //                       {isRefundable ? "Refundable" : "Non-refundable"}
  //                     </div>
  //                   </div>
  //                 </div>
  //               </div>

  //             <div className="flex items-center">
  //               <div className="text-right">
  //                   <div className="text-2xl font-bold text-blue-700">
  //                     ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
  //                   </div>
  //                   <div className="text-xs text-blue-500">Total for all passengers</div>                  
  //                   <div className="flex space-x-4 mt-2 ml-2">                 
  //                     <div className="text-sm font-semibold text-gray-900 mb-1">
  //                       {calculateDuration(
  //                         bookingInfo[0].segmentDetails.DepartureTime,
  //                         bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime,
  //                       )}
  //                     </div>
  //                     <div className="items-center justify-end">
  //                       {stops === 0 ? (
  //                         <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
  //                           <Zap className="w-3 h-3" />
  //                           <span>Direct</span>
  //                         </span>
  //                       ) : (
  //                         <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
  //                           {stops} stop{stops > 1 ? "s" : ""}
  //                         </span>
  //                       )}
  //                     </div>
  //                   </div>
  //               </div>
  //             </div>
  //           </div>
  //         </div>

  //         <div className="flex items-center space-x-4 p-4">
  //           <div className="flex-shrink-0 text-center">
  //             <div className="text-lg font-bold text-gray-900">
  //               {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
  //             </div>
  //             <div className="text-sm font-medium text-gray-700 mt-1">{bookingInfo[0].segmentDetails.Origin}</div>
  //             <div className="text-xs text-gray-500">
  //               {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).date}
  //             </div>
  //           </div>

  //           <div className="flex-1 relative">
  //             <div className="flex items-center">
  //               <div className="flex-1 border-t border-dashed border-gray-300"></div>
  //               {stops > 0 && (
  //                 <div className="px-2">
  //                   <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
  //                 </div>
  //               )}
  //               {stops === 0 && (
  //                 <div className="px-2">
  //                   <Plane className="w-4 h-4 text-blue-500 transform rotate-90" />
  //                 </div>
  //               )}
  //               <div className="flex-1 border-t border-dashed border-gray-300"></div>
  //             </div>
  //             {stops > 0 && (
  //               <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
  //                 <div className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded whitespace-nowrap font-medium border border-amber-200">
  //                   via {stopCities.join(", ")}
  //                 </div>
  //               </div>
  //             )}
  //           </div>

  //           <div className="flex-shrink-0 text-center">
  //             <div className="text-lg font-bold text-gray-900">
  //               {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
  //             </div>
  //             <div className="text-sm font-medium text-gray-700 mt-1">
  //               {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
  //             </div>
  //             <div className="text-xs text-gray-500">
  //               {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).date}
  //             </div>
  //           </div>
  //         </div>

  //         <button
  //           onClick={(e) => {
  //             e.stopPropagation()
  //             handleToggleDetails()
  //           }}
  //           className="w-full flex items-center justify-center space-x-2 text-xs text-gray-600 hover:text-gray-800 transition-colors rounded  hover:border-gray-300"
  //         >
  //           <Info className="w-3 h-3" />
  //           <span className="font-medium">{isDetailsOpen ? "Hide details" : "Show details"}</span>
  //           {isDetailsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
  //         </button>

  //         {isDetailsOpen && (
  //           <div className="mt-4 pt-4 border-t border-gray-200 space-y-3 p-4">
  //             {bookingInfo.map((booking, i) => {
  //               const segment = booking?.segmentDetails
  //               const fare = booking?.fareInfoDetails
  //               const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail
  //               const originTerminal = FlightDetail?.OriginTerminal
  //               const destinationTerminal = FlightDetail?.DestinationTerminal
  //               const arrival = segment.ArrivalTime
  //               const departure = segment.DepartureTime
  //               const arrivalParts = getTimeAndDateParts(arrival)
  //               const departureParts = getTimeAndDateParts(departure)
  //               const airbusData = equipmentDataMap[segment.Equipment]

  //               if (!segment) return null

  //               return (
  //                 <div key={i} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
  //                   <div className="flex items-center space-x-3 mb-3">
  //                     <img
  //                       src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
  //                       alt={`${segment.Carrier} logo`}
  //                       className="w-6 h-6 rounded object-cover bg-white p-1"
  //                       onError={(e) => {
  //                         e.target.src = "/placeholder.svg?height=32&width=32&text=" + segment.Carrier
  //                       }}
  //                     />
  //                     <div>
  //                       <div className="text-xs font-semibold text-gray-900">
  //                         {segment.Carrier} {segment.FlightNumber}
  //                       </div>
  //                       <div className="text-xs text-gray-600 flex items-center space-x-2">
  //                         <span>{segment.Equipment}</span>
  //                         <span className="text-gray-400">•</span>
  //                         <span>{formatTravelTimes(FlightDetail?.FlightTime)}</span>
  //                       </div>
  //                     </div>
  //                   </div>

  //                   <div className="grid grid-cols-2 gap-3 mb-3">
  //                     <div className="bg-white rounded p-2 border border-gray-100">
  //                       <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1">
  //                         <MapPin className="w-3 h-3" />
  //                         <span>Departure</span>
  //                       </div>
  //                       <div className="text-sm font-bold text-gray-900">{departureParts.time}</div>
  //                       <div className="text-xs text-gray-600">{departureParts.date}</div>
  //                       {originTerminal && (
  //                         <div className="text-xs text-gray-500 mt-1 bg-gray-100 px-2 py-1 rounded">
  //                           Terminal {originTerminal}
  //                         </div>
  //                       )}
  //                     </div>
  //                     <div className="bg-white rounded p-2 border border-gray-100">
  //                       <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1">
  //                         <MapPin className="w-3 h-3" />
  //                         <span>Arrival</span>
  //                       </div>
  //                       <div className="text-sm font-bold text-gray-900">{arrivalParts.time}</div>
  //                       <div className="text-xs text-gray-600">{arrivalParts.date}</div>
  //                       {destinationTerminal && (
  //                         <div className="text-xs text-gray-500 mt-1 bg-gray-100 px-2 py-1 rounded">
  //                           Terminal {destinationTerminal}
  //                         </div>
  //                       )}
  //                     </div>
  //                   </div>

  //                   {i < bookingInfo.length - 1 && (
  //                     <div className="bg-amber-50 border border-amber-200 rounded p-2 mb-3">
  //                       <div className="flex items-center space-x-2">
  //                         <Clock className="w-3 h-3 text-amber-600" />
  //                         <span className="text-xs font-semibold text-amber-800">Layover in {segment.Destination}</span>
  //                       </div>
  //                       <div className="text-xs text-amber-700 mt-1 font-medium">
  //                         {calculateDuration(segment.ArrivalTime, bookingInfo[i + 1].segmentDetails.DepartureTime)}
  //                       </div>
  //                     </div>
  //                   )}

  //                   {airbusData && (
  //                     <div className="flex items-center justify-center space-x-2 text-emerald-600 rounded p-2 mb-2">
  //                       <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plane-takeoff-icon lucide-plane-takeoff"><path d="M2 22h20"/><path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"/></svg> 
  //                        <span className="ml-1 text-sm">{airbusData?.fullData?.[0]?.description}</span>
  //                     </div>
  //                   )}                   
  //                   <div className="grid grid-cols-2 gap-2 text-xs">
  //                     {fare?.["air:BaggageAllowance"] && (
  //                       <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
  //                         <Luggage className="w-3 h-3 text-gray-500" />
  //                         <span className="text-gray-700 font-medium">
  //                           {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
  //                         </span>
  //                       </div>
  //                     )}
  //                     <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
  //                       <CreditCard className="w-3 h-3 text-gray-500" />
  //                       <span className="text-gray-700 font-medium">{fare?.FareBasis || "Standard"}</span>
  //                     </div>
  //                   </div>
  //                 </div>
  //               )
  //             })}
  //           </div>
  //         )}
  //       </div>
  //     </div>
  //   )
  // }

  const renderFlightCard = (flight, legIndex, airOption, flightOption) => {
  if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !airOption) {
    return null;
  }

  const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
      ? flight["air:AirPricingInfo"]
      : [flight["air:AirPricingInfo"]].filter(Boolean);
    const isRefundable = pricingInfoList[0]?.Refundable;
    const flightId = flight.id;
    const optionKey = airOption.Key;
    const isSelected = selectedOption?.flightId === flightId && selectedOption?.optionKey === optionKey;
    const isDetailsOpen = detailsOpenStates[optionKey] || isSelected;
    const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"]) ? airOption["air:BookingInfo"] : [airOption?.["air:BookingInfo"]].filter(Boolean);

    const stops = bookingInfo.length - 1;
    const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination);

    // Cache to track in-flight API requests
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

    const handleToggleDetails = async () => {
      setDetailsOpenStates((prev) => ({
        ...prev,
        [optionKey]: !prev[optionKey],
      }));

      // Fetch equipment data only for missing codes
      const equipmentCodes = bookingInfo
        .map((booking) => booking?.segmentDetails?.Equipment)
        .filter((code) => code && !equipmentDataMap[code] && !pendingEquipmentRequests.has(code));

      if (equipmentCodes.length > 0) {
        await Promise.all(equipmentCodes.map((code) => fetchMissingEquipment(code)));
      }
    };

    // Trigger equipment fetch when details are open
    if (isDetailsOpen) {
      bookingInfo.forEach((booking) => {
        const code = booking?.segmentDetails?.Equipment;
        if (code && !equipmentDataMap[code] && !pendingEquipmentRequests.has(code)) {
          fetchMissingEquipment(code);
        }
      });
    }

    const isLoading = loadingStates[airOption.Key]
    const TotalPrice = stripCurrency(pricingInfoList[0].TotalPrice)
    const BasePrice = stripCurrency(pricingInfoList[0].ApproximateBasePrice)
    const taxes = stripCurrency(pricingInfoList[0].Taxes)
    
    return (
      <div
        key={optionKey}
        className={`group relative bg-white transition-all duration-200 cursor-pointer rounded-lg ${
          isSelected ? "border-3 border-purple-500 bg-blue-50" : ""
        }`}
        role="button"
        tabIndex={0}        
      >        
        <div onClick={() => handleSelectFlight(flight, airOption, legIndex, 0)}
          onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            handleSelectFlight(flight, airOption, legIndex, 0);
          }
        }}>        
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 relative rounded-t-lg">
              <div className="absolute top-0 right-0">
                <span className="bg-purple-100 text-purple-700 border border-purple-200 border-r border-l-none px-4 pb-1 pt-3 rounded-tr-lg rounded-tl-sm rounded-br-none rounded-bl-2xl text-sm font-medium">
                  {bookingInfo[0]?.BookingCount} seats left
                </span>
              </div>
              <div className="flex items-center pt-4 justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="h-15 w-15 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center">
                      <img
                        src={getAirlineLogo(bookingInfo[0].segmentDetails.Carrier) || "/placeholder.svg"}
                        alt={`${bookingInfo[0].segmentDetails.Carrier} logo`}
                      className="h-full w-full object-contain"
                        onError={(e) => {
                          e.target.src = "/placeholder.svg?height=24&width=24&text=" + bookingInfo[0].segmentDetails.Carrier;
                        }}
                      />
                    </div>              
                  </div>
                  <div>
                    {/* <div className="text-base font-semibold text-gray-900 mb-1">
                      {bookingInfo[0].segmentDetails.Origin} →{" "}
                      {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
                    </div> */}
                    <div className="flex items-center space-x-2 text-xs text-blue-600">
                      <span className="text-sm font-semibold text-slate-900">{bookingInfo[0].segmentDetails.Carrier}</span>                    
                      <span className="text-sm font-semibold text-slate-900">{bookingInfo[0].segmentDetails.FlightNumber}</span>
                      {bookingInfo[1]?.segmentDetails && (
                        <>                       
                          <span className="text-sm font-semibold text-slate-900">•</span>
                          <span className="text-sm font-semibold text-slate-900">{bookingInfo[1]?.segmentDetails.FlightNumber}</span>                        
                        </>
                      )}
                      <div className={`px-3 py-1 mr-1 rounded-full text-xs font-medium ${
                        isRefundable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700" }`} >
                            {isRefundable ? "Refundable" : "Non-refundable"}
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 text-emerald-500 mt-1">
                      {/* <div className="items-center "> */}
                        {stops === 0 ? (
                          <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
                            <Zap className="w-3 h-3" />
                            <span>Direct</span>
                          </span>
                        ) : (
                          // <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium flex space-x-1">
                          //    <span className="text-md font-semibold text-amber-900">
                          //   <svg
                          //     xmlns="http://www.w3.org/2000/svg"
                          //     className="h-3 w-3"
                          //     fill="none"
                          //     viewBox="0 0 24 24"
                          //     stroke="currentColor"
                          //   >
                          //     <path
                          //       strokeLinecap="round"
                          //       strokeLinejoin="round"
                          //       strokeWidth={2}
                          //       d="M13 5l7 7-7 7M5 5l7 7-7 7"
                          //     />
                          //   </svg>
                          // </span>
                          //   {stops} stop{stops > 1 ? "s" : ""}
                          // </span>

                          <div className="bg-amber-100 flex items-center px-2 rounded  text-xs text-amber-600">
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
                              {stops} stop{stops > 1 ? "s" : ""}
                            </span>
                          </div>
                        )}
                      {/* </div> */}
                      <span>•</span>
                      <span className=" p-1  text-xs text-blue-700 rounded font-medium">
                          {bookingClass}
                      </span>
                    
                    </div>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-700">
                      ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
                    </div>
                    <div className="text-xs text-blue-500">Total for all passengers</div>
                    {/* <div className="flex space-x-4 mt-2 ml-2">
                      <div className="text-sm font-semibold text-gray-900 mb-1">
                        {calculateDuration(
                          bookingInfo[0].segmentDetails.DepartureTime,
                          bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime
                        )}
                      </div>                   
                    </div> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4">
              <div className="flex-shrink-0 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
                </div>             
                <div className="flex items-center justify-center my-1">
                  <MapPin className="h-4 w-4 text-blue-600 mr-1" />
                  <p className="text-md font-medium text-slate-900">{bookingInfo[0]?.segmentDetails.Origin}</p>
                </div>
                <div className="px-2 py-1 text-gray-500 rounded-full text-sm font-medium">
                  {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).date}
                </div>
              </div>
              <div className="flex-1 relative">
                <div className="flex items-center">
                  <div className="flex-1 border-t border-dashed border-gray-300"></div>
                  {/* {stops > 0 && ( */}
                    {/* <div className="px-2">
                      <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                    </div> */}
                  {/* )} */}
                  {/* {stops === 0 && ( */}
                    {/* <div className="px-2">
                      <Plane className="w-4 h-4 text-blue-500 transform rotate-90" />
                    </div> */}
                  {/* )} */}
                  <div className="flex-1 border-t border-dashed border-gray-300"></div>
                </div>
                {/* {stops > 0 && ( */}
                  <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">                 
                    <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-full flex space-x-1 items-center font-medium">
                        <Clock className="h-4 w-4 mr-1" />
                          {calculateDuration(
                          bookingInfo[0].segmentDetails.DepartureTime,
                          bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime
                        )}
                    </span>
                  </div>
                {/* )} */}
              </div>
              <div className="flex-shrink-0 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
                </div>
                <div className="flex items-center justify-center my-1">
                  <MapPin className="h-4 w-4 text-blue-600 mr-1" />
                  <p className="text-md font-medium text-slate-900">{bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}</p>
                </div>
                <div className="px-2 py-1 text-gray-500 rounded-full text-sm font-medium">
                  {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).date}
                </div>
              </div>
            </div>
              {/* {stops > 0 && ( <div className="absolute -bottom-1 top-53 left-1/2 transform -translate-x-1/2 my-1 ">     
             <div className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded whitespace-nowrap font-medium border border-amber-200">
                 via {stopCities.join(", ")}                    
             </div>
            </div>
                )} */}
            {bookingInfo.length > 1 && (
                  <div className="px-4 pb-2">
                      {bookingInfo.slice(0, -1).map((leg, index) => {
                      const nextLeg = bookingInfo[index + 1]
                      const layoverDuration = calculateDuration(
                          leg?.segmentDetails?.ArrivalTime,
                          nextLeg?.segmentDetails?.DepartureTime,
                          )
                          return (
                            <div  key={index} className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-md p-2 mb-2" >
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

            <div className="flex mb-3 items-center justify-between w-full">
              {/* Left Spacer (optional for symmetry) */}
              <div className="w-1/3" />

              {/* Centered Button */}
              <div className="w-1/3 flex justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleDetails();
                  }}
                  className="flex items-center justify-center space-x-2 text-xs text-gray-600 hover:text-gray-800 transition-colors rounded hover:border-gray-300"
                >
                  <Info className="w-3 h-3" />
                  <span className="font-medium">{isDetailsOpen ? "Hide details" : "Show details"}</span>
                  {isDetailsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>

              {/* Book Now Button on the right */}
              <div className="w-1/3 flex justify-end mr-4">
                <button
                  onClick={() => handlePreviewPricing(flightId, airOption?.Key)}
                  disabled={isLoading}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center space-x-1 ${
                    isLoading
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-purple-500 text-white hover:bg-purple-700"
                  }`}
                >
                  {isLoading ? (
                    <>
                      <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                      <span>Loading...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-sm">Book Now</span>
                      <CircleArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
        </div>

     {isDetailsOpen && (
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
                  {bookingInfo.map((booking, i) => {
                    const segment = booking?.segmentDetails;
                    const fare = booking?.fareInfoDetails;
                    const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail;
                    const originTerminal = FlightDetail?.OriginTerminal;
                    const destinationTerminal = FlightDetail?.DestinationTerminal;
                    const arrival = segment.ArrivalTime;
                    const departure = segment.DepartureTime;
                    const arrivalParts = getTimeAndDateParts(arrival);
                    const departureParts = getTimeAndDateParts(departure);
                    const airbusData = equipmentDataMap[segment.Equipment];

                    if (!segment) return null;

                    return (
                      <div key={i} className="bg-white rounded-lg p-3 border border-gray-100">
                        <div className="flex items-center space-x-3 mb-3">
                          <img
                            src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
                            alt={`${segment.Carrier} logo`}
                            className="w-8 h-8 rounded object-cover bg-white p-1"
                            onError={(e) => {
                              e.target.src = "/placeholder.svg?height=32&width=32&text=" + segment.Carrier;
                            }}
                          />
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              {segment.Carrier} {segment.FlightNumber}
                            </div>
                            <div className="text-sm text-gray-600 flex items-center space-x-2">
                              <span>{segment.Equipment}</span>
                              <span className="text-gray-400">•</span>
                              <span>{formatTravelTimes(FlightDetail?.FlightTime)}</span>
                              <span className="text-gray-400">•</span>
                              <span>{fare?.FareBasis}</span>
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-2 rounded border border-blue-200">
                            <div className="text-xs text-blue-700 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1">
                              <ArrowRight className="h-3 w-3 mr-1 rotate-[-45deg]" />
                              <span>Departure</span>
                            </div>
                            <div className="text-sm font-bold text-blue-900 ">{departureParts.time}</div>
                            <div className="text-xs font-medium text-blue-600">{departureParts.date}</div>
                            {originTerminal && (
                              <div className="text-sm text-amber-700 mt-1 bg-amber-50 px-2 py-1 rounded ">
                                Terminal {originTerminal}
                              </div>
                            )}
                          </div>
                          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded p-2 border border-blue-200">
                            <div className="text-xs text-blue-700 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1 ">
                              <ArrowRight className="h-3 w-3 mr-1 rotate-[135deg]" />
                              <span>Arrival</span>
                            </div>
                            <div className="text-sm font-bold text-blue-900">{arrivalParts.time}</div>
                            <div className="text-xs font-medium text-blue-600">{arrivalParts.date}</div>
                            {destinationTerminal && (
                              <div className="text-sm text-amber-700 mt-1 bg-amber-50 px-2 py-1 rounded">
                                Terminal {destinationTerminal}
                              </div>
                            )}
                          </div>
                        </div>
                        {i < bookingInfo.length - 1 && (
                          <div className="bg-amber-50 border border-amber-200 rounded p-2 mb-3">
                            <div className="flex items-center space-x-2">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span className="text-xs font-semibold text-amber-800">Layover in {segment.Destination}</span>
                            </div>
                            <div className="text-xs text-amber-700 mt-1 font-medium">
                              {calculateDuration(segment.ArrivalTime, bookingInfo[i + 1].segmentDetails.DepartureTime)}
                            </div>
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
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {fare?.["air:BaggageAllowance"] && (
                            <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
                              <Luggage className="w-3 h-3 text-gray-500" />
                              <span className="text-gray-700 font-medium">
                                {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
                              </span>
                            </div>
                          )}
                          {/* <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
                            <CreditCard className="w-3 h-3 text-gray-500" />
                            <span className="text-gray-700 font-medium">{fare?.FareBasis || "Standard"}</span>
                          </div> */}
                        </div>
                      </div>
                    );
                  })}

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
                  {pricingInfoList.map((info, infoIndex) => (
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
                  {pricingInfoList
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
                  {pricingInfoList.map((info, infoIndex) => (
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
            </div>
     )}
      </div>
    );
  };

  const renderSelectedFlightSummary = () => {
    if (!selectedOption) return null
    // console.log(selectedOption)
    // const selectedFlight = processedFlights.find((flight) => flight.id === selectedOption.flightId)
    // console.log(processedFlights)
    let selectedFlight;
    let flightOptions = []

    const selectedFlights = processedFlights.filter((flight) => flight.id === selectedOption?.flightId);
       if (!selectedFlights) return null

      // console.log(selectedFlights)

      selectedFlights.map((flight) =>{
        const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
        ? flight["air:AirPricingInfo"]
        : [flight["air:AirPricingInfo"]].filter(Boolean)

        const flightOption = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
        ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
        : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

        // console.log(flightOption)
        
        if(flightOption[0]?.['air:Option'].Key === selectedOption?.optionKey){
          flightOptions = flightOption
          selectedFlight = flight
        }
      })

      // if (!selectedFlight) return
      // console.log(selectedFlight)

    const pricingInfoLists = Array.isArray(selectedFlight["air:AirPricingInfo"])
      ? selectedFlight["air:AirPricingInfo"]
      : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

    const flightOptionss = Array.isArray(pricingInfoLists[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
      ? pricingInfoLists[0]["air:FlightOptionsList"]["air:FlightOption"]
      : [pricingInfoLists[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

    const totalPrice = pricingInfoLists.reduce((sum, pricing) => {
      return sum + (stripCurrency(pricing.TotalPrice) || 0)
    }, 0)

    const getSelectedFlightDetails = () => {
      const flightDetails = []
      const flightOption = flightOptionss[selectedOption.optionIndex]

      if (!flightOption) return []

      const airOption = Array.isArray(flightOption?.["air:Option"])
        ? flightOption["air:Option"]
        : [flightOption?.["air:Option"]].filter(Boolean)

      const selectedOpt = airOption[selectedOption.optIndex]
      if (!selectedOpt) return []

      const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
        ? selectedOpt["air:BookingInfo"]
        : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

      flightDetails.push({
        optionIndex: selectedOption.optionIndex,
        bookingInfo,
        segments: bookingInfo.map((booking) => booking.segmentDetails).filter(Boolean),
      })

      return flightDetails
    }
    const flightDetails = getSelectedFlightDetails()

    return (
      <div className="fixed bottom-0 left-170 right-40 z-50 bg-white border rounded-lg border-slate-200 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">Flight Selected</div>
                  <div className="text-xs text-slate-600">
                    {flightOptions.map((option, index) => (
                      <span key={index} className="inline-flex items-center">
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium mr-1">
                          {option.Origin} → {option.Destination}
                        </span>
                        {index < flightOptions.length - 1 && <span className="mx-1">•</span>}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-slate-50 rounded-lg">
                <Users className="w-4 h-4 text-slate-600" />
                <span className="text-sm text-slate-700">
                  {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
                </span>
              </div>

              <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-purple-50 rounded-lg">
                <Plane className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-purple-700 font-medium">
                  One Way
                </span>
              </div>
            </div>

            <div className="text-center">
              <div className="text-xl font-bold text-gray-900 flex items-center justify-center space-x-1">
                <span>₹{(stripCurrency(selectedFlight.pricePoint.TotalPrice) || 0).toLocaleString()}</span>
              </div>
              <div className="text-xs text-gray-600">Total for all passengers</div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSummaryExpanded(!summaryExpanded)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                title={summaryExpanded ? "Hide details" : "Show details"}
              >
                {summaryExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setSelectedOption(null)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                title="Clear selection"
              >
                <X className="w-4 h-4" />
              </button>
              {!isPricingLoaded && (
                <button
                  onClick={handleProceed}
                  disabled={proceedClicked}
                  className={`px-5 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                    proceedClicked
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    }`}
                >
                  {proceedClicked ? (
                    <>
                      <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                      <span>Loading...</span>
                    </>
                  ) : (
                    <>
                      <span>Book Now</span>
                     <CircleArrowRight className="w-4 h-4" />  
                    </>
                  )}
                </button>
              )}
              {isPricingLoaded && selectedFare && (
                <button
                  onClick={gotoanotherpage}
                  className="px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200 flex items-center space-x-2"
                >
                  <span>Continue to Booking</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {summaryExpanded && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div className="lg:col-span-2">
                <h3 className="text-sm flex font-semibold text-slate-900 mb-3">Selected Flight Details</h3>
                <div className="flex space-x-3">
                  {flightDetails.map((detail, index) => (
                    <div key={index} className="bg-slate-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-900">{detail.route}</span>
                        <span className="text-xs text-slate-500">
                          {detail.bookingInfo.length > 1 ? `${detail.bookingInfo.length - 1} stop(s)` : "Nonstop"}
                        </span>
                      </div>
                      {detail.bookingInfo.map((booking, bookingIndex) => {
                        const segment = booking?.segmentDetails
                        if (!segment) return null

                        const departureTime = getTimeAndDateParts(segment.DepartureTime)
                        const arrivalTime = getTimeAndDateParts(segment.ArrivalTime)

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
                              <span className="font-medium text-slate-700">
                                {segment.Carrier} {segment.FlightNumber}
                              </span>
                            </div>
                            <div className="flex items-center space-x-4 text-slate-600">
                              <div className="text-center">
                                <div className="font-medium">{departureTime.time}</div>
                                <div className="text-xs">{segment.Origin}</div>
                              </div>
                              <div className="text-slate-400">→</div>
                              <div className="text-center">
                                <div className="font-medium">{arrivalTime.time}</div>
                                <div className="text-xs">{segment.Destination}</div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Pricing Breakdown</h3>
                <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                  {pricingInfoLists.map((pricing, idx) => {
                    const passengerType = Array.isArray(pricing["air:PassengerType"])
                      ? pricing["air:PassengerType"]
                      : [pricing["air:PassengerType"]].filter(Boolean)

                    const code = passengerType[0]?.Code || "ADT"
                    const count = passengerType.length
                    const passengerLabel = (() => {
                      if (code === "ADT") return count > 1 ? "Adults" : "Adult"
                      if (code === "CNN") return count > 1 ? "Children" : "Child"
                      if (code === "INF") return count > 1 ? "Infants" : "Infant"
                      return code
                    })()

                    return (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <div className="flex items-center space-x-2">
                          <Users className="w-3 h-3 text-slate-500" />
                          <span className="text-slate-700">
                            {passengerLabel} ({count})
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-slate-900">
                            ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
                          </div>
                          <div className="text-slate-500">
                            Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  <div className="border-t border-slate-200 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-slate-900">Total</span>
                      <span className="text-lg font-bold text-slate-900">₹{totalPrice.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  useEffect(() => {
    console.log("selectedOption updated:", selectedOption)
  }, [selectedOption])
  
  useEffect(() => {
    if (selectedOption) {
      setDetailsOpenStates((prev) => ({
        ...prev,
        [selectedOption.optionKey]: true,
      }))
    } else {
      // Clear all open states when no flight is selected
      setDetailsOpenStates({})
    }
  }, [selectedOption])

  const handleProceed = async () => {
    if (!selectedOption) {
      toast.error("Please select a flight!", {
        style: {
          background: "#fef2f2",
          color: "#dc2626",
          border: "1px solid #fecaca",
        },
      })
      return
    }

    setProceedClicked(true)
    const reservationFlight = []
    const finalPricingSolution = []
    const totalPassengers = {
      adults: searchParams.adults || 1,
      children: searchParams.children || 0,
      infants: searchParams.infants || 0,
    }
    setTotalPassengers(totalPassengers)
     let flightOptions = []

    let selectedFlight;
    try {
      const flightId = selectedOption.flightId
      const selectedFlights = processedFlights.filter((flight) => flight.id === flightId)
      if (!selectedFlights) return

      console.log(selectedFlights)

      selectedFlights.map((flight) =>{
        const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
        ? flight["air:AirPricingInfo"]
        : [flight["air:AirPricingInfo"]].filter(Boolean)

        const flightOption = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
        ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
        : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

        console.log(flightOption)
        
        if(flightOption[0]?.['air:Option'].Key === selectedOption?.optionKey){
          flightOptions = flightOption
          selectedFlight = flight
        }
      }) 


      // const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
      //   ? selectedFlight["air:AirPricingInfo"]
      //   : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

      // const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
      //   ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
      //   : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

      const selectedSegments = []
      let bookingInfo = []

      const flightOption = flightOptions[selectedOption.optionIndex]
      if (flightOption) {
        const airOption = Array.isArray(flightOption?.["air:Option"])
          ? flightOption["air:Option"]
          : [flightOption?.["air:Option"]].filter(Boolean)

        const selectedOpt = airOption[selectedOption.optIndex]
        if (selectedOpt) {
          bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
            ? selectedOpt["air:BookingInfo"]
            : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

          bookingInfo.forEach((booking) => {
            if (booking.segmentDetails) {
              selectedSegments.push(booking.segmentDetails)
              reservationFlight.push(booking.segmentDetails)
            }
          })
        }
      }

      const flightData = {
        flights: selectedSegments,
        cabinClass: searchParams.bookingClass || "Economy",
        adults: searchParams.adults || 1,
        children: searchParams.children || 0,
        infants: searchParams.infants || 0,
        traceId: searchParams.traceId || "",
        bookingInfo: bookingInfo
      }

      console.log("Pricing Data", flightData)
      const response = await flightsPricing(flightData)
      console.log("Pricing Data response", response)

      finalPricingSolution.push(response.data)

      setPricingSolution(finalPricingSolution)
      setReservationFlight(reservationFlight)
      setIsPricingLoaded(true)
      setIsSidebarOpen(true)
      toast.success("Pricing loaded successfully! Please select your preferred fare.", {
        style: {
          background: "#f0fdf4",
          color: "#166534",
          border: "1px solid #bbf7d0",
        },
      })
    } catch (error) {
      console.error("Error fetching flight pricing:", error)
      toast.error("Error processing flight selection. Please try again.", {
        style: {
          background: "#fef2f2",
          color: "#dc2626",
          border: "1px solid #fecaca",
        },
      })
    } finally {
      setProceedClicked(false)
    }
  }

  const handlePreviewPricing = async (flightId, optionKey) => {
    console.log("handlePreviewPricing for flight:", flightId, optionKey)
    setLoadingStates((prev) => ({ ...prev, [optionKey]: true }))

    const totalPassengers = {
      adults: searchParams.adults || 1,
      children: searchParams.children || 0,
      infants: searchParams.infants || 0,
    }
    setTotalPassengers(totalPassengers)

    console.log(processedFlights)

    let flightOptions = []

    let selectedFlight;
    try {
      const selectedFlights = processedFlights.filter((flight) => flight.id === flightId);

      console.log(selectedFlights)

      selectedFlights.map((flight) =>{
        const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
        ? flight["air:AirPricingInfo"]
        : [flight["air:AirPricingInfo"]].filter(Boolean)

        const flightOption = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
        ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
        : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

        console.log(flightOption)
        
        if(flightOption[0]?.['air:Option'].Key === optionKey){
          flightOptions = flightOption
          selectedFlight = flight
        }
      })

      // if (!selectedFlight) return

      console.log(selectedFlight)

      // const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
      //   ? selectedFlight["air:AirPricingInfo"]
      //   : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

      // const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
      //   ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
      //   : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

      console.log(flightOptions)

      const newSelectedOption = { flightId, optionKey, optionIndex: 0, optIndex: 0 }
      setSelectedOption(newSelectedOption)

      const selectedSegments = []
      let bookingInfo = []
      flightOptions.forEach((flightOption, optionIndex) => {
        const airOption = Array.isArray(flightOption?.["air:Option"])
          ? flightOption["air:Option"]
          : [flightOption?.["air:Option"]].filter(Boolean)

        const selectedOpt = airOption[0]
        if (!selectedOpt) return

        bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
          ? selectedOpt["air:BookingInfo"]
          : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

        bookingInfo.forEach((booking) => {
          if (booking.segmentDetails) {
            const segment = {
              ...booking.segmentDetails,
              BookingCode: booking.BookingCode
            }
            selectedSegments.push(segment)
            reservationFlight.push(booking.segmentDetails)
          }
        })
      })

      const flightData = {
        flights: selectedSegments,
        cabinClass: searchParams.bookingClass || "Economy",
        adults: searchParams.adults || 1,
        children: searchParams.children || 0,
        infants: searchParams.infants || 0,
        traceId: searchParams.traceId || "",
        bookingInfo: bookingInfo
      }

      console.log("Sending flightData to flightsPricing:", flightData)
      const response = await flightsPricing(flightData)
      console.log("response flightData to flightsPricing:", response)

      setPricingSolution([response.data])
      setReservationFlight(selectedSegments)
      setIsPricingLoaded(true)
      setIsSidebarOpen(true)
      onSelect({ ...selectedFlight, selectedOptions: { [0]: { optIndex: 0 } } })

      toast.success("Pricing loaded successfully! Please select your preferred fare.", {
        style: {
          background: "#f0fdf4",
          color: "#166534",
          border: "1px solid #bbf7d0",
        },
      })
    } catch (error) {
      console.error("Error fetching flight pricing:", error)
      toast.error("Error processing flight selection. Please try again.", {
        style: {
          background: "#fef2f2",
          color: "#dc2626",
          border: "1px solid #fecaca",
        },
      })
    } finally {
      setLoadingStates((prev) => ({ ...prev, [optionKey]: false }))
    }
  }
  
  if (!flightsData || flightsData.length === 0) {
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

  return (
    <div className="min-h-screen bg-gray-50 w-full">
      <div className="max-w-7xl mx-auto px-4 py-5 pb-28">
        <div className="mb-6 ">
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Plane className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Available Flights</h1>
                  <p className="text-sm text-gray-600 flex items-center space-x-2">
                    <span>{processedFlights.length} flights found</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-emerald-600 font-medium">Best prices guaranteed</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600 bg-emerald-50 px-3 py-2 rounded border border-emerald-200">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Secure booking</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded border border-blue-200">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>
                    {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

       <div className="relative">
         <div className="space-y-4">
          {paginatedFlights.map((flight, index) => {
            const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
              ? flight["air:AirPricingInfo"]
              : [flight["air:AirPricingInfo"]].filter(Boolean)

            const firstPricingInfo = pricingInfoArray[0]
            const flightOption = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
              ? firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]
              : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]]

            const flightOptions = Array.isArray(
              firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"],
            )
              ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]?.["air:Option"]
              : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"]].filter(Boolean)

            const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
              ? flight["air:AirPricingInfo"]
              : [flight["air:AirPricingInfo"]].filter(Boolean)

            const isRefundable = pricingInfoList[0]?.Refundable

            return flightOptions.map((option, legIndex) => {
              const flightId = flight.id
              // console.log(flightId)
              const isLoading = loadingStates[option.Key]
              const bookingInfo = Array.isArray(option?.['air:BookingInfo']) ? option?.['air:BookingInfo'] : [option?.['air:BookingInfo']]

              return (
                <div
                  key={option.Key}
                  className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden hover:border-gray-300 transition-all duration-200"
                >
                 <div>
                    <div className="grid gap-4 grid-cols-1" key={`${flight.id}-leg-${legIndex}`}>
                      {renderFlightCard(flight, legIndex, option, flightOption)}
                    </div>

                    {/* <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100 p-4">
                      <button
                        onClick={() => setShowPricingDetails((prev) => ({ ...prev, [flightId]: !prev[flightId] }))}
                        className="flex items-center space-x-2 px-3 py-2 text-xs text-gray-600 hover:text-gray-800 rounded-full hover:bg-blue-50 transition-colors"
                      >
                        <Info className="w-3 h-3" />
                        <span className="font-medium">
                          {showPricingDetails[flightId] ? "Hide pricing details" : "Show pricing details"}
                        </span>
                      </button>
                      <button
                        onClick={() => handlePreviewPricing(flightId, option?.Key)}
                        disabled={isLoading}
                        className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center space-x-1 ${
                          isLoading
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-purple-500 text-white hover:bg-purple-700"
                        }`}
                      >
                        {isLoading ? (
                          <>
                            <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                            <span>Loading...</span>
                          </>
                        ) : (
                          <>
                            <span className="text-sm">Book Now</span>
                            <CircleArrowRight className="w-4 h-4" />                            
                          </>
                        )}
                      </button> 
                    </div> */}

                    {showPricingDetails[flightId] && (
                      <div className="mt-4 p-4 border-t border-gray-100">
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <h4 className="text-base font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                            <CreditCard className="w-4 h-4 text-blue-600" />
                            <span>Detailed Pricing Breakdown</span>
                          </h4>
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="border-b border-gray-200">
                                  <th className="text-left py-2 font-semibold text-gray-700">Passenger</th>
                                  <th className="text-left py-2 font-semibold text-gray-700">Count</th>
                                  <th className="text-left py-2 font-semibold text-gray-700">Base</th>
                                  <th className="text-left py-2 font-semibold text-gray-700">Taxes</th>
                                  <th className="text-left py-2 font-semibold text-gray-700">Total</th>
                                  <th className="text-left py-2 font-semibold text-gray-700">Cancel Fee</th>
                                  <th className="text-left py-2 font-semibold text-gray-700">Change Fee</th>
                                </tr>
                              </thead>
                              <tbody>
                                {pricingInfoList
                                  .slice()
                                  .sort((a, b) => {
                                    const order = { ADT: 1, CNN: 2, INF: 3 }
                                    const codeA = Array.isArray(a["air:PassengerType"])
                                      ? a["air:PassengerType"][0]?.Code
                                      : a["air:PassengerType"]?.Code
                                    const codeB = Array.isArray(b["air:PassengerType"])
                                      ? b["air:PassengerType"][0]?.Code
                                      : b["air:PassengerType"]?.Code
                                    return (order[codeA] || 4) - (order[codeB] || 4)
                                  })
                                  .map((pricing, idx) => {
                                    const passengerType = Array.isArray(pricing["air:PassengerType"])
                                      ? pricing["air:PassengerType"]
                                      : [pricing["air:PassengerType"]].filter(Boolean)

                                    return (
                                      <tr
                                        key={idx}
                                        className="border-b border-gray-100 hover:bg-white transition-colors"
                                      >
                                        <td className="py-2 font-medium text-gray-900">
                                          {(() => {
                                            const code = passengerType[0]?.Code || "ADT"
                                            const count = passengerType.length
                                            if (code === "ADT") return count > 1 ? "Adults" : "Adult"
                                            if (code === "CNN") return count > 1 ? "Children" : "Child"
                                            if (code === "INF") return count > 1 ? "Infants" : "Infant"
                                            return code
                                          })()}
                                        </td>
                                        <td className="py-2 text-gray-600 font-medium">{passengerType.length}</td>
                                        <td className="py-2 text-gray-600 font-medium">
                                          ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
                                        </td>
                                        <td className="py-2 text-gray-600 font-medium">
                                          ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
                                        </td>
                                        <td className="py-2 font-semibold text-gray-900">
                                          ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
                                        </td>
                                        <td className="py-2 text-red-600 font-medium">
                                          ₹
                                          {(
                                            stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
                                            stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
                                            0
                                          ).toLocaleString()}
                                        </td>
                                        <td className="py-2 text-amber-600 font-medium">
                                          ₹
                                          {(
                                            stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Amount"]) ||
                                            stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Percentage"]) ||
                                            0
                                          ).toLocaleString()}
                                        </td>
                                      </tr>
                                    )
                                  })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          })}
        </div>
        {renderSelectedFlightSummary()}
       </div>

        {isSidebarOpen && (
          <FareSidebar
            isOpen={isSidebarOpen}
            onClose={handleCloseFareSidebar}
            segmentDetails={
              selectedOption?.flightId
                ? processedFlights.find((flight) => flight.id === selectedOption.flightId)
                : null
            }
            onSelectFare={handleSelectFare}
            onBookNow={() => setIsSidebarOpen(true)}
            pricingSolution={pricingSolution}
            isMultiCity={tripType === "multiCity"}
            isInternational={isInternationalTrip}
            tripType={tripType}
          />
        )}
      </div>
    </div>
  )
}

export default FlightCardListInOne






// "use client"
// import { useState, useEffect } from "react"
// import toast from "react-hot-toast"
// import FareSidebar from "./FareSidebar"
// import { useNavigate } from "react-router-dom"
// import { flightsPricing, getEquipments } from "../../api/api"
// import {
//   Plane,
//   Clock,
//   Users,
//   CreditCard,
//   CheckCircle,
//   ArrowRight,
//   Luggage,
//   Info,
//   ChevronDown,
//   ChevronUp,
//   Shield,
//   Zap,
//   X,
//   MapPin,
// } from "lucide-react"

// const FlightCardListInOne = ({
//   flightsData,
//   searchParams,
//   onSelect,
//   tripType,
//   onPreviewPricing,
//   originAirport,
//   destinationAirport,
//   isInternationalTrip,
// }) => {
//   const navigate = useNavigate()
//   const [currentPage, setCurrentPage] = useState(1)
//   const [bookingClass, setBookingClass] = useState("Economy")
//   const [proceedClicked, setProceedClicked] = useState(false)
//   const [expandedOptions, setExpandedOptions] = useState({})
//   const [selectedFare, setSelectedFare] = useState(null)
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false)
//   const [selectedOptions, setSelectedOptions] = useState({})
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false)
//   const [pricingSolution, setPricingSolution] = useState({})
//   const [reservationFlight, setReservationFlight] = useState([])
//   const [totalPassengers, setTotalPassengers] = useState()
//   const [detailsOpenStates, setDetailsOpenStates] = useState({})
//   const [showPricingDetails, setShowPricingDetails] = useState({})
//   const [loadingStates, setLoadingStates] = useState({})
//   const [summaryExpanded, setSummaryExpanded] = useState(false)
//   const [equipmentDataMap, setEquipmentDataMap] = useState({})

//   const itemsPerPage = 10

//   useEffect(() => {
//     if (searchParams?.bookingClass) {
//       setBookingClass(searchParams.bookingClass)
//     }
//   }, [searchParams?.bookingClass])

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0
//     const price = typeof priceString === "string" ? priceString : String(priceString)
//     return Number.parseFloat(price.replace(/[^\d.]/g, ""))
//   }

//   const extractFlightSegments = (flightOption) => {
//     if (!flightOption?.air?.FlightOptionsList?.air?.FlightOption) {
//       return []
//     }

//     const flightOptions = Array.isArray(flightOption.air.FlightOptionsList.air.FlightOption)
//       ? flightOption.air.FlightOptionsList.air.FlightOption
//       : [flightOption.air.FlightOptionsList.air.FlightOption]

//     const segments = []
//     flightOptions.forEach((option) => {
//       if (option.air?.BookingInfo) {
//         const bookingInfos = Array.isArray(option.air.BookingInfo) ? option.air.BookingInfo : [option.air.BookingInfo]
//         bookingInfos.forEach((booking) => {
//           if (booking.segmentDetails) {
//             segments.push(booking.segmentDetails)
//           }
//         })
//       }
//     })

//     return segments
//   }

//   const processFlightData = (flight) => {
//     const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//       ? flight["air:AirPricingInfo"]
//       : [flight["air:AirPricingInfo"]].filter(Boolean)

//     let totalPrice = 0
//     pricingInfoList.forEach((pricing) => {
//       const passengerType = pricing["air:PassengerType"]?.Code || "ADT"
//       const total = stripCurrency(pricing.TotalPrice) || 0
//       totalPrice += total
//     })

//     const segments = extractFlightSegments(flight)

//     return {
//       ...flight,
//       id: flight.Key || `flight-${Math.random().toString(36).substr(2, 9)}`,
//       segments,
//       pricePoint: {
//         TotalPrice: totalPrice.toString(),
//       },
//     }
//   }

//   const processedFlights = flightsData?.map(processFlightData) || []
//   const paginatedFlights = processedFlights

//   const handleSelectFlight = (flight, optionIndex, optIndex) => {
//     const flightId = flight.id
//     const newSelectedOptions = { ...selectedOptions }

//     if (newSelectedOptions[flightId]?.[optionIndex]?.optIndex === optIndex) {
//       delete newSelectedOptions[flightId][optionIndex]
//       if (Object.keys(newSelectedOptions[flightId]).length === 0) {
//         delete newSelectedOptions[flightId]
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect(null)
//       toast.success("Flight option deselected", {
//         style: {
//           background: "#f8fafc",
//           color: "#475569",
//           border: "1px solid #e2e8f0",
//         },
//       })
//     } else {
//       newSelectedOptions[flightId] = {
//         ...newSelectedOptions[flightId],
//         [optionIndex]: { optIndex },
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })
//       toast.success("Flight selected successfully", {
//         style: {
//           background: "#f0f9ff",
//           color: "#0369a1",
//           border: "1px solid #bae6fd",
//         },
//       })
//     }
//   }

//   const handleSelectFare = (selection) => {
//     console.log(selection)
//     setSelectedFare(selection)
//     gotoanotherpage(selection)
//     setIsSidebarOpen(false)
//     toast.success("Fare selected! Continue to booking.", {
//       style: {
//         background: "#f0fdf4",
//         color: "#166534",
//         border: "1px solid #bbf7d0",
//       },
//     })
//   }

//   const handleCloseFareSidebar = () => {
//     setSelectedOptions({})
//     setIsSidebarOpen(false)
//   }


//   const gotoanotherpage = (selectedFare) => {
//     const adults = totalPassengers?.adults || 1
//     const children = totalPassengers?.children || 0
//     const infants = totalPassengers?.infants || 0

//     const selectedFlightId = Object.keys(selectedOptions)[0]
//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)

//     const data = {
//       selectedPricingSolutions: selectedFare,
//       adults,
//       children,
//       infants,
//       tripType,
//       originAirport,
//       destinationAirport,
//       isInternational: isInternationalTrip,
//       airItinerary: selectedFare.selectedPricingSolutions[0]?.airItinerary?.["air:AirSegment"] || null,
//       traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
//       searchParams: searchParams,
//     }

//     navigate("/travelerDetails", { state: { data } })
//   }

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

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   function formatTravelTimes(minutes) {
//     const hrs = Math.floor(minutes / 60)
//     const mins = minutes % 60
//     return `${hrs}h ${mins}m`
//   }

//   function getTimeAndDateParts(isoString) {
//     const [datePart, timePartWithOffset] = isoString.split("T")
//     const [year, month, day] = datePart.split("-")
//     const [hour, minute] = timePartWithOffset.split(":")

//     const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
//     const formattedMonth = monthNames[Number.parseInt(month) - 1]

//     return {
//       time: `${hour}:${minute}`,
//       date: `${day} ${formattedMonth} ${year}`,
//     }
//   }

//   const [equipments, setEquipments] = useState()

//   const getEquipment = async (equipmentCode) => {
//     try {
//       const response = await getEquipments(equipmentCode) // Make sure equipmentCode is a string like "32N"
//       return response
//     } catch (error) {
//       console.error("Error fetching equipment:", error.message)
//       return null
//     }
//   }

//   const renderFlightCard = (flight, legIndex, airOption) => {
//     if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !airOption) {
//       return null
//     }

//     const flightId = flight.id
//     const isSelected = !!selectedOptions[flightId]?.[legIndex]
//     const optIndex = 0

//     const optionKey = `${flightId}-option-${optIndex}`
//     const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex
//     const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected

//     const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"])
//       ? airOption["air:BookingInfo"]
//       : [airOption?.["air:BookingInfo"]].filter(Boolean)

//       // console.log(bookingInfo)
//     const stops = bookingInfo.length - 1
//     const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination)

//     // const handleToggleDetails = () => {
//     //   setDetailsOpenStates((prev) => ({
//     //     ...prev,
//     //     [optionKey]: !prev[optionKey],
//     //   }))
//     // }

//     const handleToggleDetails = async () => {
//       setDetailsOpenStates((prev) => ({
//         ...prev,
//         [optionKey]: !prev[optionKey],
//       }))

//       for (const booking of bookingInfo) {
//         const segment = booking?.segmentDetails
//         const code = segment?.Equipment
//         if (code && !equipmentDataMap[code]) {
//           const data = await getEquipment(code)
//           setEquipmentDataMap((prev) => ({ ...prev, [code]: data }))
//         }
//       }
//     }

//     return (
//       <div
//         key={optionKey}
//         className={`group relative bg-white transition-all duration-200 cursor-pointer ${
//           isOptSelected ? "border-blue-300 bg-blue-50/50" : "hover:border-gray-300"
//         } rounded-lg`}
//         onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
//         role="button"
//         tabIndex={0}
//         onKeyDown={(e) => {
//           if (e.key === "Enter" || e.key === " ") {
//             handleSelectFlight(flight, legIndex, optIndex)
//           }
//         }}
//       >
//         {/* Selection indicator */}
//         {isOptSelected && (
//           <div className="absolute top-3 right-3 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
//             <CheckCircle className="w-3 h-3 text-white" />
//           </div>
//         )}

//         <div className="p-1">
//           {/* Flight header */}
//           <div className="flex items-center justify-between mb-5">
//             <div className="flex items-center space-x-3">
//               <div className="relative">
//                 <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
//                   <img
//                     src={getAirlineLogo(bookingInfo[0].segmentDetails.Carrier) || "/placeholder.svg"}
//                     alt={`${bookingInfo[0].segmentDetails.Carrier} logo`}
//                     className="w-8 h-8 rounded object-cover"
//                     onError={(e) => {
//                       e.target.src = "/placeholder.svg?height=24&width=24&text=" + bookingInfo[0].segmentDetails.Carrier
//                     }}
//                   />
//                 </div>
//               </div>
//               <div>
//                 <div className="text-sm font-semibold text-gray-900 mb-1">
//                   {bookingInfo[0].segmentDetails.Origin} →{" "}
//                   {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
//                 </div>
//                 <div className="flex items-center space-x-1 text-xs text-gray-600">
//                   <span className="font-medium">{bookingInfo[0].segmentDetails.Carrier}</span>
//                   <span className="text-gray-400">•</span>
//                   <span>{bookingInfo[0].segmentDetails.FlightNumber}</span>
//                   {bookingInfo[1]?.segmentDetails && (
//                     <>
//                       <span className="text-blue-600">
//                         <svg
//                           xmlns="http://www.w3.org/2000/svg"
//                           className="h-3 w-3"
//                           fill="none"
//                           viewBox="0 0 24 24"
//                           stroke="currentColor"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth={2}
//                             d="M13 5l7 7-7 7M5 5l7 7-7 7"
//                           />
//                         </svg>
//                       </span>
//                       <span>{bookingInfo[1]?.segmentDetails.FlightNumber}</span>
//                     </>
//                   )}
//                 </div>
//               </div>
//             </div>
//             <div className="text-right">
//               <div className="text-sm font-semibold text-gray-900 mb-1">
//                 {calculateDuration(
//                   bookingInfo[0].segmentDetails.DepartureTime,
//                   bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime,
//                 )}
//               </div>
//               <div className="flex items-center justify-end">
//                 {stops === 0 ? (
//                   <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
//                     <Zap className="w-3 h-3" />
//                     <span>Direct</span>
//                   </span>
//                 ) : (
//                   <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
//                     {stops} stop{stops > 1 ? "s" : ""}
//                   </span>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Flight timeline */}
//           <div className="flex items-center space-x-4 mb-5">
//             {/* Departure */}
//             <div className="flex-shrink-0 text-center">
//               <div className="text-lg font-bold text-gray-900">
//                 {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
//               </div>
//               <div className="text-sm font-medium text-gray-700 mt-1">{bookingInfo[0].segmentDetails.Origin}</div>
//               <div className="text-xs text-gray-500">
//                 {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).date}
//               </div>
//             </div>

//             {/* Flight path */}
//             <div className="flex-1 relative">
//               <div className="flex items-center">
//                 <div className="flex-1 border-t border-dashed border-gray-300"></div>
//                 {stops > 0 && (
//                   <div className="px-2">
//                     <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
//                   </div>
//                 )}
//                 {stops === 0 && (
//                   <div className="px-2">
//                     <Plane className="w-4 h-4 text-blue-500 transform rotate-90" />
//                   </div>
//                 )}
//                 <div className="flex-1 border-t border-dashed border-gray-300"></div>
//               </div>
//               {stops > 0 && (
//                 <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
//                   <div className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded whitespace-nowrap font-medium border border-amber-200">
//                     via {stopCities.join(", ")}
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Arrival */}
//             <div className="flex-shrink-0 text-center">
//               <div className="text-lg font-bold text-gray-900">
//                 {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
//               </div>
//               <div className="text-sm font-medium text-gray-700 mt-1">
//                 {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
//               </div>
//               <div className="text-xs text-gray-500">
//                 {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).date}
//               </div>
//             </div>
//           </div>
//           {/* Details toggle */}
//           <button
//             onClick={(e) => {
//               e.stopPropagation()
//               handleToggleDetails()
//             }}
//             className="w-full flex items-center justify-center space-x-2 text-xs text-gray-600 hover:text-gray-800 transition-colors rounded  hover:border-gray-300"
//           >
//             <Info className="w-3 h-3" />
//             <span className="font-medium">{isDetailsOpen ? "Hide details" : "Show details"}</span>
//             {isDetailsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
//           </button>

//           {/* Expanded details */}
//           {isDetailsOpen && (
//             <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
//               {bookingInfo.map((booking, i) => {
//                 const segment = booking?.segmentDetails
//                 const fare = booking?.fareInfoDetails
//                 const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail
//                 const originTerminal = FlightDetail?.OriginTerminal
//                 const destinationTerminal = FlightDetail?.DestinationTerminal
//                 const arrival = segment.ArrivalTime
//                 const departure = segment.DepartureTime
//                 const arrivalParts = getTimeAndDateParts(arrival)
//                 const departureParts = getTimeAndDateParts(departure)
//                 // const airbus = getEquipment(segment.Equipment)
//                 const airbusData = equipmentDataMap[segment.Equipment]
//                 console.log(airbusData)

//                 if (!segment) return null

//                 return (
//                   <div key={i} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
//                     {/* Airline info */}
//                     <div className="flex items-center space-x-3 mb-3">
//                       <img
//                         src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
//                         alt={`${segment.Carrier} logo`}
//                         className="w-6 h-6 rounded object-cover bg-white p-1"
//                         onError={(e) => {
//                           e.target.src = "/placeholder.svg?height=32&width=32&text=" + segment.Carrier
//                         }}
//                       />
//                       <div>
//                         <div className="text-xs font-semibold text-gray-900">
//                           {segment.Carrier} {segment.FlightNumber}
//                         </div>
//                         <div className="text-xs text-gray-600 flex items-center space-x-2">
//                           <span>{segment.Equipment}</span>
//                           <span className="text-gray-400">•</span>
//                           <span>{formatTravelTimes(FlightDetail?.FlightTime)}</span>
//                         </div>
//                       </div>
//                     </div>

//                     {/* Departure and arrival details */}
//                     <div className="grid grid-cols-2 gap-3 mb-3">
//                       <div className="bg-white rounded p-2 border border-gray-100">
//                         <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1">
//                           <MapPin className="w-3 h-3" />
//                           <span>Departure</span>
//                         </div>
//                         <div className="text-sm font-bold text-gray-900">{departureParts.time}</div>
//                         <div className="text-xs text-gray-600">{departureParts.date}</div>
//                         {originTerminal && (
//                           <div className="text-xs text-gray-500 mt-1 bg-gray-100 px-2 py-1 rounded">
//                             Terminal {originTerminal}
//                           </div>
//                         )}
//                       </div>
//                       <div className="bg-white rounded p-2 border border-gray-100">
//                         <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1">
//                           <MapPin className="w-3 h-3" />
//                           <span>Arrival</span>
//                         </div>
//                         <div className="text-sm font-bold text-gray-900">{arrivalParts.time}</div>
//                         <div className="text-xs text-gray-600">{arrivalParts.date}</div>
//                         {destinationTerminal && (
//                           <div className="text-xs text-gray-500 mt-1 bg-gray-100 px-2 py-1 rounded">
//                             Terminal {destinationTerminal}
//                           </div>
//                         )}
//                       </div>
//                     </div>

//                     {/* Layover info */}
//                     {i < bookingInfo.length - 1 && (
//                       <div className="bg-amber-50 border border-amber-200 rounded p-2 mb-3">
//                         <div className="flex items-center space-x-2">
//                           <Clock className="w-3 h-3 text-amber-600" />
//                           <span className="text-xs font-semibold text-amber-800">Layover in {segment.Destination}</span>
//                         </div>
//                         <div className="text-xs text-amber-700 mt-1 font-medium">
//                           {calculateDuration(segment.ArrivalTime, bookingInfo[i + 1].segmentDetails.DepartureTime)}
//                         </div>
//                       </div>
//                     )}

//                     {airbusData && (
//                       <div className="flex items-center justify-center space-x-2 text-emerald-600 rounded p-2 mb-2">
//                         <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plane-takeoff-icon lucide-plane-takeoff"><path d="M2 22h20"/><path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"/></svg> 
//                          <span className="ml-1 text-sm">{airbusData?.fullData?.[0]?.description}</span>
//                       </div>
//                     )}                   
//                     {/* Additional info */}
//                     <div className="grid grid-cols-2 gap-2 text-xs">
//                       {fare?.["air:BaggageAllowance"] && (
//                         <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
//                           <Luggage className="w-3 h-3 text-gray-500" />
//                           <span className="text-gray-700 font-medium">
//                             {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
//                           </span>
//                         </div>
//                       )}
//                       <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
//                         <CreditCard className="w-3 h-3 text-gray-500" />
//                         <span className="text-gray-700 font-medium">{fare?.FareBasis || "Standard"}</span>
//                       </div>
                       
//                     </div>
//                   </div>
//                 )
//               })}
//             </div>
//           )}
//         </div>
//       </div>
//     )
//   }

//   // Enhanced sticky flight summary with detailed information
//   const renderSelectedFlightSummary = () => {
//     const selectedFlightId = Object.keys(selectedOptions)[0]
//     if (!selectedFlightId) return null

//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)
//     if (!selectedFlight) return null

//     const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//       ? selectedFlight["air:AirPricingInfo"]
//       : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//     const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//       ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//       : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//    const totalPrice = pricingInfoList.reduce((sum, pricing) => {
//       return sum + (stripCurrency(pricing.TotalPrice) || 0)
//     }, 0)

//     // Get detailed flight information
//     const getSelectedFlightDetails = () => {
//       const selectedFlightOptions = selectedOptions[selectedFlightId]
//       const flightDetails = []

//       for (const optionIndex in selectedFlightOptions) {
//         const optIndex = selectedFlightOptions[optionIndex].optIndex
//         const flightOption = flightOptions[optionIndex]

//         if (!flightOption) continue

//         const airOption = Array.isArray(flightOption?.["air:Option"])
//           ? flightOption["air:Option"]
//           : [flightOption?.["air:Option"]].filter(Boolean)

//         const selectedOpt = airOption[optIndex]
//         if (!selectedOpt) continue

//         const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//           ? selectedOpt["air:BookingInfo"]
//           : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//         flightDetails.push({
//           optionIndex,
//           bookingInfo,
//           segments: bookingInfo.map((booking) => booking.segmentDetails).filter(Boolean),
//         })
//       }

//       return flightDetails
//     }

//     const flightDetails = getSelectedFlightDetails()

//     return (
//       <div className="fixed bottom-0 left-170 right-40 z-50 bg-white border rounded-lg border-slate-200 shadow-2xl">
//         <div className="max-w-7xl mx-auto px-4 py-3">
//           <div className="flex items-center justify-between">
//             {/* Left side - Flight summary */}           
//            <div className="flex items-center space-x-4">
//               <div className="flex items-center space-x-3">
//                 <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
//                   <CheckCircle className="w-5 h-5 text-white" />
//                 </div>
//                 <div>
//                   <div className="text-sm font-semibold text-slate-900">Flight Selected</div>
//                   <div className="text-xs text-slate-600">
//                     {flightOptions.map((option, index) => (
//                       <span key={index} className="inline-flex items-center">
//                         <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium mr-1">
//                           {option.Origin} → {option.Destination}
//                         </span>
//                         {index < flightOptions.length - 1 && <span className="mx-1">•</span>}
//                       </span>
//                     ))}
//                   </div>
//                 </div>
//               </div>

//               {/* Passenger count */}
//               <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-slate-50 rounded-lg">
//                 <Users className="w-4 h-4 text-slate-600" />
//                 <span className="text-sm text-slate-700">
//                   {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
//                 </span>
//               </div>

//               {/* Trip type */}
//               <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-purple-50 rounded-lg">
//                 <Plane className="w-4 h-4 text-purple-600" />
//                 <span className="text-sm text-purple-700 font-medium">
//                   One Way
//                 </span>
//               </div>
//             </div>

//             {/* Center - Price display */}
//             <div className="text-center">
//               <div className="text-xl font-bold text-gray-900 flex items-center justify-center space-x-1">
//                 <span>₹{(stripCurrency(selectedFlight.pricePoint.TotalPrice) || 0).toLocaleString()}</span>
//               </div>
//               <div className="text-xs text-gray-600">Total for all passengers</div>
//             </div>

//             {/* Right side - Action buttons */}
//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={() => setSummaryExpanded(!summaryExpanded)}
//                 className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
//                 title={summaryExpanded ? "Hide details" : "Show details"}
//               >
//                 {summaryExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
//               </button>
//               <button
//                 onClick={() => setSelectedOptions({})}
//                 className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
//                 title="Clear selection"
//               >
//                 <X className="w-4 h-4" />
//               </button>
//               {!isPricingLoaded && (
//                 <button
//                   onClick={handleProceed}
//                   disabled={proceedClicked}
//                   className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
//                     proceedClicked
//                       ? "bg-gray-100 text-gray-400 cursor-not-allowed"
//                       : "bg-blue-600 text-white hover:bg-blue-700"
//                   }`}
//                 >
//                   {proceedClicked ? (
//                     <>
//                       <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
//                       <span>Loading...</span>
//                     </>
//                   ) : (
//                     <>
//                       <span>Load Pricing Options</span>
//                       <ArrowRight className="w-3 h-3" />
//                     </>
//                   )}
//                 </button>
//               )}
//               {isPricingLoaded && selectedFare && (
//                 <button
//                   onClick={gotoanotherpage}
//                   className="px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200 flex items-center space-x-2"
//                 >
//                   <span>Continue to Booking</span>
//                   <ArrowRight className="w-3 h-3" />
//                 </button>
//               )}
//             </div>
//           </div>

//           {/* Compact expanded flight details */}
//           {summaryExpanded && (        
//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
//             {/* Flight Details */}
//             <div className="lg:col-span-2">
//               <h3 className="text-sm flex font-semibold text-slate-900 mb-3">Selected Flight Details</h3>
//               <div className="flex space-x-3">
//                 {flightDetails.map((detail, index) => (
//                   <div key={index} className="bg-slate-50 rounded-lg p-3">
//                     <div className="flex items-center justify-between mb-2">
//                       <span className="text-sm font-medium text-slate-900">{detail.route}</span>
//                       <span className="text-xs text-slate-500">
//                         {detail.bookingInfo.length > 1 ? `${detail.bookingInfo.length - 1} stop(s)` : "Nonstop"}
//                       </span>
//                     </div>
//                     {detail.bookingInfo.map((booking, bookingIndex) => {
//                       const segment = booking?.segmentDetails
//                       if (!segment) return null

//                       const departureTime = getTimeAndDateParts(segment.DepartureTime)
//                       const arrivalTime = getTimeAndDateParts(segment.ArrivalTime)

//                       return (
//                         <div key={bookingIndex} className="flex items-center justify-between text-xs space-x-6">
//                           <div className="flex items-center space-x-3">
//                             <img
//                               src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
//                               alt={`${segment.Carrier} logo`}
//                               className="w-6 h-6 rounded-full bg-white"
//                               onError={(e) => {
//                                 e.target.src = "/placeholder.svg?height=24&width=24&text=" + segment.Carrier
//                               }}
//                             />
//                             <span className="font-medium text-slate-700">
//                               {segment.Carrier} {segment.FlightNumber}
//                             </span>
//                           </div>
//                           <div className="flex items-center space-x-4 text-slate-600">
//                             <div className="text-center">
//                               <div className="font-medium">{departureTime.time}</div>
//                               <div className="text-xs">{segment.Origin}</div>
//                             </div>
//                             <div className="text-slate-400">→</div>
//                             <div className="text-center">
//                               <div className="font-medium">{arrivalTime.time}</div>
//                               <div className="text-xs">{segment.Destination}</div>
//                             </div>
//                           </div>
//                         </div>
//                       )
//                     })}
//                   </div>
//                 ))}
//               </div>
//             </div>
//             {/* Pricing Breakdown */}
//             <div>
//               <h3 className="text-sm font-semibold text-slate-900 mb-3">Pricing Breakdown</h3>
//               <div className="bg-slate-50 rounded-lg p-3 space-y-2">
//                 {pricingInfoList.map((pricing, idx) => {
//                   const passengerType = Array.isArray(pricing["air:PassengerType"])
//                     ? pricing["air:PassengerType"]
//                     : [pricing["air:PassengerType"]].filter(Boolean)

//                   const code = passengerType[0]?.Code || "ADT"
//                   const count = passengerType.length
//                   const passengerLabel = (() => {
//                     if (code === "ADT") return count > 1 ? "Adults" : "Adult"
//                     if (code === "CNN") return count > 1 ? "Children" : "Child"
//                     if (code === "INF") return count > 1 ? "Infants" : "Infant"
//                     return code
//                   })()

//                   return (
//                     <div key={idx} className="flex justify-between items-center text-xs">
//                       <div className="flex items-center space-x-2">
//                         <Users className="w-3 h-3 text-slate-500" />
//                         <span className="text-slate-700">
//                           {passengerLabel} ({count})
//                         </span>
//                       </div>
//                       <div className="text-right">
//                         <div className="font-semibold text-slate-900">
//                           ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                         </div>
//                         <div className="text-slate-500">
//                           Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//                         </div>
//                       </div>
//                     </div>
//                   )
//                 })}

//                 <div className="border-t border-slate-200 pt-2 mt-2">
//                   <div className="flex justify-between items-center">
//                     <span className="text-sm font-semibold text-slate-900">Total</span>
//                     <span className="text-lg font-bold text-slate-900">₹{totalPrice.toLocaleString()}</span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>      
//           )}
//         </div>
//       </div>
//     )
//   }

//   useEffect(() => {
//     console.log("selectedOptions updated:", selectedOptions) 
//   }, [selectedOptions])


//   const handleProceed = async () => {
//     console.log(selectedOptions)
//     const selectedFlightIds = Object.keys(selectedOptions)
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//       return
//     }

//     setProceedClicked(true)
//     const reservationFlight = []
//     const finalPricingSolution = []
//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     }
//     setTotalPassengers(totalPassengers)

//     try {
//       for (const flightId of selectedFlightIds) {
//         const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
//         if (!selectedFlight) continue

//         const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//           ? selectedFlight["air:AirPricingInfo"]
//           : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//         const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//           : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//         const selectedFlightOptions = selectedOptions[flightId]
//         const selectedSegments = []
//         let bookingInfo = []

//         for (const optionIndex in selectedFlightOptions) {
//           const optIndex = selectedFlightOptions[optionIndex].optIndex
//           const flightOption = flightOptions[optionIndex]
//           if (!flightOption) continue

//           const airOption = Array.isArray(flightOption?.["air:Option"])
//             ? flightOption["air:Option"]
//             : [flightOption?.["air:Option"]].filter(Boolean)

//           const selectedOpt = airOption[optIndex]
//           if (!selectedOpt) continue

//           bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//           bookingInfo.forEach((booking) => {
//             if (booking.segmentDetails) {
//               selectedSegments.push(booking.segmentDetails)
//               reservationFlight.push(booking.segmentDetails)
//             }
//           })
//         }

//         const flightData = {
//           flights: selectedSegments,
//           cabinClass: searchParams.bookingClass || "Economy",
//           adults: searchParams.adults || 1,
//           children: searchParams.children || 0,
//           infants: searchParams.infants || 0,
//           traceId: searchParams.traceId || "",
//           bookingInfo: bookingInfo
//         }

//         console.log("Pricing Data",flightData)
//         const response = await flightsPricing(flightData)
//         console.log("Pricing Data response" ,response)

//         finalPricingSolution.push(response.data)
//       }

//       setPricingSolution(finalPricingSolution)
//       setReservationFlight(reservationFlight)
//       setIsPricingLoaded(true)
//       setIsSidebarOpen(true)
//       toast.success("Pricing loaded successfully! Please select your preferred fare.", {
//         style: {
//           background: "#f0fdf4",
//           color: "#166534",
//           border: "1px solid #bbf7d0",
//         },
//       })
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//     } finally {
//       setProceedClicked(false)
//     }
//   }

//   // Fixed handlePreviewPricing to work for specific flight only
//   const handlePreviewPricing = async (flightId) => {
//     console.log("handlePreviewPricing for flight:", flightId)
//     setLoadingStates((prev) => ({ ...prev, [flightId]: true }))

//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     }
//     setTotalPassengers(totalPassengers)

//     try {
//       const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
//       if (!selectedFlight) return

//       const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//         ? selectedFlight["air:AirPricingInfo"]
//         : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//       const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//         ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//         : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//       // Auto-select first option for this flight
//       const newSelectedOptions = { ...selectedOptions }
//       newSelectedOptions[flightId] = {}
//       flightOptions.forEach((_, optionIndex) => {
//         newSelectedOptions[flightId][optionIndex] = { optIndex: 0 }
//       })
//       setSelectedOptions(newSelectedOptions)

//       const selectedSegments = []
//       let bookingInfo = []
//       flightOptions.forEach((flightOption, optionIndex) => {
//         const airOption = Array.isArray(flightOption?.["air:Option"])
//           ? flightOption["air:Option"]
//           : [flightOption?.["air:Option"]].filter(Boolean)

//         const selectedOpt = airOption[0] // First option
//         if (!selectedOpt) return

//         bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//           ? selectedOpt["air:BookingInfo"]
//           : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//           console.log(bookingInfo)

//         bookingInfo.forEach((booking) => {
//          if (booking.segmentDetails) {
//            const segment = {
//                   ...booking.segmentDetails,
//                   BookingCode: booking.BookingCode
//                 };
//               selectedSegments.push(segment)                
//               // selectedSegments.push(booking.segmentDetails)
//               reservationFlight.push(booking.segmentDetails)
//             // selectedSegments.push(booking.segmentDetails)
//           }
//         })
//       })

//       const flightData = {
//         flights: selectedSegments,
//         cabinClass: searchParams.bookingClass || "Economy",
//         adults: searchParams.adults || 1,
//         children: searchParams.children || 0,
//         infants: searchParams.infants || 0,
//         traceId: searchParams.traceId || "",
//         bookingInfo: bookingInfo
//       }

//       console.log("Sending flightData to flightsPricing:", flightData)
//       const response = await flightsPricing(flightData)
//       console.log("response flightData to flightsPricing:", response)

//       setPricingSolution([response.data])
//       setReservationFlight(selectedSegments)
//       setIsPricingLoaded(true)
//       setIsSidebarOpen(true)
//       onSelect({ ...selectedFlight, selectedOptions: newSelectedOptions[flightId] })

//       toast.success("Pricing loaded successfully! Please select your preferred fare.", {
//         style: {
//           background: "#f0fdf4",
//           color: "#166534",
//           border: "1px solid #bbf7d0",
//         },
//       })
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//     } finally {
//       setLoadingStates((prev) => ({ ...prev, [flightId]: false }))
//     }
//   }

//   if (!flightsData || flightsData.length === 0) {
//     return (
//       <div className="min-h-96 flex items-center justify-center">
//         <div className="text-center max-w-md mx-auto">
//           <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
//             <Plane className="w-8 h-8 text-gray-400" />
//           </div>
//           <h3 className="text-lg font-medium text-gray-900 mb-2">No flights available</h3>
//           <p className="text-gray-600">
//             We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
//           </p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 w-full">
//       <div className="max-w-7xl mx-auto px-4 py-5 pb-28">
//         {/* Enhanced Header */}
//         <div className="mb-6">
//           <div className="bg-white border border-gray-200 rounded-lg p-5">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-3">
//                 <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
//                   <Plane className="w-5 h-5 text-white" />
//                 </div>
//                 <div>
//                   <h1 className="text-xl font-bold text-gray-900">Available Flights</h1>
//                   <p className="text-sm text-gray-600 flex items-center space-x-2">
//                     <span>{processedFlights.length} flights found</span>
//                     <span className="text-gray-400">•</span>
//                     <span className="text-emerald-600 font-medium">Best prices guaranteed</span>
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center space-x-4">
//                 <div className="flex items-center space-x-2 text-sm text-gray-600 bg-emerald-50 px-3 py-2 rounded border border-emerald-200">
//                   <Shield className="w-4 h-4 text-emerald-600" />
//                   <span>Secure booking</span>
//                 </div>
//                 <div className="flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded border border-blue-200">
//                   <Users className="w-4 h-4 text-blue-600" />
//                   <span>
//                     {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Enhanced Flight cards */}
//         <div className="space-y-4">
//           {paginatedFlights.map((flight, index) => {
//             const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
//               ? flight["air:AirPricingInfo"]
//               : [flight["air:AirPricingInfo"]].filter(Boolean)

//             const firstPricingInfo = pricingInfoArray[0]
//             const flightOption = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
//               ? firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]
//               : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]]

//             const flightOptions = Array.isArray(
//               firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"],
//             )
//               ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]?.["air:Option"]
//               : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"]].filter(Boolean)

//             const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//               ? flight["air:AirPricingInfo"]
//               : [flight["air:AirPricingInfo"]].filter(Boolean)

//             const isRefundable = pricingInfoList[0]?.Refundable

//             return flightOptions.map((option, legIndex) => {
//               const flightId = flight.id
//               const isLoading = loadingStates[flightId]
//               const bookingInfo = Array.isArray(option?.['air:BookingInfo']) ? option?.['air:BookingInfo'] : [option?.['air:BookingInfo']]
//               // console.log(bookingInfo)

//               return (
//                 <div
//                   key={option.Key}
//                   className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden hover:border-gray-300 transition-all duration-200"
//                 >
//                   {/* Enhanced Flight header */}
//                   <div className="bg-gray-50 border-b border-gray-200 p-4 relative">
//                   {/* Top-right badge */}
//                   <div className="absolute top-0 right-0">
//                     <span className="bg-purple-100 text-purple-700 border border-purple-200 border-r border-l-none px-4 pb-1 pt-3 rounded-tr-lg rounded-tl-sm rounded-br-none rounded-bl-2xl text-sm font-medium">
//                       {bookingInfo[0]?.BookingCount} seats left
//                     </span>
//                   </div>

//                   {/* Main content */}
//                   <div className="flex items-center pt-4 justify-between">
//                     <div className="flex items-center space-x-3">
//                       <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-gray-100">
//                         <Plane className="w-4 h-4 text-gray-600" />
//                       </div>
//                       <div>
//                         <div className="font-semibold text-base text-gray-900">
//                           {flightOption[0]?.Origin} → {flightOption[0]?.Destination}
//                         </div>
//                         <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
//                           <span className="font-medium">One Way</span>
//                           <span className="text-gray-400">•</span>
//                           <span className="text-blue-700 rounded-full px-3 py-1 font-medium bg-blue-100">
//                             {bookingClass}
//                           </span>
//                           <div
//                             className={`px-3 py-1 rounded-full text-xs font-medium ${
//                               isRefundable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
//                             }`}
//                           >
//                             {isRefundable ? "Refundable" : "Non-refundable"}
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                     <div className="flex items-center space-x-3">
//                       <div className="text-right">
//                         <div className="text-2xl font-bold text-gray-900">
//                           ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
//                         </div>
//                         <div className="text-xs text-gray-500">Total for all passengers</div>
//                       </div>                      
//                     </div>
//                   </div>
//                 </div>

//                   {/* Flight options */}
//                   <div className="p-4">
//                     <div className="grid gap-4 grid-cols-1" key={`${flight.id}-leg-${legIndex}`}>
//                       {renderFlightCard(flight, legIndex, option)}
//                     </div>

//                     {/* Enhanced Action buttons */}
//                     <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
//                       <button
//                         onClick={() => setShowPricingDetails((prev) => ({ ...prev, [flightId]: !prev[flightId] }))}
//                         className="flex items-center space-x-2 px-3 py-2 text-xs text-gray-600 hover:text-gray-800 rounded-full hover:bg-blue-50 transition-colors"
//                       >
//                         <Info className="w-3 h-3" />
//                         <span className="font-medium">
//                           {showPricingDetails[flightId] ? "Hide pricing details" : "Show pricing details"}
//                         </span>
//                       </button>
//                       <button
//                         onClick={() => handlePreviewPricing(flightId)}
//                         disabled={isLoading}
//                         className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
//                           isLoading
//                             ? "bg-gray-100 text-gray-400 cursor-not-allowed"
//                             : "bg-blue-600 text-white hover:bg-blue-700"
//                         }`}
//                       >
//                         {isLoading ? (
//                           <>
//                             <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
//                             <span>Loading...</span>
//                           </>
//                         ) : (
//                           <>
//                             <span>View pricing details</span>
//                             <ArrowRight className="w-3 h-3" />
//                           </>
//                         )}
//                       </button>
//                     </div>

//                     {/* Enhanced Pricing details table */}
//                     {showPricingDetails[flightId] && (
//                       <div className="mt-4 pt-4 border-t border-gray-100">
//                         <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//                           <h4 className="text-base font-semibold text-gray-900 mb-3 flex items-center space-x-2">
//                             <CreditCard className="w-4 h-4 text-blue-600" />
//                             <span>Detailed Pricing Breakdown</span>
//                           </h4>
//                           <div className="overflow-x-auto">
//                             <table className="w-full text-xs">
//                               <thead>
//                                 <tr className="border-b border-gray-200">
//                                   <th className="text-left py-2 font-semibold text-gray-700">Passenger</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Count</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Base</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Taxes</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Total</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Cancel Fee</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Change Fee</th>
//                                 </tr>
//                               </thead>
//                               <tbody>
//                                 {pricingInfoList
//                                   .slice()
//                                   .sort((a, b) => {
//                                     const order = { ADT: 1, CNN: 2, INF: 3 }
//                                     const codeA = Array.isArray(a["air:PassengerType"])
//                                       ? a["air:PassengerType"][0]?.Code
//                                       : a["air:PassengerType"]?.Code
//                                     const codeB = Array.isArray(b["air:PassengerType"])
//                                       ? b["air:PassengerType"][0]?.Code
//                                       : b["air:PassengerType"]?.Code
//                                     return (order[codeA] || 4) - (order[codeB] || 4)
//                                   })
//                                   .map((pricing, idx) => {
//                                     const passengerType = Array.isArray(pricing["air:PassengerType"])
//                                       ? pricing["air:PassengerType"]
//                                       : [pricing["air:PassengerType"]].filter(Boolean)

//                                     return (
//                                       <tr
//                                         key={idx}
//                                         className="border-b border-gray-100 hover:bg-white transition-colors"
//                                       >
//                                         <td className="py-2 font-medium text-gray-900">
//                                           {(() => {
//                                             const code = passengerType[0]?.Code || "ADT"
//                                             const count = passengerType.length
//                                             if (code === "ADT") return count > 1 ? "Adults" : "Adult"
//                                             if (code === "CNN") return count > 1 ? "Children" : "Child"
//                                             if (code === "INF") return count > 1 ? "Infants" : "Infant"
//                                             return code
//                                           })()}
//                                         </td>
//                                         <td className="py-2 text-gray-600 font-medium">{passengerType.length}</td>
//                                         <td className="py-2 text-gray-600 font-medium">
//                                           ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-gray-600 font-medium">
//                                           ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 font-semibold text-gray-900">
//                                           ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-red-600 font-medium">
//                                           ₹
//                                           {(
//                                             stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
//                                             stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
//                                             0
//                                           ).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-amber-600 font-medium">
//                                           ₹
//                                           {(
//                                             stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Amount"]) ||
//                                             stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Percentage"]) ||
//                                             0
//                                           ).toLocaleString()}
//                                         </td>
//                                       </tr>
//                                     )
//                                   })}
//                               </tbody>
//                             </table>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )
//             })
//           })}
//         </div>

//         {/* Enhanced Selected flight summary - now sticky with detailed information */}
//         {renderSelectedFlightSummary()}

//         {/* Fare sidebar */}
//         {isSidebarOpen && (
//           <FareSidebar
//             isOpen={isSidebarOpen}
//             onClose={handleCloseFareSidebar}
//             segmentDetails={
//               Object.keys(selectedOptions)[0]
//                 ? processedFlights.find((flight) => flight.id === Object.keys(selectedOptions)[0])
//                 : null
//             }
//             onSelectFare={handleSelectFare}
//             onBookNow={() => setIsSidebarOpen(true)}
//             pricingSolution={pricingSolution}
//             isMultiCity={tripType === "multiCity"}
//             isInternational={isInternationalTrip}
//             tripType={tripType}
//           />
//         )}
//       </div>
//     </div>
//   )
// }

// export default FlightCardListInOne


// "use client"
// import { useState, useEffect } from "react"
// import toast from "react-hot-toast"
// import FareSidebar from "./FareSidebar"
// import { useNavigate } from "react-router-dom"
// import { flightsPricing } from "../../api/api"
// import {
//   Plane,
//   Clock,
//   Users,
//   CreditCard,
//   CheckCircle,
//   ArrowRight,
//   Luggage,
//   Info,
//   ChevronDown,
//   ChevronUp,
//   Shield,
//   Zap,
//   X,
//   Star,
//   Wifi,
//   Coffee,
//   MapPin,
//   DollarSign,
// } from "lucide-react"

// const FlightCardListInOne = ({
//   flightsData,
//   searchParams,
//   onSelect,
//   tripType,
//   onPreviewPricing,
//   originAirport,
//   destinationAirport,
//   isInternationalTrip,
// }) => {
//   const navigate = useNavigate()
//   const [currentPage, setCurrentPage] = useState(1)
//   const [bookingClass, setBookingClass] = useState("Economy")
//   const [proceedClicked, setProceedClicked] = useState(false)
//   const [expandedOptions, setExpandedOptions] = useState({})
//   const [selectedFare, setSelectedFare] = useState(null)
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false)
//   const [selectedOptions, setSelectedOptions] = useState({})
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false)
//   const [pricingSolution, setPricingSolution] = useState({})
//   const [reservationFlight, setReservationFlight] = useState([])
//   const [totalPassengers, setTotalPassengers] = useState()
//   const [detailsOpenStates, setDetailsOpenStates] = useState({})
//   const [showPricingDetails, setShowPricingDetails] = useState({})
//   const [loadingStates, setLoadingStates] = useState({})

//   const itemsPerPage = 10

//   useEffect(() => {
//     if (searchParams?.bookingClass) {
//       setBookingClass(searchParams.bookingClass)
//     }
//   }, [searchParams?.bookingClass])

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0
//     const price = typeof priceString === "string" ? priceString : String(priceString)
//     return Number.parseFloat(price.replace(/[^\d.]/g, ""))
//   }

//   const extractFlightSegments = (flightOption) => {
//     if (!flightOption?.air?.FlightOptionsList?.air?.FlightOption) {
//       return []
//     }
//     const flightOptions = Array.isArray(flightOption.air.FlightOptionsList.air.FlightOption)
//       ? flightOption.air.FlightOptionsList.air.FlightOption
//       : [flightOption.air.FlightOptionsList.air.FlightOption]
//     const segments = []
//     flightOptions.forEach((option) => {
//       if (option.air?.BookingInfo) {
//         const bookingInfos = Array.isArray(option.air.BookingInfo) ? option.air.BookingInfo : [option.air.BookingInfo]
//         bookingInfos.forEach((booking) => {
//           if (booking.segmentDetails) {
//             segments.push(booking.segmentDetails)
//           }
//         })
//       }
//     })
//     return segments
//   }

//   const processFlightData = (flight) => {
//     const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//       ? flight["air:AirPricingInfo"]
//       : [flight["air:AirPricingInfo"]].filter(Boolean)
//     let totalPrice = 0
//     pricingInfoList.forEach((pricing) => {
//       const passengerType = pricing["air:PassengerType"]?.Code || "ADT"
//       const total = stripCurrency(pricing.TotalPrice) || 0
//       totalPrice += total
//     })
//     const segments = extractFlightSegments(flight)
//     return {
//       ...flight,
//       id: flight.Key || `flight-${Math.random().toString(36).substr(2, 9)}`,
//       segments,
//       pricePoint: {
//         TotalPrice: totalPrice.toString(),
//       },
//     }
//   }

//   const processedFlights = flightsData?.map(processFlightData) || []
//   const paginatedFlights = processedFlights

//   const handleSelectFlight = (flight, optionIndex, optIndex) => {
//     const flightId = flight.id
//     const newSelectedOptions = { ...selectedOptions }

//     if (newSelectedOptions[flightId]?.[optionIndex]?.optIndex === optIndex) {
//       delete newSelectedOptions[flightId][optionIndex]
//       if (Object.keys(newSelectedOptions[flightId]).length === 0) {
//         delete newSelectedOptions[flightId]
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect(null)
//       toast.success("Flight option deselected", {
//         style: {
//           background: "#f8fafc",
//           color: "#475569",
//           border: "1px solid #e2e8f0",
//         },
//       })
//     } else {
//       newSelectedOptions[flightId] = {
//         ...newSelectedOptions[flightId],
//         [optionIndex]: { optIndex },
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })
//       toast.success("Flight selected successfully", {
//         style: {
//           background: "#f0f9ff",
//           color: "#0369a1",
//           border: "1px solid #bae6fd",
//         },
//       })
//     }
//   }

//   const handleSelectFare = (selection) => {
//     console.log(selection)
//     setSelectedFare(selection)
//     gotoanotherpage(selection)
//     setIsSidebarOpen(false)
//     toast.success("Fare selected! Continue to booking.", {
//       style: {
//         background: "#f0fdf4",
//         color: "#166534",
//         border: "1px solid #bbf7d0",
//       },
//     })
//   }

//   const handleCloseFareSidebar = () => {
//     setSelectedOptions({})
//     setIsSidebarOpen(false)
//   }

//   const gotoanotherpage = (selectedFare) => {
//     const adults = totalPassengers?.adults || 1
//     const children = totalPassengers?.children || 0
//     const infants = totalPassengers?.infants || 0
//     const selectedFlightId = Object.keys(selectedOptions)[0]
//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)
//     const data = {
//       selectedPricingSolutions: selectedFare,
//       adults,
//       children,
//       infants,
//       tripType,
//       originAirport,
//       destinationAirport,
//       isInternational: isInternationalTrip,
//       airItinerary: selectedFare.selectedPricingSolutions[0]?.airItinerary?.["air:AirSegment"] || null,
//       traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
//       searchParams: searchParams,
//     }
//     navigate("/travelerDetails", { state: { data } })
//   }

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

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   function formatTravelTimes(minutes) {
//     const hrs = Math.floor(minutes / 60)
//     const mins = minutes % 60
//     return `${hrs}h ${mins}m`
//   }

//   function getTimeAndDateParts(isoString) {
//     const [datePart, timePartWithOffset] = isoString.split("T")
//     const [year, month, day] = datePart.split("-")
//     const [hour, minute] = timePartWithOffset.split(":")
//     const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
//     const formattedMonth = monthNames[Number.parseInt(month) - 1]
//     return {
//       time: `${hour}:${minute}`,
//       date: `${day} ${formattedMonth} ${year}`,
//     }
//   }

//   const renderFlightCard = (flight, legIndex, airOption) => {
//     if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !airOption) {
//       return null
//     }
//     const flightId = flight.id
//     const isSelected = !!selectedOptions[flightId]?.[legIndex]
//     const optIndex = 0;
//     // const renderFlightOption = (airOption, optIndex) => {
//       const optionKey = `${flightId}-option-${optIndex}`
//       const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex
//       const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected

//       const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"])
//         ? airOption["air:BookingInfo"]
//         : [airOption?.["air:BookingInfo"]].filter(Boolean)

//       const stops = bookingInfo.length - 1
//       const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination)

//       const handleToggleDetails = () => {
//         setDetailsOpenStates((prev) => ({
//           ...prev,
//           [optionKey]: !prev[optionKey],
//         }))
//       }

//       return (
//         <div
//           key={optionKey}
//           className={`group relative bg-white transition-all duration-200 cursor-pointer ${
//             isOptSelected ? "border-blue-300 bg-blue-50/50" : "hover:border-gray-300"
//           } rounded-lg`}
//           onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
//           role="button"
//           tabIndex={0}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" || e.key === " ") {
//               handleSelectFlight(flight, legIndex, optIndex)
//             }
//           }}
//         >
//           {/* Selection indicator */}
//           {isOptSelected && (
//             <div className="absolute top-3 right-3 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
//               <CheckCircle className="w-3 h-3 text-white" />
//             </div>
//           )}

//           {/* Best value badge */}
//           {/* <div className="absolute top-3 left-3 bg-emerald-600 text-white px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
//             <Star className="w-3 h-3" />
//             <span>Best Value</span>
//           </div> */}

//           <div className="p-1">
//             {/* Flight header */}
//             <div className="flex items-center justify-between mb-5">
//               <div className="flex items-center space-x-3">
//                 <div className="relative">
//                   <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
//                     <img
//                       src={getAirlineLogo(bookingInfo[0].segmentDetails.Carrier) || "/placeholder.svg"}
//                       alt={`${bookingInfo[0].segmentDetails.Carrier} logo`}
//                       className="w-8 h-8 rounded object-cover"
//                       onError={(e) => {
//                         e.target.src =
//                           "/placeholder.svg?height=24&width=24&text=" + bookingInfo[0].segmentDetails.Carrier
//                       }}
//                     />
//                   </div>
//                   {/* {isOptSelected && (
//                     <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full flex items-center justify-center">
//                       <CheckCircle className="w-2 h-2 text-white" />
//                     </div>
//                   )} */}
//                 </div>
//                 <div>
//                   <div className="text-sm font-semibold text-gray-900 mb-1">
//                     {bookingInfo[0].segmentDetails.Origin} →{" "}
//                     {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
//                   </div>
//                   <div className="flex items-center space-x-1 text-xs text-gray-600">
//                     <span className="font-medium">{bookingInfo[0].segmentDetails.Carrier}</span>
//                     <span className="text-gray-400">•</span>                     
//                     <span>{bookingInfo[0].segmentDetails.FlightNumber}</span>         
//                       {bookingInfo[1]?.segmentDetails && (  
//                         <>
//                           <span className="text-blue-600">
//                              <svg
//                                 xmlns="http://www.w3.org/2000/svg"
//                                 className="h-3 w-3"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                                 stroke="currentColor"
//                               >
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
//                                 </svg>
//                           </span>                          
//                           <span>{bookingInfo[1]?.segmentDetails.FlightNumber}</span>        
//                         </> 
//                      )}
//                   </div>
//                 </div>
//               </div>
//               <div className="text-right">
//                 <div className="text-sm font-semibold text-gray-900 mb-1">
//                   {calculateDuration(
//                     bookingInfo[0].segmentDetails.DepartureTime,
//                     bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime,
//                   )}
//                 </div>
//                 <div className="flex items-center justify-end">
//                   {stops === 0 ? (
//                     <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
//                       <Zap className="w-3 h-3" />
//                       <span>Direct</span>
//                     </span>
//                   ) : (
//                     <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
//                       {stops} stop{stops > 1 ? "s" : ""}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Flight timeline */}
//             <div className="flex items-center space-x-4 mb-5">
//               {/* Departure */}
//               <div className="flex-shrink-0 text-center">
//                 <div className="text-lg font-bold text-gray-900">
//                   {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
//                 </div>
//                 <div className="text-sm font-medium text-gray-700 mt-1">{bookingInfo[0].segmentDetails.Origin}</div>
//                 <div className="text-xs text-gray-500">
//                   {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).date}
//                 </div>
//               </div>

//               {/* Flight path */}
//               <div className="flex-1 relative">
//                 <div className="flex items-center">
//                   <div className="flex-1 border-t border-dashed border-gray-300"></div>
//                   {stops > 0 && (
//                     <div className="px-2">
//                       <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
//                     </div>
//                   )}
//                   {stops === 0 && (
//                     <div className="px-2">
//                       <Plane className="w-4 h-4 text-blue-500 transform rotate-90" />
//                     </div>
//                   )}
//                   <div className="flex-1 border-t border-dashed border-gray-300"></div>
//                 </div>
//                 {stops > 0 && (
//                   <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
//                     <div className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded whitespace-nowrap font-medium border border-amber-200">
//                       via {stopCities.join(", ")}
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {/* Arrival */}
//               <div className="flex-shrink-0 text-center">
//                 <div className="text-lg font-bold text-gray-900">
//                   {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
//                 </div>
//                 <div className="text-sm font-medium text-gray-700 mt-1">
//                   {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
//                 </div>
//                 <div className="text-xs text-gray-500">
//                   {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).date}
//                 </div>
//               </div>
//             </div>

//             {/* Details toggle */}
//             <button
//               onClick={(e) => {
//                 e.stopPropagation()
//                 handleToggleDetails()
//               }}
//               className="w-full flex items-center justify-center space-x-2 text-xs text-gray-600 hover:text-gray-800 transition-colors rounded  hover:border-gray-300"
//             >
//               <Info className="w-3 h-3" />
//               <span className="font-medium">{isDetailsOpen ? "Hide details" : "Show details"}</span>
//               {isDetailsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
//             </button>

//             {/* Expanded details */}
//             {isDetailsOpen && (
//               <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
//                 {bookingInfo.map((booking, i) => {
//                   const segment = booking?.segmentDetails
//                   const fare = booking?.fareInfoDetails
//                   const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail
//                   const originTerminal = FlightDetail?.OriginTerminal
//                   const destinationTerminal = FlightDetail?.DestinationTerminal
//                   const arrival = segment.ArrivalTime
//                   const departure = segment.DepartureTime
//                   const arrivalParts = getTimeAndDateParts(arrival)
//                   const departureParts = getTimeAndDateParts(departure)

//                   if (!segment) return null

//                   return (
//                     <div key={i} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
//                       {/* Airline info */}
//                       <div className="flex items-center space-x-3 mb-3">
//                         <img
//                           src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
//                           alt={`${segment.Carrier} logo`}
//                           className="w-6 h-6 rounded object-cover bg-white p-1"
//                           onError={(e) => {
//                             e.target.src = "/placeholder.svg?height=32&width=32&text=" + segment.Carrier
//                           }}
//                         />
//                         <div>
//                           <div className="text-xs font-semibold text-gray-900">
//                             {segment.Carrier} {segment.FlightNumber}
//                           </div>
//                           <div className="text-xs text-gray-600 flex items-center space-x-2">
//                             <span>{segment.Equipment}</span>
//                             <span className="text-gray-400">•</span>
//                             <span>{formatTravelTimes(FlightDetail?.FlightTime)}</span>
//                           </div>
//                         </div>
//                       </div>

//                       {/* Departure and arrival details */}
//                       <div className="grid grid-cols-2 gap-3 mb-3">
//                         <div className="bg-white rounded p-2 border border-gray-100">
//                           <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1">
//                             <MapPin className="w-3 h-3" />
//                             <span>Departure</span>
//                           </div>
//                           <div className="text-sm font-bold text-gray-900">{departureParts.time}</div>
//                           <div className="text-xs text-gray-600">{departureParts.date}</div>
//                           {originTerminal && (
//                             <div className="text-xs text-gray-500 mt-1 bg-gray-100 px-2 py-1 rounded">
//                               Terminal {originTerminal}
//                             </div>
//                           )}
//                         </div>
//                         <div className="bg-white rounded p-2 border border-gray-100">
//                           <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide flex items-center space-x-1">
//                             <MapPin className="w-3 h-3" />
//                             <span>Arrival</span>
//                           </div>
//                           <div className="text-sm font-bold text-gray-900">{arrivalParts.time}</div>
//                           <div className="text-xs text-gray-600">{arrivalParts.date}</div>
//                           {destinationTerminal && (
//                             <div className="text-xs text-gray-500 mt-1 bg-gray-100 px-2 py-1 rounded">
//                               Terminal {destinationTerminal}
//                             </div>
//                           )}
//                         </div>
//                       </div>

//                       {/* Layover info */}
//                       {i < bookingInfo.length - 1 && (
//                         <div className="bg-amber-50 border border-amber-200 rounded p-2 mb-3">
//                           <div className="flex items-center space-x-2">
//                             <Clock className="w-3 h-3 text-amber-600" />
//                             <span className="text-xs font-semibold text-amber-800">
//                               Layover in {segment.Destination}
//                             </span>
//                           </div>
//                           <div className="text-xs text-amber-700 mt-1 font-medium">
//                             {calculateDuration(segment.ArrivalTime, bookingInfo[i + 1].segmentDetails.DepartureTime)}
//                           </div>
//                         </div>
//                       )}

//                       {/* Additional info */}
//                       <div className="grid grid-cols-2 gap-2 text-xs">
//                         {fare?.["air:BaggageAllowance"] && (
//                           <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
//                             <Luggage className="w-3 h-3 text-gray-500" />
//                             <span className="text-gray-700 font-medium">
//                               {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
//                             </span>
//                           </div>
//                         )}
//                         <div className="flex items-center space-x-2 bg-white rounded p-2 border border-gray-100">
//                           <CreditCard className="w-3 h-3 text-gray-500" />
//                           <span className="text-gray-700 font-medium">{fare?.FareBasis || "Standard"}</span>
//                         </div>
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             )}
//           </div>
//         </div>
//       )
//     // }
//     // return {renderFlightOption(flightOption, 0)}
//   }

//   // Enhanced sticky flight summary
//   const renderSelectedFlightSummary = () => {
//     const selectedFlightId = Object.keys(selectedOptions)[0]
//     if (!selectedFlightId) return null

//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)
//     if (!selectedFlight) return null

//     const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//       ? selectedFlight["air:AirPricingInfo"]
//       : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//     const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//       ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//       : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//     return (
//       <div className="fixed bottom-0 left-170 right-40 z-50 bg-white border rounded-lg border-slate-200 shadow-2xl">
//         <div className="max-w-7xl mx-auto px-4 py-3">
//           <div className="flex items-center justify-between">
//             {/* Left side - Flight summary */}
//             <div className="flex items-center space-x-3">
//               <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
//                 <CheckCircle className="w-5 h-5 text-white" />
//               </div>
//               <div>
//                 <h3 className="text-base font-semibold text-gray-900">Flight Selected</h3>
//                 <p className="text-xs text-gray-600 flex items-center space-x-2">
//                   <span>
//                     {flightOptions.length} option{flightOptions.length > 1 ? "s" : ""} selected
//                   </span>
//                   <span className="text-gray-400">•</span>
//                   <span className="text-emerald-600 font-medium">Ready to book</span>
//                 </p>
//               </div>
//             </div>

//             {/* Center - Price display */}
//             <div className="text-center">
//               <div className="text-xl font-bold text-gray-900 flex items-center justify-center space-x-1">
//                 {/* <DollarSign className="w-4 h-4 text-gray-600" /> */}
//                 <span>₹{(stripCurrency(selectedFlight.pricePoint.TotalPrice) || 0).toLocaleString()}</span>
//               </div>
//               <div className="text-xs text-gray-600">Total for all passengers</div>
//             </div>

//             {/* Right side - Action buttons */}
//             <div className="flex items-center space-x-2">
//               <button
//                 onClick={() => setSelectedOptions({})}
//                 className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
//                 title="Clear selection"
//               >
//                 <X className="w-4 h-4" />
//               </button>
//               {!isPricingLoaded && (
//                 <button
//                   onClick={handleProceed}
//                   disabled={proceedClicked}
//                   className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
//                     proceedClicked
//                       ? "bg-gray-100 text-gray-400 cursor-not-allowed"
//                       : "bg-blue-600 text-white hover:bg-blue-700"
//                   }`}
//                 >
//                   {proceedClicked ? (
//                     <>
//                       <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
//                       <span>Loading...</span>
//                     </>
//                   ) : (
//                     <>
//                       <span>Load Pricing Options</span>
//                       <ArrowRight className="w-3 h-3" />
//                     </>
//                   )}
//                 </button>
//               )}
//               {isPricingLoaded && selectedFare && (
//                 <button
//                   onClick={gotoanotherpage}
//                   className="px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200 flex items-center space-x-2"
//                 >
//                   <span>Continue to Booking</span>
//                   <ArrowRight className="w-3 h-3" />
//                 </button>
//               )}
//             </div>
//           </div>

//           {/* Expandable flight details */}
//           <div className="mt-3 pt-3 border-t border-gray-200">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//               {pricingInfoList.map((pricing, idx) => (
//                 <div key={idx} className="bg-gray-50 rounded p-2 border border-gray-200">
//                   <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">
//                     {pricing["air:PassengerType"]?.Code === "ADT"
//                       ? "Adult"
//                       : pricing["air:PassengerType"]?.Code === "CNN"
//                         ? "Child"
//                         : pricing["air:PassengerType"]?.Code === "INF"
//                           ? "Infant"
//                           : "Passenger"}
//                   </div>
//                   <div className="text-base font-bold text-gray-900">
//                     ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                   </div>
//                   <div className="text-xs text-gray-500">
//                     Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()} + Taxes: ₹
//                     {(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   useEffect(() => {
//     console.log("selectedOptions updated:", selectedOptions)
//   }, [selectedOptions])

//   const handleProceed = async () => {
//     console.log(selectedOptions)
//     const selectedFlightIds = Object.keys(selectedOptions)
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//       return
//     }

//     setProceedClicked(true)
//     const reservationFlight = []
//     const finalPricingSolution = []
//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     }
//     setTotalPassengers(totalPassengers)

//     try {
//       for (const flightId of selectedFlightIds) {
//         const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
//         if (!selectedFlight) continue

//         const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//           ? selectedFlight["air:AirPricingInfo"]
//           : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//         const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//           : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//         const selectedFlightOptions = selectedOptions[flightId]
//         const selectedSegments = []

//         for (const optionIndex in selectedFlightOptions) {
//           const optIndex = selectedFlightOptions[optionIndex].optIndex
//           const flightOption = flightOptions[optionIndex]
//           if (!flightOption) continue

//           const airOption = Array.isArray(flightOption?.["air:Option"])
//             ? flightOption["air:Option"]
//             : [flightOption?.["air:Option"]].filter(Boolean)

//           const selectedOpt = airOption[optIndex]
//           if (!selectedOpt) continue

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//           bookingInfo.forEach((booking) => {
//             if (booking.segmentDetails) {
//               selectedSegments.push(booking.segmentDetails)
//               reservationFlight.push(booking.segmentDetails)
//             }
//           })
//         }

//         const flightData = {
//           flights: selectedSegments,
//           cabinClass: searchParams.bookingClass || "Economy",
//           adults: searchParams.adults || 1,
//           children: searchParams.children || 0,
//           infants: searchParams.infants || 0,
//           traceId: searchParams.traceId || "",
//         }

//         const response = await flightsPricing(flightData)
//         finalPricingSolution.push(response.data)
//       }

//       setPricingSolution(finalPricingSolution)
//       setReservationFlight(reservationFlight)
//       setIsPricingLoaded(true)
//       setIsSidebarOpen(true)
//       toast.success("Pricing loaded successfully! Please select your preferred fare.", {
//         style: {
//           background: "#f0fdf4",
//           color: "#166534",
//           border: "1px solid #bbf7d0",
//         },
//       })
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//     } finally {
//       setProceedClicked(false)
//     }
//   }

//   // Fixed handlePreviewPricing to work for specific flight only
//   const handlePreviewPricing = async (flightId) => {
//     console.log("handlePreviewPricing for flight:", flightId)

//     setLoadingStates((prev) => ({ ...prev, [flightId]: true }))

//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     }
//     setTotalPassengers(totalPassengers)

//     try {
//       const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
//       if (!selectedFlight) return

//       const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//         ? selectedFlight["air:AirPricingInfo"]
//         : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//       const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//         ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//         : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//       // Auto-select first option for this flight
//       const newSelectedOptions = { ...selectedOptions }
//       newSelectedOptions[flightId] = {}
//       flightOptions.forEach((_, optionIndex) => {
//         newSelectedOptions[flightId][optionIndex] = { optIndex: 0 }
//       })
//       setSelectedOptions(newSelectedOptions)

//       const selectedSegments = []
//       flightOptions.forEach((flightOption, optionIndex) => {
//         const airOption = Array.isArray(flightOption?.["air:Option"])
//           ? flightOption["air:Option"]
//           : [flightOption?.["air:Option"]].filter(Boolean)

//         const selectedOpt = airOption[0] // First option
//         if (!selectedOpt) return

//         const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//           ? selectedOpt["air:BookingInfo"]
//           : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//         bookingInfo.forEach((booking) => {
//           if (booking.segmentDetails) {
//             selectedSegments.push(booking.segmentDetails)
//           }
//         })
//       })

//       const flightData = {
//         flights: selectedSegments,
//         cabinClass: searchParams.bookingClass || "Economy",
//         adults: searchParams.adults || 1,
//         children: searchParams.children || 0,
//         infants: searchParams.infants || 0,
//         traceId: searchParams.traceId || "",
//       }

//       console.log("Sending flightData to flightsPricing:", flightData)
//       const response = await flightsPricing(flightData)

//       setPricingSolution([response.data])
//       setReservationFlight(selectedSegments)
//       setIsPricingLoaded(true)
//       setIsSidebarOpen(true)

//       onSelect({ ...selectedFlight, selectedOptions: newSelectedOptions[flightId] })

//       toast.success("Pricing loaded successfully! Please select your preferred fare.", {
//         style: {
//           background: "#f0fdf4",
//           color: "#166534",
//           border: "1px solid #bbf7d0",
//         },
//       })
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//     } finally {
//       setLoadingStates((prev) => ({ ...prev, [flightId]: false }))
//     }
//   }

//   if (!flightsData || flightsData.length === 0) {
//     return (
//       <div className="min-h-96 flex items-center justify-center">
//         <div className="text-center max-w-md mx-auto">
//           <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
//             <Plane className="w-8 h-8 text-gray-400" />
//           </div>
//           <h3 className="text-lg font-medium text-gray-900 mb-2">No flights available</h3>
//           <p className="text-gray-600">
//             We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
//           </p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 w-full">
//       <div className="max-w-7xl mx-auto px-4 py-5 pb-28">
//         {/* Enhanced Header */}
//         <div className="mb-6">
//           <div className="bg-white border border-gray-200 rounded-lg p-5">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-3">
//                 <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
//                   <Plane className="w-5 h-5 text-white" />
//                 </div>
//                 <div>
//                   <h1 className="text-xl font-bold text-gray-900">Available Flights</h1>
//                   <p className="text-sm text-gray-600 flex items-center space-x-2">
//                     <span>{processedFlights.length} flights found</span>
//                     <span className="text-gray-400">•</span>
//                     <span className="text-emerald-600 font-medium">Best prices guaranteed</span>
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center space-x-4">
//                 <div className="flex items-center space-x-2 text-sm text-gray-600 bg-emerald-50 px-3 py-2 rounded border border-emerald-200">
//                   <Shield className="w-4 h-4 text-emerald-600" />
//                   <span>Secure booking</span>
//                 </div>
//                 <div className="flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded border border-blue-200">
//                   <Users className="w-4 h-4 text-blue-600" />
//                   <span>
//                     {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Enhanced Flight cards */}
//         <div className="space-y-4">
//           {paginatedFlights.map((flight, index) => {
//             const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
//               ? flight["air:AirPricingInfo"]
//               : [flight["air:AirPricingInfo"]].filter(Boolean)
//             const firstPricingInfo = pricingInfoArray[0]
//             const flightOption = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
//               ? firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]
//               : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]]

//             const flightOptions = Array.isArray(
//               firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"],
//             )
//               ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]?.["air:Option"]
//               : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.["air:Option"]].filter(Boolean)

//             const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//               ? flight["air:AirPricingInfo"]
//               : [flight["air:AirPricingInfo"]].filter(Boolean)
//             const isRefundable = pricingInfoList[0]?.Refundable

//             return flightOptions.map((option, legIndex) => {
//               const flightId = flight.id
//               const isLoading = loadingStates[flightId]

//               return (
//                 <div
//                   key={option.Key}
//                   className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden hover:border-gray-300 transition-all duration-200"
//                 >
//                   {/* Enhanced Flight header */}
//                   <div className="bg-gray-50 border-b border-gray-200 p-4">
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center space-x-3">
//                         <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-gray-100">
//                           <Plane className="w-4 h-4 text-gray-600" />
//                         </div>
//                         <div>
//                           <div className="font-semibold text-base text-gray-900">
//                             {flightOption[0]?.Origin}{" "} → {flightOption[0]?.Destination}
//                           </div>

//                           <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
//                             <span className="font-medium">One Way</span>
//                             <span className="text-gray-400">•</span>
//                             <span className="text-blue-700 rounded-full px-3 py-1 font-medium bg-blue-100">{bookingClass}</span>
//                           </div>
//                         </div>
//                       </div>
//                       <div className="flex items-center space-x-3">
//                         <div className="text-right">
//                           <div className="text-2xl font-bold text-gray-900">
//                             ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
//                           </div>
//                           <div className="text-xs text-gray-500">Total for all passengers</div>
//                         </div>
//                         <div
//                           className={`px-3 py-1 rounded-full text-xs font-medium ${
//                             isRefundable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
//                           }`}
//                         >
//                           {isRefundable ? "Refundable" : "Non-refundable"}
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Flight options */}
//                   <div className="p-4">
//                     <div className="grid gap-4 grid-cols-1" key={`${flight.id}-leg-${legIndex}`}>
//                       {/* <div  > */}
//                         {/* <div className="flex items-center space-x-2 pb-2 border-b border-gray-100">
//                           <Plane className="w-3 h-3 text-blue-500" />
//                           <span className="text-sm font-semibold text-gray-700">
//                             {flightOption[0]?.Origin} ⇄ {flightOption[0]?.Destination}
//                           </span>
//                         </div> */}
//                         {renderFlightCard(flight, legIndex, option)}
//                       {/* </div> */}
//                     </div>

//                     {/* Enhanced Action buttons */}
//                     <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
//                       <button
//                         onClick={() => setShowPricingDetails((prev) => ({ ...prev, [flightId]: !prev[flightId] }))}
//                         className="flex items-center space-x-2 px-3 py-2 text-xs text-gray-600 hover:text-gray-800 rounded-full hover:bg-blue-50 transition-colors"
//                       >
//                         <Info className="w-3 h-3" />
//                         <span className="font-medium">
//                           {showPricingDetails[flightId] ? "Hide pricing details" : "Show pricing details"}
//                         </span>
//                       </button>
//                       <button
//                         onClick={() => handlePreviewPricing(flightId)}
//                         disabled={isLoading}
//                         className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
//                           isLoading
//                             ? "bg-gray-100 text-gray-400 cursor-not-allowed"
//                             : "bg-blue-600 text-white hover:bg-blue-700"
//                         }`}
//                       >
//                         {isLoading ? (
//                           <>
//                             <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
//                             <span>Loading...</span>
//                           </>
//                         ) : (
//                           <>
//                             <span>View pricing details</span>
//                             <ArrowRight className="w-3 h-3" />
//                           </>
//                         )}
//                       </button>
//                     </div>

//                     {/* Enhanced Pricing details table */}
//                     {showPricingDetails[flightId] && (
//                       <div className="mt-4 pt-4 border-t border-gray-100">
//                         <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//                           <h4 className="text-base font-semibold text-gray-900 mb-3 flex items-center space-x-2">
//                             <CreditCard className="w-4 h-4 text-blue-600" />
//                             <span>Detailed Pricing Breakdown</span>
//                           </h4>
//                           <div className="overflow-x-auto">
//                             <table className="w-full text-xs">
//                               <thead>
//                                 <tr className="border-b border-gray-200">
//                                   <th className="text-left py-2 font-semibold text-gray-700">Passenger</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Count</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Base</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Taxes</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Total</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Cancel Fee</th>
//                                   <th className="text-left py-2 font-semibold text-gray-700">Change Fee</th>
//                                 </tr>
//                               </thead>
//                               <tbody>
//                                 {pricingInfoList
//                                   .slice()
//                                   .sort((a, b) => {
//                                     const order = { ADT: 1, CNN: 2, INF: 3 }
//                                     const codeA = Array.isArray(a["air:PassengerType"])
//                                       ? a["air:PassengerType"][0]?.Code
//                                       : a["air:PassengerType"]?.Code
//                                     const codeB = Array.isArray(b["air:PassengerType"])
//                                       ? b["air:PassengerType"][0]?.Code
//                                       : b["air:PassengerType"]?.Code
//                                     return (order[codeA] || 4) - (order[codeB] || 4)
//                                   })
//                                   .map((pricing, idx) => {
//                                     const passengerType = Array.isArray(pricing["air:PassengerType"])
//                                       ? pricing["air:PassengerType"]
//                                       : [pricing["air:PassengerType"]].filter(Boolean)
//                                     return (
//                                       <tr
//                                         key={idx}
//                                         className="border-b border-gray-100 hover:bg-white transition-colors"
//                                       >
//                                         <td className="py-2 font-medium text-gray-900">
//                                           {(() => {
//                                             const code = passengerType[0]?.Code || "ADT"
//                                             const count = passengerType.length
//                                             if (code === "ADT") return count > 1 ? "Adults" : "Adult"
//                                             if (code === "CNN") return count > 1 ? "Children" : "Child"
//                                             if (code === "INF") return count > 1 ? "Infants" : "Infant"
//                                             return code
//                                           })()}
//                                         </td>
//                                         <td className="py-2 text-gray-600 font-medium">{passengerType.length}</td>
//                                         <td className="py-2 text-gray-600 font-medium">
//                                           ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-gray-600 font-medium">
//                                           ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 font-semibold text-gray-900">
//                                           ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-red-600 font-medium">
//                                           ₹
//                                           {(
//                                             stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
//                                             stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
//                                             0
//                                           ).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-amber-600 font-medium">
//                                           ₹
//                                           {(
//                                             stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Amount"]) ||
//                                             stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Percentage"]) ||
//                                             0
//                                           ).toLocaleString()}
//                                         </td>
//                                       </tr>
//                                     )
//                                   })}
//                               </tbody>
//                             </table>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )
//             })
//           })}
//         </div>

//         {/* Enhanced Selected flight summary - now sticky */}
//         {renderSelectedFlightSummary()}

//         {/* Fare sidebar */}
//         {isSidebarOpen && (
//           <FareSidebar
//             isOpen={isSidebarOpen}
//             onClose={handleCloseFareSidebar}
//             segmentDetails={
//               Object.keys(selectedOptions)[0]
//                 ? processedFlights.find((flight) => flight.id === Object.keys(selectedOptions)[0])
//                 : null
//             }
//             onSelectFare={handleSelectFare}
//             onBookNow={() => setIsSidebarOpen(true)}
//             pricingSolution={pricingSolution}
//             isMultiCity={tripType === "multiCity"}
//             isInternational={isInternationalTrip}
//             tripType={tripType}
//           />
//         )}
//       </div>
//     </div>
//   )
// }

// export default FlightCardListInOne


// "use client"

// import { useState, useEffect } from "react"
// import toast from "react-hot-toast"
// import FareSidebar from "./FareSidebar"
// import { useNavigate } from "react-router-dom"
// import { flightsPricing } from "../../api/api"
// import {
//   Plane,
//   Clock,
//   Users,
//   CreditCard,
//   CheckCircle,
//   ArrowRight,
//   Luggage,
//   Info,
//   ChevronDown,
//   ChevronUp,
//   Shield,
//   Zap,
// } from "lucide-react"

// const FlightCardListInOne = ({
//   flightsData,
//   searchParams,
//   onSelect,
//   tripType,
//   onPreviewPricing,
//   originAirport,
//   destinationAirport,
//   isInternationalTrip,
// }) => {
//   const navigate = useNavigate()
//   const [currentPage, setCurrentPage] = useState(1)
//   const [bookingClass, setBookingClass] = useState("Economy")
//   const [proceedClicked, setProceedClicked] = useState(false)
//   const [expandedOptions, setExpandedOptions] = useState({})
//   const [selectedFare, setSelectedFare] = useState(null)
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false)
//   const [selectedOptions, setSelectedOptions] = useState({})
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false)
//   const [pricingSolution, setPricingSolution] = useState({})
//   const [reservationFlight, setReservationFlight] = useState([])
//   const [totalPassengers, setTotalPassengers] = useState()
//   const [detailsOpenStates, setDetailsOpenStates] = useState({})
//   const [showPricingDetails, setShowPricingDetails] = useState(false)

//   const itemsPerPage = 10
//   // console.log(flightsData)
//   useEffect(() => {
//     if (searchParams?.bookingClass) {
//       setBookingClass(searchParams.bookingClass)
//     }
//   }, [searchParams?.bookingClass])

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0
//     const price = typeof priceString === "string" ? priceString : String(priceString)
//     return Number.parseFloat(price.replace(/[^\d.]/g, ""))
//   }

//   const extractFlightSegments = (flightOption) => {
//     if (!flightOption?.air?.FlightOptionsList?.air?.FlightOption) {
//       return []
//     }
//     const flightOptions = Array.isArray(flightOption.air.FlightOptionsList.air.FlightOption)
//       ? flightOption.air.FlightOptionsList.air.FlightOption
//       : [flightOption.air.FlightOptionsList.air.FlightOption]

//     const segments = []
//     flightOptions.forEach((option) => {
//       if (option.air?.BookingInfo) {
//         const bookingInfos = Array.isArray(option.air.BookingInfo) ? option.air.BookingInfo : [option.air.BookingInfo]
//         bookingInfos.forEach((booking) => {
//           if (booking.segmentDetails) {
//             segments.push(booking.segmentDetails)
//           }
//         })
//       }
//     })
//     return segments
//   }

//   const processFlightData = (flight) => {
//     const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//       ? flight["air:AirPricingInfo"]
//       : [flight["air:AirPricingInfo"]].filter(Boolean)

//     let totalPrice = 0
//     pricingInfoList.forEach((pricing) => {
//       const passengerType = pricing["air:PassengerType"]?.Code || "ADT"
//       const total = stripCurrency(pricing.TotalPrice) || 0
//       totalPrice += total
//     })

//     const segments = extractFlightSegments(flight)
//     return {
//       ...flight,
//       id: flight.Key || `flight-${Math.random().toString(36).substr(2, 9)}`,
//       segments,
//       pricePoint: {
//         TotalPrice: totalPrice.toString(),
//       },
//     }
//   }
//   const processedFlights = flightsData?.map(processFlightData) || []  
//   const paginatedFlights = processedFlights

//   const handleSelectFlight = (flight, optionIndex, optIndex) => {
//     const flightId = flight.id
//     const newSelectedOptions = { ...selectedOptions }

//     if (newSelectedOptions[flightId]?.[optionIndex]?.optIndex === optIndex) {
//       delete newSelectedOptions[flightId][optionIndex]
//       if (Object.keys(newSelectedOptions[flightId]).length === 0) {
//         delete newSelectedOptions[flightId]
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect(null)
//       toast.success("Flight option deselected!", {
//         style: {
//           background: "#f8fafc",
//           color: "#475569",
//           border: "1px solid #e2e8f0",
//         },
//       })
//     } else {
//       newSelectedOptions[flightId] = {
//         ...newSelectedOptions[flightId],
//         [optionIndex]: { optIndex },
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })
//       toast.success("Flight option selected successfully!", {
//         style: {
//           background: "#f0f9ff",
//           color: "#0369a1",
//           border: "1px solid #bae6fd",
//         },
//       })
//     }
//   }

//   const handleSelectFare = (selection) => {
//     console.log(selection)
//     setSelectedFare(selection)
//     gotoanotherpage(selection)
//     setIsSidebarOpen(false)
//     toast.success("Fare selected! You can now continue to booking.", {
//       style: {
//         background: "#f0fdf4",
//         color: "#166534",
//         border: "1px solid #bbf7d0",
//       },
//     })
//   }

//   const handleCloseFareSidebar = () => {
//     setSelectedOptions({})
//     setIsSidebarOpen(false)
//   }

//   const gotoanotherpage = (selectedFare) => {
//     const adults = totalPassengers?.adults || 1
//     const children = totalPassengers?.children || 0
//     const infants = totalPassengers?.infants || 0

//     const selectedFlightId = Object.keys(selectedOptions)[0]
//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)

//     const data = {
//       selectedPricingSolutions: selectedFare,
//       adults,
//       children,
//       infants,
//       tripType,
//       originAirport,
//       destinationAirport,
//       isInternational: isInternationalTrip,
//       airItinerary: selectedFare.selectedPricingSolutions[0]?.airItinerary?.["air:AirSegment"] || null,
//       traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
//       searchParams: searchParams,
//     }
//     navigate("/travelerDetails", { state: { data } })
//   }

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

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   function formatTravelTimes(minutes) {
//     const hrs = Math.floor(minutes / 60)
//     const mins = minutes % 60
//     return `${hrs}h ${mins}m`
//   }

//   function getTimeAndDateParts(isoString) {
//     const [datePart, timePartWithOffset] = isoString.split("T")
//     const [year, month, day] = datePart.split("-")
//     const [hour, minute] = timePartWithOffset.split(":")

//     const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
//     const formattedMonth = monthNames[Number.parseInt(month) - 1]

//     return {
//       time: `${hour}:${minute}`,
//       date: `${day} ${formattedMonth} ${year}`,
//     }
//   }

//   const renderFlightCard = (flight, legIndex, flightOption) => {
//     if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !flightOption) {
//       return null
//     }
//     const flightId = flight.id
//     const isSelected = !!selectedOptions[flightId]?.[legIndex]

//     const renderFlightOption = (airOption, optIndex) => {

//       const optionKey = `${flightId}-option-${optIndex}`
//       const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex
//       const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected

//       const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"])
//         ? airOption["air:BookingInfo"]
//         : [airOption?.["air:BookingInfo"]].filter(Boolean)

//       const stops = bookingInfo.length - 1
//       const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination)

//       const handleToggleDetails = () => {
//         setDetailsOpenStates((prev) => ({
//           ...prev,
//           [optionKey]: !prev[optionKey],
//         }))
//       }

//       return (
//         <div
//           key={optionKey}
//           className={`group relative bg-white border transition-all duration-200 cursor-pointer hover:shadow-md ${
//             isOptSelected
//               ? "border-slate-300 shadow-sm ring-1 ring-slate-200"
//               : "border-slate-200 hover:border-slate-300"
//           } rounded-lg`}
//           onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
//           role="button"
//           tabIndex={0}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" || e.key === " ") {
//               handleSelectFlight(flight, legIndex, optIndex)
//             }
//           }}
//         >
//           {/* Selection indicator */}
//           {isOptSelected && (
//             <div className="absolute top-3 right-3 w-5 h-5 bg-slate-600 rounded-full flex items-center justify-center">
//               <CheckCircle className="w-3 h-3 text-white" />
//             </div>
//           )}

//           <div className="p-4">
//             {/* Flight path header */}
//             <div className="flex items-center justify-between mb-4">
//               <div className="flex items-center space-x-3">
//                 <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
//                   {/* <Plane className="w-4 h-4 text-slate-600" /> */}
//                   {/* ✅ ADD THE IMAGE HERE */}
//                   <img
//                     src={getAirlineLogo(bookingInfo[0].segmentDetails.Carrier) || "/placeholder.svg"}
//                     alt={`${bookingInfo[0].segmentDetails.Carrier} logo`}
//                     className="w-12 h-12 rounded bg-white"
//                     onError={(e) => {
//                       e.target.src = "/placeholder.svg?height=24&width=24&text=" + bookingInfo[0].segmentDetails.Carrier
//                     }}
//                   />
//                 </div>
//                 <div>
//                   <div className="text-sm font-medium text-slate-900">
//                     {bookingInfo[0].segmentDetails.Origin} →{" "}
//                     {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
//                   </div>
//                   <div className="text-xs text-slate-500">
//                     {bookingInfo[0].segmentDetails.Carrier} {bookingInfo[0].segmentDetails.FlightNumber}
//                   </div>
//                 </div>
//               </div>
//               <div className="text-right">
//                 <div className="text-sm font-medium text-slate-900">
//                   {calculateDuration(
//                     bookingInfo[0].segmentDetails.DepartureTime,
//                     bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime,
//                   )}
//                 </div>
//                 <div className="text-xs text-slate-500">
//                   {stops === 0 ? "Nonstop" : `${stops} stop${stops > 1 ? "s" : ""}`}
//                 </div>
//               </div>
//             </div>

//             {/* Flight timeline */}
//             <div className="flex items-center space-x-4 mb-4">
//               {/* Departure */}
//               <div className="flex-shrink-0 text-center">
//                 <div className="text-lg font-semibold text-slate-900">
//                   {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
//                 </div>
//                 <div className="text-xs text-slate-500 mt-1">{bookingInfo[0].segmentDetails.Origin}</div>
//               </div>

//               {/* Flight path */}
//               <div className="flex-1 relative">
//                 <div className="flex items-center">
//                   <div className="flex-1 border-t border-dashed border-slate-300"></div>

//                   {stops > 0 && (
//                     <div className="px-2">
//                       <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
//                     </div>
//                   )}

//                   {stops === 0 && (
//                     <div className="px-2">
//                       <Zap className="w-3 h-3 text-emerald-500" />
//                     </div>
//                   )}

//                   <div className="flex-1 border-t border-dashed border-slate-300"></div>
//                 </div>

//                 {stops > 0 && (
//                   <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
//                     <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded whitespace-nowrap">
//                       {stopCities.join(", ")}
//                     </div>
//                   </div>
//                 )}
//               </div>

//               {/* Arrival */}
//               <div className="flex-shrink-0 text-center">
//                 <div className="text-lg font-semibold text-slate-900">
//                   {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
//                 </div>
//                 <div className="text-xs text-slate-500 mt-1">
//                   {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
//                 </div>
//               </div>
//             </div>

//             {/* Details toggle */}
//             <button
//               onClick={(e) => {
//                 e.stopPropagation()
//                 handleToggleDetails()
//               }}
//               className="w-full flex items-center justify-center space-x-2 py-2 text-xs text-slate-600 hover:text-slate-900 transition-colors"
//             >
//               <Info className="w-3 h-3" />
//               <span>{isDetailsOpen ? "Hide details" : "Show details"}</span>
//               {isDetailsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
//             </button>

//             {/* Expanded details */}
//             {isDetailsOpen && (
//               <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
//                 {bookingInfo.map((booking, i) => {
//                   const segment = booking?.segmentDetails
//                   const fare = booking?.fareInfoDetails
//                   const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail
//                   const originTerminal = FlightDetail?.OriginTerminal
//                   const destinationTerminal = FlightDetail?.DestinationTerminal
//                   const arrival = segment.ArrivalTime
//                   const departure = segment.DepartureTime
//                   const arrivalParts = getTimeAndDateParts(arrival)
//                   const departureParts = getTimeAndDateParts(departure)

//                   if (!segment) return null

//                   return (
//                     <div key={i} className="bg-slate-50 rounded-lg p-3">
//                       {/* Airline info */}
//                       <div className="flex items-center space-x-3 mb-3">
//                         <img
//                           src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
//                           alt={`${segment.Carrier} logo`}
//                           className="w-8 h-8 rounded-full bg-white p-1"
//                           onError={(e) => {
//                             e.target.src = "/placeholder.svg?height=32&width=32&text=" + segment.Carrier
//                           }}
//                         />
//                         <div>
//                           <div className="text-sm font-medium text-slate-900">
//                             {segment.Carrier} {segment.FlightNumber}
//                           </div>
//                           <div className="text-xs text-slate-500">
//                             {segment.Equipment} • {formatTravelTimes(FlightDetail?.FlightTime)}
//                           </div>
//                         </div>
//                       </div>

//                       {/* Departure and arrival details */}
//                       <div className="grid grid-cols-2 gap-3 mb-3">
//                         <div className="bg-white rounded p-2">
//                           <div className="text-xs text-slate-500 mb-1">Departure</div>
//                           <div className="text-sm font-medium text-slate-900">{departureParts.time}</div>
//                           <div className="text-xs text-slate-500">{departureParts.date}</div>
//                           {originTerminal && <div className="text-xs text-slate-500">Terminal {originTerminal}</div>}
//                         </div>
//                         <div className="bg-white rounded p-2">
//                           <div className="text-xs text-slate-500 mb-1">Arrival</div>
//                           <div className="text-sm font-medium text-slate-900">{arrivalParts.time}</div>
//                           <div className="text-xs text-slate-500">{arrivalParts.date}</div>
//                           {destinationTerminal && (
//                             <div className="text-xs text-slate-500">Terminal {destinationTerminal}</div>
//                           )}
//                         </div>
//                       </div>

//                       {/* Layover info */}
//                       {i < bookingInfo.length - 1 && (
//                         <div className="bg-amber-50 border border-amber-200 rounded p-2 mb-3">
//                           <div className="flex items-center space-x-2">
//                             <Clock className="w-3 h-3 text-amber-600" />
//                             <span className="text-xs font-medium text-amber-800">Layover in {segment.Destination}</span>
//                           </div>
//                           <div className="text-xs text-amber-600 mt-1">
//                             {calculateDuration(segment.ArrivalTime, bookingInfo[i + 1].segmentDetails.DepartureTime)}
//                           </div>
//                         </div>
//                       )}

//                       {/* Additional info */}
//                       <div className="grid grid-cols-2 gap-3 text-xs">
//                         {fare?.["air:BaggageAllowance"] && (
//                           <div className="flex items-center space-x-2">
//                             <Luggage className="w-3 h-3 text-slate-500" />
//                             <span className="text-slate-600">
//                               {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
//                             </span>
//                           </div>
//                         )}
//                         <div className="flex items-center space-x-2">
//                           <CreditCard className="w-3 h-3 text-slate-500" />
//                           <span className="text-slate-600">{fare?.FareBasis || "Standard"}</span>
//                         </div>
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             )}
//           </div>
//         </div>
//       )
//     }

//     return (
//       <div className="space-y-3">
//         {/* {Array.isArray(flightOption["air:Option"])
//           ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx)) */}
//           {/* : */}
//          {renderFlightOption(flightOption, 0)}
//           {/* } */}
//       </div>
//     )
//   }

//   const renderSelectedFlightSummary = () => {
//     const selectedFlightId = Object.keys(selectedOptions)[0]
//     if (!selectedFlightId) return null

//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)
//     if (!selectedFlight) return null

//     const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//       ? selectedFlight["air:AirPricingInfo"]
//       : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//     const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//       ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//       : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//     return (
//       <div className="mt-8 bg-white border border-slate-200 rounded-lg shadow-sm">
//         <div className="p-6">
//           <div className="flex items-center space-x-3 mb-6">
//             <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
//               <CheckCircle className="w-5 h-5 text-emerald-600" />
//             </div>
//             <h2 className="text-lg font-semibold text-slate-900">Selected Flight Summary</h2>
//           </div>

//           {flightOptions.map((option, optionIndex) => {
//             const selectedOptIndex = selectedOptions[selectedFlightId]?.[optionIndex]?.optIndex
//             if (selectedOptIndex === undefined) return null

//             const airOption = Array.isArray(option?.["air:Option"])
//               ? option["air:Option"]
//               : [option?.["air:Option"]].filter(Boolean)

//             const selectedOpt = airOption[selectedOptIndex]
//             if (!selectedOpt) return null

//             const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//               ? selectedOpt["air:BookingInfo"]
//               : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//             return (
//               <div key={`summary-option-${optionIndex}`} className="mb-4 p-4 bg-slate-50 rounded-lg">
//                 <div className="flex items-center space-x-3 mb-3">
//                   <Plane className="w-4 h-4 text-slate-600" />
//                   <span className="font-medium text-slate-900">
//                     {option.Origin} → {option.Destination}
//                   </span>
//                 </div>

//                 {bookingInfo.map((booking, i) => {
//                   const segment = booking?.segmentDetails
//                   const fare = booking?.fareInfoDetails
//                   if (!segment) return null

//                   return (
//                     <div key={i} className="bg-white rounded p-3 mb-2 last:mb-0">
//                       <div className="flex items-center justify-between mb-2">
//                         <span className="text-sm font-medium text-slate-900">
//                           {segment.Origin} → {segment.Destination}
//                         </span>
//                         <span className="text-xs text-slate-500">
//                           {calculateDuration(segment.DepartureTime, segment.ArrivalTime)}
//                         </span>
//                       </div>
//                       <div className="text-xs text-slate-600">
//                         {segment.Carrier} {segment.FlightNumber} • {fare?.FareBasis || "Standard"}
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             )
//           })}

//           {/* Pricing summary */}
//           <div className="border-t border-slate-200 pt-4">
//             <h3 className="text-sm font-medium text-slate-900 mb-3">Passenger Pricing</h3>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//               {pricingInfoList.map((pricing, idx) => (
//                 <div key={idx} className="bg-slate-50 rounded p-3">
//                   <div className="text-xs text-slate-500 mb-1">
//                     {pricing["air:PassengerType"]?.Code === "ADT"
//                       ? "Adult"
//                       : pricing["air:PassengerType"]?.Code === "CNN"
//                         ? "Child"
//                         : pricing["air:PassengerType"]?.Code === "INF"
//                           ? "Infant"
//                           : "Passenger"}
//                   </div>
//                   <div className="text-sm font-semibold text-slate-900">
//                     ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                   </div>
//                   <div className="text-xs text-slate-500">
//                     Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()} + Taxes: ₹
//                     {(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Action buttons */}
//           <div className="flex justify-end space-x-3 mt-6">
//             {!isPricingLoaded && (
//               <button
//                 onClick={handleProceed}
//                 disabled={proceedClicked}
//                 className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
//                   proceedClicked
//                     ? "bg-slate-100 text-slate-400 cursor-not-allowed"
//                     : "bg-slate-900 text-white hover:bg-slate-800 shadow-sm"
//                 }`}
//               >
//                 {proceedClicked ? (
//                   <>
//                     <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
//                     <span>Loading...</span>
//                   </>
//                 ) : (
//                   <span>Load Pricing Options</span>
//                 )}
//               </button>
//             )}

//             {isPricingLoaded && selectedFare && (
//               <button
//                 onClick={gotoanotherpage}
//                 className="px-6 py-2.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-all duration-200 flex items-center space-x-2 shadow-sm"
//               >
//                 <span>Continue to Booking</span>
//                 <ArrowRight className="w-4 h-4" />
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     )
//   }

//   useEffect(() => {
//     console.log("selectedOptions updated:", selectedOptions)
//   }, [selectedOptions])

//   const handleProceed = async () => {
//     console.log(selectedOptions)
//     const selectedFlightIds = Object.keys(selectedOptions)
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//       return
//     }

//     setProceedClicked(true)
//     const reservationFlight = []
//     const finalPricingSolution = []
//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     }
//     setTotalPassengers(totalPassengers)

//     try {
//       for (const flightId of selectedFlightIds) {
//         const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
//         if (!selectedFlight) continue

//         const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//           ? selectedFlight["air:AirPricingInfo"]
//           : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//         const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//           : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//         const selectedFlightOptions = selectedOptions[flightId]
//         const selectedSegments = []

//         for (const optionIndex in selectedFlightOptions) {
//           const optIndex = selectedFlightOptions[optionIndex].optIndex
//           const flightOption = flightOptions[optionIndex]
//           if (!flightOption) continue

//           const airOption = Array.isArray(flightOption?.["air:Option"])
//             ? flightOption["air:Option"]
//             : [flightOption?.["air:Option"]].filter(Boolean)

//           const selectedOpt = airOption[optIndex]
//           if (!selectedOpt) continue

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//           bookingInfo.forEach((booking) => {
//             if (booking.segmentDetails) {
//               selectedSegments.push(booking.segmentDetails)
//               reservationFlight.push(booking.segmentDetails)
//             }
//           })
//         }

//         const flightData = {
//           flights: selectedSegments,
//           cabinClass: searchParams.bookingClass || "Economy",
//           adults: searchParams.adults || 1,
//           children: searchParams.children || 0,
//           infants: searchParams.infants || 0,
//           traceId: searchParams.traceId || "",
//         }

//         const response = await flightsPricing(flightData)
//         finalPricingSolution.push(response.data)
//       }

//       setPricingSolution(finalPricingSolution)
//       setReservationFlight(reservationFlight)
//       setIsPricingLoaded(true)
//       setIsSidebarOpen(true)
//       toast.success("Pricing loaded successfully! Please select your preferred fare.", {
//         style: {
//           background: "#f0fdf4",
//           color: "#166534",
//           border: "1px solid #bbf7d0",
//         },
//       })
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//     } finally {
//       setProceedClicked(false)
//     }
//   }

//   const handlePreviewPricing = async (updatedSelectedOptions = selectedOptions) => {
//     console.log("handleProceed - Input selectedOptions:", updatedSelectedOptions)
//     console.log("handleProceed - Current state selectedOptions:", selectedOptions)

//     const selectedFlightIds = Object.keys(updatedSelectedOptions)
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//       return
//     }

//     setProceedClicked(true)
//     const reservationFlight = []
//     const finalPricingSolution = []
//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     }
//     setTotalPassengers(totalPassengers)

//     try {
//       for (const flightId of selectedFlightIds) {
//         const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
//         if (!selectedFlight) continue

//         const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//           ? selectedFlight["air:AirPricingInfo"]
//           : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//         const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//           : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//         const selectedFlightOptions = updatedSelectedOptions[flightId]
//         const selectedSegments = []

//         for (const optionIndex in selectedFlightOptions) {
//           const optIndex = selectedFlightOptions[optionIndex].optIndex
//           const flightOption = flightOptions[optionIndex]
//           if (!flightOption) continue

//           const airOption = Array.isArray(flightOption?.["air:Option"])
//             ? flightOption["air:Option"]
//             : [flightOption?.["air:Option"]].filter(Boolean)

//           const selectedOpt = airOption[optIndex]
//           if (!selectedOpt) continue

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

//           bookingInfo.forEach((booking) => {
//             if (booking.segmentDetails) {
//               selectedSegments.push(booking.segmentDetails)
//               reservationFlight.push(booking.segmentDetails)
//             }
//           })
//         }

//         const flightData = {
//           flights: selectedSegments,
//           cabinClass: searchParams.bookingClass || "Economy",
//           adults: searchParams.adults || 1,
//           children: searchParams.children || 0,
//           infants: searchParams.infants || 0,
//           traceId: searchParams.traceId || "",
//         }

//         console.log("Sending flightData to flightsPricing:", flightData)
//         const response = await flightsPricing(flightData)
//         finalPricingSolution.push(response.data)
//       }

//       setPricingSolution(finalPricingSolution)
//       setReservationFlight(reservationFlight)
//       setIsPricingLoaded(true)
//       setIsSidebarOpen(true)
//       toast.success("Pricing loaded successfully! Please select your preferred fare.", {
//         style: {
//           background: "#f0fdf4",
//           color: "#166534",
//           border: "1px solid #bbf7d0",
//         },
//       })
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.", {
//         style: {
//           background: "#fef2f2",
//           color: "#dc2626",
//           border: "1px solid #fecaca",
//         },
//       })
//     } finally {
//       setProceedClicked(false)
//     }
//   }

//   if (!flightsData || flightsData.length === 0) {
//     return (
//       <div className="min-h-96 flex items-center justify-center"> 
//         <div className="text-center max-w-md mx-auto">
//           <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
//             <Plane className="w-8 h-8 text-slate-400" />
//           </div>
//           <h3 className="text-lg font-medium text-slate-900 mb-2">No flights available</h3>
//           <p className="text-slate-600">
//             We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
//           </p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-slate-50 w-full">
//       <div className="max-w-7xl mx-auto px-4 py-6">
//         {/* Header */}
//         <div className="mb-8">
//           <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-4">
//                 <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
//                   <Plane className="w-5 h-5 text-slate-600" />
//                 </div>
//                 <div>
//                   <h1 className="text-xl font-semibold text-slate-900">Available Flights</h1>
//                   <p className="text-sm text-slate-600">{processedFlights.length} flights found</p>
//                 </div>
//               </div>
//               <div className="flex items-center space-x-3">
//                 <div className="flex items-center space-x-2 text-xs text-slate-600">
//                   <Shield className="w-4 h-4" />
//                   <span>Secure booking</span>
//                 </div>
//                 <div className="flex items-center space-x-2 text-xs text-slate-600">
//                   <Users className="w-4 h-4" />
//                   <span>
//                     {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Flight cards */}
//         <div className="space-y-6">       
//           {paginatedFlights.map((flight, index) => {
//             const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
//               ? flight["air:AirPricingInfo"]
//               : [flight["air:AirPricingInfo"]].filter(Boolean)

//             const firstPricingInfo = pricingInfoArray[0]

//             const flightOption = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]) ? 
//              firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"] :
//              [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]]
//             const flightOptions = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.['air:Option'])
//               ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]?.['air:Option']
//               : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]?.['air:Option']].filter(Boolean)

//             const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//               ? flight["air:AirPricingInfo"]
//               : [flight["air:AirPricingInfo"]].filter(Boolean)

//             const isRefundable = pricingInfoList[0]?.Refundable
//             return (
//              flightOptions.map((option, legIndex)=> {
//               return (
//                 <div key={option.Key} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
//                   {/* Flight header */}
//                   <div className="bg-slate-50 border-b border-slate-200 p-4">
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center space-x-4">
//                         <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
//                           <Plane className="w-4 h-4 text-slate-600" />
//                         </div>
//                         <div>
//                           <div className="font-medium text-slate-900">
//                            {flightOption[0]?.Origin} ⇄ {flightOption[0]?.Destination}                                                      
//                           </div>
//                           <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
//                             <span>One Way</span>
//                             <span>•</span>
//                             <span>{bookingClass}</span>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="flex items-center space-x-4">
//                         <div className="text-right">
//                           <div className="text-2xl font-semibold text-slate-900">
//                             ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
//                           </div>
//                           <div className="text-xs text-slate-500">Total for all passengers</div>
//                         </div>
//                         <div
//                           className={`px-3 py-1 rounded-full text-xs font-medium ${
//                             isRefundable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
//                           }`}
//                         >
//                           {isRefundable ? "Refundable" : "Non-refundable"}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                   {/* Flight options */}
//                   <div className="p-4">
//                       <div
//                         className="grid gap-4 grid-cols-1"                      
//                       >
//                         <div key={`${flight.id}-leg-${legIndex}`} className="space-y-3">
//                           <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
//                             <Plane className="w-3 h-3 text-slate-500" />
//                             <span className="text-sm font-medium text-slate-700">
//                               {flightOption[0]?.Origin} ⇄ {flightOption[0]?.Destination}    
//                             </span>
//                           </div>
//                           {renderFlightCard(flight, legIndex, option)}
//                         </div>
//                       </div>

//                     {/* Action buttons */}
//                     <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
//                       <button
//                         onClick={() => setShowPricingDetails(!showPricingDetails)}
//                         className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
//                       >
//                         <Info className="w-4 h-4" />
//                         <span>{showPricingDetails ? "Hide pricing details" : "Show pricing details"}</span>
//                       </button>

//                       <button
//                         onClick={() => {
//                           const flightId = flight.id
//                           console.log("Current selectedOptions before update:", selectedOptions)

//                           if (!Object.keys(selectedOptions).includes(flightId)) {
//                             const newSelectedOptions = JSON.parse(JSON.stringify(selectedOptions))
//                             newSelectedOptions[flightId] = {}

//                             flightOptions.forEach((_, optionIndex) => {
//                               newSelectedOptions[flightId][optionIndex] = { optIndex: 0 }
//                             })

//                             console.log("newSelectedOptions to be set:", newSelectedOptions)
//                             setSelectedOptions(newSelectedOptions)
//                             onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })

//                             setTimeout(() => {
//                               console.log("After setSelectedOptions:", selectedOptions)
//                             }, 0)

//                             handlePreviewPricing(newSelectedOptions)
//                           } else {
//                             handleProceed()
//                           }
//                         }}
//                         className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
//                       >
//                         View pricing details
//                       </button>
//                     </div>

//                     {/* Pricing details table */}
//                     {showPricingDetails && (
//                       <div className="mt-4 pt-4 border-t border-slate-100">
//                         <div className="bg-slate-50 rounded-lg p-4">
//                           <h4 className="text-sm font-medium text-slate-900 mb-3">Detailed Pricing</h4>
//                           <div className="overflow-x-auto">
//                             <table className="w-full text-xs">
//                               <thead>
//                                 <tr className="border-b border-slate-200">
//                                   <th className="text-left py-2 font-medium text-slate-700">Passenger</th>
//                                   <th className="text-left py-2 font-medium text-slate-700">Count</th>
//                                   <th className="text-left py-2 font-medium text-slate-700">Base</th>
//                                   <th className="text-left py-2 font-medium text-slate-700">Taxes</th>
//                                   <th className="text-left py-2 font-medium text-slate-700">Total</th>
//                                   <th className="text-left py-2 font-medium text-slate-700">Cancel Fee</th>
//                                   <th className="text-left py-2 font-medium text-slate-700">Change Fee</th>
//                                 </tr>
//                               </thead>
//                               <tbody>
//                                 {pricingInfoList
//                                   .slice()
//                                   .sort((a, b) => {
//                                     const order = { ADT: 1, CNN: 2, INF: 3 }
//                                     const codeA = Array.isArray(a["air:PassengerType"])
//                                       ? a["air:PassengerType"][0]?.Code
//                                       : a["air:PassengerType"]?.Code
//                                     const codeB = Array.isArray(b["air:PassengerType"])
//                                       ? b["air:PassengerType"][0]?.Code
//                                       : b["air:PassengerType"]?.Code
//                                     return (order[codeA] || 4) - (order[codeB] || 4)
//                                   })
//                                   .map((pricing, idx) => {
//                                     const passengerType = Array.isArray(pricing["air:PassengerType"])
//                                       ? pricing["air:PassengerType"]
//                                       : [pricing["air:PassengerType"]].filter(Boolean)

//                                     return (
//                                       <tr key={idx} className="border-b border-slate-100 hover:bg-white">
//                                         <td className="py-2 text-slate-900">
//                                           {(() => {
//                                             const code = passengerType[0]?.Code || "ADT"
//                                             const count = passengerType.length
//                                             if (code === "ADT") return count > 1 ? "Adults" : "Adult"
//                                             if (code === "CNN") return count > 1 ? "Children" : "Child"
//                                             if (code === "INF") return count > 1 ? "Infants" : "Infant"
//                                             return code
//                                           })()}
//                                         </td>
//                                         <td className="py-2 text-slate-600">{passengerType.length}</td>
//                                         <td className="py-2 text-slate-600">
//                                           ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-slate-600">
//                                           ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 font-medium text-slate-900">
//                                           ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-red-600">
//                                           ₹
//                                           {(
//                                             stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
//                                             stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
//                                             0
//                                           ).toLocaleString()}
//                                         </td>
//                                         <td className="py-2 text-amber-600">
//                                           ₹
//                                           {(
//                                             stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Amount"]) ||
//                                             stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Percentage"]) ||
//                                             0
//                                           ).toLocaleString()}
//                                         </td>
//                                       </tr>
//                                     )
//                                   })}
//                               </tbody>
//                             </table>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             ))
//           })}
//         </div>

//         {/* Selected flight summary */}
//         {renderSelectedFlightSummary()}

//         {/* Fare sidebar */}
//         {isSidebarOpen && (
//           <FareSidebar
//             isOpen={isSidebarOpen}
//             onClose={handleCloseFareSidebar}
//             segmentDetails={
//               Object.keys(selectedOptions)[0]
//                 ? processedFlights.find((flight) => flight.id === Object.keys(selectedOptions)[0])
//                 : null
//             }
//             onSelectFare={handleSelectFare}
//             onBookNow={() => setIsSidebarOpen(true)}
//             pricingSolution={pricingSolution}
//             isMultiCity={tripType === "multiCity"}
//             isInternational={isInternationalTrip}
//             tripType={tripType}
//           />
//         )}
//       </div>
//     </div>
//   )
// }

// export default FlightCardListInOne