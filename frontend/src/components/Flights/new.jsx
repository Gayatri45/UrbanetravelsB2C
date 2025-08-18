
"use client"

import { useState, useEffect } from "react"
import toast from "react-hot-toast"
import FareSidebar from "./FareSidebar"
import { useNavigate } from "react-router-dom"
import { flightsPricing } from "../../api/api"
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
} from "lucide-react"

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
  const [currentPage, setCurrentPage] = useState(1)
  const [bookingClass, setBookingClass] = useState("Economy")
  const [proceedClicked, setProceedClicked] = useState(false)
  const [expandedOptions, setExpandedOptions] = useState({})
  const [selectedFare, setSelectedFare] = useState(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState({})
  const [isPricingLoaded, setIsPricingLoaded] = useState(false)
  const [pricingSolution, setPricingSolution] = useState({})
  const [reservationFlight, setReservationFlight] = useState([])
  const [totalPassengers, setTotalPassengers] = useState()
  const [detailsOpenStates, setDetailsOpenStates] = useState({})
  const [showPricingDetails, setShowPricingDetails] = useState(false)

  const itemsPerPage = 10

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

  const handleSelectFlight = (flight, optionIndex, optIndex) => {
    const flightId = flight.id
    const newSelectedOptions = { ...selectedOptions }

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
  }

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

      const handleToggleDetails = () => {
        setDetailsOpenStates((prev) => ({
          ...prev,
          [optionKey]: !prev[optionKey],
        }))
      }

      return (
        <div
          key={optionKey}
          className={`group relative bg-white border transition-all duration-200 cursor-pointer hover:shadow-md ${
            isOptSelected
              ? "border-orange-300 shadow-sm ring-1 ring-orange-200"
              : "border-orange-200 hover:border-orange-300"
          } rounded-lg`}
          onClick={() => handleSelectFlight(flight, legIndex, optIndex)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              handleSelectFlight(flight, legIndex, optIndex)
            }
          }}
        >
          {/* Selection indicator */}
          {isOptSelected && (
            <div className="absolute top-3 right-3 w-5 h-5 bg-orange-600 rounded-full flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
          )}

          <div className="p-4">
            {/* Flight path header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <Plane className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-orange-900">
                    {bookingInfo[0].segmentDetails.Origin} →{" "}
                    {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
                  </div>
                  <div className="text-xs text-orange-500">
                    {bookingInfo[0].segmentDetails.Carrier} {bookingInfo[0].segmentDetails.FlightNumber}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-orange-900">
                  {calculateDuration(
                    bookingInfo[0].segmentDetails.DepartureTime,
                    bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime,
                  )}
                </div>
                <div className="text-xs text-orange-500">
                  {stops === 0 ? "Nonstop" : `${stops} stop${stops > 1 ? "s" : ""}`}
                </div>
              </div>
            </div>

            {/* Flight timeline */}
            <div className="flex items-center space-x-4 mb-4">
              {/* Departure */}
              <div className="flex-shrink-0 text-center">
                <div className="text-lg font-semibold text-orange-900">
                  {getTimeAndDateParts(bookingInfo[0].segmentDetails.DepartureTime).time}
                </div>
                <div className="text-xs text-orange-500 mt-1">{bookingInfo[0].segmentDetails.Origin}</div>
              </div>

              {/* Flight path */}
              <div className="flex-1 relative">
                <div className="flex items-center">
                  <div className="flex-1 border-t border-dashed border-orange-300"></div>

                  {stops > 0 && (
                    <div className="px-2">
                      <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                    </div>
                  )}

                  {stops === 0 && (
                    <div className="px-2">
                      <Zap className="w-3 h-3 text-emerald-500" />
                    </div>
                  )}

                  <div className="flex-1 border-t border-dashed border-orange-300"></div>
                </div>

                {stops > 0 && (
                  <div className="absolute -bottom-4 left-1/2 transform -tranorange-x-1/2">
                    <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded whitespace-nowrap">
                      {stopCities.join(", ")}
                    </div>
                  </div>
                )}
              </div>

              {/* Arrival */}
              <div className="flex-shrink-0 text-center">
                <div className="text-lg font-semibold text-orange-900">
                  {getTimeAndDateParts(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).time}
                </div>
                <div className="text-xs text-orange-500 mt-1">
                  {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
                </div>
              </div>
            </div>

            {/* Details toggle */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleToggleDetails()
              }}
              className="w-full flex items-center justify-center space-x-2 py-2 text-xs text-orange-600 hover:text-orange-900 transition-colors"
            >
              <Info className="w-3 h-3" />
              <span>{isDetailsOpen ? "Hide details" : "Show details"}</span>
              {isDetailsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Expanded details */}
            {isDetailsOpen && (
              <div className="mt-4 pt-4 border-t border-orange-100 space-y-4">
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

                  if (!segment) return null

                  return (
                    <div key={i} className="bg-orange-50 rounded-lg p-3">
                      {/* Airline info */}
                      <div className="flex items-center space-x-3 mb-3">
                        <img
                          src={getAirlineLogo(segment.Carrier) || "/placeholder.svg"}
                          alt={`${segment.Carrier} logo`}
                          className="w-8 h-8 rounded-full bg-white p-1"
                          onError={(e) => {
                            e.target.src = "/placeholder.svg?height=32&width=32&text=" + segment.Carrier
                          }}
                        />
                        <div>
                          <div className="text-sm font-medium text-orange-900">
                            {segment.Carrier} {segment.FlightNumber}
                          </div>
                          <div className="text-xs text-orange-500">
                            {segment.Equipment} • {formatTravelTimes(FlightDetail?.FlightTime)}
                          </div>
                        </div>
                      </div>

                      {/* Departure and arrival details */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="bg-white rounded p-2">
                          <div className="text-xs text-orange-500 mb-1">Departure</div>
                          <div className="text-sm font-medium text-orange-900">{departureParts.time}</div>
                          <div className="text-xs text-orange-500">{departureParts.date}</div>
                          {originTerminal && <div className="text-xs text-orange-500">Terminal {originTerminal}</div>}
                        </div>
                        <div className="bg-white rounded p-2">
                          <div className="text-xs text-orange-500 mb-1">Arrival</div>
                          <div className="text-sm font-medium text-orange-900">{arrivalParts.time}</div>
                          <div className="text-xs text-orange-500">{arrivalParts.date}</div>
                          {destinationTerminal && (
                            <div className="text-xs text-orange-500">Terminal {destinationTerminal}</div>
                          )}
                        </div>
                      </div>

                      {/* Layover info */}
                      {i < bookingInfo.length - 1 && (
                        <div className="bg-amber-50 border border-amber-200 rounded p-2 mb-3">
                          <div className="flex items-center space-x-2">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span className="text-xs font-medium text-amber-800">Layover in {segment.Destination}</span>
                          </div>
                          <div className="text-xs text-amber-600 mt-1">
                            {calculateDuration(segment.ArrivalTime, bookingInfo[i + 1].segmentDetails.DepartureTime)}
                          </div>
                        </div>
                      )}

                      {/* Additional info */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {fare?.["air:BaggageAllowance"] && (
                          <div className="flex items-center space-x-2">
                            <Luggage className="w-3 h-3 text-orange-500" />
                            <span className="text-orange-600">
                              {fare?.["air:BaggageAllowance"]?.["air:NumberOfPieces"] || "0"} pieces
                            </span>
                          </div>
                        )}
                        <div className="flex items-center space-x-2">
                          <CreditCard className="w-3 h-3 text-orange-500" />
                          <span className="text-orange-600">{fare?.FareBasis || "Standard"}</span>
                        </div>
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
      <div className="space-y-3">
        {Array.isArray(flightOption["air:Option"])
          ? flightOption["air:Option"].map((opt, idx) => renderFlightOption(opt, idx))
          : renderFlightOption(flightOption["air:Option"], 0)}
      </div>
    )
  }

  const renderSelectedFlightSummary = () => {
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

    return (
      <div className="mt-8 bg-white border border-orange-200 rounded-lg shadow-sm">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <h2 className="text-lg font-semibold text-orange-900">Selected Flight Summary</h2>
          </div>

          {flightOptions.map((option, optionIndex) => {
            const selectedOptIndex = selectedOptions[selectedFlightId]?.[optionIndex]?.optIndex
            if (selectedOptIndex === undefined) return null

            const airOption = Array.isArray(option?.["air:Option"])
              ? option["air:Option"]
              : [option?.["air:Option"]].filter(Boolean)

            const selectedOpt = airOption[selectedOptIndex]
            if (!selectedOpt) return null

            const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
              ? selectedOpt["air:BookingInfo"]
              : [selectedOpt?.["air:BookingInfo"]].filter(Boolean)

            return (
              <div key={`summary-option-${optionIndex}`} className="mb-4 p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <Plane className="w-4 h-4 text-orange-600" />
                  <span className="font-medium text-orange-900">
                    {option.Origin} → {option.Destination}
                  </span>
                </div>

                {bookingInfo.map((booking, i) => {
                  const segment = booking?.segmentDetails
                  const fare = booking?.fareInfoDetails
                  if (!segment) return null

                  return (
                    <div key={i} className="bg-white rounded p-3 mb-2 last:mb-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-orange-900">
                          {segment.Origin} → {segment.Destination}
                        </span>
                        <span className="text-xs text-orange-500">
                          {calculateDuration(segment.DepartureTime, segment.ArrivalTime)}
                        </span>
                      </div>
                      <div className="text-xs text-orange-600">
                        {segment.Carrier} {segment.FlightNumber} • {fare?.FareBasis || "Standard"}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })}

          {/* Pricing summary */}
          <div className="border-t border-orange-200 pt-4">
            <h3 className="text-sm font-medium text-orange-900 mb-3">Passenger Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {pricingInfoList.map((pricing, idx) => (
                <div key={idx} className="bg-orange-50 rounded p-3">
                  <div className="text-xs text-orange-500 mb-1">
                    {pricing["air:PassengerType"]?.Code === "ADT"
                      ? "Adult"
                      : pricing["air:PassengerType"]?.Code === "CNN"
                        ? "Child"
                        : pricing["air:PassengerType"]?.Code === "INF"
                          ? "Infant"
                          : "Passenger"}
                  </div>
                  <div className="text-sm font-semibold text-orange-900">
                    ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
                  </div>
                  <div className="text-xs text-orange-500">
                    Base: ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()} + Taxes: ₹
                    {(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end space-x-3 mt-6">
            {!isPricingLoaded && (
              <button
                onClick={handleProceed}
                disabled={proceedClicked}
                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                  proceedClicked
                    ? "bg-orange-100 text-orange-400 cursor-not-allowed"
                    : "bg-orange-900 text-white hover:bg-orange-800 shadow-sm"
                }`}
              >
                {proceedClicked ? (
                  <>
                    <div className="w-4 h-4 border-2 border-orange-300 border-t-orange-600 rounded-full animate-spin"></div>
                    <span>Loading...</span>
                  </>
                ) : (
                  <span>Load Pricing Options</span>
                )}
              </button>
            )}

            {isPricingLoaded && selectedFare && (
              <button
                onClick={gotoanotherpage}
                className="px-6 py-2.5 bg-orange-900 text-white rounded-lg text-sm font-medium hover:bg-orange-800 transition-all duration-200 flex items-center space-x-2 shadow-sm"
              >
                <span>Continue to Booking</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  useEffect(() => {
    console.log("selectedOptions updated:", selectedOptions)
  }, [selectedOptions])

  const handleProceed = async () => {
    console.log(selectedOptions)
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

        for (const optionIndex in selectedFlightOptions) {
          const optIndex = selectedFlightOptions[optionIndex].optIndex
          const flightOption = flightOptions[optionIndex]
          if (!flightOption) continue

          const airOption = Array.isArray(flightOption?.["air:Option"])
            ? flightOption["air:Option"]
            : [flightOption?.["air:Option"]].filter(Boolean)

          const selectedOpt = airOption[optIndex]
          if (!selectedOpt) continue

          const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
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
        }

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
        const selectedFlight = processedFlights.find((flight) => flight.id === flightId)
        if (!selectedFlight) continue

        const pricingInfoList = Array.isArray(selectedFlight["air:AirPricingInfo"])
          ? selectedFlight["air:AirPricingInfo"]
          : [selectedFlight["air:AirPricingInfo"]].filter(Boolean)

        const flightOptions = Array.isArray(pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
          ? pricingInfoList[0]["air:FlightOptionsList"]["air:FlightOption"]
          : [pricingInfoList[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]].filter(Boolean)

        const selectedFlightOptions = updatedSelectedOptions[flightId]
        const selectedSegments = []

        for (const optionIndex in selectedFlightOptions) {
          const optIndex = selectedFlightOptions[optionIndex].optIndex
          const flightOption = flightOptions[optionIndex]
          if (!flightOption) continue

          const airOption = Array.isArray(flightOption?.["air:Option"])
            ? flightOption["air:Option"]
            : [flightOption?.["air:Option"]].filter(Boolean)

          const selectedOpt = airOption[optIndex]
          if (!selectedOpt) continue

          const bookingInfo = Array.isArray(selectedOpt?.["air:BookingInfo"])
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
    }
  }

  if (!flightsData || flightsData.length === 0) {
    return (
      <div className="min-h-96 flex items-center justify-center"> 
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plane className="w-8 h-8 text-orange-400" />
          </div>
          <h3 className="text-lg font-medium text-orange-900 mb-2">No flights available</h3>
          <p className="text-orange-600">
            We couldn't find any flights matching your search criteria. Try adjusting your dates or destinations.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-orange-50 w-full">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white border border-orange-200 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <Plane className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-orange-900">Available Flights</h1>
                  <p className="text-sm text-orange-600">{processedFlights.length} flights found</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-xs text-orange-600">
                  <Shield className="w-4 h-4" />
                  <span>Secure booking</span>
                </div>
                <div className="flex items-center space-x-2 text-xs text-orange-600">
                  <Users className="w-4 h-4" />
                  <span>
                    {(searchParams.adults || 1) + (searchParams.children || 0) + (searchParams.infants || 0)} passengers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flight cards */}
        <div className="space-y-6">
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
              <div key={flight.id} className="bg-white border border-orange-200 rounded-lg shadow-sm overflow-hidden">
                {/* Flight header */}
                <div className="bg-orange-50 border-b border-orange-200 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                        <Plane className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <div className="font-medium text-orange-900">
                          {tripType === "round-trip"
                            ? `${flightOptions[0].Origin} ⇄ ${flightOptions[0].Destination}`
                            : flightOptions.map((opt, index) => (
                                <span key={index}>
                                  {opt.Origin} → {opt.Destination}
                                  {index !== flightOptions.length - 1 && " • "}
                                </span>
                              ))}
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-orange-500 mt-1">
                          <span>{tripType === "round-trip" ? "Round Trip" : "Multi-City"}</span>
                          <span>•</span>
                          <span>{bookingClass}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-2xl font-semibold text-orange-900">
                          ₹{(stripCurrency(flight.pricePoint.TotalPrice) || 0).toLocaleString()}
                        </div>
                        <div className="text-xs text-orange-500">Total for all passengers</div>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          isRefundable ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {isRefundable ? "Refundable" : "Non-refundable"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Flight options */}
                <div className="p-4">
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
                        <div className="flex items-center space-x-2 pb-2 border-b border-orange-100">
                          <Plane className="w-3 h-3 text-orange-500" />
                          <span className="text-sm font-medium text-orange-700">
                            {option.Origin} → {option.Destination}
                          </span>
                        </div>
                        {renderFlightCard(flight, legIndex, option)}
                      </div>
                    ))}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-orange-100">
                    <button
                      onClick={() => setShowPricingDetails(!showPricingDetails)}
                      className="flex items-center space-x-2 px-4 py-2 text-sm text-orange-600 hover:text-orange-900 hover:bg-orange-50 rounded-lg transition-colors"
                    >
                      <Info className="w-4 h-4" />
                      <span>{showPricingDetails ? "Hide pricing details" : "Show pricing details"}</span>
                    </button>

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

                          setTimeout(() => {
                            console.log("After setSelectedOptions:", selectedOptions)
                          }, 0)

                          handlePreviewPricing(newSelectedOptions)
                        } else {
                          handleProceed()
                        }
                      }}
                      className="px-6 py-2 bg-orange-900 text-white rounded-lg text-sm font-medium hover:bg-orange-800 transition-colors"
                    >
                      View pricing details
                    </button>
                  </div>

                  {/* Pricing details table */}
                  {showPricingDetails && (
                    <div className="mt-4 pt-4 border-t border-orange-100">
                      <div className="bg-orange-50 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-orange-900 mb-3">Detailed Pricing</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-orange-200">
                                <th className="text-left py-2 font-medium text-orange-700">Passenger</th>
                                <th className="text-left py-2 font-medium text-orange-700">Count</th>
                                <th className="text-left py-2 font-medium text-orange-700">Base</th>
                                <th className="text-left py-2 font-medium text-orange-700">Taxes</th>
                                <th className="text-left py-2 font-medium text-orange-700">Total</th>
                                <th className="text-left py-2 font-medium text-orange-700">Cancel Fee</th>
                                <th className="text-left py-2 font-medium text-orange-700">Change Fee</th>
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
                                    <tr key={idx} className="border-b border-orange-100 hover:bg-white">
                                      <td className="py-2 text-orange-900">
                                        {(() => {
                                          const code = passengerType[0]?.Code || "ADT"
                                          const count = passengerType.length
                                          if (code === "ADT") return count > 1 ? "Adults" : "Adult"
                                          if (code === "CNN") return count > 1 ? "Children" : "Child"
                                          if (code === "INF") return count > 1 ? "Infants" : "Infant"
                                          return code
                                        })()}
                                      </td>
                                      <td className="py-2 text-orange-600">{passengerType.length}</td>
                                      <td className="py-2 text-orange-600">
                                        ₹{(stripCurrency(pricing.BasePrice) || 0).toLocaleString()}
                                      </td>
                                      <td className="py-2 text-orange-600">
                                        ₹{(stripCurrency(pricing.Taxes) || 0).toLocaleString()}
                                      </td>
                                      <td className="py-2 font-medium text-orange-900">
                                        ₹{(stripCurrency(pricing.TotalPrice) || 0).toLocaleString()}
                                      </td>
                                      <td className="py-2 text-red-600">
                                        ₹
                                        {(
                                          stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Amount"]) ||
                                          stripCurrency(pricing?.["air:CancelPenalty"]?.["air:Percentage"]) ||
                                          0
                                        ).toLocaleString()}
                                      </td>
                                      <td className="py-2 text-amber-600">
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
        </div>

        {/* Selected flight summary */}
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
