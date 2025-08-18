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
        toast.success("Flight option deselected!", {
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
        toast.success("Flight option selected successfully!", {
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
          toast.success("Flight option updated successfully!", {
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
          toast.success("Flight option selected successfully!", {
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

// const FlightCardListCombined = ({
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

//   console.log(flightsData)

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
//         {Array.isArray(flightOption["air:Option"])
//           ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx))
//           : renderFlightOption(flightOption["air:Option"], 0)}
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
//             const flightOptions = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
//               ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]
//               : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//             const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//               ? flight["air:AirPricingInfo"]
//               : [flight["air:AirPricingInfo"]].filter(Boolean)

//             const isRefundable = pricingInfoList[0]?.Refundable
//             return (
//               <div key={flight.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
//                 {/* Flight header */}
//                 <div className="bg-slate-50 border-b border-slate-200 p-4">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-4">
//                       <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
//                         <Plane className="w-4 h-4 text-slate-600" />
//                       </div>
//                       <div>
//                         <div className="font-medium text-slate-900">
//                           {tripType === "round-trip"
//                             ? `${flightOptions[0].Origin} ⇄ ${flightOptions[0].Destination}`
//                             : flightOptions.map((opt, index) => (
//                                 <span key={index}>
//                                   {opt.Origin} → {opt.Destination}
//                                   {index !== flightOptions.length - 1 && " • "}
//                                 </span>
//                               ))}
//                         </div>
//                         <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
//                           <span>{tripType === "round-trip" ? "Round Trip" : "Multi-City"}</span>
//                           <span>•</span>
//                           <span>{bookingClass}</span>
//                         </div>
//                       </div>
//                     </div>

//                     <div className="flex items-center space-x-4">
//                       <div className="text-right">
//                         <div className="text-2xl font-semibold text-slate-900">
//                           ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
//                         </div>
//                         <div className="text-xs text-slate-500">Total for all passengers</div>
//                       </div>
//                       <div
//                         className={`px-3 py-1 rounded-full text-xs font-medium ${
//                           isRefundable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
//                         }`}
//                       >
//                         {isRefundable ? "Refundable" : "Non-refundable"}
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Flight options */}
//                 <div className="p-4">
//                   <div
//                     className={`grid gap-4 ${
//                       flightOptions.length === 1
//                         ? "grid-cols-1"
//                         : flightOptions.length === 2
//                           ? "grid-cols-1 lg:grid-cols-2"
//                           : "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
//                     }`}
//                   >
//                     {flightOptions.map((option, legIndex) => (
//                       <div key={`${flight.id}-leg-${legIndex}`} className="space-y-3">
//                         <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
//                           <Plane className="w-3 h-3 text-slate-500" />
//                           <span className="text-sm font-medium text-slate-700">
//                             {option.Origin} → {option.Destination}
//                           </span>
//                         </div>
//                         {renderFlightCard(flight, legIndex, option)}
//                       </div>
//                     ))}
//                   </div>

//                   {/* Action buttons */}
//                   <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
//                     <button
//                       onClick={() => setShowPricingDetails(!showPricingDetails)}
//                       className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
//                     >
//                       <Info className="w-4 h-4" />
//                       <span>{showPricingDetails ? "Hide pricing details" : "Show pricing details"}</span>
//                     </button>

//                     <button
//                       onClick={() => {
//                         const flightId = flight.id
//                         console.log("Current selectedOptions before update:", selectedOptions)

//                         if (!Object.keys(selectedOptions).includes(flightId)) {
//                           const newSelectedOptions = JSON.parse(JSON.stringify(selectedOptions))
//                           newSelectedOptions[flightId] = {}

//                           flightOptions.forEach((_, optionIndex) => {
//                             newSelectedOptions[flightId][optionIndex] = { optIndex: 0 }
//                           })

//                           console.log("newSelectedOptions to be set:", newSelectedOptions)
//                           setSelectedOptions(newSelectedOptions)
//                           onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })

//                           setTimeout(() => {
//                             console.log("After setSelectedOptions:", selectedOptions)
//                           }, 0)

//                           handlePreviewPricing(newSelectedOptions)
//                         } else {
//                           handleProceed()
//                         }
//                       }}
//                       className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
//                     >
//                       View pricing details
//                     </button>
//                   </div>

//                   {/* Pricing details table */}
//                   {showPricingDetails && (
//                     <div className="mt-4 pt-4 border-t border-slate-100">
//                       <div className="bg-slate-50 rounded-lg p-4">
//                         <h4 className="text-sm font-medium text-slate-900 mb-3">Detailed Pricing</h4>
//                         <div className="overflow-x-auto">
//                           <table className="w-full text-xs">
//                             <thead>
//                               <tr className="border-b border-slate-200">
//                                 <th className="text-left py-2 font-medium text-slate-700">Passenger</th>
//                                 <th className="text-left py-2 font-medium text-slate-700">Count</th>
//                                 <th className="text-left py-2 font-medium text-slate-700">Base</th>
//                                 <th className="text-left py-2 font-medium text-slate-700">Taxes</th>
//                                 <th className="text-left py-2 font-medium text-slate-700">Total</th>
//                                 <th className="text-left py-2 font-medium text-slate-700">Cancel Fee</th>
//                                 <th className="text-left py-2 font-medium text-slate-700">Change Fee</th>
//                               </tr>
//                             </thead>
//                             <tbody>
//                               {pricingInfoList
//                                 .slice()
//                                 .sort((a, b) => {
//                                   const order = { ADT: 1, CNN: 2, INF: 3 }
//                                   const codeA = Array.isArray(a["air:PassengerType"])
//                                     ? a["air:PassengerType"][0]?.Code
//                                     : a["air:PassengerType"]?.Code
//                                   const codeB = Array.isArray(b["air:PassengerType"])
//                                     ? b["air:PassengerType"][0]?.Code
//                                     : b["air:PassengerType"]?.Code
//                                   return (order[codeA] || 4) - (order[codeB] || 4)
//                                 })
//                                 .map((pricing, idx) => {
//                                   const passengerType = Array.isArray(pricing["air:PassengerType"])
//                                     ? pricing["air:PassengerType"]
//                                     : [pricing["air:PassengerType"]].filter(Boolean)

//                                   return (
//                                     <tr key={idx} className="border-b border-slate-100 hover:bg-white">
//                                       <td className="py-2 text-slate-900">
//                                         {(() => {
//                                           const code = passengerType[0]?.Code || "ADT"
//                                           const count = passengerType.length
//                                           if (code === "ADT") return count > 1 ? "Adults" : "Adult"
//                                           if (code === "CNN") return count > 1 ? "Children" : "Child"
//                                           if (code === "INF") return count > 1 ? "Infants" : "Infant"
//                                           return code
//                                         })()}
//                                       </td>
//                                       <td className="py-2 text-slate-600">{passengerType.length}</td>
//                                       <td className="py-2 text-slate-600">
//                                         ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//                                       </td>
//                                       <td className="py-2 text-slate-600">
//                                         ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                                       </td>
//                                       <td className="py-2 font-medium text-slate-900">
//                                         ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                                       </td>
//                                       <td className="py-2 text-red-600">
//                                         ₹
//                                         {(
//                                           stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
//                                           stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
//                                           0
//                                         ).toLocaleString()}
//                                       </td>
//                                       <td className="py-2 text-amber-600">
//                                         ₹
//                                         {(
//                                           stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Amount"]) ||
//                                           stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Percentage"]) ||
//                                           0
//                                         ).toLocaleString()}
//                                       </td>
//                                     </tr>
//                                   )
//                                 })}
//                             </tbody>
//                           </table>
//                         </div>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )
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

// export default FlightCardListCombined
  // {/* Right side - Price and actions */}
  //           {/* <div className="flex items-center space-x-4">
  //             {/* Price display 
  //             <div className="text-right">
  //               <div className="text-2xl font-bold text-slate-900">₹{totalPrice.toLocaleString()}</div>
  //               <div className="text-xs text-slate-500">Total for all passengers</div>
  //             </div>

  //             {/* Action buttons 
  //             <div className="flex items-center space-x-3">
  //               {/* Clear selection */}
  //               <button
  //                 onClick={() => {
  //                   setSelectedOptions({})
  //                   onSelect(null)
  //                   toast.success("Selection cleared!")
  //                 }}
  //                 className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
  //                 title="Clear selection"
  //               >
  //                 <X className="w-4 h-4" />
  //               </button>

  //               {/* Load pricing button */}
  //               {/* {!isPricingLoaded && ( */}
  //                 <button
  //                   onClick={handleProceed}
  //                   disabled={proceedClicked || loadingPricing || globalLoading}
  //                   className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center space-x-2 ${
  //                     proceedClicked || loadingPricing || globalLoading
  //                       ? "bg-slate-100 text-slate-400 cursor-not-allowed"
  //                       : "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
  //                   }`}
  //                 >
  //                   {proceedClicked || loadingPricing || globalLoading ? (
  //                     <>
  //                       <Loader2 className="w-4 h-4 animate-spin" />
  //                       <span>Loading Pricing...</span>
  //                     </>
  //                   ) : (
  //                     <>
  //                       <CreditCard className="w-4 h-4" />
  //                       <span>View Pricing Options</span>
  //                     </>
  //                   )}
  //                 </button>
  //               {/* )} */}

  //               {/* Continue to booking button */}
  //               {isPricingLoaded && selectedFare && (
  //                 <button
  //                   onClick={() => gotoanotherpage(selectedFare)}
  //                   className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg text-sm font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
  //                 >
  //                   <span>Continue to Booking</span>
  //                   <ArrowRight className="w-4 h-4" />
  //                 </button>
  //               )}
  //             </div>
  //           </div> */}

// "use client";

// import { useState, useEffect } from "react";
// import toast from "react-hot-toast";
// import FareSidebar from "./FareSidebar";
// import { useNavigate } from "react-router-dom";
// import { flightsPricing } from "../../api/api";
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

// const FlightCardListCombined = ({
//   flightsData,
//   searchParams,
//   onSelect,
//   tripType,
//   onPreviewPricing,
//   originAirport,
//   destinationAirport,
//   isInternationalTrip,
// }) => {
//   const navigate = useNavigate();
//   const [currentPage, setCurrentPage] = useState(1);
//   const [bookingClass, setBookingClass] = useState("Economy");
//   const [proceedClicked, setProceedClicked] = useState(false);
//   const [expandedOptions, setExpandedOptions] = useState({});
//   const [selectedFare, setSelectedFare] = useState(null);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [selectedOptions, setSelectedOptions] = useState({});
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false);
//   const [pricingSolution, setPricingSolution] = useState({});
//   const [reservationFlight, setReservationFlight] = useState([]);
//   const [totalPassengers, setTotalPassengers] = useState();
//   const [detailsOpenStates, setDetailsOpenStates] = useState({});
//   const [showPricingDetails, setShowPricingDetails] = useState(false);

//   const itemsPerPage = 10;

//   useEffect(() => {
//     if (searchParams?.bookingClass) {
//       setBookingClass(searchParams.bookingClass);
//     }
//   }, [searchParams?.bookingClass]);

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0;
//     const price = typeof priceString === "string" ? priceString : String(priceString);
//     return Number.parseFloat(price.replace(/[^\d.]/g, ""));
//   };

//   const extractFlightSegments = (flightOption) => {
//     if (!flightOption?.air?.FlightOptionsList?.air?.FlightOption) {
//       return [];
//     }
//     const flightOptions = Array.isArray(flightOption.air.FlightOptionsList.air.FlightOption)
//       ? flightOption.air.FlightOptionsList.air.FlightOption
//       : [flightOption.air.FlightOptionsList.air.FlightOption];
    
//     const segments = [];
//     flightOptions.forEach((option) => {
//       if (option.air?.BookingInfo) {
//         const bookingInfos = Array.isArray(option.air.BookingInfo)
//           ? option.air.BookingInfo
//           : [option.air.BookingInfo];
//         bookingInfos.forEach((booking) => {
//           if (booking.segmentDetails) {
//             segments.push(booking.segmentDetails);
//           }
//         });
//       }
//     });
//     return segments;
//   };

//   const processFlightData = (flight) => {
//     const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//       ? flight["air:AirPricingInfo"]
//       : [flight["air:AirPricingInfo"]].filter(Boolean);
    
//     let totalPrice = 0;

//     pricingInfoList.forEach((pricing) => {
//       const passengerType = pricing["air:PassengerType"]?.Code || "ADT";
//       const total = stripCurrency(pricing.TotalPrice) || 0;
//       totalPrice += total;
//     });

//     const segments = extractFlightSegments(flight);
//     return {
//       ...flight,
//       id: flight.Key || `flight-${Math.random().toString(36).substr(2, 9)}`,
//       segments,
//       pricePoint: {
//         TotalPrice: totalPrice.toString(),
//       },
//     };
//   };
  
//   // console.log(flightsData)

//   const processedFlights = flightsData?.map(processFlightData) || [];
//   const paginatedFlights = processedFlights; // Removed pagination, showing all flights

//   const handleSelectFlight = (flight, optionIndex, optIndex) => {
//     const flightId = flight.id;
//     const newSelectedOptions = { ...selectedOptions };

//     if (newSelectedOptions[flightId]?.[optionIndex]?.optIndex === optIndex) {
//       delete newSelectedOptions[flightId][optionIndex];
//       if (Object.keys(newSelectedOptions[flightId]).length === 0) {
//         delete newSelectedOptions[flightId];
//       }
//       setSelectedOptions(newSelectedOptions);
//       onSelect(null);
//       toast.success("Flight option deselected!");
//     } else {
//       newSelectedOptions[flightId] = {
//         ...newSelectedOptions[flightId],
//         [optionIndex]: { optIndex },
//       };
//       setSelectedOptions(newSelectedOptions);
//       onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] });
//       toast.success("Flight option selected successfully!");
//     }
//   };

//   // const handleSelectFare = (selection) => {
//   //   setSelectedFare(selection);
//   //   if (onFareSelection) {
//   //     onFareSelection(selection);
//   //   }
//   // };

//   const handleSelectFare = (selection) => {
//     console.log(selection)
//     setSelectedFare(selection)
//     gotoanotherpage(selection)
//     setIsSidebarOpen(false)   
//     toast.success("Fare selected! You can now continue to booking.")
//     // Call the parent's fare selection handler
//     // if (onFareSelection) {
//     //   onFareSelection(selection)
//     // }
//   }
  
//   const handleCloseFareSidebar = () => {
//     setSelectedOptions({})
//     setIsSidebarOpen(false)
//   }  

//   const gotoanotherpage = (selectedFare) => {
//     const adults = totalPassengers?.adults || 1;
//     const children = totalPassengers?.children || 0;
//     const infants = totalPassengers?.infants || 0;

//     const selectedFlightId = Object.keys(selectedOptions)[0];
//     const selectedFlight = processedFlights.find(flight => flight.id === selectedFlightId);
//     const data = {
//       selectedPricingSolutions: selectedFare,
//       adults,
//       children,
//       infants,
//       tripType,
//       originAirport,
//       destinationAirport,
//       isInternational: isInternationalTrip,
//       airItinerary: selectedFare.selectedPricingSolutions[0]?.airItinerary?.['air:AirSegment'] || null,
//       traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
//       searchParams:searchParams
//     };
//     navigate("/travelerDetails", { state: { data } });
//   };

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString("en-US", {
//       weekday: "short",
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     });
//   };

//   const calculateDuration = (departureTime, arrivalTime) => {
//     const departure = new Date(departureTime);
//     const arrival = new Date(arrivalTime);
//     const durationMs = arrival - departure;
//     const hours = Math.floor(durationMs / (1000 * 60 * 60));
//     const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
//     return `${hours}h ${minutes}m`;
//   };

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`;
//   };

//   const getColorScheme = (bookingClass) => {
//     switch (bookingClass) {
//       case "Economy":
//         return {
//           primary: "blue",
//           accentColor: "text-blue-700",
//           accentBg: "bg-blue-600",
//           accentBorder: "border-blue-200",
//           accentHover: "hover:bg-blue-500",
//           accentGradient: "from-blue-500 to-blue-700",
//           baseStyle: "bg-white rounded-xl shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300",
//           headerStyle: "bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200",
//         };
//       case "First":
//         return {
//           primary: "orange",
//           accentColor: "text-orange-700",
//           accentBg: "bg-orange-600",
//           accentBorder: "border-orange-200",
//           accentHover: "hover:bg-orange-500",
//           accentGradient: "from-orange-500 to-orange-700",
//           baseStyle: "bg-white rounded-xl shadow-lg border border-orange-100 hover:shadow-xl transition-all duration-300",
//           headerStyle: "bg-gradient-to-r from-orange-50 to-orange-100 border-b border-orange-200",
//         };
//       default:
//         return {
//           primary: "amber",
//           accentColor: "text-amber-700",
//           accentBg: "bg-amber-600",
//           accentBorder: "border-amber-200",
//           accentHover: "hover:bg-amber-500",
//           accentGradient: "from-amber-500 to-amber-700",
//           baseStyle: "bg-white rounded-xl shadow-lg border border-amber-100 hover:shadow-xl transition-all duration-300",
//           headerStyle: "bg-gradient-to-r from-amber-50 to-amber-100 border-b border-amber-200",
//         };
//     }
//   };

//   function formatTravelTimes(minutes) {
//     const hrs = Math.floor(minutes / 60);
//     const mins = minutes % 60;
//     return `${hrs}h ${mins}m`;
//   }

//   function getTimeAndDateParts(isoString) {
//     const [datePart, timePartWithOffset] = isoString.split("T");
//     const [year, month, day] = datePart.split("-");
//     const [hour, minute] = timePartWithOffset.split(":");

//     const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
//     const formattedMonth = monthNames[parseInt(month) - 1];

//     return {
//       time: `${hour}:${minute}`,
//       date: `${day} ${formattedMonth} ${year}`,
//     };
//   }

//   const renderFlightCard = (flight, legIndex, flightOption) => {
//     if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !flightOption) {
//       return null;
//     }

//     const flightId = flight.id;
//     const isSelected = !!selectedOptions[flightId]?.[legIndex];
//     const colorScheme = getColorScheme(bookingClass);
//     const { primary, accentColor, accentBg, accentBorder, accentHover, accentGradient, headerStyle } = colorScheme;

//     const renderFlightOption = (airOption, optIndex) => {
//       const optionKey = `${flightId}-option-${optIndex}`;
//       const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex;
//       const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected;
//       const bookingInfo = Array.isArray(airOption?.["air:BookingInfo"])
//         ? airOption["air:BookingInfo"]
//         : [airOption?.["air:BookingInfo"]].filter(Boolean);
//       const stops = bookingInfo.length - 1;
//       const stopCities = bookingInfo.slice(0, -1).map((booking) => booking.segmentDetails.Destination);

//       const handleToggleDetails = () => {
//         setDetailsOpenStates((prev) => ({
//           ...prev,
//           [optionKey]: !prev[optionKey],
//         }));
//       };

//       return (
//         <div
//           key={optionKey}
//           className={`p-2 mb-4 rounded-xl border ${accentBorder} shadow-md ${
//             isOptSelected ? `ring-2 ring-${primary}-500` : ""
//           } cursor-pointer transition-all duration-200 hover:shadow-lg`}
//           onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
//           role="button"
//           tabIndex={0}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" || e.key === " ") {
//               handleSelectFlight(flight, legIndex, optIndex);
//             }
//           }}
//         >
//           <div className="flex flex-col space-y-4">
          
//             {/* Flight Path Visualization */}                 
//             <div className={`flex items-center justify-between ${headerStyle} p-3 rounded-lg `}>
//               <div className="flex flex-col items-center">
//                 <div>
//                     <Plane className={`h-6 w-6 ${accentColor} rotate-[-45deg]`} />
//                     <p className="text-md font-medium">{bookingInfo[0].segmentDetails.Origin}</p>
//                 </div>
//                 <div className="flex space-x-2">
                 
//                   <p className="text-sm text-purple-700 font-semibold">
//                     {bookingInfo[0].segmentDetails.Carrier} {bookingInfo[0].segmentDetails.FlightNumber}
//                   </p>
//                    <p className="text-sm text-gray-500">
//                     {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
//                   </p>
//                 </div>
//               </div>
//               <div className="flex-1 mx-4 relative">
//                 <div className="flex items-center flex-col">                  
//                   <div className="flex items-center w-full">
//                     <div className="flex-1 border-b-2 border-dashed border-gray-300"></div>
//                     {stops > 0 && (
//                       <div className="flex flex-col items-center mx-2">
//                         {stopCities.map((city, index) => (
//                           <div key={index} className="flex items-center space-x-1">
//                             <MapPin className="h-4 w-4 text-gray-500" />
//                             <span className="text-xs text-gray-600">{city}</span>
//                           </div>
//                         ))}
//                         <div className="flex items-center bg-blue-100 text-blue-700 px-2 py-1 mt-1 rounded-md">
//                           <MapPin className="h-4 w-4 mr-1" />
//                           <span className="text-xs font-medium">{`${stops} Stop${stops > 1 ? "s" : ""}`}</span>
//                         </div>
//                       </div>
//                     )}
//                     {stops === 0 && (
//                       <div className="flex flex-col items-center mx-2">
//                         <div className="flex items-center bg-green-100 text-green-700 px-2 py-1 mt-1 rounded-md">
//                           <MapPin className="h-4 w-4 mr-1" />
//                           <span className="text-xs font-medium">Nonstop</span>
//                         </div>
//                       </div>
//                     )}
//                     <div className="flex-1 border-b-2 border-dashed border-gray-300"></div>
//                   </div>
//                   {stops > 0 && (
//                     <p className="text-xs text-center text-red-600 mt-1 flex items-center justify-center space-x-1">
//                       <Clock className="h-4 w-4" />
//                       <span>
//                         Layover: {calculateDuration(bookingInfo[0].segmentDetails.ArrivalTime, bookingInfo[1].segmentDetails.DepartureTime)}
//                       </span>
//                     </p>
//                   )}
//                 </div>
//               </div>
//               <div className="flex flex-col items-center">
//                <div>
//                  <Plane className={`h-6 w-6 ${accentColor} rotate-[135deg]`} />
//                 <p className="text-md font-medium">{bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}</p>
//                </div>
//                <div className="flex space-x-2">   
//                   <p className="text-sm text-gray-500">
//                     {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
//                   </p>
//                   <p className="text-sm text-purple-700 font-semibold">
//                     {bookingInfo[bookingInfo.length - 1].segmentDetails.Carrier} {bookingInfo[bookingInfo.length - 1].segmentDetails.FlightNumber}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Flight Details */}
//             {isDetailsOpen && (
//               <div className="space-y-4">
//                 {bookingInfo.map((booking, i) => {
//                   const segment = booking?.segmentDetails;
//                   const fare = booking?.fareInfoDetails;
//                   const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail;
//                   const originTerminal = FlightDetail?.OriginTerminal;
//                   const destinationTerminal = FlightDetail?.DestinationTerminal;
//                   const arrival = segment.ArrivalTime;
//                   const departure = segment.DepartureTime;
//                   const travelTime = FlightDetail?.TravelTime;
//                   const arrivalParts = getTimeAndDateParts(arrival);
//                   const departureParts = getTimeAndDateParts(departure);

//                   if (!segment) return null;

//                   return (
//                     <div key={i} className="border-l-2 border-gray-200 pl-4">
//                       <div className="flex items-center space-x-3 mb-2">
//                         <img
//                           src={getAirlineLogo(segment.Carrier)}
//                           alt={`${segment.Carrier} logo`}
//                           className="h-8 w-8 rounded-full"
//                         />
//                         <div>
//                           <p className={`text-sm font-medium ${accentColor}`}>
//                             {segment.Carrier} {segment.FlightNumber} • {segment.Equipment}
//                           </p>
//                           <p className="text-xs text-gray-500">{formatTravelTimes(FlightDetail?.FlightTime)}</p>
//                         </div>
//                       </div>
//                       <div className="grid grid-cols-2 gap-3">
//                         <div className={`p-3 rounded-md bg-gray-50 border ${accentBorder}`}>
//                           <p className="text-xs text-gray-500">Departure</p>
//                           <p className="text-sm font-medium">{departureParts.time}, {departureParts.date}</p>
//                           {originTerminal && <p className="text-xs text-gray-500">Terminal {originTerminal}</p>}
//                         </div>
//                         <div className={`p-3 rounded-md bg-gray-50 border ${accentBorder}`}>
//                           <p className="text-xs text-gray-500">Arrival</p>
//                           <p className="text-sm font-medium">{arrivalParts.time}, {arrivalParts.date}</p>
//                           {destinationTerminal && <p className="text-xs text-gray-500">Terminal {destinationTerminal}</p>}
//                         </div>
//                       </div>
//                       {i < bookingInfo.length - 1 && (
//                         <div className={`mt-3 p-3 rounded-md bg-orange-50 border ${accentBorder}`}>
//                           <div className="flex items-center space-x-2">
//                             <Clock className="h-4 w-4 text-orange-600" />
//                             <p className="text-sm font-semibold text-orange-600">Layover in {segment.Destination}</p>
//                           </div>
//                           <p className="text-xs text-gray-500">
//                             {calculateDuration(segment.ArrivalTime, bookingInfo[i + 1].segmentDetails.DepartureTime)}
//                           </p>
//                         </div>
//                       )}
//                       <div className="mt-3 grid grid-cols-2 gap-3">
//                         {fare?.["air:BaggageAllowance"] && (
//                           <div className={`p-3 rounded-md bg-gray-50 border ${accentBorder}`}>
//                             <p className="text-xs text-gray-500">Baggage</p>
//                             <p className="text-sm font-medium">
//                               {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces,{" "}
//                               {fare?.["air:BaggageAllowance"]?.["air:MaxWeight"]?.Value
//                                 ? `${fare["air:BaggageAllowance"]["air:MaxWeight"].Value} ${fare["air:BaggageAllowance"]["air:MaxWeight"].Unit}`
//                                 : "N/A"}
//                             </p>
//                           </div>
//                         )}
//                         <div className={`p-3 rounded-md bg-gray-50 border ${accentBorder}`}>
//                           <p className="text-xs text-gray-500">Fare Basis</p>
//                           <p className="text-sm font-medium">{fare?.FareBasis || "N/A"}</p>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </div>
//         </div>
//       );
//     };

//     return (
//       <div data-aos="fade-up">
//         {Array.isArray(flightOption["air:Option"])
//           ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx))
//           : renderFlightOption(flightOption["air:Option"], 0)}
//       </div>
//     );
//   };

//   const renderSelectedFlightSummary = () => {
//     const selectedFlightId = Object.keys(selectedOptions)[0];
//     if (!selectedFlightId) return null;

//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId);
//     if (!selectedFlight) return null;

//     const colorScheme = getColorScheme(bookingClass);
//     const { baseStyle, headerStyle, accentColor, accentBg, accentBorder, accentGradient } = colorScheme;

//     const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//       ? selectedFlight["air:AirPricingInfo"]
//       : [selectedFlight["air:AirPricingInfo"]].filter(Boolean);
//     const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//       ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//       : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean);

//     return (
//       <div className={`mt-8 ${baseStyle} p-6`} data-aos="fade-up">
//         <h2 className={`text-xl font-bold ${accentColor} mb-4`}>Selected Flight Summary</h2>
//         {flightOptions.map((option, optionIndex) => {
//           const selectedOptIndex = selectedOptions[selectedFlightId]?.[optionIndex]?.optIndex;
//           if (selectedOptIndex === undefined) return null;

//           const airOption = Array.isArray(option?.["air:Option"])
//             ? option["air:Option"]
//             : [option?.["air:Option"]].filter(Boolean);
//           const selectedOpt = airOption[selectedOptIndex];
//           if (!selectedOpt) return null;

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean);

//           return (
//             <div key={`summary-option-${optionIndex}`} className={`mb-4 p-4 ${headerStyle} rounded-lg`}>
//               <p className={`text-lg font-semibold ${accentColor}`}>
//                 {option.Origin} → {option.Destination}
//               </p>
//               {bookingInfo.map((booking, i) => {
//                 const segment = booking?.segmentDetails;
//                 const fare = booking?.fareInfoDetails;
//                 if (!segment) return null;

//                 return (
//                   <div key={i} className="mt-2">
//                     <p className="text-sm font-medium">
//                       {segment.Origin} → {segment.Destination}
//                     </p>
//                     <p className={`text-xs ${accentColor}`}>
//                       {segment.Carrier} {segment.FlightNumber} • {calculateDuration(segment.DepartureTime, segment.ArrivalTime)}
//                     </p>
//                     <p className={`text-xs ${accentColor}`}>Fare Basis: {fare?.FareBasis || "N/A"}</p>
//                     {fare?.air?.BaggageAllowance && (
//                       <p className={`text-xs ${accentColor}`}>
//                         Baggage: {fare.air.BaggageAllowance["air:NumberOfPieces"] || "N/A"} pieces,{" "}
//                         {fare.air.BaggageAllowance["air:MaxWeight"]?.Value
//                           ? `${fare.air.BaggageAllowance["air:MaxWeight"].Value} ${fare.air.BaggageAllowance["air:MaxWeight"].Unit}`
//                           : "N/A"}
//                       </p>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           );
//         })}
//         <div className="mt-4">
//           <p className={`text-sm font-semibold ${accentColor}`}>Passenger Pricing</p>
//           {pricingInfoList.map((pricing, idx) => (
//             <div key={idx} className={`mt-2 p-2 rounded-md border ${accentBorder}`}>
//               <p className="text-sm">Passenger: {pricing["air:PassengerType"]?.Code || "ADT"}</p>
//               <p className={`text-xs ${accentColor}`}>
//                 Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//               </p>
//               <p className={`text-xs ${accentColor}`}>
//                 Taxes: ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//               </p>
//               <p className={`text-xs ${accentColor}`}>
//                 Total: ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//               </p>
//             </div>
//           ))}
//         </div>
//         <div className="mt-6 flex justify-end space-x-4">
//           {!isPricingLoaded && (
//             <button
//               onClick={handleProceed}
//               disabled={proceedClicked}
//               className={`px-6 py-3 ${proceedClicked ? "bg-gray-400" : accentBg} text-white rounded-full flex items-center space-x-2`}
//             >
//               {proceedClicked ? (
//                 <>
//                   <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                   <span>Loading Pricing...</span>
//                 </>
//               ) : (
//                 <span>Load Pricing Options</span>
//               )}
//             </button>
//           )}
//           {isPricingLoaded && selectedFare && (
//             <button
//               onClick={gotoanotherpage}
//               className={`px-6 py-3 bg-gradient-to-r ${accentGradient} text-white rounded-full flex items-center space-x-2`}
//             >
//               <span>Continue to Booking</span>
//               <ArrowRight className="h-4 w-4" />
//             </button>
//           )}
//         </div>
//       </div>
//     );
//   };

//   useEffect(() => {
//     console.log("selectedOptions updated:", selectedOptions);
//   }, [selectedOptions]);

//   const handleProceed = async () => {

//     console.log(selectedOptions)
//     const selectedFlightIds = Object.keys(selectedOptions);
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!");
//       return;
//     }

//     setProceedClicked(true);
//     const reservationFlight = [];
//     const finalPricingSolution = [];
//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     };
//     setTotalPassengers(totalPassengers);

//     try {
//       for (const flightId of selectedFlightIds) {
//         const selectedFlight = processedFlights.find((flight) => flight.id === flightId);
//         if (!selectedFlight) continue;

//         const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//           ? selectedFlight["air:AirPricingInfo"]
//           : [selectedFlight["air:AirPricingInfo"]].filter(Boolean);
//         const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//           : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean);
//         const selectedFlightOptions = selectedOptions[flightId];
//         const selectedSegments = [];

//         for (const optionIndex in selectedFlightOptions) {
//           const optIndex = selectedFlightOptions[optionIndex].optIndex;
//           const flightOption = flightOptions[optionIndex];
//           if (!flightOption) continue;

//           const airOption = Array.isArray(flightOption?.["air:Option"])
//             ? flightOption["air:Option"]
//             : [flightOption?.["air:Option"]].filter(Boolean);
//           const selectedOpt = airOption[optIndex];
//           if (!selectedOpt) continue;

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean);

//           bookingInfo.forEach((booking) => {
//             if (booking.segmentDetails) {
//               selectedSegments.push(booking.segmentDetails);
//               reservationFlight.push(booking.segmentDetails);
//             }
//           });
//         }

//         const flightData = {
//           flights: selectedSegments,
//           cabinClass: searchParams.bookingClass || "Economy",
//           adults: searchParams.adults || 1,
//           children: searchParams.children || 0,
//           infants: searchParams.infants || 0,
//           traceId: searchParams.traceId || "",
//         };

//         const response = await flightsPricing(flightData);
//         finalPricingSolution.push(response.data);
//       }

//       setPricingSolution(finalPricingSolution);
//       setReservationFlight(reservationFlight);
//       setIsPricingLoaded(true);
//       setIsSidebarOpen(true);
//       toast.success("Pricing loaded successfully! Please select your preferred fare.");
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error);
//       toast.error("Error processing flight selection. Please try again.");
//     } finally {
//       setProceedClicked(false);
//     }
//   };

//   const handlePreviewPricing = async (updatedSelectedOptions = selectedOptions) => {
//     console.log("handleProceed - Input selectedOptions:", updatedSelectedOptions);
//     console.log("handleProceed - Current state selectedOptions:", selectedOptions);

//     const selectedFlightIds = Object.keys(updatedSelectedOptions);
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!");
//       return;
//     }

//     setProceedClicked(true);
//     const reservationFlight = [];
//     const finalPricingSolution = [];
//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     };
//     setTotalPassengers(totalPassengers);

//     try {
//       for (const flightId of selectedFlightIds) {
//         const selectedFlight = processedFlights.find((flight) => flight.id === flightId);
//         if (!selectedFlight) continue;

//         const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//           ? selectedFlight["air:AirPricingInfo"]
//           : [selectedFlight["air:AirPricingInfo"]].filter(Boolean);
//         const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//           : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean);
//         const selectedFlightOptions = updatedSelectedOptions[flightId];
//         const selectedSegments = [];

//         for (const optionIndex in selectedFlightOptions) {
//           const optIndex = selectedFlightOptions[optionIndex].optIndex;
//           const flightOption = flightOptions[optionIndex];
//           if (!flightOption) continue;

//           const airOption = Array.isArray(flightOption?.["air:Option"])
//             ? flightOption["air:Option"]
//             : [flightOption?.["air:Option"]].filter(Boolean);
//           const selectedOpt = airOption[optIndex];
//           if (!selectedOpt) continue;

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean);

//           bookingInfo.forEach((booking) => {
//             if (booking.segmentDetails) {
//               selectedSegments.push(booking.segmentDetails);
//               reservationFlight.push(booking.segmentDetails);
//             }
//           });
//         }

//         const flightData = {
//           flights: selectedSegments,
//           cabinClass: searchParams.bookingClass || "Economy",
//           adults: searchParams.adults || 1,
//           children: searchParams.children || 0,
//           infants: searchParams.infants || 0,
//           traceId: searchParams.traceId || "",
//         };

//         console.log("Sending flightData to flightsPricing:", flightData);
//         const response = await flightsPricing(flightData);
//         finalPricingSolution.push(response.data);
//       }

//       setPricingSolution(finalPricingSolution);
//       setReservationFlight(reservationFlight);
//       setIsPricingLoaded(true);
//       setIsSidebarOpen(true);
//       toast.success("Pricing loaded successfully! Please select your preferred fare.");
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error);
//       toast.error("Error processing flight selection. Please try again.");
//     } finally {
//       setProceedClicked(false);
//     }
//   };

//   if (!flightsData || flightsData.length === 0) {
//     return (
//       <div className="text-center text-gray-600 py-8">
//         <p className="text-lg">No flights available for your search.</p>
//         <p className="text-sm mt-2">Try adjusting your search criteria.</p>
//       </div>
//     );
//   }

//   return (
//     <div className="w-full max-w-7xl mx-auto px-4 py-6">
//       <h2 className="text-2xl font-bold text-gray-800 mb-6" data-aos="fade-up">
//         Available Flights ({processedFlights.length} found)
//       </h2>
//       {paginatedFlights.map((flight, index) => {
//         const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
//           ? flight["air:AirPricingInfo"]
//           : [flight["air:AirPricingInfo"]].filter(Boolean);
//         const firstPricingInfo = pricingInfoArray[0];
//         const flightOptions = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]
//           : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean);

//         const colorScheme = getColorScheme(bookingClass);
//         const { baseStyle, headerStyle, accentBg, accentColor, accentBorder, accentHover, accentGradient } = colorScheme;

//         const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//           ? flight["air:AirPricingInfo"]
//           : [flight["air:AirPricingInfo"]].filter(Boolean);
//         const isRefundable = pricingInfoList[0]?.Refundable;

//         return (
//           <div
//             key={flight.id}
//             className={`mb-6 p-4 ${baseStyle} rounded-2xl border ${accentBorder} relative overflow-hidden`}
//             data-aos="fade-up"
//           >
//             {/* Header with Common Flight Info */}
//             <div className={`p-4 ${headerStyle} rounded-t-xl flex justify-between items-center`}>
//               <div className="flex items-center space-x-4">
//                 <Plane className={`h-6 w-6 ${accentColor}`} />
//                 <div>
//                   <p className={`text-lg font-bold ${accentColor}`}>
//                     {tripType === "round-trip" ? (
//                       `${flightOptions[0].Origin} → ${flightOptions[0].Destination} → ${flightOptions[0].Origin}`
//                     ) : (
//                       flightOptions.map((opt, index) => (
//                         <span key={index}>
//                           {opt.Origin} → {opt.Destination}
//                           {index !== flightOptions.length - 1 && " , "}
//                         </span>
//                       ))
//                     )}
//                   </p>
//                   <p className="text-sm text-gray-500">
//                     {tripType === "round-trip" ? "Round Trip" : "Multi-City"} • {bookingClass}
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center space-x-4">
//                 <span className={`px-3 py-2 rounded-full ${accentBg} text-white text-sm font-semibold shadow-md ${accentHover}`}>
//                   ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
//                 </span>
//                 <span
//                   className={`px-3 py-2 rounded-full ${
//                     isRefundable ? "bg-green-500 hover:bg-green-400" : "bg-red-500 hover:bg-red-400"
//                   } text-white text-sm font-semibold shadow-md `}
//                 >
//                   {isRefundable ? "Refundable" : "Non-Refundable"}
//                 </span>
//               </div>
//             </div>
    
//             {/* Flight Options Grid */}     
//             <div
//               className={`grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(flightOptions.length, 3)} mt-4`}
//             >
//               {flightOptions.map((option, legIndex) => (
//                 <div
//                   key={`${flight.id}-leg-${legIndex}`}
//                   className="flex-1 min-w-[260px]"
//                 >
//                   <div className={`p-2 rounded-t-xl flex items-center gap-2 bg-gray-50 ${accentBorder}`}>
//                     <Plane className={`ml-3 h-4 w-5 ${accentColor}`} />
//                     <p className={`text-md font-semibold ${accentColor}`}>
//                       {option.Origin} → {option.Destination}
//                     </p>
//                   </div>
//                   {renderFlightCard(flight, legIndex, option)}
//                 </div>
//               ))}
//             </div>

//             {/* View Pricing Button */}
//             <div className="flex justify-end space-x-2">
//               <button
//                 onClick={() => setShowPricingDetails(!showPricingDetails)}
//                 className={`px-6 py-2 rounded-lg ${accentBg} text-white font-semibold text-sm ${accentHover} hover:shadow-md transition-all duration-200`}
//               >
//                 {showPricingDetails ? "Hide Passenger Details" : "Show Passenger Details"}
//               </button>

//               {/* <button
//                 onClick={() => {
//                   const flightId = flight.id;

//                   console.log(flightId)
//                   if (!Object.keys(selectedOptions).includes(flightId)) {

//                     console.log(selectedOptions)
//                     const newSelectedOptions = { ...selectedOptions };

//                     console.log(newSelectedOptions)
//                     // newSelectedOptions[flightId] = {};
//                     flightOptions.forEach((_, optionIndex) => {
//                       newSelectedOptions[flightId][optionIndex] = { optIndex: 0 };
//                     });
//                     setSelectedOptions(newSelectedOptions);
//                     onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] });
//                   }
//                   handleProceed();
//                 }}
//                 className={`px-6 py-2 rounded-lg ${accentBg} text-white font-semibold text-sm ${accentHover} hover:shadow-md transition-all duration-200`}
//               >
//                 View Pricing Details
//               </button> */}

//               {/* <button
//                 onClick={() => {
//                   const flightId = flight.id;

//                   if (!Object.keys(selectedOptions).includes(flightId)) {
//                     const newSelectedOptions = { ...selectedOptions };
                    
//                     // Initialize the flightId object if it doesn't exist
//                     newSelectedOptions[flightId] = {};
                    
//                     // Select the first option (optIndex: 0) for each flight option
//                     flightOptions.forEach((_, optionIndex) => {

//                       console.log(optionIndex)
//                       console.log(flightId)
//                       newSelectedOptions[flightId][optionIndex] = { optIndex: 0 };
//                     });

//                     console.log(newSelectedOptions)

//                     // Update the selectedOptions state
//                     setSelectedOptions(newSelectedOptions);
                    
//                     // Call onSelect with the updated flight data
//                     onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] });

//                     // Debug the state update in the next render cycle
//                     setTimeout(() => {
//                       console.log("After setSelectedOptions:", selectedOptions);
//                     }, 0);
                    
//                     // Call handleProceed to fetch pricing
//                     handleProceed();
//                   } else {
//                     // If a flight is already selected, just call handleProceed
//                     handleProceed();
//                   }
//                 }}
//                 className={`px-6 py-2 rounded-lg ${accentBg} text-white font-semibold text-sm ${accentHover} hover:shadow-md transition-all duration-200`}
//               >
//                 View Pricing Details
//               </button> */}

//               <button
//                 onClick={() => {
//                   const flightId = flight.id;

//                   console.log("Current selectedOptions before update:", selectedOptions);

//                   if (!Object.keys(selectedOptions).includes(flightId)) {
//                     // Create a deep copy of selectedOptions
//                     const newSelectedOptions = JSON.parse(JSON.stringify(selectedOptions));

//                     // Initialize the flightId object
//                     newSelectedOptions[flightId] = {};

//                     // Select the first option for each flight option
//                     flightOptions.forEach((_, optionIndex) => {
//                       newSelectedOptions[flightId][optionIndex] = { optIndex: 0 };
//                     });

//                     console.log("newSelectedOptions to be set:", newSelectedOptions);

//                     // Update the selectedOptions state
//                     setSelectedOptions(newSelectedOptions);

//                     // Call onSelect with the updated flight data
//                     onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] });

//                     // Debug state in the next render cycle
//                     setTimeout(() => {
//                       console.log("After setSelectedOptions:", selectedOptions);
//                     }, 0);

//                     // Call handleProceed with the updated options
//                     handlePreviewPricing(newSelectedOptions);
//                   } else {
//                     handleProceed();
//                   }
//                 }}
//                 className={`px-6 py-2 rounded-lg ${accentBg} text-white font-semibold text-sm ${accentHover} hover:shadow-md transition-all duration-200`}
//               >
//                 View Pricing Details
//               </button>
//             </div>
//             {/* Passenger Pricing Details in Tabs */}
//             {showPricingDetails && (
//               <div className={`mt-4 p-4 rounded-lg ${accentBorder} bg-white`}>
//                 <div className="overflow-x-auto">
//                   <table className="w-full text-sm border-collapse">
//                     <thead>
//                       <tr className={`${headerStyle} border-b ${accentBorder}`}>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Passenger</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>No. of Passengers</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Base</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Taxes</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Total</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Cancellation Charges</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Cancellation Applies</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Changes Charges</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Changes Applies</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor} border-r`}>Urbane Cancellation</th>
//                         <th className={`p-2 text-left font-semibold ${accentColor}`}>Urbane Changes</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {pricingInfoList
//                         .slice()
//                         .sort((a, b) => {
//                           const order = { ADT: 1, CNN: 2, INF: 3 };
//                           const codeA = Array.isArray(a["air:PassengerType"])
//                             ? a["air:PassengerType"][0]?.Code
//                             : a["air:PassengerType"]?.Code;
//                           const codeB = Array.isArray(b["air:PassengerType"])
//                             ? b["air:PassengerType"][0]?.Code
//                             : b["air:PassengerType"]?.Code;
//                           return (order[codeA] || 4) - (order[codeB] || 4);
//                         })
//                         .map((pricing, idx) => {
//                           const passengerType = Array.isArray(pricing["air:PassengerType"])
//                             ? pricing["air:PassengerType"]
//                             : [pricing["air:PassengerType"]].filter(Boolean);

//                           return (
//                             <tr
//                               key={idx}
//                               className={`border-b ${accentBorder} hover:bg-gray-50 transition-all duration-200`}
//                             >
//                               <td className="p-1 border-r">
//                                 {(() => {
//                                   const code = passengerType[0]?.Code || "ADT";
//                                   const count = passengerType.length;
//                                   if (code === "ADT") return count > 1 ? "Adults" : "Adult";
//                                   if (code === "CNN") return count > 1 ? "Children" : "Child";
//                                   if (code === "INF") return count > 1 ? "Infants" : "Infant";
//                                   return code;
//                                 })()}
//                               </td>
//                               <td className="p-1 border-r">{passengerType.length}</td>
//                               <td className="p-1 border-r">₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}</td>
//                               <td className="p-1 border-r">₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}</td>
//                               <td className="p-1 font-semibold border-r">₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}</td>
//                               <td className="p-1 border-r">
//                                 ₹{(stripCurrency(pricing?.['air:CancelPenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:CancelPenalty']?.['air:Percentage']) || 0).toLocaleString()}
//                               </td>
//                               <td className="p-1 border-r">{pricing?.['air:CancelPenalty']?.['PenaltyApplies'] || '-'}</td>
//                               <td className="p-1 border-r">
//                                 ₹{(stripCurrency(pricing?.['air:ChangePenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:ChangePenalty']?.['air:Percentage']) || 0).toLocaleString()}
//                               </td>
//                               <td className="p-1 border-r">{pricing?.['air:ChangePenalty']?.['PenaltyApplies'] || '-'}</td>
//                               <td className="p-1 border-r">
//                                 {(() => {
//                                   const cancelAmount = Number(stripCurrency(pricing?.['air:CancelPenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:CancelPenalty']?.['air:Percentage']) || 0);
//                                   const fivePercent = cancelAmount * 0.05;
//                                   return `₹${fivePercent.toLocaleString()}`;
//                                 })()}
//                               </td>
//                               <td className="p-1">
//                                 {(() => {
//                                   const changeAmount = Number(stripCurrency(pricing?.['air:ChangePenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:ChangePenalty']?.['air:Percentage']) || 0);
//                                   const fivePercent = changeAmount * 0.05;
//                                   return `₹${fivePercent.toLocaleString()}`;
//                                 })()}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}
//           </div>
//         );
//       })}
//       {renderSelectedFlightSummary()}
//       {isSidebarOpen && (
//         <FareSidebar
//           isOpen={isSidebarOpen}
//           onClose={handleCloseFareSidebar}
//           segmentDetails={Object.keys(selectedOptions)[0] ? processedFlights.find((flight) => flight.id === Object.keys(selectedOptions)[0]) : null}
//           onSelectFare={handleSelectFare}
//           onBookNow={() => setIsSidebarOpen(true)}
//           pricingSolution={pricingSolution}
//           isMultiCity={tripType === "multiCity"}
//           isInternational={isInternationalTrip}
//           tripType={tripType}
//         />
//       )}
//     </div>
//   );
// };

// export default FlightCardListCombined;
// "use client";

// import { useState, useEffect } from "react";
// import toast from "react-hot-toast";
// import FareSidebar from "./FareSidebar";
// import { useNavigate } from "react-router-dom";
// import { flightsPricing } from "../../api/api";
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
// import { DateTime } from "luxon";
// import convertTimeToAirportTimezone from "../../services/timezone"

// const FlightCardListCombined = ({
//   flightsData,
//   searchParams,
//   onSelect,
//   tripType,
//   onPreviewPricing,
//   onFareSelection,
//   originAirport,
//   destinationAirport,
//   isInternationalTrip,
// }) => {

//   const navigate = useNavigate();
//   const [currentPage, setCurrentPage] = useState(1);
//   const [bookingClass, setBookingClass] = useState("Economy");
//   const [proceedClicked, setProceedClicked] = useState(false);
//   const [expandedOptions, setExpandedOptions] = useState({});
//   const [selectedFare, setSelectedFare] = useState(null);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [selectedOptions, setSelectedOptions] = useState({});
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false);
//   const [pricingSolution, setPricingSolution] = useState({});
//   const [reservationFlight, setReservationFlight] = useState([]);
//   const [totalPassengers, setTotalPassengers] = useState();
//   const [detailsOpenStates, setDetailsOpenStates] = useState({}); // Track isDetailsOpen for each option

//   const itemsPerPage = 10;

//   useEffect(() => {
//     if (searchParams?.bookingClass) {
//       setBookingClass(searchParams.bookingClass);
//     }
//   }, [searchParams?.bookingClass]);

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0;
//     const price = typeof priceString === "string" ? priceString : String(priceString);
//     return Number.parseFloat(price.replace(/[^\d.]/g, ""));
//   };

//   const extractFlightSegments = (flightOption) => {
//     if (!flightOption?.air?.FlightOptionsList?.air?.FlightOption) {
//       return [];
//     }
//     const flightOptions = Array.isArray(flightOption.air.FlightOptionsList.air.FlightOption)
//       ? flightOption.air.FlightOptionsList.air.FlightOption
//       : [flightOption.air.FlightOptionsList.air.FlightOption];
    
//     const segments = [];
//     flightOptions.forEach((option) => {
//       if (option.air?.BookingInfo) {
//         const bookingInfos = Array.isArray(option.air.BookingInfo)
//           ? option.air.BookingInfo
//           : [option.air.BookingInfo];
//         bookingInfos.forEach((booking) => {
//           if (booking.segmentDetails) {
//             segments.push(booking.segmentDetails);
//           }
//         });
//       }
//     });
//     return segments;
//   };

//   const processFlightData = (flight) => {
//     const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//       ? flight["air:AirPricingInfo"]
//       : [flight["air:AirPricingInfo"]].filter(Boolean);
    
//     const pricingBreakdown = {};
//     let totalPrice = 0;

//     pricingInfoList.forEach((pricing) => {
//       const passengerType = pricing["air:PassengerType"]?.Code || "ADT";
//       const total = stripCurrency(pricing.TotalPrice) || 0;
//       pricingBreakdown[passengerType] = {
//         BasePrice: stripCurrency(pricing.BasePrice) || 0,
//         Taxes: stripCurrency(pricing.Taxes) || 0,
//         TotalPrice: total,
//         FareInfoRef: pricing["air:FareInfoRef"] || [],
//         BaggageAllowance: pricing["air:FareInfoRef"]?.[0]?.air?.BaggageAllowance || null,
//       };
//       totalPrice += total;
//     });

//     const segments = extractFlightSegments(flight);
//     return {
//       ...flight,
//       id: flight.Key || `flight-${Math.random().toString(36).substr(2, 9)}`,
//       segments,
//       pricePoint: {
//         TotalPrice: totalPrice.toString(),
//         BasePrice: pricingBreakdown.ADT?.BasePrice || 0,
//         Taxes: pricingBreakdown.ADT?.Taxes || 0,
//       },
//       pricingBreakdown,
//     };
//   };

//   const processedFlights = flightsData?.map(processFlightData) || [];
//   const totalPages = Math.ceil(processedFlights.length / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const paginatedFlights = processedFlights.slice(startIndex, startIndex + itemsPerPage);

//   const handleSelectFlight = (flight, optionIndex, optIndex) => {
//     const flightId = flight.id;
//     const newSelectedOptions = { ...selectedOptions };

//     if (newSelectedOptions[flightId]?.[optionIndex]?.optIndex === optIndex) {
//       delete newSelectedOptions[flightId][optionIndex];
//       if (Object.keys(newSelectedOptions[flightId]).length === 0) {
//         delete newSelectedOptions[flightId];
//       }
//       setSelectedOptions(newSelectedOptions);
//       onSelect(null);
//       toast.success("Flight option deselected!");
//     } else {
//       newSelectedOptions[flightId] = {
//         ...newSelectedOptions[flightId],
//         [optionIndex]: { optIndex },
//       };
//       setSelectedOptions(newSelectedOptions);
//       onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] });
//       toast.success("Flight option selected successfully!");
//     }
//   };

//   const handlePreviewPricing = (flight) => {
//     onPreviewPricing(flight);
//     toast.success("Flight pricing loaded successfully!");
//   };

//   const handleSelectFare = (selection) => {
//     setSelectedFare(selection);
//     if (onFareSelection) {
//       onFareSelection(selection);
//     }
//   };

//   const gotoanotherpage = () => {
//     const adults = totalPassengers?.adults || 1;
//     const children = totalPassengers?.children || 0;
//     const infants = totalPassengers?.infants || 0;

//     const selectedFlightId = Object.keys(selectedOptions)[0];
//     const selectedFlight = processedFlights.find(flight => flight.id === selectedFlightId);
//     console.log(isInternationalTrip)
//     const data = {
//       selectedPricingSolutions: selectedFare,
//       adults,
//       children,
//       infants,
//       tripType,
//       originAirport,
//       destinationAirport,
//       isInternational: isInternationalTrip,
//       airItinerary: selectedFare.selectedPricingSolutions[0]?.airItinerary?.['air:AirSegment'] || null,
//       traceId: pricingSolution && pricingSolution[0] ? pricingSolution[0].traceId : "",
//     };
//     navigate("/travelerDetails", { state: { data } });
//   };

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString("en-US", {
//       weekday: "short",
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     });
//   };

//   const calculateDuration = (departureTime, arrivalTime) => {
//     const departure = new Date(departureTime);
//     const arrival = new Date(arrivalTime);
//     const durationMs = arrival - departure;
//     const hours = Math.floor(durationMs / (1000 * 60 * 60));
//     const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
//     return `${hours}h ${minutes}m`;
//   };

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`;
//     // return `https://content.airhex.com/content/logos/airlines_${carrier}_150_50_r.png`;
//   };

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
//           baseStyle: "bg-gradient-to-br from-white to-blue-50 rounded-b-xl shadow-lg border border-blue-100 hover:shadow-xl transition-all duration-300",
//           headerStyle: "bg-gradient-to-r from-blue-100 to-blue-50 border-b border-blue-200",
//         };
//       case "First":
//         return {
//           primary: "orange",
//           accentColor: "text-orange-600",
//           accentBg: "bg-orange-600",
//           accentBorder: "border-orange-200",
//           accentHover: "hover:bg-orange-100",
//           accentGradient: "from-orange-500 to-orange-600",
//           baseStyle: "bg-gradient-to-br from-white to-orange-50 rounded-b-xl shadow-lg border border-orange-100 hover:shadow-xl transition-all duration-300",
//           headerStyle: "bg-gradient-to-r from-orange-100 to-orange-50 border-b border-orange-200",
//         };
//       default:
//         return {
//           primary: "amber",
//           accentColor: "text-amber-600",
//           accentBg: "bg-amber-600",
//           accentBorder: "border-amber-200",
//           accentHover: "hover:bg-amber-100",
//           accentGradient: "from-amber-500 to-amber-600",
//           baseStyle: "bg-gradient-to-br from-white to-amber-50 rounded-b-xl shadow-lg border border-amber-100 hover:shadow-xl transition-all duration-300",
//           headerStyle: "bg-gradient-to-r from-amber-100 to-amber-50 border-b border-amber-200",
//         };
//     }
//   };

//   function formatTravelTime(travelTime) {
//     const timeStr = travelTime.toString().padStart(4, "0"); // e.g., 900 -> "0900"
//     const hours = parseInt(timeStr.slice(0, -2), 10);
//     const minutes = parseInt(timeStr.slice(-2), 10);
//     return `${hours}h ${minutes}m`;
//   }

//   function formatTravelTimes(minutes) {
//     const hrs = Math.floor(minutes / 60);
//     const mins = minutes % 60;
//     return `${hrs} h ${mins} min`;
//   }

//   function getTimeAndDateParts(isoString) {
//     const [datePart, timePartWithOffset] = isoString.split("T");
//     const [year, month, day] = datePart.split("-");
//     const [hour, minute] = timePartWithOffset.split(":");

//     // Month map for 3-letter uppercase month names
//     const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
//     const formattedMonth = monthNames[parseInt(month) - 1];

//     return {
//       time: `${hour}:${minute}`,            // HH:MM
//       date: `${day} ${formattedMonth} ${year}` // dd MMM yyyy
//     };
//   }

//   const renderFlightCard = (flight, legIndex, flightOption) => {
//     if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !flightOption) {
//       return null;
//     }

//     // console.log(flight)
//     const flightId = flight.id;
//     const { origin, destination } = flightOption;
//     const isSelected = !!selectedOptions[flightId]?.[legIndex];
//     const colorScheme = getColorScheme(bookingClass);
//     const { baseStyle, primary, accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme;

//     const renderFlightOption = (airOption, optIndex) => {
//       const optionKey = `${flightId}-option-${optIndex}`;
//       const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex;
//       const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected;

//       const handleToggleDetails = () => {
//         setDetailsOpenStates((prev) => ({
//           ...prev,
//           [optionKey]: !prev[optionKey],
//         }));
//       };

//       return (
//         <div
//           key={optionKey}
//           className={`p-4 mb-4 rounded-lg border ${accentBorder} bg-white shadow-md ${
//             isOptSelected ? `ring-2 ring-${primary}-500` : ""
//           } cursor-pointer transition-all duration-200 hover:shadow-lg`}
//           onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
//           role="button"
//           tabIndex={0}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" || e.key === " ") {
//               handleSelectFlight(flight, legIndex, optIndex);
//             }
//           }}
//         >
//           <div className="flex justify-between items-center mb-4">
//             <div className="flex items-center">
//               <div
//                 className={`h-6 w-6 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center mr-2`}
//               >
//                 <span className="text-xs font-medium text-white">{optIndex + 1}</span>
//               </div>
//               <div>
//                 <p className={`text-sm font-semibold ${accentColor}`}>
//                   {airOption["air:BookingInfo"].length > 1 ? `${airOption["air:BookingInfo"].length - 1} Stop${airOption["air:BookingInfo"].length > 2 ? "s" : ""}` : "Nonstop"}
//                 </p>
//               </div>
//             </div>
//             <button
//               onClick={(e) => { e.stopPropagation(); handleToggleDetails(); }}
//               className={`px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-medium shadow-md hover:shadow-lg flex items-center space-x-4 transition-all duration-200`}             
//             >
//                <Eye className="h-4 w-4 pr-1" />
//               {isDetailsOpen ? "Hide Details" : "Show Details"}
//             </button>
//           </div>
//           {(Array.isArray(airOption?.["air:BookingInfo"]) ? airOption["air:BookingInfo"] : [airOption?.["air:BookingInfo"]]).map(
//             (booking, i) => {
//               const segment = booking?.segmentDetails;
//               const fare = booking?.fareInfoDetails;
//               const FlightDetail = segment?.['air:FlightDetailsRef']?.FlightDetail;
//               const travelTime = FlightDetail?.TravelTime;
//               const originTerminal = FlightDetail?.OriginTerminal;
//               const destinationTerminal = FlightDetail?.DestinationTerminal;
//               const arrival = segment.ArrivalTime;
//               const departure = segment.DepartureTime;

//               const arrivalParts = getTimeAndDateParts(arrival);
//               const departureParts = getTimeAndDateParts(departure);

//               if (!segment) return null;
//               return (
//                 <div key={i} className="mb-4">
//                   <div className="flex flex-row items-center space-x-8 justify-between mb-2">
//                      <div className="flex items-center">
//                       <img src={getAirlineLogo(segment.Carrier)} alt={`${segment.Carrier} logo`} className="h-8 w-10 mr-2" />
//                       <p className={`text-md font-medium ${accentColor}`}>
//                         {segment.Origin} → {segment.Destination}
//                       </p>
//                     </div>
//                     <div>
//                       <p className={`text-xs ${accentColor}`}>
//                         {segment.Carrier} {segment.FlightNumber} • {travelTime && (<span className={`bg-red-300 text-red-700 rounded px-1`}>{formatTravelTimes(FlightDetail?.TravelTime)}</span>)}{'  '}
//                          • <span className={`${accentColor} bg-gray-200 mx-1 rounded px-1 `}>{segment.Equipment}</span>
//                           • <span className={`${accentColor} bg-gray-200 mx-1 rounded px-1 `}>{formatTravelTimes(FlightDetail?.FlightTime)}</span>
//                       </p>  
//                     </div>
//                   </div>          
//                   <div className="grid grid-cols-2 gap-2 mb-2">                                             
//                     <div className={`p-2 rounded-md border ${accentBorder} bg-gray-50`}>
//                       <p className={`text-xs ${accentColor}`}>Departure</p>
//                       <p className="text-sm font-medium">
//                         {/* {new Date(segment.DepartureTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
//                         , {formatDate(segment.DepartureTime)} */}
//                         {/* {segment.DepartureTime} <br></br> */}
//                           <span>{departureParts.time} {departureParts.date}</span>
//                          {/* {DateTime.fromISO(segment.DepartureTime).toFormat("HH:mm, dd MMM yyyy")} */}
//                       </p>
//                     </div>
//                     <div className={`p-2 rounded-md border ${accentBorder} bg-gray-50`}>
//                       <p className={`text-xs ${accentColor}`}>Arrival</p>
//                       <p className="text-sm font-medium">
//                         {/* {new Date(segment.ArrivalTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
//                         , */}
//                         {/* {segment.ArrivalTime} <br></br> */}
//                        <span> {arrivalParts.time} {arrivalParts.date}</span>
//                          {/* {DateTime.fromISO(segment.ArrivalTime).toFormat("HH:mm, dd MMM yyyy")} */}
//                       </p>
//                     </div>                  
//                   </div>
//                    {i < airOption?.["air:BookingInfo"].length - 1 && (
//                         <div className={`mt-2 p-2 rounded-md bg-orange-50 border border-orange-300`}>
//                         <div className="flex items-center space-x-2">
//                           <Clock className="h-4 w-4 text-orange-600" />
//                             <p className="text-sm font-semibold text-orange-700">Layover in {segment.Destination}</p>
//                         </div>
//                           <p className="text-sm font-medium">
//                             {calculateDuration(segment.ArrivalTime, airOption?.["air:BookingInfo"][i + 1].segmentDetails.DepartureTime)}
//                          </p>
//                         </div>
//                     )}
//                   {isDetailsOpen && (
//                     <div className="mt-2 space-y-2">
//                       {fare?.['air:BaggageAllowance'] && (
//                         <div className="flex justify-between">
//                           <div className={`p-2 rounded-md border ${accentBorder} bg-gray-50 flex-1 mr-1`}>
//                             <p className={`text-xs ${accentColor}`}>Baggage</p>
//                             <p className="text-sm font-medium">
//                               {fare?.['air:BaggageAllowance']?.["air:NumberOfPieces"] || '0'} pieces,{" "}
//                               {fare?.['air:BaggageAllowance']?.["air:MaxWeight"]?.Value
//                                 ? `${fare?.['air:BaggageAllowance']?.["air:MaxWeight"].Value} ${fare?.['air:BaggageAllowance']?.["air:MaxWeight"].Unit}`
//                                 : ""}
//                             </p>
//                           </div>
//                           <div className={`p-2 rounded-md border ${accentBorder} bg-gray-50 flex-1 ml-1`}>
//                             <p className={`text-xs ${accentColor}`}>Fare Basis</p>
//                             <p className="text-sm font-medium">{fare?.FareBasis || "N/A"}</p>
//                           </div>
//                         </div>
//                       )}
//                       {(originTerminal || destinationTerminal) && (
//                         <div className="flex justify-between">
//                           {originTerminal && (
//                             <div className={`p-2 rounded-md border ${accentBorder} bg-gray-50 flex-1 mr-1`}>
//                               <p className={`text-xs ${accentColor}`}>Origin Terminal</p>
//                               <p className="text-sm font-medium">{originTerminal}</p>
//                             </div>
//                           )}
//                           {destinationTerminal && (
//                             <div className={`p-2 rounded-md border ${accentBorder} bg-gray-50 flex-1 ml-1`}>
//                               <p className={`text-xs ${accentColor}`}>Destination Terminal</p>
//                               <p className="text-sm font-medium">{destinationTerminal}</p>
//                             </div>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               );
//             }
//           )}
//           {isOptSelected && (
//             <div className="flex justify-end">
//               <button className={`text-xs font-medium px-3 py-1 rounded-md bg-green-500 text-white`}>Selected</button>
//             </div>
//           )}
//         </div>
//       );
//     };

//     return (
//       <div data-aos="fade-up">
//         {Array.isArray(flightOption["air:Option"])
//           ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx))
//           : renderFlightOption(flightOption["air:Option"], 0)}
//       </div>
//     );
//   };

// //  const renderFlightCard = (flight, legIndex, flightOption) => {
// //   if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !flightOption) {
// //     return null;
// //   }

// //   const flightId = flight.id;
// //   const { origin, destination } = flightOption;
// //   const isSelected = !!selectedOptions[flightId]?.[legIndex];
// //   const colorScheme = getColorScheme(bookingClass);
// //   const { baseStyle, primary, accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme;

// //   // Get pricing information
// //   const pricingInfo = flight["air:AirPricingInfo"][0];
// //   const totalPrice = pricingInfo.TotalPrice;
// //   const basePrice = pricingInfo.BasePrice;
// //   const taxes = pricingInfo.Taxes;

// //   const renderFlightOption = (airOption, optIndex) => {
// //     const optionKey = `${flightId}-option-${optIndex}`;
// //     const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex;
// //     const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected;

// //     const handleToggleDetails = () => {
// //       setDetailsOpenStates((prev) => ({
// //         ...prev,
// //         [optionKey]: !prev[optionKey],
// //       }));
// //     };

// //     // Calculate total travel time
// //     const travelTime = airOption.TravelTime;

// //     const bookingInfoArray = Array.isArray(airOption?.["air:BookingInfo"]) 
// //       ? airOption["air:BookingInfo"] 
// //       : [airOption?.["air:BookingInfo"]];

// //     // Get first and last segment for overall journey info
// //     const firstSegment = bookingInfoArray[0]?.segmentDetails;
// //     const lastSegment = bookingInfoArray[bookingInfoArray.length - 1]?.segmentDetails;

// //     if (!firstSegment || !lastSegment) return null;

// //     return (
// //       <div
// //         key={optionKey}
// //         className={`relative bg-white rounded-xl border-2 shadow-lg hover:shadow-xl transition-all duration-300 mb-4 overflow-hidden ${
// //           isOptSelected ? `border-blue-500 ring-2 ring-blue-200` : "border-gray-200 hover:border-blue-300"
// //         }`}
// //       >
// //         {/* Header Section */}
// //         <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border-b border-gray-100">
// //           <div className="flex items-center justify-between">
// //             <div className="flex items-center space-x-3">
// //               <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
// //                 {optIndex + 1}
// //               </div>
// //               <div>
// //                 <h3 className="font-semibold text-gray-800 text-lg">
// //                   {firstSegment.Origin} → {lastSegment.Destination}
// //                 </h3>
// //                 <div className="flex items-center space-x-2 text-sm text-gray-600">
// //                   <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
// //                     {bookingInfoArray.length > 1 ? `${bookingInfoArray.length - 1} Stop${bookingInfoArray.length > 2 ? "s" : ""}` : "Nonstop"}
// //                   </span>
// //                   <span>•</span>
// //                   <span className="font-medium">
// //                     {travelTime ? formatTravelTime(travelTime) : "N/A"}
// //                   </span>
// //                 </div>
// //               </div>
// //             </div>
// //             <div className="text-right">
// //               <div className="text-2xl font-bold text-blue-600">{totalPrice}</div>
// //               <div className="text-sm text-gray-500">Total</div>
// //             </div>
// //           </div>
// //         </div>

// //         {/* Flight Timeline */}
// //         <div className="p-4">
// //           <div className="flex items-center justify-between mb-4">
// //             <div className="text-center">
// //               <div className="text-2xl font-bold text-gray-800">
// //                 {new Date(firstSegment.DepartureTime).toLocaleTimeString("en-US", { 
// //                   hour: "2-digit", 
// //                   minute: "2-digit",
// //                   hour12: false 
// //                 })}
// //               </div>
// //               <div className="text-sm text-gray-600 font-medium">{firstSegment.Origin}</div>
// //               <div className="text-xs text-gray-500">
// //                 {formatDate(firstSegment.DepartureTime)}
// //               </div>
// //             </div>

// //             <div className="flex-1 mx-4">
// //               <div className="relative">
// //                 <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-300"></div>
// //                 <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
// //                   <div className="bg-white border-2 border-gray-300 rounded-full p-2">
// //                     <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
// //                     </svg>
// //                   </div>
// //                 </div>
// //               </div>
// //               <div className="text-center mt-6">
// //                 <div className="text-xs text-gray-500">
// //                   {/* {travelTime ? formatTravelTime(travelTime) : "N/A"} */}
// //                     {bookingInfoArray.length > 1 ? `${bookingInfoArray.length - 1} Stop${bookingInfoArray.length > 2 ? "s" : ""}` : "Nonstop"}                  
// //                 </div>
// //               </div>
// //             </div>

// //             <div className="text-center">
// //               <div className="text-2xl font-bold text-gray-800">
// //                 {new Date(lastSegment.ArrivalTime).toLocaleTimeString("en-US", { 
// //                   hour: "2-digit", 
// //                   minute: "2-digit",
// //                   hour12: false 
// //                 })}
// //               </div>
// //               <div className="text-sm text-gray-600 font-medium">{lastSegment.Destination}</div>
// //               <div className="text-xs text-gray-500">
// //                 {formatDate(lastSegment.ArrivalTime)}
// //               </div>
// //             </div>
// //           </div>

// //           {/* Flight Segments */}
// //           <div className="space-y-3">
// //             {bookingInfoArray.map((booking, i) => {
// //               const segment = booking?.segmentDetails;
// //               const fare = booking?.fareInfoDetails;
// //               const FlightDetail = segment?.['air:FlightDetailsRef']?.FlightDetail;
// //               const travelTime = FlightDetail?.TravelTime;
// //               const originTerminal = FlightDetail?.OriginTerminal;
// //               const destinationTerminal = FlightDetail?.DestinationTerminal;

// //               if (!segment) return null;

// //               return (
// //                 <div key={i} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
// //                   <div className="flex items-center justify-between mb-2">
// //                     <div className="flex items-center space-x-3">
// //                       <img 
// //                         src={getAirlineLogo(segment.Carrier)} 
// //                         alt={`${segment.Carrier} logo`} 
// //                         className="h-8 w-10 object-contain" 
// //                       />
// //                       <div>
// //                         <div className="font-semibold text-gray-800">
// //                           {segment.Carrier} {segment.FlightNumber}
// //                         </div>
// //                         <div className="text-sm text-gray-600">
// //                           {segment.Origin} → {segment.Destination}
// //                         </div>
// //                       </div>
// //                     </div>
// //                     <div className="text-right">
// //                       <div className="text-sm font-medium text-gray-800">
// //                         {new Date(segment.DepartureTime).toLocaleTimeString("en-US", { 
// //                           hour: "2-digit", 
// //                           minute: "2-digit" 
// //                         })} - {new Date(segment.ArrivalTime).toLocaleTimeString("en-US", { 
// //                           hour: "2-digit", 
// //                           minute: "2-digit" 
// //                         })}
// //                       </div>
// //                       <div className="text-xs text-gray-500">
// //                         {travelTime ? formatTravelTime(travelTime) : "N/A"} • {segment.Equipment}
// //                       </div>
// //                     </div>
// //                   </div>

// //                   {/* Terminals */}
// //                   {(originTerminal || destinationTerminal) && (
// //                     <div className="flex justify-between text-xs text-gray-500 mt-2">
// //                       {originTerminal && (
// //                         <span>Terminal {originTerminal}</span>
// //                       )}
// //                       {destinationTerminal && (
// //                         <span>Terminal {destinationTerminal}</span>
// //                       )}
// //                     </div>
// //                   )}

// //                   {/* Layover Information */}
// //                   {i < bookingInfoArray.length - 1 && (
// //                     <div className="mt-3 p-2 bg-orange-50 border border-orange-200 rounded-md">
// //                       <div className="flex items-center space-x-2">
// //                         <Clock className="h-4 w-4 text-orange-600" />
// //                         <span className="text-sm font-medium text-orange-700">
// //                           Layover in {segment.Destination}
// //                         </span>
// //                       </div>
// //                       <div className="text-sm text-orange-600 mt-1">
// //                         {calculateDuration(segment.ArrivalTime, bookingInfoArray[i + 1].segmentDetails.DepartureTime)}
// //                       </div>
// //                     </div>
// //                   )}

// //                   {/* Detailed Information (Expandable) */}
// //                   {isDetailsOpen && (
// //                     <div className="mt-3 pt-3 border-t border-gray-200">
// //                       <div className="grid grid-cols-2 gap-3">
// //                         {fare?.['air:BaggageAllowance'] && (
// //                           <div className="bg-white p-2 rounded border">
// //                             <div className="text-xs text-gray-500 mb-1">Baggage</div>
// //                             <div className="text-sm font-medium">
// //                               {fare?.['air:BaggageAllowance']?.["air:NumberOfPieces"] || '0'} pieces
// //                               {fare?.['air:BaggageAllowance']?.["air:MaxWeight"]?.Value && (
// //                                 <span>, {fare?.['air:BaggageAllowance']?.["air:MaxWeight"].Value} {fare?.['air:BaggageAllowance']?.["air:MaxWeight"].Unit}</span>
// //                               )}
// //                             </div>
// //                           </div>
// //                         )}
// //                         {fare?.FareBasis && (
// //                           <div className="bg-white p-2 rounded border">
// //                             <div className="text-xs text-gray-500 mb-1">Fare Basis</div>
// //                             <div className="text-sm font-medium">{fare.FareBasis}</div>
// //                           </div>
// //                         )}
// //                       </div>
// //                     </div>
// //                   )}
// //                 </div>
// //               );
// //             })}
// //           </div>

// //           {/* Price Breakdown */}
// //           {/* <div className="mt-4 bg-blue-50 rounded-lg p-3 border border-blue-200">
// //             <h4 className="font-semibold text-blue-800 mb-2">Price Breakdown</h4>
// //             <div className="space-y-1 text-sm">
// //               <div className="flex justify-between">
// //                 <span className="text-gray-600">Base Fare</span>
// //                 <span className="font-medium">{basePrice}</span>
// //               </div>
// //               <div className="flex justify-between">
// //                 <span className="text-gray-600">Taxes & Fees</span>
// //                 <span className="font-medium">{taxes}</span>
// //               </div>
// //               <div className="border-t border-blue-200 pt-1 mt-2">
// //                 <div className="flex justify-between font-semibold text-blue-800">
// //                   <span>Total</span>
// //                   <span>{totalPrice}</span>
// //                 </div>
// //               </div>
// //             </div>
// //           </div> */}
// //         </div>

// //         {/* Footer Actions */}
// //         <div className="bg-gray-50 p-4 border-t border-gray-200">
// //           <div className="flex items-center justify-between">
// //             {/* <div className="flex items-center space-x-3">
// //               <span className="text-sm text-green-600 font-medium">✓ Refundable</span>
// //               <span className="text-sm text-blue-600 font-medium">Economy</span>
// //             </div> */}
// //             <div className="flex items-center space-x-2">
// //               <button
// //                 onClick={(e) => { e.stopPropagation(); handleToggleDetails(); }}
// //                 className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200 flex items-center space-x-2"
// //               >
// //                 <Eye className="h-4 w-4" />
// //                 <span>{isDetailsOpen ? "Hide Details" : "Show Details"}</span>
// //               </button>
// //               <button
// //                 onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
// //                 className={`px-6 py-2 rounded-lg font-medium transition-colors duration-200 ${
// //                   isOptSelected 
// //                     ? "bg-green-500 text-white" 
// //                     : "bg-blue-500 text-white hover:bg-blue-600"
// //                 }`}
// //               >
// //                 {isOptSelected ? "Selected" : "Select"}
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     );
// //   };

