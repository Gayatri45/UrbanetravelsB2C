"use client"

import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronLeft,
  Plane,
  Users,
  UserCircle,
  Calendar,
  Briefcase,
  User,
  Mail,
  Phone,
  Armchair,
  ShoppingBag,
  Shield,
  Gift,
  Clock,
  Percent,
  Edit,
  DollarSign,
  MapPin,
} from "lucide-react"

const AddUrbaneChargesPage = () => {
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
    addOns,traveler,
    travelers,
    airSegmentsReserv,
    carrierInfoList,
    flightTotal,
    seatsTotal,
    totalAddons,
    savedTravelerDetails,
    outboundFlights,
    returnFlights,
    tripType,
    isInternational,
    segments,
    totalSelectedSeats,
    // setAddOnsSkipped,
    // handleAddOnsModalContinue,
    totalAddOnsSelected
  } = location.state || {}

  console.log(flightTotal)

  // Markup state
  const [markupData, setMarkupData] = useState({
    flightMarkup: { type: "percentage", value: 0 },
    seatMarkup: { type: "percentage", value: 0 },
    baggageMarkup: { type: "percentage", value: 0 },
    addonsMarkup: { type: "percentage", value: 0 },
  })

  const [successMessage, setSuccessMessage] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [summarypassengerDetails, setPassengerDetails] = useState({
    adults: [],
    children: [],
    infants: [],
    contact: {    
    },
  })
  const [summaryaddOnsSkipped, setAddOnsSkipped] = useState(false)
  // Loading states for individual buttons
  const [buttonLoading, setButtonLoading] = useState({
    nextStep: false,
    prevStep: false,
    seatSelection: false,
    addOns: false,
    completeBooking: false,
    saveTraveler: false,
  })
  const handleAddOnsModalContinue = async () => {
    // setShowAddOnsModal(false)
    console.log("set AddsOns Skipped is false");
    // setAddOnsSkipped(false)
    // setButtonLoading((prev) => ({ ...prev, addOns: true }))
    // await handleMerchandisingOfferMap()
    // setCurrentStep(4)
    // setButtonLoading((prev) => ({ ...prev, addOns: false }))
  }



  // Calculate markup amounts
  const calculateMarkup = (baseAmount, markup) => {
    if (markup.type === "percentage") {
      return (baseAmount * markup.value) / 100
    }
    return markup.value
  }

  const flightMarkupAmount = calculateMarkup(flightTotal || 0, markupData.flightMarkup)
  const seatMarkupAmount = calculateMarkup(seatsTotal || 0, markupData.seatMarkup)
  const baggageMarkupAmount = calculateMarkup(0, markupData.baggageMarkup) // Calculate from baggage total
  const addonsMarkupAmount = calculateMarkup(totalAddons || 0, markupData.addonsMarkup)

  const totalMarkup = flightMarkupAmount + seatMarkupAmount + baggageMarkupAmount + addonsMarkupAmount
  const finalTotal = (totalPrice || 0) + totalMarkup

  const handleMarkupChange = (category, field, value) => {
    setMarkupData((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: field === "value" ? Number.parseFloat(value) || 0 : value,
      },
    }))
  }

  const handleSaveMarkup = async () => {
    setIsLoading(true)
    try {
      // Here you would save the markup data to your backend
      console.log("Saving markup data:", markupData)
      setSuccessMessage("Markup saved successfully!")
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setError("Failed to save markup")
      setTimeout(() => setError(""), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  // const handleProceedToPayment = () => {
  //   navigate("/payment", {
  //     state: {
  //       ...location.state,
  //       markupData,
  //       totalMarkup,
  //       finalTotal,
  //     },
  //   })
  // }

  // Helper function to render flight segments
  const renderFlightSegment = (segment, idx) => {
    if (!segment || !segment.Origin || !segment.Destination) return null

    return (
      <div key={idx} className="mb-3 last:mb-0">
        <div className="flex justify-between items-center mb-1">
          <span className="font-medium text-base">
            {segment.Origin} → {segment.Destination}
          </span>
          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
            {segment.Carrier} {segment.FlightNumber}
          </span>
        </div>
        <div className="flex items-center text-xs text-gray-600 space-x-3">
          <div className="flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            <span>
              {new Date(segment.DepartureTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
          <div className="flex items-center">
            <Calendar className="w-3 h-3 mr-1" />
            <span>{new Date(segment.DepartureTime).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    )
  }

  const renderFlights = () => {
    if (tripType === "one-way") {
      const segmentsToRender = isInternational
        ? Array.isArray(outboundFlights?.airSegments)
          ? outboundFlights.airSegments
          : [outboundFlights?.airSegments].filter(Boolean)
        : Array.isArray(outboundFlights?.airSegments)
          ? outboundFlights.airSegments
          : [outboundFlights?.airSegments].filter(Boolean)

      return segmentsToRender.length > 0 ? (
        <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
          <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            Outbound Flight
          </h4>
          {segmentsToRender.map((segment, idx) => renderFlightSegment(segment, idx))}
        </div>
      ) : null
    } else if (tripType === "round-trip") {
      if (isInternational) {
        const { outboundFlight, returnFlight } = segments?.airSegments || {}
        return (
          <>
            {outboundFlight?.airSegments?.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100 mb-4">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Outbound Flight
                </h4>
                {Array.isArray(outboundFlight.airSegments)
                  ? outboundFlight.airSegments.map((segment, idx) => renderFlightSegment(segment, idx))
                  : renderFlightSegment(outboundFlight.airSegments, 0)}
              </div>
            )}
            {returnFlight?.airSegments?.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Return Flight
                </h4>
                {Array.isArray(returnFlight.airSegments)
                  ? returnFlight.airSegments.map((segment, idx) => renderFlightSegment(segment, idx))
                  : renderFlightSegment(returnFlight.airSegments, 0)}
              </div>
            )}
          </>
        )
      } else {
        const outboundSegments = Array.isArray(outboundFlights?.airSegments)
          ? outboundFlights.airSegments
          : [outboundFlights?.airSegments].filter(Boolean)
        const returnSegments = Array.isArray(returnFlights?.airSegments)
          ? returnFlights.airSegments
          : [returnFlights?.airSegments].filter(Boolean)

        return (
          <>
            {outboundSegments.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100 mb-4">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Outbound Flight
                </h4>
                {outboundSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
              </div>
            )}
            {returnSegments.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Return Flight
                </h4>
                {returnSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
              </div>
            )}
          </>
        )
      }
    }
    return null
  }

  const MarkupInput = ({ label, category, baseAmount, icon: Icon }) => (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <Icon className="w-5 h-5 text-blue-600 mr-2" />
          <span className="font-medium text-gray-800">{label}</span>
        </div>
        <span className="text-sm text-gray-600">Base: ₹{baseAmount?.toLocaleString() || 0}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
          <select
            value={markupData[category].type}
            onChange={(e) => handleMarkupChange(category, "type", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Value</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={markupData[category].value}
            onChange={(e) => handleMarkupChange(category, "value", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Markup Amount</label>
          <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-md text-sm font-medium text-green-700">
            ₹{calculateMarkup(baseAmount || 0, markupData[category]).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  )

  const handleProceedToPayment = () => {    
    navigate("/payment-gateway", {
      state: {
        data,
        passengerDetails,
        totalPrice,
        traceId: data.traceId,
        seatsSkipped,
        addOnsSkipped,
        selectedSeats,
        addOns,
        alloptionalServicesBaggage,
        traveler,
        airSegmentsReserv,
        carrierInfoList,
      },
    })
  }

  const editTravelerDetails = () => {
    // Set passenger details to the saved details for editing
    setPassengerDetails(savedTravelerDetails)
    // Go back to step 2 (traveler details step)
    navigate("/travelerDetails?step=2")
  }

  const navigateToAddOns = () => {
    setAddOnsSkipped(false)
    handleAddOnsModalContinue()
    navigate("/travelerDetails?step=4")
    setShowSummaryView(false)
    setCurrentStep(4)
  }

  console.log(savedTravelerDetails)

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center mb-6">
          <button onClick={() => navigate(-1)} className="mr-4 p-2 hover:bg-gray-200 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center">
            <Percent className="w-8 h-8 mr-2 text-purple-600" />
            Add Markup & Review Booking
          </h1>
        </div>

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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Booking Details */}
       
        <div className="lg:col-span-2 space-y-6">
        {/* Flight Information Card */}
        <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-blue-900 flex items-center">
              <div className="bg-blue-500 p-2 rounded-full mr-3">
                <Plane className="w-5 h-5 text-white" />
              </div>
              Flight Details
            </h3>
            <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
              {tripType}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderFlights()}
          </div>

          <div className="mt-4 bg-white/50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Users className="w-4 h-4 text-blue-600 mr-2" />
                <span className="font-medium text-blue-800 text-sm">
                  {travelers.adults} Adult{travelers.adults > 1 ? "s" : ""}
                  {travelers.children > 0 && `, ${travelers.children} Child${travelers.children > 1 ? "ren" : ""}`}
                  {travelers.infants > 0 && `, ${travelers.infants} Infant${travelers.infants > 1 ? "s" : ""}`}
                </span>
              </div>
              <div className="text-right">
                <div className="text-xl font-semibold text-blue-900">₹{flightTotal.toLocaleString()}</div>
                <div className="text-xs text-blue-600">Base Fare</div>
              </div>
            </div>
          </div>
        </div>

        {/* Traveler Details Card */}
        <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-amber-50 to-orange-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-amber-900 flex items-center">
              <div className="bg-amber-500 p-2 rounded-full mr-3">
                <UserCircle className="w-5 h-5 text-white" />
              </div>
              Traveler Details
            </h3>
            <button
              onClick={editTravelerDetails}
              className="flex items-center bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
            >
              <Edit className="w-3 h-3 mr-1" />
              Edit
            </button>
          </div>

          <div className="space-y-4">
            {/* Adults */}
            {savedTravelerDetails?.adults?.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-amber-100">
                <h4 className="font-semibold text-amber-800 mb-3 flex items-center">
                  <div className="w-6 h-6 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center mr-2 text-xs font-semibold">
                    A
                  </div>
                  Adults ({savedTravelerDetails.adults.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {savedTravelerDetails.adults.map((adult, index) => (
                    <div key={index} className="bg-white rounded-md p-3 border border-amber-50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800 text-base">
                          {adult.firstName} {adult.lastName}
                        </span>
                        <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full">
                          Adult {index + 1}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          DOB: {adult.dob}
                        </div>
                        {adult.passportNumber && (
                          <div className="flex items-center">
                            <Briefcase className="w-3 h-3 mr-1" />
                            Passport: {adult.passportNumber}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Children */}
            {savedTravelerDetails?.children?.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-sky-100">
                <h4 className="font-semibold text-sky-800 mb-3 flex items-center">
                  <div className="w-6 h-6 rounded-full bg-sky-200 text-sky-800 flex items-center justify-center mr-2 text-xs font-semibold">
                    C
                  </div>
                  Children ({savedTravelerDetails.children.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {savedTravelerDetails.children.map((child, index) => (
                    <div key={index} className="bg-white rounded-md p-3 border border-sky-50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800 text-base">
                          {child.firstName} {child.lastName}
                        </span>
                        <span className="text-xs bg-sky-200 text-sky-800 px-2 py-1 rounded-full">
                          Child {index + 1}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          DOB: {child.dob}
                        </div>
                        {child.age && (
                          <div className="flex items-center">
                            <User className="w-3 h-3 mr-1" />
                            Age: {child.age}
                          </div>
                        )}
                        {child.passportNumber && (
                          <div className="flex items-center">
                            <Briefcase className="w-3 h-3 mr-1" />
                            Passport: {child.passportNumber}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Infants */}
            {savedTravelerDetails?.infants?.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-purple-100">
                <h4 className="font-semibold text-purple-800 mb-3 flex items-center">
                  <div className="w-6 h-6 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center mr-2 text-xs font-semibold">
                    I
                  </div>
                  Infants ({savedTravelerDetails.infants.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {savedTravelerDetails.infants.map((infant, index) => (
                    <div key={index} className="bg-white rounded-md p-3 border border-purple-50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800 text-base">
                          {infant.firstName} {infant.lastName}
                        </span>
                        <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                          Infant {index + 1}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          DOB: {infant.dob}
                        </div>
                        {infant.passportNumber && (
                          <div className="flex items-center">
                            <Briefcase className="w-3 h-3 mr-1" />
                            Passport: {infant.passportNumber}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Information */}
            <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
              <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                <div className="w-6 h-6 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center mr-2 text-xs font-semibold">
                  @
                </div>
                Contact Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-white rounded-md p-3 border border-blue-50">
                  <div className="flex items-center mb-1">
                    <Mail className="w-3 h-3 text-blue-600 mr-1" />
                    <span className="font-medium text-gray-700">Email:</span>
                  </div>
                  <div className="text-gray-600">{savedTravelerDetails.contact?.email ? savedTravelerDetails.contact?.email : ''}</div>
                </div>
                <div className="bg-white rounded-md p-3 border border-blue-50">
                  <div className="flex items-center mb-1">
                    <Phone className="w-3 h-3 text-green-600 mr-1" />
                    <span className="font-medium text-gray-700">Phone:</span>
                  </div>
                  <div className="text-gray-600">{savedTravelerDetails.contact?.phone ? savedTravelerDetails.contact?.phone : ''}</div>
                </div>
                <div className="md:col-span-2 bg-white rounded-md p-3 border border-blue-50">
                  <div className="flex items-center mb-1">
                    <MapPin className="w-3 h-3 text-purple-600 mr-1" />
                    <span className="font-medium text-gray-700">Address:</span>
                  </div>
                  <div className="text-gray-600">
                    {savedTravelerDetails.contact?.addressLine}, {savedTravelerDetails.contact?.city},{" "}
                    {savedTravelerDetails.contact?.state} {savedTravelerDetails.contact?.postalCode},{" "}
                    {savedTravelerDetails.contact?.country}
                  </div>
                </div>
                {savedTravelerDetails.contact?.gstNumber && (
                  <div className="md:col-span-2 bg-white rounded-md p-3 border border-blue-50">
                    <div className="flex items-center mb-1">
                      <Briefcase className="w-3 h-3 text-amber-600 mr-1" />
                      <span className="font-medium text-gray-700">GST Number:</span>
                    </div>
                    <div className="text-gray-600">{savedTravelerDetails.contact.gstNumber}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Seat Selection Card */}
        <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-green-900 flex items-center">
              <div className="bg-green-500 p-2 rounded-full mr-3">
                <Armchair className="w-5 h-5 text-white" />
              </div>
              Seat Selection
            </h3>
            <button
              onClick={() => navigateToSeatSelection()}
              className="flex items-center bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
            >
              {totalSelectedSeats > 0 ? (
                <>
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </>
              ) : (
                <>
                  <Armchair className="w-3 h-3 mr-1" />
                  Choose
                </>
              )}
            </button>
          </div>

          {totalSelectedSeats > 0 ? (
            <div className="space-y-3">
              <div className="bg-white/80 rounded-lg p-4 border border-green-100">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-green-800 font-semibold text-base flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    {totalSelectedSeats} seats selected
                  </span>
                  <span className="text-xl font-semibold text-green-900">₹{seatsTotal.toLocaleString()}</span>
                </div>

                {Object.keys(selectedSeats).map((segmentId) => {
                  const segmentSeats = selectedSeats[segmentId];
                  if (!segmentSeats || segmentSeats.length === 0) return null;

                  const firstSeat = segmentSeats[0];
                  const flightInfo = firstSeat.segmentInfo || {};

                  return (
                    <div key={segmentId} className="bg-white rounded-md p-3 border border-green-50 mb-3 last:mb-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <Plane className="w-3 h-3 text-green-600 mr-1" />
                          <span className="font-medium text-green-800 text-sm">
                            {flightInfo.origin} → {flightInfo.destination}
                          </span>
                        </div>
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                          {flightInfo.carrier} {flightInfo.flightNumber}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {segmentSeats.map((seat, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-green-50 rounded-md p-2">
                            <div className="flex items-center">
                              <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center mr-2">
                                <User className="w-3 h-3 text-green-700" />
                              </div>
                              <div>
                                <div className="font-medium text-gray-800 text-sm">{seat.passengerName}</div>
                                <div className="text-xs text-gray-600">Seat {seat.seatNumber}</div>
                              </div>
                            </div>
                            <span className="font-semibold text-green-700 text-sm">₹{seat.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white/80 rounded-lg p-4 border border-green-100 text-center">
              <Armchair className="w-12 h-12 text-green-400 mx-auto mb-2" />
              <h4 className="font-semibold text-green-800 mb-1">No seats selected</h4>
              <p className="text-green-600 text-sm mb-3">
                Select your preferred seats for a better travel experience.
              </p>
              <button
                className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
                onClick={() => navigateToSeatSelection()}
              >
                Select Seats
              </button>
            </div>
          )}
        </div>

        {/* Add-ons Card */}
        <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-purple-50 to-pink-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-purple-900 flex items-center">
              <div className="bg-purple-500 p-2 rounded-full mr-3">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              Add-ons & Extras
            </h3>
            <button
              onClick={navigateToAddOns}
              className="flex items-center bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
            >
              {totalAddOnsSelected > 0 ? (
                <>
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3 h-3 mr-1" />
                  Choose
                </>
              )}
            </button>
          </div>

          {totalAddOnsSelected > 0 ? (
            <div className="space-y-3">
              <div className="bg-white/80 rounded-lg p-4 border border-purple-100">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-purple-800 font-semibold text-base flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    {totalAddOnsSelected} add-ons selected
                  </span>
                  <span className="text-xl font-semibold text-purple-900">₹{totalAddons}</span>
                </div>

                {Object.keys(addOns).map((category) => {
                  if (category === "insurance" && addOns.insurance) {
                    return (
                      <div key={category} className="bg-white rounded-md p-3 border border-purple-50 mb-3 last:mb-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center">
                            <Shield className="w-4 h-4 text-purple-600 mr-1" />
                            <span className="font-medium text-purple-800 text-sm">Travel Insurance</span>
                          </div>
                          <span className="font-semibold text-purple-700 text-sm">₹{addOns.insurance.price}</span>
                        </div>
                        <div className="text-xs text-gray-600">{addOns.insurance.name}</div>
                      </div>
                    );
                  }
                  const itemsObj = addOns[category];
                  if (category !== "seats" && itemsObj && typeof itemsObj === "object" && Object.keys(itemsObj).length > 0) {
                    return (
                      <div key={category} className="bg-white rounded-md p-3 border border-purple-50 mb-3 last:mb-0">
                        <div className="flex items-center mb-2">
                          <Gift className="w-4 h-4 text-purple-600 mr-1" />
                          <span className="font-medium text-purple-800 text-sm capitalize">
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {Object.entries(itemsObj).map(([travelerKey, item]) =>{
                            console.log(item)
                            return  (
                            <div key={travelerKey} className="flex justify-between items-center bg-purple-50 rounded-md p-2">
                              <div>
                                <div className="font-medium text-gray-800 text-sm">{item?.optionalService?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description']}</div>
                                {item.passenger && (
                                  <div className="text-xs text-gray-600">For: {item.passenger}</div>
                                )}
                              </div>
                              <span className="font-semibold text-purple-700 text-sm">₹{stripCurrency(item?.optionalService?.ApproximateTotalPrice)}</span>
                            </div>
                          )
                          })}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white/80 rounded-lg p-4 border border-purple-100 text-center">
              <ShoppingBag className="w-12 h-12 text-purple-400 mx-auto mb-2" />
              <h4 className="font-semibold text-purple-800 mb-1">No add-ons selected</h4>
              <p className="text-purple-600 text-sm mb-3">
                Add meals, baggage, or insurance to enhance your trip.
              </p>
              <button
                className="bg-purple-500 hover:bg-purple-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
                onClick={navigateToAddOns}
              >
                Browse Add-ons
              </button>
            </div>
          )}
        </div>

        {/* Complete Booking Card */}
        <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
          <h3 className="text-xl font-semibold text-green-900 flex items-center mb-4">
            <div className="bg-green-500 p-2 rounded-full mr-3">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            Complete Your Booking
          </h3>

          <div className="bg-white/80 rounded-lg p-4 border border-green-100 mb-4">
            <h4 className="font-semibold text-green-800 mb-2">Booking Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="bg-white rounded-md p-2 border border-green-50">
                <div className="text-xl font-semibold text-green-700">{travelers.adults + travelers.children}</div>
                <div className="text-xs text-gray-600">Passengers</div>
              </div>
              <div className="bg-white rounded-md p-2 border border-green-50">
                <div className="text-xl font-semibold text-blue-700">{totalSelectedSeats}</div>
                <div className="text-xs text-gray-600">Seats</div>
              </div>
              <div className="bg-white rounded-md p-2 border border-green-50">
                <div className="text-xl font-semibold text-purple-700">{totalAddOnsSelected}</div>
                <div className="text-xs text-gray-600">Add-ons</div>
              </div>
              <div className="bg-white rounded-md p-2 border border-green-50">
                <div className="text-xl font-semibold text-green-700">₹{totalPrice.toLocaleString()}</div>
                <div className="text-xs text-gray-600">Total</div>
              </div>
            </div>
          </div>

          {/* <button
            onClick={handleNavigateToPayment}
            disabled={buttonLoading.completeBooking}
            className={`flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base w-full md:w-auto ${
              buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {buttonLoading.completeBooking ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5 mr-2" />
                Proceed to Payment
              </>
            )}
          </button> */}

        <div className="flex justify-between">
          {/* <button
            onClick={handlePrevStep}
            disabled={buttonLoading.prevStep}
            className={`border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-lg transition duration-200 flex items-center shadow-sm hover:shadow ${
              buttonLoading.prevStep ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {buttonLoading.prevStep ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Loading...
              </>
            ) : (
              <>
                <ChevronLeft className="mr-2 w-5 h-5" />
                Back
              </>
            )}
          </button> */}

          {/* <button
            onClick={handleNavigateAddMarkUpPage}
            disabled={buttonLoading.completeBooking}
            className={`flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base ${
              buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {buttonLoading.completeBooking ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 mr-2" />
                Add Markup
              </>
            )}
          </button> */}

          <button
            onClick={handleProceedToPayment}
            disabled={buttonLoading.completeBooking}
            className={`flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base ${
              buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {buttonLoading.completeBooking ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5 mr-2" />
                Proceed to Payment
              </>
            )}
          </button>
        </div>
          <div className="mt-3 text-center text-xs text-green-700">
            <Shield className="w-3 h-3 inline mr-1" />
            Secure payment • 24-hour refund
          </div>
        </div>
      </div>

          {/* Right Column - Markup Controls & Summary */}
          <div className="space-y-6">
            {/* Markup Controls */}
            <div className="rounded-xl shadow-md p-6 bg-white">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
                <div className="bg-purple-500 p-2 rounded-full mr-3">
                  <Percent className="w-5 h-5 text-white" />
                </div>
                Add Markup
              </h3>

              <div className="space-y-4">
                <MarkupInput label="Flight Price" category="flightMarkup" baseAmount={flightTotal} icon={Plane} />

                {seatsTotal > 0 && (
                  <MarkupInput label="Seat Selection" category="seatMarkup" baseAmount={seatsTotal} icon={Armchair} />
                )}

                <MarkupInput label="Baggage" category="baggageMarkup" baseAmount={0} icon={ShoppingBag} />

                {totalAddons > 0 && (
                  <MarkupInput label="Add-on Services" category="addonsMarkup" baseAmount={totalAddons} icon={Gift} />
                )}
              </div>
            </div>

            {/* Price Summary */}
            <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
              <h3 className="text-xl font-semibold text-green-900 flex items-center mb-4">
                <div className="bg-green-500 p-2 rounded-full mr-3">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                Price Summary
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-green-200">
                  <span className="text-green-800">Base Flight Price</span>
                  <span className="font-semibold">₹{(flightTotal || 0).toLocaleString()}</span>
                </div>

                {seatsTotal > 0 && (
                  <div className="flex justify-between items-center py-2 border-b border-green-200">
                    <span className="text-green-800">Seats</span>
                    <span className="font-semibold">₹{seatsTotal.toLocaleString()}</span>
                  </div>
                )}

                {totalAddons > 0 && (
                  <div className="flex justify-between items-center py-2 border-b border-green-200">
                    <span className="text-green-800">Add-ons</span>
                    <span className="font-semibold">₹{totalAddons.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between items-center py-2 border-b border-green-200">
                  <span className="text-green-800">Subtotal</span>
                  <span className="font-semibold">₹{(totalPrice || 0).toLocaleString()}</span>
                </div>

                <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-purple-800 font-medium">Total Markup</span>
                    <span className="font-semibold text-purple-900">₹{totalMarkup.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-purple-600 space-y-1">
                    {flightMarkupAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Flight markup</span>
                        <span>₹{flightMarkupAmount.toLocaleString()}</span>
                      </div>
                    )}
                    {seatMarkupAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Seat markup</span>
                        <span>₹{seatMarkupAmount.toLocaleString()}</span>
                      </div>
                    )}
                    {baggageMarkupAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Baggage markup</span>
                        <span>₹{baggageMarkupAmount.toLocaleString()}</span>
                      </div>
                    )}
                    {addonsMarkupAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Add-ons markup</span>
                        <span>₹{addonsMarkupAmount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center py-3 border-t-2 border-green-300 bg-green-100 rounded-lg px-3">
                  <span className="text-green-900 font-bold text-lg">Final Total</span>
                  <span className="font-bold text-green-900 text-xl">₹{finalTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleSaveMarkup}
                disabled={isLoading}
                className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Save Markup
                  </>
                )}
              </button>

              <button
                onClick={handleProceedToPayment}
                className="w-full flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                <CreditCard className="w-5 h-5 mr-2" />
                Proceed to Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AddUrbaneChargesPage




  //  <div className="lg:col-span-2 space-y-6">
  //           {/* Flight Information Card */}
  //           <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
  //             <div className="flex items-center justify-between mb-4">
  //               <h3 className="text-xl font-semibold text-blue-900 flex items-center">
  //                 <div className="bg-blue-500 p-2 rounded-full mr-3">
  //                   <Plane className="w-5 h-5 text-white" />
  //                 </div>
  //                 Flight Details
  //               </h3>
  //               <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">{tripType}</div>
  //             </div>

  //             <div className="space-y-4">{renderFlights()}</div>

  //             <div className="mt-4 bg-white/50 rounded-lg p-3">
  //               <div className="flex items-center justify-between">
  //                 <div className="flex items-center">
  //                   <Users className="w-4 h-4 text-blue-600 mr-2" />
  //                   <span className="font-medium text-blue-800 text-sm">
  //                     {travelers?.adults || 0} Adult{(travelers?.adults || 0) > 1 ? "s" : ""}
  //                     {(travelers?.children || 0) > 0 &&
  //                       `, ${travelers.children} Child${travelers.children > 1 ? "ren" : ""}`}
  //                     {(travelers?.infants || 0) > 0 &&
  //                       `, ${travelers.infants} Infant${travelers.infants > 1 ? "s" : ""}`}
  //                   </span>
  //                 </div>
  //                 <div className="text-right">
  //                   <div className="text-xl font-semibold text-blue-900">₹{(flightTotal || 0).toLocaleString()}</div>
  //                   <div className="text-xs text-blue-600">Base Fare</div>
  //                 </div>
  //               </div>
  //             </div>
  //           </div>

  //           {/* Traveler Details Card */}
  //           {savedTravelerDetails && (
  //             <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-amber-50 to-orange-100">
  //               <h3 className="text-xl font-semibold text-amber-900 flex items-center mb-4">
  //                 <div className="bg-amber-500 p-2 rounded-full mr-3">
  //                   <UserCircle className="w-5 h-5 text-white" />
  //                 </div>
  //                 Traveler Details
  //               </h3>

  //               <div className="space-y-4">
  //                 {/* Adults */}
  //                 {savedTravelerDetails?.adults?.length > 0 && (
  //                   <div className="bg-white/80 rounded-lg p-4 border border-amber-100">
  //                     <h4 className="font-semibold text-amber-800 mb-3 flex items-center">
  //                       <div className="w-6 h-6 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center mr-2 text-xs font-semibold">
  //                         A
  //                       </div>
  //                       Adults ({savedTravelerDetails.adults.length})
  //                     </h4>
  //                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
  //                       {savedTravelerDetails.adults.map((adult, index) => (
  //                         <div key={index} className="bg-white rounded-md p-3 border border-amber-50">
  //                           <div className="flex items-center justify-between mb-1">
  //                             <span className="font-medium text-gray-800 text-base">
  //                               {adult.firstName} {adult.lastName}
  //                             </span>
  //                             <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full">
  //                               Adult {index + 1}
  //                             </span>
  //                           </div>
  //                           <div className="text-xs text-gray-600 space-y-1">
  //                             <div className="flex items-center">
  //                               <Calendar className="w-3 h-3 mr-1" />
  //                               DOB: {adult.dob}
  //                             </div>
  //                             {adult.passportNumber && (
  //                               <div className="flex items-center">
  //                                 <Briefcase className="w-3 h-3 mr-1" />
  //                                 Passport: {adult.passportNumber}
  //                               </div>
  //                             )}
  //                           </div>
  //                         </div>
  //                       ))}
  //                     </div>
  //                   </div>
  //                 )}

  //                 {/* Contact Information */}
  //                 {savedTravelerDetails?.contact && (
  //                   <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
  //                     <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
  //                       <div className="w-6 h-6 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center mr-2 text-xs font-semibold">
  //                         @
  //                       </div>
  //                       Contact Information
  //                     </h4>
  //                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
  //                       <div className="bg-white rounded-md p-3 border border-blue-50">
  //                         <div className="flex items-center mb-1">
  //                           <Mail className="w-3 h-3 text-blue-600 mr-1" />
  //                           <span className="font-medium text-gray-700">Email:</span>
  //                         </div>
  //                         <div className="text-gray-600">{savedTravelerDetails.contact?.email || ""}</div>
  //                       </div>
  //                       <div className="bg-white rounded-md p-3 border border-blue-50">
  //                         <div className="flex items-center mb-1">
  //                           <Phone className="w-3 h-3 text-green-600 mr-1" />
  //                           <span className="font-medium text-gray-700">Phone:</span>
  //                         </div>
  //                         <div className="text-gray-600">{savedTravelerDetails.contact?.phone || ""}</div>
  //                       </div>
  //                     </div>
  //                   </div>
  //                 )}
  //               </div>
  //             </div>
  //           )}

  //           {/* Seat Selection Card */}
  //           {selectedSeats && Object.keys(selectedSeats).length > 0 && (
  //             <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
  //               <h3 className="text-xl font-semibold text-green-900 flex items-center mb-4">
  //                 <div className="bg-green-500 p-2 rounded-full mr-3">
  //                   <Armchair className="w-5 h-5 text-white" />
  //                 </div>
  //                 Seat Selection
  //               </h3>

  //               <div className="bg-white/80 rounded-lg p-4 border border-green-100">
  //                 <div className="flex items-center justify-between mb-3">
  //                   <span className="text-green-800 font-semibold text-base flex items-center">
  //                     <CheckCircle2 className="w-4 h-4 mr-2" />
  //                     Seats selected
  //                   </span>
  //                   <span className="text-xl font-semibold text-green-900">₹{(seatsTotal || 0).toLocaleString()}</span>
  //                 </div>

  //                 {Object.keys(selectedSeats).map((segmentId) => {
  //                   const segmentSeats = selectedSeats[segmentId]
  //                   if (!segmentSeats || segmentSeats.length === 0) return null

  //                   return (
  //                     <div key={segmentId} className="bg-white rounded-md p-3 border border-green-50 mb-3 last:mb-0">
  //                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
  //                         {segmentSeats.map((seat, idx) => (
  //                           <div key={idx} className="flex justify-between items-center bg-green-50 rounded-md p-2">
  //                             <div className="flex items-center">
  //                               <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center mr-2">
  //                                 <User className="w-3 h-3 text-green-700" />
  //                               </div>
  //                               <div>
  //                                 <div className="font-medium text-gray-800 text-sm">{seat.passengerName}</div>
  //                                 <div className="text-xs text-gray-600">Seat {seat.seatNumber}</div>
  //                               </div>
  //                             </div>
  //                             <span className="font-semibold text-green-700 text-sm">₹{seat.price}</span>
  //                           </div>
  //                         ))}
  //                       </div>
  //                     </div>
  //                   )
  //                 })}
  //               </div>
  //             </div>
  //           )}

  //           {/* Add-ons Card */}
  //           {addOns && Object.keys(addOns).length > 0 && (
  //             <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-purple-50 to-pink-100">
  //               <h3 className="text-xl font-semibold text-purple-900 flex items-center mb-4">
  //                 <div className="bg-purple-500 p-2 rounded-full mr-3">
  //                   <ShoppingBag className="w-5 h-5 text-white" />
  //                 </div>
  //                 Add-ons & Extras
  //               </h3>

  //               <div className="bg-white/80 rounded-lg p-4 border border-purple-100">
  //                 <div className="flex items-center justify-between mb-3">
  //                   <span className="text-purple-800 font-semibold text-base flex items-center">
  //                     <CheckCircle2 className="w-4 h-4 mr-2" />
  //                     Add-ons selected
  //                   </span>
  //                   <span className="text-xl font-semibold text-purple-900">
  //                     ₹{(totalAddons || 0).toLocaleString()}
  //                   </span>
  //                 </div>

  //                 {Object.keys(addOns).map((category) => {
  //                   if (category === "insurance" && addOns.insurance) {
  //                     return (
  //                       <div key={category} className="bg-white rounded-md p-3 border border-purple-50 mb-3 last:mb-0">
  //                         <div className="flex items-center justify-between mb-1">
  //                           <div className="flex items-center">
  //                             <Shield className="w-4 h-4 text-purple-600 mr-1" />
  //                             <span className="font-medium text-purple-800 text-sm">Travel Insurance</span>
  //                           </div>
  //                           <span className="font-semibold text-purple-700 text-sm">₹{addOns.insurance.price}</span>
  //                         </div>
  //                         <div className="text-xs text-gray-600">{addOns.insurance.name}</div>
  //                       </div>
  //                     )
  //                   }
  //                   return null
  //                 })}
  //               </div>
  //             </div>
  //           )}
  //         </div>

