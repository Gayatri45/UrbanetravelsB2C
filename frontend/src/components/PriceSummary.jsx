// "use client"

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
// } from "lucide-react"

// function PriceSummary({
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

//   // console.log("Traveler Price Data:", travelerPrice)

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

//   return (
//     <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-6">
//       {/* Header with gradient */}
//       <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
//         <div className="flex items-center justify-between mb-2">
//           <h2 className="text-xl font-bold">Booking Summary</h2>
//           <div className="flex items-center bg-white/20 rounded-full px-3 py-1">
//             {getStepIcon()}
//             <span className="ml-2 text-sm font-medium">Step {currentStep}/4</span>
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
//             </div>
//           </div>
//         </div>
//         {/* Passenger Breakdown */}
//         {travelerPrice && travelerPrice.length > 0 ? (
//           <div className="space-y-6">
//             <h3 className="font-semibold text-gray-800 flex items-center">
//               <Award className="w-5 h-5 text-amber-500 mr-2" />
//               Passenger Breakdown
//             </h3>

//             {travelerPrice.map((flightPassengers, flightIndex) => (
//               <div key={flightIndex} className="space-y-3">
//                 <div className="text-sm font-medium text-gray-600">
//                   Flight {flightIndex + 1}: {flightPassengers[0]?.origin} → {flightPassengers[0]?.destination}
//                 </div>

//                 {flightPassengers.map((passenger, index) => (
//                   <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//                     <div className="flex justify-between items-center">
//                       <div className="flex items-center">
//                         {getPassengerIcon(passenger.type)}
//                         <div className="ml-3">
//                           <div className="font-medium text-gray-800">
//                             {passenger.type} × {passenger.count}
//                           </div>
//                           <div className="text-sm text-gray-500">
//                             ₹{formatPrice(Number(passenger.totalPrice) / passenger.count)} per person
//                           </div>
//                         </div>
//                       </div>
//                       <div className="text-right">
//                         <div className="font-bold text-gray-800">
//                           ₹{formatPrice(passenger.totalPrice)}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             ))}
//           </div>
//         ) : (
//           // Fallback if travelerPrice is not available
//           <div className="space-y-3">
//             <h3 className="font-semibold text-gray-800 flex items-center">
//               <Award className="w-5 h-5 text-amber-500 mr-2" />
//               Passenger Breakdown
//             </h3>

//             {travelers.adults > 0 && (
//               <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center">
//                     <Users className="w-4 h-4 text-blue-600" />
//                     <div className="ml-3">
//                       <div className="font-medium text-gray-800">Adults × {travelers.adults}</div>
//                       <div className="text-sm text-gray-500">Base fare included</div>
//                     </div>
//                   </div>
//                   <div className="text-right">
//                     <div className="font-bold text-gray-800">Included</div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {travelers.children > 0 && (
//               <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center">
//                     <Users className="w-4 h-4 text-green-600" />
//                     <div className="ml-3">
//                       <div className="font-medium text-gray-800">Children × {travelers.children}</div>
//                       <div className="text-sm text-gray-500">Discounted fare</div>
//                     </div>
//                   </div>
//                   <div className="text-right">
//                     <div className="font-bold text-gray-800">Included</div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {travelers.infants > 0 && (
//               <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center">
//                     <Users className="w-4 h-4 text-purple-600" />
//                     <div className="ml-3">
//                       <div className="font-medium text-gray-800">Infants × {travelers.infants}</div>
//                       <div className="text-sm text-gray-500">Lap infant</div>
//                     </div>
//                   </div>
//                   <div className="text-right">
//                     <div className="font-bold text-gray-800">Included</div>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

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
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Total Section */}
//         <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
//           <div className="flex justify-between items-center mb-2">
//             <div className="font-bold text-xl text-gray-800">Total Amount</div>
//             <div className="text-3xl font-bold text-orange-600">₹{formatPrice(totalPrice)}</div>
//           </div>
//           <div className="flex items-center text-sm text-gray-600">
//             <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
//             <span>Including all taxes and fees</span>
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

// export default PriceSummary

"use client"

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
} from "lucide-react"