// //   return (
// //     <div data-aos="fade-up" className="space-y-4">
// //       {Array.isArray(flightOption["air:Option"])
// //         ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx))
// //         : renderFlightOption(flightOption["air:Option"], 0)}
// //     </div>
// //   );
// // };

//   const renderPagination = () => {
//     if (totalPages <= 1) return null;
//     const visibleCount = Math.min(5, totalPages);
//     let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2));
//     const endPage = Math.min(totalPages, startPage + visibleCount - 1);
//     if (endPage - startPage + 1 < visibleCount) {
//       startPage = Math.max(1, endPage - visibleCount + 1);
//     }
//     const visiblePages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);
//     const { accentColor, accentBorder, accentHover, accentGradient, primary } = getColorScheme(bookingClass);

//     return (
//       <div className="mt-8 flex justify-center items-center space-x-2">
//         <button
//           onClick={() => setCurrentPage(currentPage - 1)}
//           disabled={currentPage === 1}
//           className={`px-3 py-2 ${primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50`}
//         >
//           <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
//           </svg>
//         </button>
//         {visiblePages.map((page) => (
//           <button
//             key={page}
//             onClick={() => setCurrentPage(page)}
//             className={`h-10 w-10 rounded-md ${
//               currentPage === page
//                 ? `bg-gradient-to-r ${accentGradient} text-white`
//                 : `${primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} ${accentHover} ${accentBorder}`
//             }`}
//           >
//             {page}
//           </button>
//         ))}
//         <button
//           onClick={() => setCurrentPage(currentPage + 1)}
//           disabled={currentPage === totalPages}
//           className={`px-3 py-2 ${primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50`}
//         >
//           <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
//           </svg>
//         </button>
//       </div>
//     );
//   };

