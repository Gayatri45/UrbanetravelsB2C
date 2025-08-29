"use client"

import { useState } from "react"
import {
  CreditCard,
  Shield,
  AlertTriangle,
  Users,
  Plane,
  Calendar,
  Clock,
  MapPin,
  Star,
  Award,
  CheckCircle,
  Info,
  Percent,
  Armchair,
  Gift,
  Save,
} from "lucide-react"

function PriceSummaryWithMarkup({
  flightTotalPrice,
  travelers,
  travelerPrice,
  totalPrice,
  addOnsTotal = 0,
  currentStep,
  onNextStep,
  seatsTotal = 0,
  tripType = "roundtrip",
}) {
  const totalPassengers = travelers.adults + travelers.children + travelers.infants

  const [markupData, setMarkupData] = useState({
    flightMarkup: { type: "percentage", value: 0 },
    seatMarkup: { type: "percentage", value: 0 },
    addonsMarkup: { type: "percentage", value: 0 },
  })

  const [successMessage, setSuccessMessage] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const calculateMarkup = (baseAmount, markup) => {
    if (markup.type === "percentage") {
      return (baseAmount * markup.value) / 100
    }
    return markup.value
  }

  const flightMarkupAmount = calculateMarkup(flightTotalPrice || 0, markupData.flightMarkup)
  const seatMarkupAmount = calculateMarkup(seatsTotal || 0, markupData.seatMarkup)
  const addonsMarkupAmount = calculateMarkup(addOnsTotal || 0, markupData.addonsMarkup)

  const totalMarkup = flightMarkupAmount + seatMarkupAmount + addonsMarkupAmount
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

  // Format price for display
  const formatPrice = (price) => {
    if (typeof price === "string") {
      return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
    }
    return Number.parseFloat(price || 0).toLocaleString()
  }

  // Get passenger type icon
  const getPassengerIcon = (type) => {
    switch (type.toLowerCase()) {
      case "adult":
        return <Users className="w-4 h-4 text-blue-600" />
      case "child":
        return <Users className="w-4 h-4 text-green-600" />
      case "infant":
        return <Users className="w-4 h-4 text-purple-600" />
      default:
        return <Users className="w-4 h-4 text-gray-600" />
    }
  }

  // Get step icon
  const getStepIcon = () => {
    switch (currentStep) {
      case 1:
        return <Plane className="w-4 h-4" />
      case 2:
        return <Users className="w-4 h-4" />
      case 3:
        return <MapPin className="w-4 h-4" />
      case 4:
        return <CreditCard className="w-4 h-4" />
      default:
        return <CheckCircle className="w-4 h-4" />
    }
  }

  const getStepText = () => {
    switch (currentStep) {
      case 1:
        return "Review Flight Details"
      case 2:
        return "Enter Traveler Details"
      case 3:
        return "Select Seats"
      case 4:
        return "Choose Add-ons"
      default:
        return "Complete Booking"
    }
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
        {/* <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
          <select
            value={markupData[category].type}
            onChange={(e) => handleMarkupChange(category, "type", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
        </div> */}

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Value</label>
          <input
            type="text"
            min="0"
            step="0.01"
            value={markupData[category].value}
            onChange={(e) => handleMarkupChange(category, "value", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Urbane Charges</label>
          <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-md text-sm font-medium text-green-700">
            ₹{calculateMarkup(baseAmount || 0, markupData[category]).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-6">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold">Booking Summary</h2>
          <div className="flex items-center bg-white/20 rounded-full px-3 py-1">
            {getStepIcon()}
            <span className="ml-2 text-sm font-medium">Step {currentStep}/5</span>
          </div>
        </div>
        <p className="text-blue-100 text-sm">{getStepText()}</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Flight Summary */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 flex items-center">
              <Plane className="w-5 h-5 text-blue-600 mr-2" />
              Flight Details
            </h3>
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium uppercase">
              {tripType}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center text-sm text-gray-600">
              <Users className="w-4 h-4 mr-1" />
              <span>
                {totalPassengers} Passenger{totalPassengers > 1 ? "s" : ""}
              </span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-700">₹{formatPrice(flightTotalPrice)}</div>
              <div className="text-xs text-blue-600">Base Fare</div>
              {flightMarkupAmount > 0 && (
                <div className="text-sm text-blue-600">+ ₹{formatPrice(flightMarkupAmount)} markup</div>
              )}
            </div>
          </div>
        </div>

        {/* Seats Total */}
        {seatsTotal > 0 && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <MapPin className="w-5 h-5 text-green-600 mr-2" />
                <div>
                  <div className="font-medium text-gray-800">Seat Selection</div>
                  <div className="text-sm text-green-600">Premium seats selected</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-green-700">₹{formatPrice(seatsTotal)}</div>
                {seatMarkupAmount > 0 && (
                  <div className="text-sm text-green-600">+ ₹{formatPrice(seatMarkupAmount)} markup</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Add-ons Total */}
        {addOnsTotal > 0 && (
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <Star className="w-5 h-5 text-purple-600 mr-2" />
                <div>
                  <div className="font-medium text-gray-800">Add-ons & Extras</div>
                  <div className="text-sm text-purple-600">Enhanced services</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-purple-700">₹{formatPrice(addOnsTotal)}</div>
                {addonsMarkupAmount > 0 && (
                  <div className="text-sm text-purple-600">+ ₹{formatPrice(addonsMarkupAmount)} markup</div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
            <div className="bg-purple-500 p-2 rounded-full mr-3">
              <Percent className="w-5 h-5 text-white" />
            </div>
            Add Charges
          </h3>

          {/* Success/Error Messages */}
          {successMessage && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {successMessage}
            </div>
          )}
          {error && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">{error}</div>}

          <div className="space-y-4">
            <MarkupInput label="Flight Price" category="flightMarkup" baseAmount={flightTotalPrice} icon={Plane} />

            {seatsTotal > 0 && (
              <MarkupInput label="Seat Selection" category="seatMarkup" baseAmount={seatsTotal} icon={Armchair} />
            )}

            {addOnsTotal > 0 && (
              <MarkupInput label="Add-on Services" category="addonsMarkup" baseAmount={addOnsTotal} icon={Gift} />
            )}
          </div>

          {/* Save Markup Button */}
          <button
            onClick={handleSaveMarkup}
            disabled={isLoading}
            className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
          >
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? "Saving..." : "Save Markup Settings"}
          </button>
        </div>

        {/* Markup Breakdown */}
        {totalMarkup > 0 && (
          <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-200">
            <h3 className="font-semibold text-amber-800 flex items-center mb-3">
              <Award className="w-5 h-5 text-amber-600 mr-2" />
              Markup Breakdown
            </h3>

            <div className="space-y-2">
              {flightMarkupAmount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-700">Flight Markup</span>
                  <span className="font-semibold text-amber-800">₹{formatPrice(flightMarkupAmount)}</span>
                </div>
              )}

              {seatsTotal > 0 && seatMarkupAmount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-700">Seat Markup</span>
                  <span className="font-semibold text-amber-800">₹{formatPrice(seatMarkupAmount)}</span>
                </div>
              )}

              {addOnsTotal > 0 && addonsMarkupAmount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-700">Add-ons Markup</span>
                  <span className="font-semibold text-amber-800">₹{formatPrice(addonsMarkupAmount)}</span>
                </div>
              )}

              <div className="border-t border-amber-200 pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-amber-800">Total Markup</span>
                  <span className="font-bold text-amber-900">₹{formatPrice(totalMarkup)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Total Section */}
        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="text-lg font-semibold text-gray-700">Subtotal</div>
              <div className="text-xl font-semibold text-gray-800">₹{formatPrice(totalPrice)}</div>
            </div>

            {totalMarkup > 0 && (
              <div className="flex justify-between items-center">
                <div className="text-lg font-semibold text-amber-700">Total Markup</div>
                <div className="text-xl font-semibold text-amber-800">₹{formatPrice(totalMarkup)}</div>
              </div>
            )}

            <div className="border-t border-orange-200 pt-2">
              <div className="flex justify-between items-center">
                <div className="font-bold text-xl text-gray-800">Final Total</div>
                <div className="text-3xl font-bold text-orange-600">₹{formatPrice(finalTotal)}</div>
              </div>
            </div>
          </div>

          <div className="flex items-center text-sm text-gray-600 mt-2">
            <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
            <span>Including all taxes, fees and markup</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onNextStep}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-4 rounded-xl transition duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          {currentStep === 4 ? (
            <>
              <CreditCard className="w-5 h-5 mr-2" />
              Proceed to Payment
            </>
          ) : (
            <>
              Continue Booking
              <svg
                className="ml-2 w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
              </svg>
            </>
          )}
        </button>

        {/* Security Badge */}
        <div className="flex items-center justify-center text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
          <Shield className="w-4 h-4 mr-2 text-green-500" />
          <span className="font-medium">Secure SSL Encrypted Checkout</span>
        </div>

        {/* Cancellation Policy */}
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
          <h3 className="text-sm font-semibold mb-2 flex items-center text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 mr-2" />
            Cancellation Policy
          </h3>
          <div className="space-y-1 text-xs text-amber-700">
            <div className="flex items-start">
              <Clock className="w-3 h-3 mt-0.5 mr-2 flex-shrink-0" />
              <span>Free cancellation within 24 hours of booking</span>
            </div>
            <div className="flex items-start">
              <Info className="w-3 h-3 mt-0.5 mr-2 flex-shrink-0" />
              <span>Cancellation fee: ₹2,500 per passenger after 24 hours</span>
            </div>
            <div className="flex items-start">
              <Calendar className="w-3 h-3 mt-0.5 mr-2 flex-shrink-0" />
              <span>Date change: ₹3,000 + fare difference (if any)</span>
            </div>
          </div>
        </div>

        {/* Customer Support */}
        <div className="text-center text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
          <div className="font-medium mb-1">Need Help?</div>
          <div>24/7 Customer Support: 1800-XXX-XXXX</div>
          <div>Email: support@airline.com</div>
        </div>
      </div>
    </div>
  )
}

export default PriceSummaryWithMarkup





// "use client"

// import { useState } from "react"
// import {
//   CreditCard,
//   Shield,
//   AlertTriangle,
//   Users,
//   Plane,
//   Calendar,
//   Clock,
//   MapPin,
//   Star,
//   Award,
//   CheckCircle,
//   Info,
//   Percent,
//   Armchair,
//   Gift,
//   Save,
// } from "lucide-react"

// function PriceSummaryWithMarkup({
//   flightTotalPrice,
//   travelers,
//   travelerPrice,
//   totalPrice,
//   addOnsTotal = 0,
//   currentStep,
//   onNextStep,
//   seatsTotal = 0,
//   tripType = "roundtrip",
// }) {
//   const totalPassengers = travelers.adults + travelers.children + travelers.infants

//   const [markupData, setMarkupData] = useState({
//     flightMarkup: { type: "percentage", value: 0 },
//     seatMarkup: { type: "percentage", value: 0 },
//     addonsMarkup: { type: "percentage", value: 0 },
//   })

//   const [successMessage, setSuccessMessage] = useState("")
//   const [error, setError] = useState("")
//   const [isLoading, setIsLoading] = useState(false)

//   const calculateMarkup = (baseAmount, markup) => {
//     if (markup.type === "percentage") {
//       return (baseAmount * markup.value) / 100
//     }
//     return markup.value
//   }

//   const flightMarkupAmount = calculateMarkup(flightTotalPrice || 0, markupData.flightMarkup)
//   const seatMarkupAmount = calculateMarkup(seatsTotal || 0, markupData.seatMarkup)
//   const addonsMarkupAmount = calculateMarkup(addOnsTotal || 0, markupData.addonsMarkup)

//   const totalMarkup = flightMarkupAmount + seatMarkupAmount + addonsMarkupAmount
//   const finalTotal = (totalPrice || 0) + totalMarkup

//   const handleMarkupChange = (category, field, value) => {
//     setMarkupData((prev) => ({
//       ...prev,
//       [category]: {
//         ...prev[category],
//         [field]: field === "value" ? Number.parseFloat(value) || 0 : value,
//       },
//     }))
//   }

//   const handleSaveMarkup = async () => {
//     setIsLoading(true)
//     try {
//       console.log("Saving markup data:", markupData)
//       setSuccessMessage("Markup saved successfully!")
//       setTimeout(() => setSuccessMessage(""), 3000)
//     } catch (err) {
//       setError("Failed to save markup")
//       setTimeout(() => setError(""), 3000)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   // Format price for display
//   const formatPrice = (price) => {
//     if (typeof price === "string") {
//       return Number.parseFloat(price.replace(/[^\d.]/g, "") || 0).toLocaleString()
//     }
//     return Number.parseFloat(price || 0).toLocaleString()
//   }

//   // Get passenger type icon
//   const getPassengerIcon = (type) => {
//     switch (type.toLowerCase()) {
//       case "adult":
//         return <Users className="w-4 h-4 text-blue-600" />
//       case "child":
//         return <Users className="w-4 h-4 text-green-600" />
//       case "infant":
//         return <Users className="w-4 h-4 text-purple-600" />
//       default:
//         return <Users className="w-4 h-4 text-gray-600" />
//     }
//   }

//   // Get step icon
//   const getStepIcon = () => {
//     switch (currentStep) {
//       case 1:
//         return <Plane className="w-4 h-4" />
//       case 2:
//         return <Users className="w-4 h-4" />
//       case 3:
//         return <MapPin className="w-4 h-4" />
//       case 4:
//         return <CreditCard className="w-4 h-4" />
//       default:
//         return <CheckCircle className="w-4 h-4" />
//     }
//   }

//   const getStepText = () => {
//     switch (currentStep) {
//       case 1:
//         return "Review Flight Details"
//       case 2:
//         return "Enter Traveler Details"
//       case 3:
//         return "Select Seats"
//       case 4:
//         return "Choose Add-ons"
//       default:
//         return "Complete Booking"
//     }
//   }

//   const MarkupInput = ({ label, category, baseAmount, icon: Icon }) => (
//     <div className="bg-white rounded-lg p-4 border border-gray-200">
//       <div className="flex items-center justify-between mb-3">
//         <div className="flex items-center">
//           <Icon className="w-5 h-5 text-blue-600 mr-2" />
//           <span className="font-medium text-gray-800">{label}</span>
//         </div>
//         <span className="text-sm text-gray-600">Base: ₹{baseAmount?.toLocaleString() || 0}</span>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//         <div>
//           <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
//           <select
//             value={markupData[category].type}
//             onChange={(e) => handleMarkupChange(category, "type", e.target.value)}
//             className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//           >
//             <option value="percentage">Percentage (%)</option>
//             <option value="fixed">Fixed Amount (₹)</option>
//           </select>
//         </div>

//         <div>
//           <label className="block text-xs font-medium text-gray-700 mb-1">Value</label>
//           <input
//             type="number"
//             min="0"
//             step="0.01"
//             value={markupData[category].value}
//             onChange={(e) => handleMarkupChange(category, "value", e.target.value)}
//             className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//             placeholder="0"
//           />
//         </div>

//         <div>
//           <label className="block text-xs font-medium text-gray-700 mb-1">Markup Amount</label>
//           <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-md text-sm font-medium text-green-700">
//             ₹{calculateMarkup(baseAmount || 0, markupData[category]).toLocaleString()}
//           </div>
//         </div>
//       </div>
//     </div>
//   )

//   return (
//     <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-6">
//       {/* Header with gradient */}
//       <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
//         <div className="flex items-center justify-between mb-2">
//           <h2 className="text-xl font-bold">Booking Summary</h2>
//           <div className="flex items-center bg-white/20 rounded-full px-3 py-1">
//             {getStepIcon()}
//             <span className="ml-2 text-sm font-medium">Step {currentStep}/5</span>
//           </div>
//         </div>
//         <p className="text-blue-100 text-sm">{getStepText()}</p>
//       </div>

//       <div className="p-6 space-y-6">
//         {/* Flight Summary */}
//         <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
//           <div className="flex items-center justify-between mb-3">
//             <h3 className="font-semibold text-gray-800 flex items-center">
//               <Plane className="w-5 h-5 text-blue-600 mr-2" />
//               Flight Details
//             </h3>
//             <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium uppercase">
//               {tripType}
//             </span>
//           </div>

//           <div className="flex justify-between items-center">
//             <div className="flex items-center text-sm text-gray-600">
//               <Users className="w-4 h-4 mr-1" />
//               <span>
//                 {totalPassengers} Passenger{totalPassengers > 1 ? "s" : ""}
//               </span>
//             </div>
//             <div className="text-right">
//               <div className="text-2xl font-bold text-blue-700">₹{formatPrice(flightTotalPrice)}</div>
//               <div className="text-xs text-blue-600">Base Fare</div>
//               {flightMarkupAmount > 0 && (
//                 <div className="text-sm text-blue-600">+ ₹{formatPrice(flightMarkupAmount)} markup</div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Seats Total */}
//         {seatsTotal > 0 && (
//           <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
//             <div className="flex justify-between items-center">
//               <div className="flex items-center">
//                 <MapPin className="w-5 h-5 text-green-600 mr-2" />
//                 <div>
//                   <div className="font-medium text-gray-800">Seat Selection</div>
//                   <div className="text-sm text-green-600">Premium seats selected</div>
//                 </div>
//               </div>
//               <div className="text-right">
//                 <div className="text-xl font-bold text-green-700">₹{formatPrice(seatsTotal)}</div>
//                 {seatMarkupAmount > 0 && (
//                   <div className="text-sm text-green-600">+ ₹{formatPrice(seatMarkupAmount)} markup</div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Add-ons Total */}
//         {addOnsTotal > 0 && (
//           <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
//             <div className="flex justify-between items-center">
//               <div className="flex items-center">
//                 <Star className="w-5 h-5 text-purple-600 mr-2" />
//                 <div>
//                   <div className="font-medium text-gray-800">Add-ons & Extras</div>
//                   <div className="text-sm text-purple-600">Enhanced services</div>
//                 </div>
//               </div>
//               <div className="text-right">
//                 <div className="text-xl font-bold text-purple-700">₹{formatPrice(addOnsTotal)}</div>
//                 {addonsMarkupAmount > 0 && (
//                   <div className="text-sm text-purple-600">+ ₹{formatPrice(addonsMarkupAmount)} markup</div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
//           <h3 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
//             <div className="bg-purple-500 p-2 rounded-full mr-3">
//               <Percent className="w-5 h-5 text-white" />
//             </div>
//             Add Markup
//           </h3>

//           {/* Success/Error Messages */}
//           {successMessage && (
//             <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
//               {successMessage}
//             </div>
//           )}
//           {error && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">{error}</div>}

//           <div className="space-y-4">
//             <MarkupInput label="Flight Price" category="flightMarkup" baseAmount={flightTotalPrice} icon={Plane} />

//             {seatsTotal > 0 && (
//               <MarkupInput label="Seat Selection" category="seatMarkup" baseAmount={seatsTotal} icon={Armchair} />
//             )}

//             {addOnsTotal > 0 && (
//               <MarkupInput label="Add-on Services" category="addonsMarkup" baseAmount={addOnsTotal} icon={Gift} />
//             )}
//           </div>

//           {/* Save Markup Button */}
//           <button
//             onClick={handleSaveMarkup}
//             disabled={isLoading}
//             className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
//           >
//             <Save className="w-4 h-4 mr-2" />
//             {isLoading ? "Saving..." : "Save Markup Settings"}
//           </button>
//         </div>

//         {/* Markup Breakdown */}
//         {totalMarkup > 0 && (
//           <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-200">
//             <h3 className="font-semibold text-amber-800 flex items-center mb-3">
//               <Award className="w-5 h-5 text-amber-600 mr-2" />
//               Markup Breakdown
//             </h3>

//             <div className="space-y-2">
//               {flightMarkupAmount > 0 && (
//                 <div className="flex justify-between items-center text-sm">
//                   <span className="text-amber-700">Flight Markup</span>
//                   <span className="font-semibold text-amber-800">₹{formatPrice(flightMarkupAmount)}</span>
//                 </div>
//               )}

//               {seatsTotal > 0 && seatMarkupAmount > 0 && (
//                 <div className="flex justify-between items-center text-sm">
//                   <span className="text-amber-700">Seat Markup</span>
//                   <span className="font-semibold text-amber-800">₹{formatPrice(seatMarkupAmount)}</span>
//                 </div>
//               )}

//               {addOnsTotal > 0 && addonsMarkupAmount > 0 && (
//                 <div className="flex justify-between items-center text-sm">
//                   <span className="text-amber-700">Add-ons Markup</span>
//                   <span className="font-semibold text-amber-800">₹{formatPrice(addonsMarkupAmount)}</span>
//                 </div>
//               )}

//               <div className="border-t border-amber-200 pt-2 mt-2">
//                 <div className="flex justify-between items-center">
//                   <span className="font-semibold text-amber-800">Total Markup</span>
//                   <span className="font-bold text-amber-900">₹{formatPrice(totalMarkup)}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Total Section */}
//         <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
//           <div className="space-y-2">
//             <div className="flex justify-between items-center">
//               <div className="text-lg font-semibold text-gray-700">Subtotal</div>
//               <div className="text-xl font-semibold text-gray-800">₹{formatPrice(totalPrice)}</div>
//             </div>

//             {totalMarkup > 0 && (
//               <div className="flex justify-between items-center">
//                 <div className="text-lg font-semibold text-amber-700">Total Markup</div>
//                 <div className="text-xl font-semibold text-amber-800">₹{formatPrice(totalMarkup)}</div>
//               </div>
//             )}

//             <div className="border-t border-orange-200 pt-2">
//               <div className="flex justify-between items-center">
//                 <div className="font-bold text-xl text-gray-800">Final Total</div>
//                 <div className="text-3xl font-bold text-orange-600">₹{formatPrice(finalTotal)}</div>
//               </div>
//             </div>
//           </div>

//           <div className="flex items-center text-sm text-gray-600 mt-2">
//             <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
//             <span>Including all taxes, fees and markup</span>
//           </div>
//         </div>

//         {/* Action Button */}
//         <button
//           onClick={onNextStep}
//           className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-4 rounded-xl transition duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
//         >
//           {currentStep === 4 ? (
//             <>
//               <CreditCard className="w-5 h-5 mr-2" />
//               Proceed to Payment
//             </>
//           ) : (
//             <>
//               Continue Booking
//               <svg
//                 className="ml-2 w-5 h-5"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//                 xmlns="http://www.w3.org/2000/svg"
//               >
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
//               </svg>
//             </>
//           )}
//         </button>

//         {/* Security Badge */}
//         <div className="flex items-center justify-center text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
//           <Shield className="w-4 h-4 mr-2 text-green-500" />
//           <span className="font-medium">Secure SSL Encrypted Checkout</span>
//         </div>

//         {/* Cancellation Policy */}
//         <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
//           <h3 className="text-sm font-semibold mb-2 flex items-center text-amber-800">
//             <AlertTriangle className="w-4 h-4 text-amber-600 mr-2" />
//             Cancellation Policy
//           </h3>
//           <div className="space-y-1 text-xs text-amber-700">
//             <div className="flex items-start">
//               <Clock className="w-3 h-3 mt-0.5 mr-2 flex-shrink-0" />
//               <span>Free cancellation within 24 hours of booking</span>
//             </div>
//             <div className="flex items-start">
//               <Info className="w-3 h-3 mt-0.5 mr-2 flex-shrink-0" />
//               <span>Cancellation fee: ₹2,500 per passenger after 24 hours</span>
//             </div>
//             <div className="flex items-start">
//               <Calendar className="w-3 h-3 mt-0.5 mr-2 flex-shrink-0" />
//               <span>Date change: ₹3,000 + fare difference (if any)</span>
//             </div>
//           </div>
//         </div>

//         {/* Customer Support */}
//         <div className="text-center text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
//           <div className="font-medium mb-1">Need Help?</div>
//           <div>24/7 Customer Support: 1800-XXX-XXXX</div>
//           <div>Email: support@airline.com</div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default PriceSummaryWithMarkup
