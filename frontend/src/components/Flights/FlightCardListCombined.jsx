"use client"
import { useState, useEffect } from "react"
import toast from "react-hot-toast"
import FareSidebar from "./FareSidebar"
import { useNavigate } from "react-router-dom"
import { flightsPricing, getEquipments } from "../../api/api"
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
  Loader2,
  Check,
  CircleArrowRight,
  MapPin
} from "lucide-react"
import { useCallback } from "react"
import debounce from "lodash/debounce"
import notfoundImage from "../../assets/flightnotfound/flightNotFounds.png"

const FlightCardListCombined = ({
  flightsData,
  searchParams,
  onSelect,
  tripType,
  onPreviewPricing,
  originAirport,
  destinationAirport,
  isInternationalTrip,
}) => {
  const navigate = useNavigate()
  const [bookingClass, setBookingClass] = useState("Economy")
  const [proceedClicked, setProceedClicked] = useState(false)
  // const [expandedOptions, setExpandedOptions] = useState({})
  const [selectedFare, setSelectedFare] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState({})
  const [isPricingLoaded, setIsPricingLoaded] = useState(false)
  const [pricingSolution, setPricingSolution] = useState({})
  const [reservationFlight, setReservationFlight] = useState([])
  const [totalPassengers, setTotalPassengers] = useState()
  const [detailsOpenStates, setDetailsOpenStates] = useState({})
  const [showPricingDetails, setShowPricingDetails] = useState(false)
  // const [loadingPricing, setLoadingPricing] = useState(false)
  // const [globalLoading, setGlobalLoading] = useState(false) // Global loading state
  const [summaryExpanded, setSummaryExpanded] = useState(false)
  const [equipmentDataMap, setEquipmentDataMap] = useState({})
  const [failedEquipmentCodes, setFailedEquipmentCodes] = useState(new Set());
  const [flightLoading, setFlightLoading] = useState({}) // New state to track loading per flight
  // // const [selectedOption, setSelectedOption] = useState(null) // Changed to store single selection
  const [allFlights, setAllFlights] = useState([]);
  // const [visibleFlights, setVisibleFlights] = useState([]);
  // const [currentPage, setCurrentPage] = useState(1);
  // const flightsPerPage = 50;

  // console.log(flightsData)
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
  
  // useEffect(() => {
  //   if (paginatedFlights) {
  //     setAllFlights(paginatedFlights)
  //   } 
  // }, [paginatedFlights])

   // Initialize flights data
  // useEffect(() => {
  //   if (processedFlights && processedFlights.length > 0) {
  //     setAllFlights(processedFlights)
  //     setVisibleFlights(processedFlights.slice(0, flightsPerPage))
  //     setCurrentPage(1)
  //   }
  // }, [processedFlights])

  // useEffect(() => {
  //     if (allFlights.length > 0) {
  //       setVisibleFlights(allFlights.slice(0, flightsPerPage));
  //       setCurrentPage(1); // reset page
  //     }
  //  }, [allFlights]); // ✅ correct dependency

  // const loadMoreFlights = () => {
  //   const nextPage = currentPage + 1;
  //   const startIndex = (nextPage - 1) * flightsPerPage;
  //   const endIndex = startIndex + flightsPerPage;
  //   const nextFlights = allFlights.slice(startIndex, endIndex);
  //   // console.log(nextFlights)
  //   setVisibleFlights(prev => [...prev, ...nextFlights]);
  //   setCurrentPage(nextPage);
  // };

  const handleSelectFlight = (flight, airOption, optionIndex, optIndex) => {
    const flightId = flight.id
    const newSelectedOptions = { ...selectedOptions }

    if(newSelectedOptions[flightId]?.flightId === flightId){

    console.log(newSelectedOptions[flightId]?.flightId)
    console.log(flightId)
      // setSelectedOptions({})    
      if (newSelectedOptions[flightId]?.[optionIndex]?.optIndex === optIndex) {
        delete newSelectedOptions[flightId][optionIndex]
        if (Object.keys(newSelectedOptions[flightId]).length === 0) {
          delete newSelectedOptions[flightId]
        }
        setSelectedOptions(newSelectedOptions)
        onSelect(null)
        toast.success("Flights deselected successfully!", {
          style: {
            background: "#f8fafc",
            color: "#475569",
            border: "1px solid #e2e8f0",
          },
        })
      } else {
        newSelectedOptions[flightId] = {
          ...newSelectedOptions[flightId],
          flightId: flightId,
          [optionIndex]: { optIndex },
        }
        setSelectedOptions(newSelectedOptions)
        onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })
        toast.success("Flights selected successfully!", {
          style: {
            background: "#f0f9ff",
            color: "#0369a1",
            border: "1px solid #bae6fd",
          },
        })
      }
    }else {
        // If there are already selected flights, clear them
        if (Object.keys(selectedOptions).length > 0) {
          console.log("There are existing selections. Resetting...");
          const newSelection = {
            [flightId]: {
              flightId: flightId,
              [optionIndex]: { optIndex },
            },
          };
          setSelectedOptions(newSelection);
          onSelect({ ...flight, selectedOptions: newSelection[flightId] });
          toast.success("Flights updated successfully!", {
            style: {
              background: "#f0f9ff",
              color: "#0369a1",
              border: "1px solid #bae6fd",
            },
          });
        } else {
          // No prior selection, just add this one
          console.log("No previous selection. Adding new.");
          newSelectedOptions[flightId] = {
            flightId: flightId,
            [optionIndex]: { optIndex },
          };
          setSelectedOptions(newSelectedOptions);
          onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] });
          toast.success("Flights selected successfully!", {
            style: {
              background: "#f0f9ff",
              color: "#0369a1",
              border: "1px solid #bae6fd",
            },
          });
        }
     }
  }

  // const handleSelectFlight = (flight, airOption, optionIndex, optIndex) => {
  //   console.log(flight)
  //   console.log(airOption)
  //   const flightId = flight.id // Use processed flight id
  //   const optionKey = airOption.Key
  //   const newSelection = { flightId, optionKey, optionIndex, optIndex }

  //     if (
  //       selectedOption?.flightId === flightId &&
  //       selectedOption?.optionKey === optionKey &&
  //       selectedOption?.optionIndex === optionIndex &&
  //       selectedOption?.optIndex === optIndex
  //     ) {
  //       // Deselect if clicking the same option
  //       setSelectedOption(null)
  //       setDetailsOpenStates((prev) => ({ ...prev, [optionKey]: false }))
  //       onSelect(null)
  //       toast.success("Flight option deselected", {
  //         style: {
  //           background: "#f8fafc",
  //           color: "#475569",
  //           border: "1px solid #e2e8f0",
  //         },
  //       })
  //     }else if (
  //       selectedOption?.flightId === flightId &&
  //       selectedOption?.optionKey != optionKey &&
  //       selectedOption?.optionIndex === optionIndex &&
  //       selectedOption?.optIndex === optIndex
  //     ) {
  //       // Deselect if clicking the same option
  //       setSelectedOption(null)
  //       setDetailsOpenStates((prev) => ({ ...prev, [optionKey]: false }))
  //       onSelect(null)
  //       toast.success("Flight option deselected", {
  //         style: {
  //           background: "#f8fafc",
  //           color: "#475569",
  //           border: "1px solid #e2e8f0",
  //         },
  //       })
  //     } else {
  //       // Select new option
  //       setSelectedOption(newSelection)
  //       setDetailsOpenStates((prev) => ({ ...prev, [optionKey]: true }))
  //       onSelect({ ...flight, ...airOption, selectedOptions: { [optionIndex]: { optIndex } } })
  //       toast.success("Flight selected successfully", {
  //         style: {
  //           background: "#f0f9ff",
  //           color: "#0369a1",
  //           border: "1px solid #bae6fd",
  //         },
  //       })
  //     }
  // }

  const handleSelectFare = (selection) => {
    console.log(selection)
    setSelectedFare(selection)
    gotoanotherpage(selection)
    setIsSidebarOpen(false)
    toast.success("Fare selected! You can now continue to booking.", {
      style: {
        background: "#f0fdf4",
        color: "#166534",
        border: "1px solid #bbf7d0",
      },
    })
  }

  const handleCloseFareSidebar = () => {
    setIsPricingLoaded(false)
    setSelectedOptions({})
    setIsSidebarOpen(false)
  }

  const gotoanotherpage = (selectedFare) => {
    const adults = totalPassengers?.adults || 1
    const children = totalPassengers?.children || 0
    const infants = totalPassengers?.infants || 0

    const selectedFlightId = Object.keys(selectedOptions)[0]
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

  // Enhanced renderSelectedFlightSummary with detailed information
  const renderSelectedFlightSummary = () => {

    if(!selectedOptions) return null
    const selectedFlightId = Object.keys(selectedOptions)[0]
    if (!selectedFlightId) return null

    const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)
    if (!selectedFlight) return null

    const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
      ? selectedFlight["air:AirPricingInfo"]
      : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

    const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
      ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
      : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

    const totalPrice = pricingInfoList.reduce((sum, pricing) => {
      return sum + (stripCurrency(pricing.TotalPrice) || 0)
    }, 0)

    // Get selected flight details
    const getSelectedFlightDetails = () => {
      const details = []

      flightOptions.forEach((option, optionIndex) => {
        const selectedOptIndex = selectedOptions[selectedFlightId]?.[optionIndex]?.optIndex
        if (selectedOptIndex !== undefined) {
          const airOption = Array.isArray(option?.["air:Option"])
            ? option["air:Option"]
            : [option?.["air:Option"]].filter(Boolean)

          const selectedOpt = airOption[selectedOptIndex]
          if (selectedOpt) {
            const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
              ? selectedOpt["air:BookingInfo"]
              : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

            details.push({
              route: `${option.Origin} → ${option.Destination}`,
              bookingInfo: bookingInfo,
            })
          }
        }
      })

      return details
    }

    const selectedFlightDetails = getSelectedFlightDetails()

    return (
      <div className="fixed bottom-0 left-170 right-40 z-50 bg-white border rounded-lg border-slate-200 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-4">
          {/* Main summary bar */}
          <div className="flex items-center justify-between mb-4">
            {/* Left side - Flight summary */}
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

              {/* Passenger count */}
              <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-slate-50 rounded-lg">
                <Users className="w-4 h-4 text-slate-600" />
                <span className="text-sm text-slate-700">
                  {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
                </span>
              </div>

              {/* Trip type */}
              <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-green-50 rounded-lg">
                <Plane className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium">
                  {tripType === "round-trip" ? "Round Trip" : "Multi-City"}
                </span>
              </div>
            </div>
        
            {/* Right side - Price and actions */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSummaryExpanded(!summaryExpanded)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                title={summaryExpanded ? "Hide details" : "Show details"}
              >
                {summaryExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setSelectedOptions({})}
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

          {/* Detailed flight information */}
          {summaryExpanded && (        
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              {/* Flight Details */}
              <div className="lg:col-span-2">
                <h3 className="text-sm flex font-semibold text-slate-900 mb-3">Selected Flight Details</h3>
                <div className="flex space-x-3">
                  {selectedFlightDetails.map((detail, index) => (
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
              {/* Pricing Breakdown */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Pricing Breakdown</h3>
                <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                  {pricingInfoList.map((pricing, idx) => {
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

          {/* Status indicator */}
          {/* {isPricingLoaded && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-600">
                  Pricing loaded successfully. Select your preferred fare from the sidebar.
                </div>
                <div className="flex items-center space-x-2 text-xs text-green-600">
                  <CheckCircle className="w-3 h-3" />
                  <span>Ready to book</span>
                </div>
              </div>
            </div>
          )} */}
        </div>
      </div>
    )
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

  const renderFlightCard = (flight, legIndex, flightOption) => {
    if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !flightOption) {
      return null
    }

    const flightId = flight.id
    const isSelected = !!selectedOptions[flightId]?.[legIndex]

    const renderFlightOption = (airOption, optIndex) => {
      const optionKey = `${flightId}-option-${optIndex}`
      const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex
      const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected

      const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"])
        ? airOption["air:BookingInfo"]
        : [airOption?.["air:BookingInfo"]].filter(Boolean)

      const stops = bookingInfo.length - 1
      const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination)

      // const handleToggleDetails = () => {
      //   setDetailsOpenStates((prev) => ({
      //     ...prev,
      //     [optionKey]: !prev[optionKey],
      //   }))
      // }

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
      return (
        <div
          key={optionKey}
          className={`relative group relative bg-white border transition-all duration-200 cursor-pointer hover:shadow-md ${
            isOptSelected
              ? "border-slate-700 shadow-sm border bg-blue-50"
              : "border-slate-200 hover:border-slate-300"
          } rounded-lg`}
          onClick={() => handleSelectFlight(flight, airOption, legIndex, optIndex)}
          // onClick={() => handleSelectFlight(flight, airOption, legIndex, 0)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              handleSelectFlight(flight, airOption, legIndex, optIndex)
            //  handleSelectFlight(flight, airOption, legIndex, 0)
            }
          }}
         >
          {/* Selection indicator */}
          {isOptSelected && (
            <div className="absolute -right-4 -top-4 w-8 h-8 bg-slate-600 z-10 rounded-full flex items-center justify-center shadow-sm">
              <Check className="w-4 h-4 text-white" />
            </div>
          )}
          <div className="p-4">
             <div className="absolute top-0 right-0">
              <span className="bg-purple-100 text-purple-700 z-20 border border-purple-200 border-r border-l-none px-4 py-1 rounded-tr-lg rounded-tl-sm rounded-br-none rounded-bl-2xl text-sm font-medium">
                {bookingInfo[0]?.BookingCount} seats left
              </span>
            </div>

            {/* Flight path header */}
            <div className="flex items-center justify-between m-3">
              <div className="flex items-center space-x-3">
             <div className="h-15 w-15 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center">
              <img
                src={getAirlineLogo(bookingInfo[0]?.segmentDetails?.Carrier) || "/placeholder.svg"}
                alt={bookingInfo[0]?.segmentDetails?.Carrier}
                className="h-full w-full object-contain"
              />
            </div>
                <div>
                  {/* <div className="text-sm font-semibold text-slate-900">
                    {bookingInfo[0].segmentDetails.Origin} →{" "}
                    {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
                  </div> */}
                  <div className="ext-sm font-semibold text-slate-900">
                    {bookingInfo[0].segmentDetails.Carrier} {bookingInfo[0].segmentDetails.FlightNumber}
                  </div>
                   {stops === 0 ? (
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
                      <Zap className="w-3 h-3" />
                      <span>Direct</span>
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
                      {stops} stop{stops > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                {/* <div className="text-sm font-semibold text-slate-900">
                  {calculateDuration(
                    bookingInfo[0].segmentDetails.DepartureTime,
                    bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime,
                  )}
                </div> */}
                {/* <div
                  className={`text-xs px-2 py-1 rounded-full ${
                    stops === 0 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {stops === 0 ? "Nonstop" : `${stops} stop${stops > 1 ? "s" : ""}`}
                </div> */}
                 {/* {stops === 0 ? (
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-medium flex items-center space-x-1">
                      <Zap className="w-3 h-3" />
                      <span>Direct</span>
                    </span>
                  ) : (
                    <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-xs font-medium">
                      {stops} stop{stops > 1 ? "s" : ""}
                    </span>
                  )} */}
              </div>
            </div>

            {/* Flight timeline */}
            <div className="flex items-center space-x-4 mb-2">
              {/* Departure */}
              {/* <div className="flex-shrink-0 text-center">
                <div className="text-lg font-bold text-slate-900">
                  {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
                </div>
                <div className="text-xs text-slate-500 mt-1 px-2 py-1 bg-slate-100 rounded">
                  {bookingInfo[0].segmentDetails.Origin}
                </div>
              </div> */}
              <div className="flex-shrink-0 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
                </div>
                  {/* <MapPin className="h-4 w-4 text-blue-600 mr-1" />
                <div className="text-sm font-medium text-gray-700 mt-1">{bookingInfo[0].segmentDetails.Origin}</div> */}

                <div className="flex items-center justify-center my-1">
                                  <MapPin className="h-4 w-4 text-blue-600 mr-1" />
              <p className="text-md font-medium text-slate-900">{bookingInfo[0]?.segmentDetails.Origin}</p>
                                </div>
                <div className="text-xs text-gray-500">
                  {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).date}
                </div>
              </div>

              {/* Flight path */}
              <div className="flex-1 relative">
                <div className="flex items-center">
                  <div className="flex-1 border-t-2 border-dashed border-slate-300"></div>
                  {/* {stops > 0 && (
                    <div className="px-2">
                      <div className="w-3 h-3 bg-gradient-to-r from-amber-400 to-amber-500 rounded-full shadow-sm"></div>
                    </div>
                  )} */}
                  {/* {stops === 0 && (
                    <div className="px-2">
                      <Zap className="w-4 h-4 text-emerald-500" />
                    </div>
                  )} */}
                  {/* <div className="flex-1 border-t-2 border-dashed border-slate-300"></div> */}
                </div>
                {/* {stops > 0 && (
                  <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
                    <div className="text-xs text-amber-700 bg-amber-100 px-3 py-1 rounded-full whitespace-nowrap font-medium">
                      {stopCities.join(", ")}
                    </div>
                  </div>
                )} */}

                  <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">                 
                  <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-full flex space-x-1 items-center font-medium">
                       <Clock className="h-4 w-4 mr-1" />
                        {calculateDuration(
                        bookingInfo[0].segmentDetails.DepartureTime,
                        bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime
                      )}
                   </span>
                </div>
              </div>

              {/* Arrival */}
              {/* <div className="flex-shrink-0 text-center">
                <div className="text-lg font-bold text-slate-900">
                  {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
                </div>
                <div className="text-xs text-slate-500 mt-1 px-2 py-1 bg-slate-100 rounded">
                  {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
                </div>
              </div> */}
               <div className="flex-shrink-0 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
                </div>
                {/* <div className="text-sm font-medium text-gray-700 mt-1">
                  {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
                </div> */}

                <div className="flex items-center justify-center my-1">
                                  <MapPin className="h-4 w-4 text-blue-600 mr-1" />
                                  <p className="text-md font-medium text-slate-900">{bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}</p>
                                </div>
                <div className="text-xs text-gray-500">
                  {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).date}
                </div>
              </div>
            </div>

            {bookingInfo.length > 1 && (
            <div className="">
             {bookingInfo.slice(0, -1).map((leg, index) => {
                const nextLeg = bookingInfo[index + 1]
                const layoverDuration = calculateDuration(leg?.segmentDetails?.ArrivalTime, nextLeg?.segmentDetails?.DepartureTime)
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

            {/* Details toggle */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleToggleDetails()
              }}
              className="w-full flex items-center justify-center space-x-2 py-1 text-xs text-slate-600 hover:text-slate-900 transition-colors rounded"
            >
              <Info className="w-3 h-3" />
              <span>{isDetailsOpen ? "Hide details" : "Show details"}</span>
              {isDetailsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Expanded details */}
            {isDetailsOpen && (
              <div className="mt-2 space-y-4">
                {bookingInfo.map((booking, i) => {
                  const segment = booking?.segmentDetails
                  const fare = booking?.fareInfoDetails
                  const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail
                  const originTerminal = FlightDetail?.OriginTerminal
                  const destinationTerminal = FlightDetail?.DestinationTerminal
                  const arrival = segment.ArrivalTime
                  const departure = segment.DepartureTime
                  const arrivalParts = getTimeAndDateParts(arrival)
                  const departureParts = getTimeAndDateParts(departure)
                  const airbusData = equipmentDataMap[segment.Equipment];

                  if (!segment) return null

                  return (
                    <div
                      key={i}
                      className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200" >
                      {/* Airline info */}
                      <div className="flex items-center space-x-3 mb-3">
                        <img
                          src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
                          alt={`${segment.Carrier} logo`}
                          className="w-10 h-10 rounded-full bg-white p-1 shadow-sm"
                          onError={(e) => {
                            e.target.src = "/placeholder.svg?height=32&width=32&text=" + segment.Carrier
                          }}
                        />
                        <div>
                          <div className="text-sm font-semibold text-slate-900">
                            {segment.Carrier} {segment.FlightNumber}
                          </div>
                          <div className="text-xs text-slate-600 flex items-center space-x-2">
                            <span>{segment.Equipment}</span>
                            <span>•</span>
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                              {formatTravelTimes(FlightDetail?.FlightTime)}
                            </span>
                            <span>•</span>
                            <span className="text-purple-700 font-medium">{fare?.FareBasis || "Standard"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Departure and arrival details */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                          <div className="text-xs text-slate-500 mb-1 font-medium">Departure</div>
                          <div className="text-sm font-bold text-slate-900">{departureParts.time}</div>
                          <div className="text-xs text-slate-600">{departureParts.date}</div>
                          {originTerminal && (
                            <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded mt-1 inline-block">
                              Terminal {originTerminal}
                            </div>
                          )}
                        </div>
                        <div className="bg-white rounded-lg p-3 border border-slate-200">
                          <div className="text-xs text-slate-500 mb-1 font-medium">Arrival</div>
                          <div className="text-sm font-bold text-slate-900">{arrivalParts.time}</div>
                          <div className="text-xs text-slate-600">{arrivalParts.date}</div>
                          {destinationTerminal && (
                            <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded mt-1 inline-block">
                              Terminal {destinationTerminal}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Layover info */}
                      {i < bookingInfo.length - 1 && (
                        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-3 mb-3">
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-amber-600" />
                            <span className="text-sm font-semibold text-amber-800">
                              Layover in {segment.Destination}
                            </span>
                          </div>
                          <div className="text-sm text-amber-700 mt-1 font-medium">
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

                      {/* Additional info */}
                      <div className="grid grid-cols-1 gap-3 text-xs">
                        {fare?.["air:BaggageAllowance"] && (
                          <div className="flex items-center space-x-2 bg-white px-3  py-5 rounded-lg">
                            <Luggage className="w-4 h-4 text-green-600" />
                            <span className="text-green-700 font-medium">
                              {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
                            </span>
                          </div>
                        )}
                        {/* <div className="flex items-center space-x-2 bg-purple-50 px-3 py-2 rounded-lg">
                          <CreditCard className="w-4 h-4 text-purple-600" />
                          <span className="text-purple-700 font-medium">{fare?.FareBasis || "Standard"}</span>
                        </div> */}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )
    }
    return (
      <div className="space-y-2">
        {Array.isArray(flightOption["air:Option"])
          ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx))
          : renderFlightOption(flightOption["air:Option"], 0)}
      </div>
    )
  }

  useEffect(() => {
    console.log("selectedOptions updated:", selectedOptions)
  }, [selectedOptions])

  const handleProceed = async () => {
    const selectedFlightIds = Object.keys(selectedOptions)
    if (selectedFlightIds.length === 0) {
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
    // setLoadingPricing(true)
    // setGlobalLoading(true) // Set global loading
    const reservationFlight = []
    const finalPricingSolution = []

    const totalPassengers = {
      adults: searchParams.adults || 1,
      children: searchParams.children || 0,
      infants: searchParams.infants || 0,
    }
    setTotalPassengers(totalPassengers)

    try {
      for (const flightId of selectedFlightIds) {
        setFlightLoading((prev) => ({ ...prev, [flightId]: true }))
        const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
        if (!selectedFlight) continue

        const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
          ? selectedFlight["air:AirPricingInfo"]
          : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

        const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
          ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
          : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

        const selectedFlightOptions = selectedOptions[flightId]
        const selectedSegments = []
        let bookingInfo = []

        for (const optionIndex in selectedFlightOptions) {
          const optIndex = selectedFlightOptions[optionIndex].optIndex
          const flightOption = flightOptions[optionIndex]
          if (!flightOption) continue

          const airOption = Array.isArray(flightOption?.["air:Option"])
            ? flightOption["air:Option"]
            : [flightOption?.["air:Option"]].filter(Boolean)

          const selectedOpt = airOption[optIndex]
          if (!selectedOpt) continue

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

        const flightData = {
          flights: selectedSegments,
          cabinClass: searchParams.bookingClass || "Economy",
          adults: searchParams.adults || 1,
          children: searchParams.children || 0,
          infants: searchParams.infants || 0,
          traceId: searchParams.traceId || "",
          bookingInfo: bookingInfo
        }
        console.log("Pricing Data ", flightData)
        const response = await flightsPricing(flightData)

        console.log("Pricing Response ", response)
        finalPricingSolution.push(response.data)
      }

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
      for (const flightId of selectedFlightIds) {
        setFlightLoading((prev) => ({ ...prev, [flightId]: false })) // Reset loading for specific flight
      }
    }
  }

  const handlePreviewPricing = async (updatedSelectedOptions = selectedOptions) => {
    console.log("handleProceed - Input selectedOptions:", updatedSelectedOptions)
    console.log("handleProceed - Current state selectedOptions:", selectedOptions)
    const selectedFlightIds = Object.keys(updatedSelectedOptions)
    if (selectedFlightIds.length === 0) {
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
    // setLoadingPricing(true)
    // setGlobalLoading(true) // Set global loading
    const reservationFlight = []
    const finalPricingSolution = []

    const totalPassengers = {
      adults: searchParams.adults || 1,
      children: searchParams.children || 0,
      infants: searchParams.infants || 0,
    }
    setTotalPassengers(totalPassengers)

    try {
      for (const flightId of selectedFlightIds) {
        setFlightLoading((prev) => ({ ...prev, [flightId]: true })) // Set loading for specific flight
        const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
        if (!selectedFlight) continue

        console.log(selectedFlight)

        const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
          ? selectedFlight["air:AirPricingInfo"]
          : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

        const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
          ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
          : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

        const selectedFlightOptions = updatedSelectedOptions[flightId]

        console.log(selectedFlightOptions)
        const selectedSegments = []
        let bookingInfos = []
        let bookingInfo = []

        for (const optionIndex in selectedFlightOptions) {
          const optIndex = selectedFlightOptions[optionIndex].optIndex
          const flightOption = flightOptions[optionIndex]

          console.log(flightOption)
          if (!flightOption) continue

          const airOption = Array.isArray(flightOption?.["air:Option"])
            ? flightOption["air:Option"]
            : [flightOption?.["air:Option"]].filter(Boolean)

          const selectedOpt = airOption[optIndex]
          if (!selectedOpt) continue

          console.log(selectedOpt)

          bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
            ? selectedOpt["air:BookingInfo"]
            : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)


          bookingInfo.forEach((booking) => {
            if (booking.segmentDetails) {
                 const segment = {
                  ...booking.segmentDetails,
                  BookingCode: booking.BookingCode
                };
                bookingInfos.push(booking)
                selectedSegments.push(segment)                
              // selectedSegments.push(booking.segmentDetails)
              reservationFlight.push(booking.segmentDetails)
            }
          })
        }

        const flightData = {
          flights: selectedSegments,
          cabinClass: searchParams.bookingClass || "Economy",
          adults: searchParams.adults || 1,
          children: searchParams.children || 0,
          infants: searchParams.infants || 0,
          traceId: searchParams.traceId || "",
          bookingInfo: bookingInfos
        }

        console.log("Sending flightData to flightsPricing:", flightData)
        const response = await flightsPricing(flightData)
        finalPricingSolution.push(response.data)
      }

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
      for (const flightId of selectedFlightIds) {
        setFlightLoading((prev) => ({ ...prev, [flightId]: false })) // Reset loading for specific flight
      }
    }
  }
  const debouncedHandlePreviewPricing = useCallback(debounce(handlePreviewPricing, 300), [handlePreviewPricing])
  const debouncedHandleProceed = useCallback(debounce(handleProceed, 300), [handleProceed])

  // if (!flightsData || flightsData.length === 0) {
  //   return (
  //     <div className="min-h-96 flex items-center justify-center">
  //       <div className="text-center max-w-md mx-auto">
  //         <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
  //           <Plane className="w-8 h-8 text-slate-400" />
  //         </div>
  //         <h3 className="text-lg font-medium text-slate-900 mb-2">No flights available</h3>
  //         <p className="text-slate-600">
  //           We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
  //         </p>
  //       </div>
  //     </div>
  //   )
  // }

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
    <div className="min-h-screen bg-slate-50 w-full">
      <div className="max-w-full mx-auto py-6 pb-80">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <Plane className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-slate-900">Available Flights</h1>
                  <p className="text-sm text-slate-600">{processedFlights.length} flights found</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-xs text-slate-600 px-3 py-2 bg-green-50 rounded-lg">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-green-700 font-medium">Secure booking</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-slate-600 px-3 py-2 bg-blue-50 rounded-lg">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-700 font-medium">
                    {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flight cards */}
        <div className="space-y-6 ">
          {/* {visibleFlights.map((flight, index) => ( */}
          {paginatedFlights.map((flight, index) => {
            const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
              ? flight["air:AirPricingInfo"]
              : [flight["air:AirPricingInfo"]].filter(Boolean)

            const firstPricingInfo = pricingInfoArray[0]
            const flightOptions = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
              ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]
              : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)
            const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
              ? flight["air:AirPricingInfo"]
              : [flight["air:AirPricingInfo"]].filter(Boolean)

            const isRefundable = pricingInfoList[0]?.Refundable

            return (
              <div key={flight.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden relative">
                {/* {flightLoading[flight.id] && (
                  <div className="absolute inset-0 bg-white bg-opacity-50 flex items-center justify-center z-10">
                    <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
                  </div>
                )} */}
                {/* Flight header */}
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 py-1 px-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                        <Plane className="w-4 h-4 text-slate-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">
                          {tripType === "round-trip"
                            ? `${flightOptions[0].Origin} ⇄ ${flightOptions[0].Destination}`
                            : flightOptions.map((opt, index) => (
                                <span key={index}>
                                  {opt.Origin} → {opt.Destination}
                                  {index !== flightOptions.length - 1 && " • "}
                                </span>
                              ))}
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded font-medium">
                            {tripType === "round-trip" ? "Round Trip" : "Multi-City"}
                          </span>
                          <span>•</span>
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded font-medium">
                            {bookingClass}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="items-center space-x-4">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-slate-900">
                          ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
                        </div>
                        <div className="text-xs text-blue-500">Total for all passengers</div>
                      </div>
                      <div
                        className={`p-2 m-2 rounded-full text-center text-xs font-semibold ${
                          isRefundable ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {isRefundable ? "REFUNDABLE" : "NON-REFUNDABLE"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Flight options */}
                <div className="p-2">
                  <div
                    className={`grid gap-4 ${
                      flightOptions.length === 1
                        ? "grid-cols-1"
                        : flightOptions.length === 2
                          ? "grid-cols-1 lg:grid-cols-2"
                          : "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
                    }`}
                  >
                    {flightOptions.map((option, legIndex) => (
                      <div key={`${flight.id}-leg-${legIndex}`} className="space-y-3">
                        <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
                          <Plane className="w-3 h-3 text-slate-500" />
                          <span className="text-sm font-semibold text-slate-700">
                            {option.Origin} → {option.Destination}
                          </span>
                        </div>
                        {renderFlightCard(flight, legIndex, option)}
                      </div>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                    <button
                      onClick={() => setShowPricingDetails(!showPricingDetails)}
                      className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <Info className="w-4 h-4" />
                      <span>{showPricingDetails ? "Hide pricing details" : "Show pricing details"}</span>
                    </button>
                    {/* <button
                      onClick={() => {
                        const flightId = flight.id
                        console.log("Current selectedOptions before update:", selectedOptions)
                        if (!Object.keys(selectedOptions).includes(flightId)) {
                          const newSelectedOptions = JSON.parse(JSON.stringify(selectedOptions))
                          newSelectedOptions[flightId] = {}
                          flightOptions.forEach((_, optionIndex) => {
                            newSelectedOptions[flightId][optionIndex] = { optIndex: 0 }
                          })
                          console.log("newSelectedOptions to be set:", newSelectedOptions)
                          setSelectedOptions(newSelectedOptions)
                          onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })
                          setTimeout(() => {
                            console.log("After setSelectedOptions:", selectedOptions)
                          }, 0)
                          handlePreviewPricing(newSelectedOptions)
                        } else {
                          handleProceed()
                        }
                      }}
                      disabled={flightLoading[flight.id] || proceedClicked}
                      className={`px-3 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex items-center space-x-1 ${
                         flightLoading[flight.id] 
                          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                          : "bg-purple-500 text-white hover:from-blue-700 hover:to-purple-800 shadow-sm hover:shadow-md"
                      }`}
                    >
                      {flightLoading[flight.id] || proceedClicked? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Loading...</span>
                        </>
                      ) : (
                          <><span className="text-sm">Book Now</span>
                            <CircleArrowRight className="w-4 h-4" /></>
                      )}
                    </button> */}
                    <button
                      onClick={() => {
                        const flightId = flight.id
                        console.log("Current selectedOptions before update:", selectedOptions)
                        if (!Object.keys(selectedOptions).includes(flightId)) {
                          const newSelectedOptions = JSON.parse(JSON.stringify(selectedOptions))
                          newSelectedOptions[flightId] = {}
                          flightOptions.forEach((_, optionIndex) => {
                            newSelectedOptions[flightId][optionIndex] = { optIndex: 0 }
                          })
                          console.log("newSelectedOptions to be set:", newSelectedOptions)
                          setSelectedOptions(newSelectedOptions)
                          onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })
                          debouncedHandlePreviewPricing(newSelectedOptions)
                        } else {
                          debouncedHandleProceed()
                        }
                      }}
                      disabled={flightLoading[flight.id]}
                      className={`px-3 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex items-center space-x-1 ${
                        flightLoading[flight.id]
                          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                          : "bg-purple-500 text-white hover:from-blue-700 hover:to-purple-800 shadow-sm hover:shadow-md"
                      }`}
                    >
                      {flightLoading[flight.id] ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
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

                  {/* Pricing details table */}
                  {showPricingDetails && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200">
                        <h4 className="text-sm font-semibold text-slate-900 mb-3">Detailed Pricing</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-slate-200">
                                <th className="text-left py-2 font-semibold text-slate-700">Passenger</th>
                                <th className="text-left py-2 font-semibold text-slate-700">Count</th>
                                <th className="text-left py-2 font-semibold text-slate-700">Base</th>
                                <th className="text-left py-2 font-semibold text-slate-700">Taxes</th>
                                <th className="text-left py-2 font-semibold text-slate-700">Total</th>
                                <th className="text-left py-2 font-semibold text-slate-700">Cancel Fee</th>
                                <th className="text-left py-2 font-semibold text-slate-700">Change Fee</th>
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
                                    <tr key={idx} className="border-b border-slate-100 hover:bg-white">
                                      <td className="py-2 text-slate-900 font-medium">
                                        {(() => {
                                          const code = passengerType[0]?.Code || "ADT"
                                          const count = passengerType.length
                                          if (code === "ADT") return count > 1 ? "Adults" : "Adult"
                                          if (code === "CNN") return count > 1 ? "Children" : "Child"
                                          if (code === "INF") return count > 1 ? "Infants" : "Infant"
                                          return code
                                        })()}
                                      </td>
                                      <td className="py-2 text-slate-600">{passengerType.length}</td>
                                      <td className="py-2 text-slate-600">
                                        ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
                                      </td>
                                      <td className="py-2 text-slate-600">
                                        ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
                                      </td>
                                      <td className="py-2 font-semibold text-slate-900">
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
          })}
          {/* ))} */}
        </div>
{/* 
        {visibleFlights.length < allFlights.length && (
          <button
            onClick={loadMoreFlights}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
          >
            Load More Flights
          </button>
        )} */}

        {/* Selected flight summary - now sticky at bottom */}
        {renderSelectedFlightSummary()}

        {/* Fare sidebar */}
        {isSidebarOpen && (
          <FareSidebar
            isOpen={isSidebarOpen}
            onClose={handleCloseFareSidebar}
            segmentDetails={
              Object.keys(selectedOptions)[0]
                ? processedFlights.find((flight) => flight.id === Object.keys(selectedOptions)[0])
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
export default FlightCardListCombined