//   const renderSelectedFlightSummary = () => {
//     const selectedFlightId = Object.keys(selectedOptions)[0];
//     if (!selectedFlightId) return null;

//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId);
//     if (!selectedFlight) return null;

//     const colorScheme = getColorScheme(bookingClass);
//     const { baseStyle, headerStyle, accentColor, accentBg, accentBorder, accentGradient } = colorScheme;

//     const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//       ? selectedFlight["air:AirPricingInfo"]
//       : [selectedFlight["air:AirPricingInfo"]].filter(Boolean);
//     const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//       ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//       : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean);

//     return (
//       <div className={`mt-8 ${baseStyle} p-6`} data-aos="fade-up">
//         <h2 className={`text-2xl font-bold ${accentColor} mb-4`}>Selected Flight Summary</h2>
//         {flightOptions.map((option, optionIndex) => {
//           const selectedOptIndex = selectedOptions[selectedFlightId]?.[optionIndex]?.optIndex;
//           if (selectedOptIndex === undefined) return null;

//           const airOption = Array.isArray(option?.["air:Option"])
//             ? option["air:Option"]
//             : [option?.["air:Option"]].filter(Boolean);
//           const selectedOpt = airOption[selectedOptIndex];
//           if (!selectedOpt) return null;

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean);