function PriceSummary({
  flightTotalPrice,
  travelers,
  travelerPrice,
  totalPrice,
  addOnsTotal = 0,
  currentStep,
  onNextStep,
  seatsTotal = 0,
  tripType = "roundtrip",
  markupData = {},
  flightMarkupAmount = 0,
  seatMarkupAmount = 0,
  addonsMarkupAmount = 0,
  totalMarkup = 0,
  finalTotal = 0,
}) {
  const totalPassengers = travelers.adults + travelers.children + travelers.infants

  // console.log("Traveler Price Data:", travelerPrice)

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

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-6">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold">Booking Summary</h2>
          <div className="flex items-center bg-white/20 rounded-full px-3 py-1">
            {getStepIcon()}
            <span className="ml-2 text-sm font-medium">Step {currentStep}/4</span>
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
              {/* Added flight markup display */}
              {flightMarkupAmount > 0 && (
                <div className="text-sm text-blue-600">+ ₹{formatPrice(flightMarkupAmount)} markup</div>
              )}
            </div>
          </div>
        </div>
        {/* Passenger Breakdown */}
        {travelerPrice && travelerPrice.length > 0 ? (
          <div className="space-y-6">
            <h3 className="font-semibold text-gray-800 flex items-center">
              <Award className="w-5 h-5 text-amber-500 mr-2" />
              Passenger Breakdown
            </h3>

            {travelerPrice.map((flightPassengers, flightIndex) => (
              <div key={flightIndex} className="space-y-3">
                <div className="text-sm font-medium text-gray-600">
                  Flight {flightIndex + 1}: {flightPassengers[0]?.origin} → {flightPassengers[0]?.destination}
                </div>

                {flightPassengers.map((passenger, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center">
                        {getPassengerIcon(passenger.type)}
                        <div className="ml-3">
                          <div className="font-medium text-gray-800">
                            {passenger.type} × {passenger.count}
                          </div>
                          <div className="text-sm text-gray-500">
                            ₹{formatPrice(Number(passenger.totalPrice) / passenger.count)} per person
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-gray-800">₹{formatPrice(passenger.totalPrice)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          // Fallback if travelerPrice is not available
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800 flex items-center">
              <Award className="w-5 h-5 text-amber-500 mr-2" />
              Passenger Breakdown
            </h3>

            {travelers.adults > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 text-blue-600" />
                    <div className="ml-3">
                      <div className="font-medium text-gray-800">Adults × {travelers.adults}</div>
                      <div className="text-sm text-gray-500">Base fare included</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800">Included</div>
                  </div>
                </div>
              </div>
            )}

            {travelers.children > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 text-green-600" />
                    <div className="ml-3">
                      <div className="font-medium text-gray-800">Children × {travelers.children}</div>
                      <div className="text-sm text-gray-500">Discounted fare</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800">Included</div>
                  </div>
                </div>
              </div>
            )}

            {travelers.infants > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 text-purple-600" />
                    <div className="ml-3">
                      <div className="font-medium text-gray-800">Infants × {travelers.infants}</div>
                      <div className="text-sm text-gray-500">Lap infant</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-800">Included</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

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

        {/* Markup Breakdown */}
        {totalMarkup > 0 && (
          <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border border-yellow-200">
            <h3 className="font-semibold text-amber-800 flex items-center mb-3">
              <Award className="w-5 h-5 text-amber-600 mr-2" />
              Markup Breakdown
            </h3>

            <div className="space-y-2">
              {/* Flight markup - always show if > 0 */}
              {flightMarkupAmount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-700">Flight Markup</span>
                  <span className="font-semibold text-amber-800">₹{formatPrice(flightMarkupAmount)}</span>
                </div>
              )}

              {/* Seat markup - only show if seats selected and markup > 0 */}
              {seatsTotal > 0 && seatMarkupAmount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-amber-700">Seat Markup</span>
                  <span className="font-semibold text-amber-800">₹{formatPrice(seatMarkupAmount)}</span>
                </div>
              )}

              {/* Addons markup - only show if addons selected and markup > 0 */}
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
                <div className="text-3xl font-bold text-orange-600">₹{formatPrice(finalTotal || totalPrice)}</div>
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

export default PriceSummary