//           return (
//             <div key={`summary-option-${optionIndex}`} className={`mb-4 p-4 ${headerStyle} rounded-lg`}>
//               <p className={`text-lg font-semibold ${accentColor}`}>
//                 {option.Origin} → {option.Destination}
//               </p>
//               {bookingInfo.map((booking, i) => {
//                 const segment = booking?.segmentDetails;
//                 const fare = booking?.fareInfoDetails;
//                 if (!segment) return null;

//                 return (
//                   <div key={i} className="mt-2">
//                     <p className="text-sm font-medium">
//                       {segment.Origin} → {segment.Destination}
//                     </p>
//                     <p className={`text-xs ${accentColor}`}>
//                       {segment.Carrier} {segment.FlightNumber} • {calculateDuration(segment.DepartureTime, segment.ArrivalTime)}
//                     </p>
//                     <p className={`text-xs ${accentColor}`}>Fare Basis: {fare?.FareBasis || "N/A"}</p>
//                     {fare?.air?.BaggageAllowance && (
//                       <p className={`text-xs ${accentColor}`}>
//                         Baggage: {fare.air.BaggageAllowance["air:NumberOfPieces"] || "N/A"} pieces,{" "}
//                         {fare.air.BaggageAllowance["air:MaxWeight"]?.Value
//                           ? `${fare.air.BaggageAllowance["air:MaxWeight"].Value} ${fare.air.BaggageAllowance["air:MaxWeight"].Unit}`
//                           : "N/A"}
//                       </p>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           );
//         })}
//         <div className="mt-4">
//           <p className={`text-sm font-semibold ${accentColor}`}>Passenger Pricing</p>
//           {pricingInfoList.map((pricing, idx) => (
//             <div key={idx} className={`mt-2 p-2 rounded-md border ${accentBorder}`}>
//               <p className="text-sm">Passenger: {pricing["air:PassengerType"]?.Code || "ADT"}</p>
//               <p className={`text-xs ${accentColor}`}>
//                 Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//               </p>
//               <p className={`text-xs ${accentColor}`}>
//                 Taxes: ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//               </p>
//               <p className={`text-xs ${accentColor}`}>
//                 Total: ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//               </p>
//             </div>
//           ))}
//         </div>
//         <div className="mt-6 flex justify-end">
//           {!isPricingLoaded && (
//             <button
//               onClick={handleProceed}
//               disabled={proceedClicked}
//               className={`px-6 py-3 ${proceedClicked ? "bg-gray-400" : accentBg} text-white rounded-lg flex items-center`}
//             >
//               {proceedClicked ? (
//                 <>
//                   <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                   Loading Pricing...
//                 </>
//               ) : (
//                 "Load Pricing Options"
//               )}
//             </button>
//           )}
//           {isPricingLoaded && selectedFare && (
//             <button
//               onClick={gotoanotherpage}
//               className={`px-6 py-3 bg-gradient-to-r ${accentGradient} text-white rounded-lg flex items-center`}
//             >
//               Continue to Booking
//               <svg className="h-4 w-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
//               </svg>
//             </button>
//           )}
//         </div>
//       </div>
//     );
//   };

//   const handleProceed = async () => {
//     const selectedFlightIds = Object.keys(selectedOptions);
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!");
//       return;
//     }

//     setProceedClicked(true);
//     const reservationFlight = [];
//     const finalPricingSolution = [];
//     const totalPassengers = {
//       adults: searchParams.adults || 1,
//       children: searchParams.children || 0,
//       infants: searchParams.infants || 0,
//     };
//     setTotalPassengers(totalPassengers);

//     try {
//       for (const flightId of selectedFlightIds) {
//         const selectedFlight = processedFlights.find((flight) => flight.id === flightId);
//         if (!selectedFlight) continue;

//         const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//           ? selectedFlight["air:AirPricingInfo"]
//           : [selectedFlight["air:AirPricingInfo"]].filter(Boolean);
//         const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//           : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean);
//         const selectedFlightOptions = selectedOptions[flightId];
//         const selectedSegments = [];

//         for (const optionIndex in selectedFlightOptions) {
//           const optIndex = selectedFlightOptions[optionIndex].optIndex;
//           const flightOption = flightOptions[optionIndex];
//           if (!flightOption) continue;

//           const airOption = Array.isArray(flightOption?.["air:Option"])
//             ? flightOption["air:Option"]
//             : [flightOption?.["air:Option"]].filter(Boolean);
//           const selectedOpt = airOption[optIndex];
//           if (!selectedOpt) continue;

//           const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
//             ? selectedOpt["air:BookingInfo"]
//             : [selectedOpt?.["air:BookingInfo"]].filter(Boolean);

//           bookingInfo.forEach((booking) => {
//             if (booking.segmentDetails) {
//               selectedSegments.push(booking.segmentDetails);
//               reservationFlight.push(booking.segmentDetails);
//             }
//           });
//         }

//         const flightData = {
//           flights: selectedSegments,
//           cabinClass: searchParams.bookingClass || "Economy",
//           adults: searchParams.adults || 1,
//           children: searchParams.children || 0,
//           infants: searchParams.infants || 0,
//           traceId: searchParams.traceId || "",
//         };

//         const response = await flightsPricing(flightData);
//         finalPricingSolution.push(response.data);
//       }

//       setPricingSolution(finalPricingSolution);
//       setReservationFlight(reservationFlight);
//       setIsPricingLoaded(true);
//       setIsSidebarOpen(true);
//       toast.success("Pricing loaded successfully! Please select your preferred fare.");
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error);
//       toast.error("Error processing flight selection. Please try again.");
//     } finally {
//       setProceedClicked(false);
//     }
//   };

//   if (!flightsData || flightsData.length === 0) {
//     return <p className="text-center text-gray-600 py-8">No flight data available</p>;
//   }

//   return (
//     <div className="w-full max-w-7xl mx-auto">
//       <h2 className="text-3xl font-bold text-gray-800 mb-6" data-aos="fade-up">
//         Available Flights ({processedFlights.length} found)
//       </h2>
//       {paginatedFlights.map((flight, index) => {
//         const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
//           ? flight["air:AirPricingInfo"]
//           : [flight["air:AirPricingInfo"]].filter(Boolean);
//         const firstPricingInfo = pricingInfoArray[0];
//         const flightOptions = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
//           ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]
//           : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean);

//         const colorScheme = getColorScheme(bookingClass);
//         const { baseStyle, headerStyle, accentBg, accentColor, accentBorder, accentHover, accentGradient } = colorScheme;

//         const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//           ? flight["air:AirPricingInfo"]
//           : [flight["air:AirPricingInfo"]].filter(Boolean);

//         const isRefundable = pricingInfoList[0]?.Refundable;
//         return (            
//           <div
//             key={flight.id}
//             className={`mb-5 p-3 ${baseStyle} rounded-2xl border ${accentBorder} transition-all duration-300 hover:shadow-2xl relative`}
//             data-aos="fade-up"
//           >   
//             {/* Flight Options Grid */}     
//             <div
//               className={`grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(flightOptions.length, 3)}`}
//             >
//               {flightOptions.map((option, legIndex) => (
//                 <div
//                   key={`${flight.id}-leg-${legIndex}`}
//                   className="flex-1 min-w-[260px]"
//                 >
//                   {legIndex === 1 && (
//                     <div className="absolute top-0 right-0 z-10 mt-1 mr-2">
//                       <span
//                         className={`px-3 py-2 rounded-md ${accentBg} text-white text-sm font-semibold shadow-md hover:bg-opacity-80 transition-all duration-200 mr-2`}
//                       >
//                         Total Price: ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
//                       </span>
//                       <span
//                         className={`px-3 py-2 rounded-md ${
//                           isRefundable ? "bg-green-500" : "bg-red-500"
//                         } text-white text-sm font-semibold shadow-md hover:bg-opacity-80 transition-all duration-200`}
//                       >
//                         {isRefundable ? "Refundable" : "Non Refundable"}
//                       </span>
//                     </div>
//                   )}                
//                   <div className={`p-2 rounded-t-xl flex items-center gap-2`}>
//                     <Plane className={`ml-3 h-4 w-5 ${accentColor}`} />
//                     <p className={`text-md font-semibold ${accentColor}`}>
//                       {option.Origin} → {option.Destination}
//                     </p>
//                   </div>

//                   {renderFlightCard(flight, legIndex, option)}
//                 </div>
//               ))}
//             </div>

//             {/* Passenger Pricing Details */}
//             <div className="mb-6 bg-white p-4 rounded-lg border ${accentBorder}">
//               <p className={`text-sm font-semibold ${accentColor} mb-2`}>Passenger Pricing Details</p>
//               <div className="overflow-x-auto">
//                 <table className="w-full border-collapse text-sm">
//                   <thead>
//                     <tr className={`bg-gray-50 ${accentBorder}`}>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Passenger</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>No. of Passenger</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Base</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Taxes</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Total</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Cancellation Charges</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Cancellation Applies</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Changes Charges</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Changes Applies</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Urbane Cancellation</th>
//                       <th className={`p-2 text-left font-semibold ${accentColor} border`}>Urbane Changes</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                   {pricingInfoList
//                     .slice()
//                     .sort((a, b) => {
//                       const order = { ADT: 1, CNN: 2, INF: 3 };
//                       const codeA = Array.isArray(a["air:PassengerType"])
//                         ? a["air:PassengerType"][0]?.Code
//                         : a["air:PassengerType"]?.Code;

//                       const codeB = Array.isArray(b["air:PassengerType"])
//                         ? b["air:PassengerType"][0]?.Code
//                         : b["air:PassengerType"]?.Code;

//                       return (order[codeA] || 4) - (order[codeB] || 4);
//                     })
//                     .map((pricing, idx) => {
//                       const passengerType = Array.isArray(pricing["air:PassengerType"])
//                         ? pricing["air:PassengerType"]
//                         : [pricing["air:PassengerType"]].filter(Boolean);

//                       return (
//                         <tr
//                           key={idx}
//                           className={`border-b ${accentBorder} hover:bg-gray-50 transition-all duration-200 ${accentHover}`}
//                         >
//                           {/* <td className="p-3 border-x">{passengerType[0]?.Code || "ADT"}</td> */}
//                           <td className="p-3 border-x">
//                             {(() => {
//                               const code = passengerType[0]?.Code || "ADT";
//                               const count = passengerType.length;
//                               if (code === "ADT") return count > 1 ? "Adults" : "Adult";
//                               if (code === "CNN") return count > 1 ? "Children" : "Child";
//                               if (code === "INF") return count > 1 ? "Infants" : "Infant";
//                               return code; // fallback
//                             })()}
//                           </td>
//                           <td className="p-3 border-x">{passengerType.length}</td>
//                           <td className="p-3 border-x">₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}</td>
//                           <td className="p-3 border-x">₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}</td>
//                           <td className="p-3 font-semibold border-x">₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}</td>
//                           <td className="p-3 border-x">
//                             ₹{(stripCurrency(pricing?.['air:CancelPenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:CancelPenalty']?.['air:Percentage']) || 0).toLocaleString()}
//                           </td>
//                           <td className="p-3 border-x">{pricing?.['air:CancelPenalty']?.['PenaltyApplies'] || '-'}</td>
//                           <td className="p-3 border-x">
//                             ₹{(stripCurrency(pricing?.['air:ChangePenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:ChangePenalty']?.['air:Percentage']) || 0).toLocaleString()}
//                           </td>
//                           <td className="p-3 border-x">{pricing?.['air:ChangePenalty']?.['PenaltyApplies'] || '-'}</td>
//                           <td className="p-3 border-x">
//                             {(() => {
//                               const cancelAmount = Number(stripCurrency(pricing?.['air:CancelPenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:CancelPenalty']?.['air:Percentage']) || 0);
//                               const fivePercent = cancelAmount * 0.05;
//                               return `₹${fivePercent.toLocaleString()}`;
//                             })()}
//                           </td>
//                           <td className="p-3 border-x">
//                             {(() => {
//                               const changeAmount = Number(stripCurrency(pricing?.['air:ChangePenalty']?.['air:Amount']) || stripCurrency(pricing?.['air:ChangePenalty']?.['air:Percentage']) || 0);
//                               const fivePercent = changeAmount * 0.05;
//                               return `₹${fivePercent.toLocaleString()}`;
//                             })()}
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//             {/* View Pricing Button */}
//             <div className="mb-6 flex justify-end">
//               <button
//                 onClick={() => handlePreviewPricing(flight)}
//                 className={`px-6 py-2 rounded-lg ${accentBg} text-white font-semibold text-sm ${accentHover} hover:shadow-md transition-all duration-200`}
//               >
//                 View Pricing Details
//               </button>
//             </div>
//           </div>
//         );
//       })}
//       {renderPagination()}
//       {renderSelectedFlightSummary()}
//       {isSidebarOpen && (
//         <FareSidebar
//           isOpen={isSidebarOpen}
//           onClose={() => setIsSidebarOpen(false)}
//           segmentDetails={Object.keys(selectedOptions)[0] ? processedFlights.find((flight) => flight.id === Object.keys(selectedOptions)[0]) : null}
//           onSelectFare={handleSelectFare}
//           onBookNow={() => setIsSidebarOpen(true)}
//           pricingSolution={pricingSolution}
//           isMultiCity={false}
//           isInternational={true}
//           tripType={tripType}
//         />
//       )}
//     </div>
//   );
// };

// export default FlightCardListCombined;
// "use client"
// import { useState, useEffect } from "react"
// import toast from "react-hot-toast"
// import FareSidebar from "./FareSidebar"
// import { useNavigate } from "react-router-dom"
// import { flightsPricing } from "../../api/api"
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

// const FlightCardListCombined = ({
//   flightsData,
//   searchParams,
//   onSelect,
//   tripType,
//   onPreviewPricing,
//   onFareSelection,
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
//   const [currentSelectedFlightId, setCurrentSelectedFlightId] = useState(null)
//   const [isPricingLoaded, setIsPricingLoaded] = useState(false)
//   const [pricingSolution, setPricingSolution] = useState({})
//   const [reservationFlight, setReservationFlight] = useState([])
//   const [totalPassengers, setTotalPassengers] = useState()
//   const [detailsOpenStates, setDetailsOpenStates] = useState({})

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

//     const pricingBreakdown = {}
//     let totalPrice = 0

//     pricingInfoList.forEach((pricing) => {
//       const passengerType = pricing["air:PassengerType"]?.Code || "ADT"
//       const total = stripCurrency(pricing.TotalPrice) || 0
//       pricingBreakdown[passengerType] = {
//         BasePrice: stripCurrency(pricing.BasePrice) || 0,
//         Taxes: stripCurrency(pricing.Taxes) || 0,
//         TotalPrice: total,
//         FareInfoRef: pricing["air:FareInfoRef"] || [],
//         BaggageAllowance: pricing["air:FareInfoRef"]?.[0]?.air?.BaggageAllowance || null,
//       }
//       totalPrice += total
//     })

//     const segments = extractFlightSegments(flight)

//     return {
//       ...flight,
//       id: flight.Key || `flight-${Math.random().toString(36).substr(2, 9)}`,
//       segments,
//       pricePoint: {
//         TotalPrice: totalPrice.toString(),
//         BasePrice: pricingBreakdown.ADT?.BasePrice || 0,
//         Taxes: pricingBreakdown.ADT?.Taxes || 0,
//       },
//       pricingBreakdown,
//     }
//   }

//   const processedFlights = flightsData?.map(processFlightData) || []
//   const totalPages = Math.ceil(processedFlights.length / itemsPerPage)
//   const startIndex = (currentPage - 1) * itemsPerPage
//   const paginatedFlights = processedFlights.slice(startIndex, startIndex + itemsPerPage)

//   const handleSelectFlight = (flight, optionIndex, optIndex) => {
//     const flightId = flight.id

//     // If selecting from a different flight, clear previous selections
//     if (currentSelectedFlightId && currentSelectedFlightId !== flightId) {
//       setSelectedOptions({})
//       setCurrentSelectedFlightId(flightId)
//     } else if (!currentSelectedFlightId) {
//       setCurrentSelectedFlightId(flightId)
//     }

//     const newSelectedOptions = { ...selectedOptions }

//     if (newSelectedOptions[flightId]?.[optionIndex]?.optIndex === optIndex) {
//       delete newSelectedOptions[flightId][optionIndex]
//       if (Object.keys(newSelectedOptions[flightId] || {}).length === 0) {
//         delete newSelectedOptions[flightId]
//         setCurrentSelectedFlightId(null)
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect(null)
//       toast.success("Flight option deselected!")
//     } else {
//       newSelectedOptions[flightId] = {
//         ...newSelectedOptions[flightId],
//         [optionIndex]: { optIndex },
//       }
//       setSelectedOptions(newSelectedOptions)
//       onSelect({ ...flight, selectedOptions: newSelectedOptions[flightId] })
//       toast.success("Flight option selected successfully!")
//     }
//   }

//   const handlePreviewPricing = (flight) => {
//     onPreviewPricing(flight)
//     toast.success("Flight pricing loaded successfully!")
//   }

//   const handleSelectFare = (selection) => {
//     setSelectedFare(selection)
//     if (onFareSelection) {
//       onFareSelection(selection)
//     }
//   }

//   const gotoanotherpage = () => {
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

//   const getColorScheme = (bookingClass) => {
//     switch (bookingClass) {
//       case "Economy":
//         return {
//           primary: "blue",
//           accentColor: "text-blue-700",
//           accentBg: "bg-blue-600",
//           accentBorder: "border-blue-200",
//           accentHover: "hover:bg-blue-50",
//           accentGradient: "from-blue-500 to-blue-600",
//           baseStyle:
//             "bg-gradient-to-br from-white via-blue-50/30 to-white rounded-2xl shadow-xl border border-blue-100/50 hover:shadow-2xl transition-all duration-500",
//           headerStyle: "bg-gradient-to-r from-blue-50 to-blue-100/50 border-b border-blue-200/50",
//           cardBg: "bg-white/80 backdrop-blur-sm",
//         }
//       case "First":
//         return {
//           primary: "amber",
//           accentColor: "text-amber-700",
//           accentBg: "bg-amber-600",
//           accentBorder: "border-amber-200",
//           accentHover: "hover:bg-amber-50",
//           accentGradient: "from-amber-500 to-amber-600",
//           baseStyle:
//             "bg-gradient-to-br from-white via-amber-50/30 to-white rounded-2xl shadow-xl border border-amber-100/50 hover:shadow-2xl transition-all duration-500",
//           headerStyle: "bg-gradient-to-r from-amber-50 to-amber-100/50 border-b border-amber-200/50",
//           cardBg: "bg-white/80 backdrop-blur-sm",
//         }
//       default:
//         return {
//           primary: "emerald",
//           accentColor: "text-emerald-700",
//           accentBg: "bg-emerald-600",
//           accentBorder: "border-emerald-200",
//           accentHover: "hover:bg-emerald-50",
//           accentGradient: "from-emerald-500 to-emerald-600",
//           baseStyle:
//             "bg-gradient-to-br from-white via-emerald-50/30 to-white rounded-2xl shadow-xl border border-emerald-100/50 hover:shadow-2xl transition-all duration-500",
//           headerStyle: "bg-gradient-to-r from-emerald-50 to-emerald-100/50 border-b border-emerald-200/50",
//           cardBg: "bg-white/80 backdrop-blur-sm",
//         }
//     }
//   }

//   function formatTravelTime(travelTime) {
//     const timeStr = travelTime.toString().padStart(4, "0")
//     const hours = Number.parseInt(timeStr.slice(0, -2), 10)
//     const minutes = Number.parseInt(timeStr.slice(-2), 10)
//     return `${hours}h ${minutes}m`
//   }

//   const renderFlightCard = (flight, legIndex, flightOption) => {
//     if (!flight || !flight["air:AirPricingInfo"] || !flight.pricePoint || !flightOption) {
//       return null
//     }

//     const flightId = flight.id
//     const { origin, destination } = flightOption
//     const isSelected = !!selectedOptions[flightId]?.[legIndex]
//     const colorScheme = getColorScheme(bookingClass)
//     const { baseStyle, primary, accentColor, accentBg, accentBorder, accentHover, accentGradient, cardBg } = colorScheme

//     const renderFlightOption = (airOption, optIndex) => {
//       const optionKey = `${flightId}-option-${optIndex}`
//       const isOptSelected = selectedOptions[flightId]?.[legIndex]?.optIndex === optIndex
//       const isDetailsOpen = detailsOpenStates[optionKey] || isOptSelected

//       const handleToggleDetails = () => {
//         setDetailsOpenStates((prev) => ({
//           ...prev,
//           [optionKey]: !prev[optionKey],
//         }))
//       }

//       return (
//         <div
//           key={optionKey}
//           className={`p-6 mb-6 rounded-2xl border-2 ${
//             isOptSelected
//               ? `border-${primary}-400 bg-gradient-to-br from-${primary}-50 to-white shadow-2xl ring-4 ring-${primary}-100`
//               : `${accentBorder} ${cardBg} shadow-lg hover:shadow-xl`
//           } cursor-pointer transition-all duration-300 transform hover:scale-[1.02]`}
//           onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
//           role="button"
//           tabIndex={0}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" || e.key === " ") {
//               handleSelectFlight(flight, legIndex, optIndex)
//             }
//           }}
//         >
//           {/* Header Section */}
//           <div className="flex justify-between items-center mb-6">
//             <div className="flex items-center space-x-4">
//               <div
//                 className={`h-10 w-10 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center shadow-lg`}
//               >
//                 <span className="text-sm font-bold text-white">{optIndex + 1}</span>
//               </div>
//               <div className="flex items-center space-x-2">
//                 <Plane className={`h-5 w-5 ${accentColor}`} />
//                 <p className={`text-lg font-bold ${accentColor}`}>
//                   {airOption["air:BookingInfo"].length > 1
//                     ? `${airOption["air:BookingInfo"].length - 1} Stop${airOption["air:BookingInfo"].length > 2 ? "s" : ""}`
//                     : "Nonstop"}
//                 </p>
//               </div>
//             </div>
//             <button
//               onClick={(e) => {
//                 e.stopPropagation()
//                 handleToggleDetails()
//               }}
//               className={`px-4 py-2 rounded-full bg-gradient-to-r from-teal-500 to-teal-600 text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2`}
//             >
//               <Eye className="h-4 w-4" />
//               <span>{isDetailsOpen ? "Hide Details" : "Show Details"}</span>
//             </button>
//           </div>

//           {/* Flight Segments */}
//           {(Array.isArray(airOption?.["air:BookingInfo"])
//             ? airOption["air:BookingInfo"]
//             : [airOption?.["air:BookingInfo"]]
//           ).map((booking, i) => {
//             const segment = booking?.segmentDetails
//             const fare = booking?.fareInfoDetails
//             const FlightDetail = segment?.["air:FlightDetailsRef"]?.FlightDetail
//             const travelTime = FlightDetail?.TravelTime
//             const originTerminal = FlightDetail?.OriginTerminal
//             const destinationTerminal = FlightDetail?.DestinationTerminal

//             if (!segment) return null

//             return (
//               <div key={i} className="mb-6">
//                 {/* Flight Info Header */}
//                 <div className="flex items-center justify-between mb-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100">
//                   <div className="flex items-center space-x-4">
//                     <img
//                       src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
//                       alt={`${segment.Carrier} logo`}
//                       className="h-12 w-12 rounded-lg shadow-md"
//                     />
//                     <div>
//                       <p className={`text-xl font-bold ${accentColor} flex items-center space-x-2`}>
//                         <MapPin className="h-5 w-5" />
//                         <span>
//                           {segment.Origin} → {segment.Destination}
//                         </span>
//                       </p>
//                       <div className="flex items-center space-x-4 mt-1">
//                         <span className={`text-sm font-semibold ${accentColor}`}>
//                           {segment.Carrier} {segment.FlightNumber}
//                         </span>
//                         {travelTime && (
//                           <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
//                             <Clock className="h-3 w-3" />
//                             <span>{formatTravelTime(travelTime)}</span>
//                           </span>
//                         )}
//                         <span className={`${accentColor} bg-gray-100 px-2 py-1 rounded-full text-xs font-semibold`}>
//                           {segment.Equipment}
//                         </span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Departure & Arrival Times */}
//                 <div className="grid grid-cols-2 gap-4 mb-4">
//                   <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
//                     <div className="flex items-center space-x-2 mb-2">
//                       <div className="h-3 w-3 bg-green-500 rounded-full"></div>
//                       <p className="text-sm font-semibold text-green-700">Departure</p>
//                     </div>
//                     <p className="text-lg font-bold text-green-800">
//                       {new Date(segment.DepartureTime).toLocaleTimeString("en-US", {
//                         hour: "2-digit",
//                         minute: "2-digit",
//                       })}
//                     </p>
//                     <p className="text-sm text-green-600 flex items-center space-x-1">
//                       <Calendar className="h-3 w-3" />
//                       <span>{formatDate(segment.DepartureTime)}</span>
//                     </p>
//                   </div>
//                   <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
//                     <div className="flex items-center space-x-2 mb-2">
//                       <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
//                       <p className="text-sm font-semibold text-blue-700">Arrival</p>
//                     </div>
//                     <p className="text-lg font-bold text-blue-800">
//                       {new Date(segment.ArrivalTime).toLocaleTimeString("en-US", {
//                         hour: "2-digit",
//                         minute: "2-digit",
//                       })}
//                     </p>
//                     <p className="text-sm text-blue-600 flex items-center space-x-1">
//                       <Calendar className="h-3 w-3" />
//                       <span>{formatDate(segment.ArrivalTime)}</span>
//                     </p>
//                   </div>
//                 </div>

//                 {/* Layover Information */}
//                 {i < airOption?.["air:BookingInfo"].length - 1 && (
//                   <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200">
//                     <div className="flex items-center space-x-2">
//                       <Clock className="h-4 w-4 text-orange-600" />
//                       <p className="text-sm font-semibold text-orange-700">Layover in {segment.Destination}</p>
//                     </div>
//                     <p className="text-lg font-bold text-orange-800 mt-1">
//                       {calculateDuration(
//                         segment.ArrivalTime,
//                         airOption?.["air:BookingInfo"][i + 1].segmentDetails.DepartureTime,
//                       )}
//                     </p>
//                   </div>
//                 )}

//                 {/* Detailed Information */}
//                 {isDetailsOpen && (
//                   <div className="mt-6 space-y-4 p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
//                     {fare?.["air:BaggageAllowance"] && (
//                       <div className="grid grid-cols-2 gap-4">
//                         <div className="p-3 rounded-lg bg-white border border-gray-200 shadow-sm">
//                           <div className="flex items-center space-x-2 mb-2">
//                             <Luggage className="h-4 w-4 text-gray-600" />
//                             <p className="text-sm font-semibold text-gray-700">Baggage</p>
//                           </div>
//                           <p className="text-sm font-medium text-gray-800">
//                             {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
//                             {fare?.["air:BaggageAllowance"]?.["air:MaxWeight"]?.Value &&
//                               `, ${fare?.["air:BaggageAllowance"]?.["air:MaxWeight"].Value} ${fare?.["air:BaggageAllowance"]?.["air:MaxWeight"].Unit}`}
//                           </p>
//                         </div>
//                         <div className="p-3 rounded-lg bg-white border border-gray-200 shadow-sm">
//                           <div className="flex items-center space-x-2 mb-2">
//                             <CreditCard className="h-4 w-4 text-gray-600" />
//                             <p className="text-sm font-semibold text-gray-700">Fare Basis</p>
//                           </div>
//                           <p className="text-sm font-medium text-gray-800">{fare?.FareBasis || "N/A"}</p>
//                         </div>
//                       </div>
//                     )}

//                     {(originTerminal || destinationTerminal) && (
//                       <div className="grid grid-cols-2 gap-4">
//                         {originTerminal && (
//                           <div className="p-3 rounded-lg bg-white border border-gray-200 shadow-sm">
//                             <div className="flex items-center space-x-2 mb-2">
//                               <Building className="h-4 w-4 text-gray-600" />
//                               <p className="text-sm font-semibold text-gray-700">Origin Terminal</p>
//                             </div>
//                             <p className="text-sm font-medium text-gray-800">{originTerminal}</p>
//                           </div>
//                         )}
//                         {destinationTerminal && (
//                           <div className="p-3 rounded-lg bg-white border border-gray-200 shadow-sm">
//                             <div className="flex items-center space-x-2 mb-2">
//                               <Building className="h-4 w-4 text-gray-600" />
//                               <p className="text-sm font-semibold text-gray-700">Destination Terminal</p>
//                             </div>
//                             <p className="text-sm font-medium text-gray-800">{destinationTerminal}</p>
//                           </div>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </div>
//             )
//           })}

//           {/* Selection Status */}
//           {isOptSelected && (
//             <div className="flex justify-end mt-4">
//               <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg">
//                 <CheckCircle className="h-4 w-4" />
//                 <span className="text-sm font-semibold">Selected</span>
//               </div>
//             </div>
//           )}
//         </div>
//       )
//     }

//     return (
//       <div className={`p-6 ${baseStyle} transition-all duration-500`} data-aos="fade-up">
//         {Array.isArray(flightOption["air:Option"])
//           ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx))
//           : renderFlightOption(flightOption["air:Option"], 0)}
//       </div>
//     )
//   }

//   const renderPagination = () => {
//     if (totalPages <= 1) return null

//     const visibleCount = Math.min(5, totalPages)
//     let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2))
//     const endPage = Math.min(totalPages, startPage + visibleCount - 1)

//     if (endPage - startPage + 1 < visibleCount) {
//       startPage = Math.max(1, endPage - visibleCount + 1)
//     }

//     const visiblePages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
//     const { accentColor, accentBorder, accentHover, accentGradient, primary } = getColorScheme(bookingClass)

//     return (
//       <div className="mt-12 flex justify-center items-center space-x-3">
//         <button
//           onClick={() => setCurrentPage(currentPage - 1)}
//           disabled={currentPage === 1}
//           className={`p-3 bg-white ${accentColor} rounded-xl ${accentHover} border-2 ${accentBorder} disabled:opacity-50 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2`}
//         >
//           <ChevronLeft className="h-5 w-5" />
//           <span className="hidden sm:inline">Previous</span>
//         </button>

//         {visiblePages.map((page) => (
//           <button
//             key={page}
//             onClick={() => setCurrentPage(page)}
//             className={`h-12 w-12 rounded-xl font-bold transition-all duration-300 ${
//               currentPage === page
//                 ? `bg-gradient-to-r ${accentGradient} text-white shadow-xl`
//                 : `bg-white ${accentColor} ${accentHover} border-2 ${accentBorder} shadow-lg hover:shadow-xl`
//             }`}
//           >
//             {page}
//           </button>
//         ))}

//         <button
//           onClick={() => setCurrentPage(currentPage + 1)}
//           disabled={currentPage === totalPages}
//           className={`p-3 bg-white ${accentColor} rounded-xl ${accentHover} border-2 ${accentBorder} disabled:opacity-50 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2`}
//         >
//           <span className="hidden sm:inline">Next</span>
//           <ChevronRight className="h-5 w-5" />
//         </button>
//       </div>
//     )
//   }

//   const renderSelectedFlightSummary = () => {
//     const selectedFlightId = Object.keys(selectedOptions)[0]
//     if (!selectedFlightId) return null

//     const selectedFlight = processedFlights.find((flight) => flight.id === selectedFlightId)
//     if (!selectedFlight) return null

//     const colorScheme = getColorScheme(bookingClass)
//     const { baseStyle, headerStyle, accentColor, accentBg, accentBorder, accentGradient, cardBg } = colorScheme

//     const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
//       ? selectedFlight["air:AirPricingInfo"]
//       : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

//     const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
//       ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
//       : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//     return (
//       <div className={`mt-12 ${baseStyle} p-8`} data-aos="fade-up">
//         <div className="flex items-center space-x-3 mb-8">
//           <div
//             className={`h-12 w-12 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center shadow-lg`}
//           >
//             <CheckCircle className="h-6 w-6 text-white" />
//           </div>
//           <h2 className={`text-3xl font-bold ${accentColor}`}>Selected Flight Summary</h2>
//         </div>

//         <div className="grid gap-6">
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
//               <div
//                 key={`summary-option-${optionIndex}`}
//                 className={`p-6 ${cardBg} rounded-2xl border-2 ${accentBorder} shadow-lg`}
//               >
//                 <div className="flex items-center space-x-3 mb-4">
//                   <Plane className={`h-6 w-6 ${accentColor}`} />
//                   <p className={`text-2xl font-bold ${accentColor}`}>
//                     {option.Origin} → {option.Destination}
//                   </p>
//                 </div>

//                 <div className="space-y-4">
//                   {bookingInfo.map((booking, i) => {
//                     const segment = booking?.segmentDetails
//                     const fare = booking?.fareInfoDetails
//                     if (!segment) return null

//                     return (
//                       <div key={i} className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
//                         <div className="flex items-center justify-between mb-3">
//                           <div className="flex items-center space-x-3">
//                             <img
//                               src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
//                               alt={`${segment.Carrier} logo`}
//                               className="h-8 w-8 rounded-lg"
//                             />
//                             <div>
//                               <p className="font-bold text-gray-800">
//                                 {segment.Origin} → {segment.Destination}
//                               </p>
//                               <p className={`text-sm ${accentColor}`}>
//                                 {segment.Carrier} {segment.FlightNumber}
//                               </p>
//                             </div>
//                           </div>
//                           <div className="text-right">
//                             <p className="text-sm text-gray-600">Duration</p>
//                             <p className="font-semibold text-gray-800">
//                               {calculateDuration(segment.DepartureTime, segment.ArrivalTime)}
//                             </p>
//                           </div>
//                         </div>

//                         <div className="grid grid-cols-3 gap-4 text-sm">
//                           <div>
//                             <p className="text-gray-600">Fare Basis</p>
//                             <p className="font-medium">{fare?.FareBasis || "N/A"}</p>
//                           </div>
//                           {fare?.air?.BaggageAllowance && (
//                             <div>
//                               <p className="text-gray-600">Baggage</p>
//                               <p className="font-medium">
//                                 {fare.air.BaggageAllowance["air:NumberOfPieces"] || "N/A"} pieces
//                                 {fare.air.BaggageAllowance["air:MaxWeight"]?.Value &&
//                                   `, ${fare.air.BaggageAllowance["air:MaxWeight"].Value} ${fare.air.BaggageAllowance["air:MaxWeight"].Unit}`}
//                               </p>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     )
//                   })}
//                 </div>
//               </div>
//             )
//           })}
//         </div>

//         {/* Pricing Summary */}
//         <div className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-white rounded-2xl border-2 border-gray-200 shadow-lg">
//           <div className="flex items-center space-x-3 mb-4">
//             <Users className={`h-6 w-6 ${accentColor}`} />
//             <h3 className={`text-xl font-bold ${accentColor}`}>Passenger Pricing</h3>
//           </div>

//           <div className="grid gap-4">
//             {pricingInfoList.map((pricing, idx) => (
//               <div key={idx} className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
//                 <div className="flex justify-between items-center">
//                   <div>
//                     <p className="font-semibold text-gray-800">
//                       Passenger: {pricing["air:PassengerType"]?.Code || "ADT"}
//                     </p>
//                     <div className="flex space-x-6 mt-2 text-sm">
//                       <span className="text-gray-600">
//                         Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//                       </span>
//                       <span className="text-gray-600">
//                         Taxes: ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                       </span>
//                     </div>
//                   </div>
//                   <div className="text-right">
//                     <p className="text-sm text-gray-600">Total</p>
//                     <p className={`text-2xl font-bold ${accentColor}`}>
//                       ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Action Buttons */}
//         <div className="mt-8 flex justify-end space-x-4">
//           {!isPricingLoaded && (
//             <button
//               onClick={handleProceed}
//               disabled={proceedClicked}
//               className={`px-8 py-4 ${
//                 proceedClicked ? "bg-gray-400" : `bg-gradient-to-r ${accentGradient}`
//               } text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center space-x-3`}
//             >
//               {proceedClicked ? (
//                 <>
//                   <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                   <span>Loading Pricing...</span>
//                 </>
//               ) : (
//                 <>
//                   <CreditCard className="h-6 w-6" />
//                   <span>Load Pricing Options</span>
//                 </>
//               )}
//             </button>
//           )}

//           {isPricingLoaded && selectedFare && (
//             <button
//               onClick={gotoanotherpage}
//               className={`px-8 py-4 bg-gradient-to-r ${accentGradient} text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center space-x-3`}
//             >
//               <span>Continue to Booking</span>
//               <ArrowRight className="h-6 w-6" />
//             </button>
//           )}
//         </div>
//       </div>
//     )
//   }

//   const handleProceed = async () => {
//     const selectedFlightIds = Object.keys(selectedOptions)
//     if (selectedFlightIds.length === 0) {
//       toast.error("Please select a flight!")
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
//       toast.success("Pricing loaded successfully! Please select your preferred fare.")
//     } catch (error) {
//       console.error("Error fetching flight pricing:", error)
//       toast.error("Error processing flight selection. Please try again.")
//     } finally {
//       setProceedClicked(false)
//     }
//   }

//   if (!flightsData || flightsData.length === 0) {
//     return (
//       <div className="flex flex-col items-center justify-center py-16">
//         <XCircle className="h-16 w-16 text-gray-400 mb-4" />
//         <p className="text-xl text-gray-600">No flight data available</p>
//       </div>
//     )
//   }

//   return (
//     <div className="w-full max-w-7xl mx-auto px-4 py-8 bg-gradient-to-br from-blue-50/30 via-white to-purple-50/30 min-h-screen">
//       {/* Header */}
//       <div className="text-center mb-12">
//         <h1 className="text-4xl font-bold text-gray-800 mb-4" data-aos="fade-up">
//           Available Flights
//         </h1>
//         <p className="text-xl text-gray-600" data-aos="fade-up" data-aos-delay="100">
//           {processedFlights.length} flights found for your journey
//         </p>
//       </div>

//       {/* Flight Cards */}
//       <div className="space-y-8">
//         {paginatedFlights.map((flight, index) => {
//           const pricingInfoArray = Array.isArray(flight["air:AirPricingInfo"])
//             ? flight["air:AirPricingInfo"]
//             : [flight["air:AirPricingInfo"]].filter(Boolean)

//           const firstPricingInfo = pricingInfoArray[0]
//           const flightOptions = Array.isArray(firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"])
//             ? firstPricingInfo["air:FlightOptionsList"]["air:FlightOption"]
//             : [firstPricingInfo?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

//           const colorScheme = getColorScheme(bookingClass)
//           const { baseStyle, headerStyle, accentBg, accentColor, accentBorder, accentHover, accentGradient } =
//             colorScheme

//           const pricingInfoList = Array.isArray(flight["air:AirPricingInfo"])
//             ? flight["air:AirPricingInfo"]
//             : [flight["air:AirPricingInfo"]].filter(Boolean)

//           const isRefundable = pricingInfoList[0]?.Refundable

//           return (
//             <div key={flight.id} className={`${baseStyle} p-8 relative overflow-hidden`} data-aos="fade-up">
//               {/* Price and Refundable Status */}
//               <div className="absolute top-6 right-6 z-10 flex space-x-3">
//                 <span className={`px-6 py-3 rounded-2xl ${accentBg} text-white text-lg font-bold shadow-xl`}>
//                   Total: ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
//                 </span>
//                 <span
//                   className={`px-4 py-3 rounded-2xl ${isRefundable ? "bg-green-500" : "bg-red-500"} text-white text-sm font-bold shadow-xl flex items-center space-x-2`}
//                 >
//                   {isRefundable ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
//                   <span>{isRefundable ? "Refundable" : "Non Refundable"}</span>
//                 </span>
//               </div>

//               {/* Flight Options */}
//               <div
//                 className={`grid gap-8 ${flightOptions.length === 1 ? "grid-cols-1" : flightOptions.length === 2 ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"} mt-16`}
//               >
//                 {flightOptions.map((option, legIndex) => (
//                   <div key={`${flight.id}-leg-${legIndex}`} className="min-w-0">
//                     <div className={`p-4 rounded-t-2xl ${headerStyle} border-b-2 ${accentBorder}`}>
//                       <div className="flex items-center space-x-3">
//                         <MapPin className={`h-6 w-6 ${accentColor}`} />
//                         <p className={`text-xl font-bold ${accentColor}`}>
//                           {option.Origin} → {option.Destination}
//                         </p>
//                       </div>
//                     </div>
//                     {renderFlightCard(flight, legIndex, option)}
//                   </div>
//                 ))}
//               </div>

//               {/* Passenger Pricing Table */}
//               <div className="mt-8 bg-white/80 backdrop-blur-sm p-6 rounded-2xl border-2 border-gray-200 shadow-lg">
//                 <div className="flex items-center space-x-3 mb-6">
//                   <Users className={`h-6 w-6 ${accentColor}`} />
//                   <h3 className={`text-xl font-bold ${accentColor}`}>Passenger Pricing Details</h3>
//                 </div>

//                 <div className="overflow-x-auto">
//                   <table className="w-full border-collapse text-sm">
//                     <thead>
//                       <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
//                         <th className="p-4 text-left font-bold text-gray-700 border border-gray-300 rounded-tl-lg">
//                           Passenger
//                         </th>
//                         <th className="p-4 text-left font-bold text-gray-700 border border-gray-300">Base</th>
//                         <th className="p-4 text-left font-bold text-gray-700 border border-gray-300">Taxes</th>
//                         <th className="p-4 text-left font-bold text-gray-700 border border-gray-300">Total</th>
//                         <th className="p-4 text-left font-bold text-gray-700 border border-gray-300">Cancellation</th>
//                         <th className="p-4 text-left font-bold text-gray-700 border border-gray-300">Changes</th>
//                         <th className="p-4 text-left font-bold text-gray-700 border border-gray-300 rounded-tr-lg">
//                           Urbane Fee
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {pricingInfoList.map((pricing, idx) => (
//                         <tr key={idx} className="hover:bg-gray-50 transition-all duration-200">
//                           <td className="p-4 font-semibold border border-gray-300">
//                             {pricing["air:PassengerType"]?.Code || "ADT"}
//                           </td>
//                           <td className="p-4 border border-gray-300">
//                             ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
//                           </td>
//                           <td className="p-4 border border-gray-300">
//                             ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
//                           </td>
//                           <td className="p-4 font-bold border border-gray-300">
//                             ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
//                           </td>
//                           <td className="p-4 border border-gray-300">
//                             ₹
//                             {(
//                               stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
//                               stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
//                               0
//                             ).toLocaleString()}
//                           </td>
//                           <td className="p-4 border border-gray-300">
//                             ₹
//                             {(
//                               stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Amount"]) ||
//                               stripCurrency(pricing?.["air:ChangePenalty"]?.["air:Percentage"]) ||
//                               0
//                             ).toLocaleString()}
//                           </td>
//                           <td className="p-4 border border-gray-300">
//                             ₹{(() => {
//                               const cancelAmount = Number(
//                                 stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
//                                   stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
//                                   0,
//                               )
//                               const feeAmount = cancelAmount * 0.05
//                               return feeAmount.toLocaleString()
//                             })()}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>

//               {/* View Pricing Button */}
//               <div className="mt-6 flex justify-end">
//                 <button
//                   onClick={() => handlePreviewPricing(flight)}
//                   className={`px-8 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center space-x-3`}
//                 >
//                   <Eye className="h-5 w-5" />
//                   <span>View Pricing Details</span>
//                 </button>
//               </div>
//             </div>
//           )
//         })}
//       </div>

//       {renderPagination()}
//       {renderSelectedFlightSummary()}

//       {isSidebarOpen && (
//         <FareSidebar
//           isOpen={isSidebarOpen}
//           onClose={() => setIsSidebarOpen(false)}
//           segmentDetails={
//             Object.keys(selectedOptions)[0]
//               ? processedFlights.find((flight) => flight.id === Object.keys(selectedOptions)[0])
//               : null
//           }
//           onSelectFare={handleSelectFare}
//           onBookNow={() => setIsSidebarOpen(true)}
//           pricingSolution={pricingSolution}
//           isMultiCity={false}
//         />
//       )}
//     </div>
//   )
// }

// export default FlightCardListCombined

