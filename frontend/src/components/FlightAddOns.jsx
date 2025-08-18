// "use client"

// import { useState, useEffect } from "react"
// import { Check, Coffee, Briefcase, Armchair, Shield, Info, Plane, Utensils, Crown, Heart } from "lucide-react"

// function FlightAddOns({
//   addOns,
//   onAddOnChange,
//   travelers,
//   reservationData,
//   selectedSeats,
//   alloptionalServicewithSegmentRef,
//   onNavigateToSeatSelection,
//   airSegments
// }) {

//   // console.log(alloptionalServicewithSegmentRef)
//   // Initialize with default tabs that should always be present
//   const [tabs, setTabs] = useState([])

//   const [activeTab, setActiveTab] = useState("seats")
//   const [showSeatDetails, setShowSeatDetails] = useState(null)

//   useEffect(() => {
//     if (!alloptionalServicewithSegmentRef || alloptionalServicewithSegmentRef.length === 0) {
//       return;
//     }

//     const serviceTypes = new Set();

//     alloptionalServicewithSegmentRef.forEach((segmentServices) => {
//       const optionalServicesBlock = segmentServices.optionalServices;

//       // Skip if no optional services
//       if (!optionalServicesBlock || !optionalServicesBlock["air:OptionalService"]) {
//         return;
//       }
//       const rawServices = optionalServicesBlock["air:OptionalService"];

//       // Normalize: if it's an array use as-is, otherwise wrap single object
//       const services = Array.isArray(rawServices) ? rawServices : [rawServices];

//       // console.log(services)

//       services.forEach((service) => {
//         const viewableOnly = String(service.ViewableOnly || "");

//         if (service.Type) {
//           const type = service.Type;

//           // Exclude Seats and Insurance
//           if (type !== "Seats" && type !== "Insurance") {
//             serviceTypes.add(type);
//           }
//         }
//       });
//     });

//     const dynamicTabs = [
//       {
//         id: "seats",
//         label: "Seat Selection",
//         icon: Armchair,
//         type: "Seats",
//       },
//     ];

//     serviceTypes.forEach((type) => {
//       dynamicTabs.push({
//         id: type.toLowerCase(),
//         label: getTabLabel(type),
//         icon: getTabIcon(type),
//         type,
//       });
//     });

//     dynamicTabs.push({
//       id: "insurance",
//       label: "Travel Insurance",
//       icon: Shield,
//       type: "Insurance",
//     });

//     console.log("Final tabs:", dynamicTabs);
//     setTabs(dynamicTabs);
//   }, [alloptionalServicewithSegmentRef]);


//   const totalPassengers = travelers?.adults + (travelers?.children || 0)

//   // Helper functions for tab labels and icons
//   function getTabLabel(type) {
//     switch (type) {
//       case "Baggage":
//         return "Extra Baggage"
//       case "MealOrBeverage":
//         return "Meals & Beverages"
//       case "Lounge":
//         return "Lounge Access"
//       case "Pets":
//         return "Pet Services"
//       default:
//         return type
//     }
//   }

//   function getTabIcon(type) {
//     switch (type) {
//       case "Baggage":
//         return Briefcase
//       case "MealOrBeverage":
//         return Utensils
//       case "Lounge":
//         return Crown
//       case "Pets":
//         return Heart
//       default:
//         return Coffee
//     }
//   }

//   // Insurance options (static)
//   const insuranceOptions = [
//     {
//       id: "basic-cover",
//       name: "Basic Cover",
//       description: "Coverage for trip cancellation and lost baggage",
//       price: 699,
//       coverage: ["Trip cancellation up to ₹25,000", "Lost baggage up to ₹10,000", "Travel delay compensation"],
//     },
//     {
//       id: "standard-cover",
//       name: "Standard Cover",
//       description: "Comprehensive coverage including medical emergencies",
//       price: 1299,
//       coverage: [
//         "Trip cancellation up to ₹50,000",
//         "Lost baggage up to ₹25,000",
//         "Medical emergencies up to ₹2,00,000",
//         "Travel delay compensation",
//         "Missed connection coverage",
//       ],
//     },
//     {
//       id: "premium-cover",
//       name: "Premium Cover",
//       description: "Complete protection with higher coverage limits",
//       price: 1999,
//       coverage: [
//         "Trip cancellation up to ₹1,00,000",
//         "Lost baggage up to ₹50,000",
//         "Medical emergencies up to ₹5,00,000",
//         "Travel delay compensation",
//         "Missed connection coverage",
//         "Personal accident cover",
//         "24/7 emergency assistance",
//       ],
//     },
//   ]

//   // const isItemSelected = (serviceType, itemId) => {
//   //   if (serviceType === "insurance") {
//   //     return addOns.insurance && addOns.insurance.id === itemId
//   //   }

//   //   For dynamic service types, check if item is in the corresponding addOns array
//   //   const serviceKey = serviceType.toLowerCase()
//   //   return addOns[serviceKey] && addOns[serviceKey].some((item) => item.id === itemId)
//   // }

//   const isItemSelected = (serviceType, travelerKey, itemId) => {
//     if (serviceType === "insurance") {
//       return addOns.insurance && addOns.insurance.id === itemId
//     }

//     const serviceKey = serviceType.toLowerCase()
//     const selected = addOns[serviceKey]?.[travelerKey]
//     return selected && selected.id === itemId
//   }

//   // const handleItemToggle = (serviceType, optionalService) => {
//   //   const isSelected = isItemSelected(serviceType, optionalService.id)

//   //   // Convert service type to lowercase for consistency
//   //   const serviceTypeKey = serviceType.toLowerCase()

//   //   // Call the parent's onAddOnChange function
//   //   onAddOnChange(serviceTypeKey, optionalService, !isSelected)
//   // }

//   // const handleItemToggle = (serviceType, travelerKey, optionalService) => {
//   //   const isSelected = isItemSelected(serviceType, travelerKey, optionalService.id)

//   //   const serviceTypeKey = serviceType.toLowerCase()

//   //   // Notify parent with traveler info and selection status
//   //   onAddOnChange(serviceTypeKey, travelerKey, optionalService, !isSelected)
//   // }

//   const handleItemToggle = (serviceType, travelerKey, optionalService) => {
//     const isSelected = isItemSelected(serviceType, travelerKey, optionalService.id)
//     onAddOnChange(serviceType, travelerKey, optionalService, !isSelected)
//   }

//   // Group seat selections by flight segment
//   const groupedSeats = {}
//   if (selectedSeats) {
//     Object.keys(selectedSeats).forEach((segmentId) => {
//       if (selectedSeats[segmentId] && selectedSeats[segmentId].length > 0) {
//         const firstSeat = selectedSeats[segmentId][0]
//         const flightInfo = firstSeat.segmentInfo || {
//           origin: "Unknown",
//           destination: "Unknown",
//           carrier: "",
//           flightNumber: "",
//         }

//         const flightKey = `${flightInfo.origin}-${flightInfo.destination}`

//         if (!groupedSeats[flightKey]) {
//           groupedSeats[flightKey] = {
//             segmentId,
//             flightInfo,
//             seats: [],
//           }
//         }

//         groupedSeats[flightKey].seats = selectedSeats[segmentId]
//       }
//     })
//   }

//   const totalSeatsSelected = Object.values(groupedSeats).reduce((total, flight) => total + flight.seats.length, 0)

//   const getSeatTypeDescription = (seatType) => {
//     switch (seatType) {
//       case "extraLegroom":
//         return "Extra Legroom"
//       case "preferred":
//         return "Preferred Seat"
//       default:
//         return "Standard Seat"
//     }
//   }

//   const getSeatPositionDescription = (position) => {
//     return position.charAt(0).toUpperCase() + position.slice(1)
//   }

//   const getFlightInfoForSegment = (segmentRef) => {
//     // console.log(airSegments)
//     // console.log(selectedSeats)
//     for (const segmentId in selectedSeats) {
//       if (selectedSeats[segmentId] && selectedSeats[segmentId].length > 0) {
//         const seat = selectedSeats[segmentId][0]
//         return {
//           origin: seat.segmentInfo?.origin || "Unknown",
//           destination: seat.segmentInfo?.destination || "Unknown",
//           carrier: seat.segmentInfo?.carrier || "",
//           flightNumber: seat.segmentInfo?.flightNumber || "",
//           departureTime: seat.segmentInfo?.departureTime || new Date().toISOString(),
//           cabinClass: seat.segmentInfo?.cabinClass || "Economy",
//         }
//       }
//     }

//     return {
//       origin: "Unknown",
//       destination: "Unknown",
//       carrier: "",
//       flightNumber: "",
//       departureTime: new Date().toISOString(),
//       cabinClass: "Economy",
//     }
//   }

//   // Get services by type for the active tab
//   const getServicesByType = (serviceType) => {
//     if (!alloptionalServicewithSegmentRef || alloptionalServicewithSegmentRef.length === 0) {
//       return []
//     }

//     const servicesBySegment = []
//     console.log(alloptionalServicewithSegmentRef)

//     alloptionalServicewithSegmentRef.forEach((segmentServices) => {
//       const segmentRef = segmentServices.segmentRef
//       // console.log(segmentServices)
//       // console.log(segmentRef)
//       const flightInfo =  segmentServices.segmentInfo //getFlightInfoForSegment(segmentRef)
//       const optionalServices = segmentServices.optionalServices?.["air:OptionalService"] || []

//       const services = Array.isArray(optionalServices) ? optionalServices : [optionalServices]
//       const filteredServices = services.filter(
//         (service) => service.Type === serviceType && service.ViewableOnly !== "true",
//       )
//       if (filteredServices.length > 0) {
//         servicesBySegment.push({
//           segmentRef,
//           flightInfo,
//           services: filteredServices,
//         })
//       }
//     })
//     console.log(servicesBySegment)
//     return servicesBySegment
//   }

//   const renderServiceIcon = (serviceType) => {
//     const IconComponent = getTabIcon(serviceType)
//     return <IconComponent className="w-20 h-20 text-gray-400 p-4 bg-gray-100 rounded" />
//   }

//   return (
//     <div>
//       {/* Reservation Info */}
//       {reservationData && (
//         <div className="mb-6">
//           <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
//             <h3 className="font-medium text-gray-800 mb-2">Reservation Information</h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
//               <div>
//                 <span className="font-medium">Locator Code:</span> {reservationData.airReservationLocatorCode}
//               </div>
//               {reservationData.airPricingSolutionRef && (
//                 <div>
//                   <span className="font-medium">Pricing Ref:</span> {reservationData.airPricingSolutionRef}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Dynamic Tabs */}
//       <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
//         {tabs.map((tab) => {
//           const IconComponent = tab.icon
//           const isActive = activeTab === tab.id

//           // For seats tab, only show if there are seats selected
//           // if (tab.id === "seats" && totalSeatsSelected === 0) {
//           //   return null
//           // }

//           return (
//             <button
//               key={tab.id}
//               className={`py-3 px-4 font-medium text-sm border-b-2 flex items-center whitespace-nowrap ${
//                 isActive
//                   ? "border-orange-500 text-orange-600"
//                   : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
//               }`}
//               onClick={() => setActiveTab(tab.id)}
//             >
//               <IconComponent className="w-4 h-4 mr-2" />
//               {tab.label}
//               {tab.id === "seats" && totalSeatsSelected > 0 && (
//                 <span className="ml-2 bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full">
//                   {totalSeatsSelected}
//                 </span>
//               )}
//             </button>
//           )
//         })}
//       </div>

//       {/* Seats Tab Content */}
//       {activeTab === "seats" && (
//         <div>
//           <p className="text-sm text-gray-600 mb-4">
//             Review your seat selections for each flight segment. These seats have been reserved for your journey.
//           </p>

//           {Object.keys(groupedSeats).length > 0 ? (
//             <div className="space-y-6">
//               {Object.values(groupedSeats).map((flight) => (
//                 <div key={flight.segmentId} className="border border-gray-200 rounded-lg overflow-hidden">
//                   <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-center">
//                     <div className="flex items-center">
//                       <Plane className="w-5 h-5 text-gray-600 mr-2" />
//                       <h3 className="font-medium text-gray-800">
//                         {flight.flightInfo.origin} to {flight.flightInfo.destination}
//                       </h3>
//                       <span className="ml-2 text-sm text-gray-500">
//                         {flight.flightInfo.carrier} {flight.flightInfo.flightNumber}
//                       </span>
//                     </div>
//                     <button
//                       className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded-lg text-sm flex items-center"
//                       onClick={() => onNavigateToSeatSelection(flight.segmentId)}
//                     >
//                       Change Seats
//                     </button>
//                   </div>

//                   <div className="p-4">
//                     <div className="space-y-3">
//                       {flight.seats.map((seat) => (
//                         <div
//                           key={`${seat.passengerId}-${seat.seatNumber}`}
//                           className="flex justify-between items-center p-3 bg-white border border-gray-200 rounded-lg hover:border-orange-300 transition-colors"
//                         >
//                           <div className="flex-grow">
//                             <div className="flex justify-between">
//                               <div>
//                                 <p className="font-medium text-gray-800">{seat.passengerName}</p>
//                                 <div className="flex items-center mt-1">
//                                   <div className="flex items-center">
//                                     <Armchair className="w-4 h-4 text-gray-500 mr-1" />
//                                     <span className="text-sm text-gray-600">Seat {seat.seatNumber}</span>
//                                   </div>
//                                   <button
//                                     className="ml-2 text-blue-600 hover:text-blue-800 text-xs flex items-center"
//                                     onClick={() => setShowSeatDetails(seat)}
//                                   >
//                                     <Info className="w-3 h-3 mr-1" />
//                                     Details
//                                   </button>
//                                 </div>
//                               </div>
//                               <div className="text-right">
//                                 <p className="font-medium text-orange-500">₹{seat.price}</p>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               ))}

//               {/* Seat details modal */}
//               {showSeatDetails && (
//                 <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//                   <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//                     <div className="flex justify-between items-start mb-4">
//                       <h3 className="font-medium text-lg">Seat {showSeatDetails.seatNumber} Details</h3>
//                       <button onClick={() => setShowSeatDetails(null)} className="text-gray-500 hover:text-gray-700">
//                         ✕
//                       </button>
//                     </div>

//                     <div className="space-y-3">
//                       <div>
//                         <p className="text-sm text-gray-500">Passenger</p>
//                         <p className="font-medium">{showSeatDetails.passengerName}</p>
//                       </div>

//                       <div>
//                         <p className="text-sm text-gray-500">Flight</p>
//                         <p className="font-medium">
//                           {showSeatDetails.segmentInfo?.origin || ""} to{" "}
//                           {showSeatDetails.segmentInfo?.destination || ""}
//                         </p>
//                         <p className="text-sm text-gray-600">
//                           {showSeatDetails.segmentInfo?.carrier || ""} {showSeatDetails.segmentInfo?.flightNumber || ""}
//                         </p>
//                       </div>

//                       <div>
//                         <p className="text-sm text-gray-500">Seat Type</p>
//                         <p className="font-medium">
//                           {showSeatDetails.type ? getSeatTypeDescription(showSeatDetails.type) : "Standard Seat"}
//                         </p>
//                       </div>

//                       <div>
//                         <p className="text-sm text-gray-500">Position</p>
//                         <p className="font-medium">
//                           {showSeatDetails.position ? getSeatPositionDescription(showSeatDetails.position) : "Standard"}
//                         </p>
//                       </div>

//                       <div>
//                         <p className="text-sm text-gray-500">Price</p>
//                         <p className="font-medium text-orange-500">₹{showSeatDetails.price}</p>
//                       </div>
//                     </div>

//                     <div className="mt-6 flex justify-end">
//                       <button
//                         onClick={() => setShowSeatDetails(null)}
//                         className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
//                       >
//                         Close
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           ) : (
//             <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
//               <Armchair className="w-12 h-12 text-gray-400 mx-auto mb-3" />
//               <h3 className="font-medium text-gray-700 mb-1">No seats selected</h3>
//               <p className="text-sm text-gray-500">
//                 You haven't selected any seats for your flights yet. Return to the seat selection step to choose your
//                 preferred seats.
//               </p>
//               <button
//                 className="mt-4 bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 rounded-lg transition-colors"
//                 onClick={() => onNavigateToSeatSelection()}
//               >
//                 Select Seats Now
//               </button>
//             </div>
//           )}

//           <div className="mt-6 bg-gray-50 p-4 rounded-lg">
//             <p className="text-sm text-gray-600">
//               <strong>Note:</strong> Seat selections are confirmed and will be included in your final booking. If you
//               need to change your seat selections, please return to the seat selection step.
//             </p>
//           </div>
//         </div>
//       )}

//       {/* Insurance Tab Content */}
//       {activeTab === "insurance" && (
//         <div>
//           <p className="text-sm text-gray-600 mb-4">
//             Protect your journey with travel insurance. Choose the coverage that best suits your needs.
//           </p>

//           <div className="grid grid-cols-1 gap-4">
//             {insuranceOptions.map((insurance) => (
//               <div
//                 key={insurance.id}
//                 className={`border rounded-lg p-4 cursor-pointer transition-all ${
//                   isItemSelected("insurance", insurance.id)
//                     ? "border-orange-500 bg-orange-50"
//                     : "border-gray-200 hover:border-orange-300"
//                 }`}
//                 onClick={() => handleItemToggle("insurance", insurance)}
//               >
//                 <div className="flex justify-between items-start">
//                   <div>
//                     <h3 className="font-medium text-gray-800">{insurance.name}</h3>
//                     <p className="text-sm text-gray-600 mt-1">{insurance.description}</p>
//                   </div>
//                   <div className="flex items-center">
//                     <span className="font-medium text-orange-600 mr-2">₹{insurance.price}</span>
//                     {isItemSelected("insurance", insurance.id) && (
//                       <span className="bg-orange-500 text-white p-1 rounded-full">
//                         <Check className="w-3 h-3" />
//                       </span>
//                     )}
//                   </div>
//                 </div>

//                 <div className="mt-3 pt-3 border-t border-gray-200">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2">Coverage includes:</h4>
//                   <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
//                     {insurance.coverage.map((item, index) => (
//                       <li key={index} className="text-sm text-gray-600 flex items-start">
//                         <Check className="w-3 h-3 text-green-500 mr-2 mt-1 flex-shrink-0" />
//                         <span>{item}</span>
//                       </li>
//                     ))}
//                   </ul>
//                 </div>

//                 <div className="mt-3 text-xs text-gray-500">Covers all passengers in this booking</div>
//               </div>
//             ))}
//           </div>

//           <div className="mt-4 bg-gray-50 p-4 rounded-lg">
//             <p className="text-sm text-gray-600">
//               <strong>Note:</strong> Insurance covers all passengers in this booking. Please review the policy details
//               before purchase. Terms and conditions apply.
//             </p>
//           </div>
//         </div>
//       )}

//       {/* Dynamic Service Type Tabs Content */}
//       {tabs.map((tab) => {
//         if (tab.id === "seats" || tab.id === "insurance" || activeTab !== tab.id) {
//           return null
//         }

//         const servicesBySegment = getServicesByType(tab.type)

//         return (
//           <div key={tab.id}>
//             <p className="text-sm text-gray-600 mb-4">
//               {`Select ${tab.label.toLowerCase()} options to enhance your flight experience.`}
//             </p>

//             {servicesBySegment.length > 0 ? (
//               <div className="space-y-6">
//                 {servicesBySegment.map((segmentData) => {
//                   const { segmentRef, flightInfo, services } = segmentData

//                   return (
//                     <div key={segmentRef} className="border border-gray-200 rounded-lg overflow-hidden">
//                       <div className="bg-gray-50 p-4 border-b border-gray-200">
//                         <div className="flex items-center">
//                           <Plane className="w-5 h-5 text-gray-600 mr-2" />
//                           <h3 className="font-medium text-gray-800">
//                             {flightInfo.origin} to {flightInfo.destination}
//                           </h3>
//                           <span className="ml-2 text-sm text-gray-500">
//                             {flightInfo.carrier} {flightInfo.flightNumber}
//                           </span>
//                         </div>
//                         <p className="text-sm text-gray-500 mt-1">
//                           {new Date(flightInfo.departureTime).toLocaleDateString()} • {flightInfo.cabinClass} Class
//                         </p>
//                       </div>

//                       <div className="p-4">
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                           {services.map((service) => {
//                             const serviceId = service.Key
//                             const serviceName = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || `${tab.type} Service`
//                             const servicePrice = service.TotalPrice?.replace("INR", "₹") || ""
//                             const serviceDescription = service["air:FeeApplication"]?.["_"] || `Additional ${tab.type.toLowerCase()} service`

//                             const travelerRef = service["common_v52_0:ServiceData"]?.BookingTravelerRef
//                             const travelerType = service["common_v52_0:ServiceData"]?.TravelerType
//                             const travelerKey = `${travelerType}_${travelerRef}_${segmentRef}`


//                             return (
//                               <div
//                                 key={serviceId}
//                                 // className={`border rounded-lg p-4 flex cursor-pointer transition-all ${
//                                 //   isItemSelected(tab.type, serviceId)
//                                 //     ? "border-orange-500 bg-orange-50"
//                                 //     : "border-gray-200 hover:border-orange-300"
//                                 // }`
//                                 className={`border rounded-lg p-4 flex cursor-pointer transition-all ${
//                                   isItemSelected(tab.type, travelerKey, serviceId)
//                                     ? "border-orange-500 bg-orange-50"
//                                     : "border-gray-200 hover:border-orange-300"
//                                 }`                             
//                               }
//                                 // onClick={() =>
//                                 //   handleItemToggle(tab.type, {
//                                 //     id: serviceId,
//                                 //     name: serviceName,
//                                 //     description: serviceDescription,
//                                 //     price: Number.parseInt(service.BasePrice?.replace("INR", "") || "0"),
//                                 //     optionalService: service,
//                                 //     segmentRef: segmentRef,
//                                 //   })
//                                 // }
//                                 onClick={() => {
//                                   const travelerKey = `${travelerType}_${travelerRef}_${segmentRef}`
//                                   handleItemToggle(tab.type, travelerKey, {
//                                     id: serviceId,
//                                     name: serviceName,
//                                     description: serviceDescription,
//                                     price: Number.parseInt(service.BasePrice?.replace("INR", "") || "0"),
//                                     optionalService: service,
//                                     segmentRef,
//                                     travelerKey,
//                                   })
//                                 }}

//                               >
//                                 <div className="flex-shrink-0 mr-4">{renderServiceIcon(tab.type)}</div>
//                                 <div className="flex-grow">
//                                   <div className="flex justify-between items-start">
//                                     <h3 className="font-medium text-gray-800">{serviceName}</h3>
//                                     <div className="flex items-center">
//                                       <span className="font-medium text-orange-600 mr-2">{servicePrice}</span>
//                                       {/* {isItemSelected(tab.type, serviceId) && (
//                                         <span className="bg-orange-500 text-white p-1 rounded-full">
//                                           <Check className="w-3 h-3" />
//                                         </span>
//                                       )} */}

//                                       {isItemSelected(tab.type, travelerKey, serviceId) && (
//                                         <span className="bg-orange-500 text-white p-1 rounded-full">
//                                           <Check className="w-3 h-3" />
//                                         </span>
//                                       )}

//                                     </div>
//                                   </div>
//                                   <p className="text-sm text-gray-600 mt-1">{serviceDescription}</p>
//                                   <div className="mt-2 text-xs text-gray-500">
//                                     For{" "}
//                                     {travelerType === "ADT" ? "Adult" : travelerType === "CNN" ? "Child" : travelerType}
//                                   </div>
//                                 </div>
//                               </div>
//                             )
//                           })}
//                         </div>
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             ) : (
//               <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
//                 {renderServiceIcon(tab.type)}
//                 <h3 className="font-medium text-gray-700 mb-1 mt-3">No {tab.label.toLowerCase()} available</h3>
//                 <p className="text-sm text-gray-500">
//                   There are no {tab.label.toLowerCase()} options available for your selected flights.
//                 </p>
//               </div>
//             )}

//             <div className="mt-4 bg-gray-50 p-4 rounded-lg">
//               <p className="text-sm text-gray-600">
//                 <strong>Note:</strong> {tab.label} must be purchased in advance for the best rates. Services purchased
//                 at the airport may be subject to higher fees.
//               </p>
//             </div>
//           </div>
//         )
//       })}

//     </div>
//   )
// }

// export default FlightAddOns



"use client"

import { useState, useEffect } from "react"
import { Check, Coffee, Briefcase, Armchair, Shield, Info, Plane, Utensils, Crown, Heart } from "lucide-react"

function FlightAddOns({
  addOns,
  onAddOnChange,
  travelers,
  reservationData,
  selectedSeats,
  alloptionalServicewithSegmentRef,
  onNavigateToSeatSelection,
  airSegments
}) {

  console.log(addOns)

  console.log(alloptionalServicewithSegmentRef)
  // Initialize with default tabs that should always be present
  const [tabs, setTabs] = useState([])

  const [activeTab, setActiveTab] = useState("seats")
  const [showSeatDetails, setShowSeatDetails] = useState(null)

  useEffect(() => {
    if (!alloptionalServicewithSegmentRef || alloptionalServicewithSegmentRef.length === 0) {
      return;
    }

    const serviceTypes = new Set();

    alloptionalServicewithSegmentRef.forEach((segmentServices) => {
      const optionalServicesBlock = segmentServices.optionalServices;

      // Skip if no optional services
      if (!optionalServicesBlock || !optionalServicesBlock["air:OptionalService"]) {
        return;
      }
      const rawServices = optionalServicesBlock["air:OptionalService"];

      // Normalize: if it's an array use as-is, otherwise wrap single object
      const services = Array.isArray(rawServices) ? rawServices : [rawServices];

      // console.log(services)

      services.forEach((service) => {
        const viewableOnly = service.ViewableOnly

        if (service.Type) {
          const type = service.Type;

          // Exclude Seats and Insurance
          if (type !== "Seats" && type !== "Insurance") {
            serviceTypes.add(type);
          }
        }
      });
    });

    const dynamicTabs = [
      {
        id: "seats",
        label: "Seat Selection",
        icon: Armchair,
        type: "Seats",
      },
    ];

    serviceTypes.forEach((type) => {
      dynamicTabs.push({
        id: type.toLowerCase(),
        label: getTabLabel(type),
        icon: getTabIcon(type),
        type,
      });
    });

    dynamicTabs.push({
      id: "insurance",
      label: "Travel Insurance",
      icon: Shield,
      type: "Insurance",
    });

    console.log("Final tabs:", dynamicTabs);
    setTabs(dynamicTabs);
  }, [alloptionalServicewithSegmentRef]);


  const totalPassengers = travelers?.adults + (travelers?.children || 0)

  // Helper functions for tab labels and icons
  function getTabLabel(type) {
    switch (type) {
      case "Baggage":
        return "Extra Baggage"
      case "MealOrBeverage":
        return "Meals & Beverages"
      case "Lounge":
        return "Lounge Access"
      case "Pets":
        return "Pet Services"
      default:
        return type
    }
  }

  function getTabIcon(type) {
    switch (type) {
      case "Baggage":
        return Briefcase
      case "MealOrBeverage":
        return Utensils
      case "Lounge":
        return Crown
      case "Pets":
        return Heart
      default:
        return Coffee
    }
  }

  // Insurance options (static)
  const insuranceOptions = [
    {
      id: "basic-cover",
      name: "Basic Cover",
      description: "Coverage for trip cancellation and lost baggage",
      price: 699,
      coverage: ["Trip cancellation up to ₹25,000", "Lost baggage up to ₹10,000", "Travel delay compensation"],
    },
    {
      id: "standard-cover",
      name: "Standard Cover",
      description: "Comprehensive coverage including medical emergencies",
      price: 1299,
      coverage: [
        "Trip cancellation up to ₹50,000",
        "Lost baggage up to ₹25,000",
        "Medical emergencies up to ₹2,00,000",
        "Travel delay compensation",
        "Missed connection coverage",
      ],
    },
    {
      id: "premium-cover",
      name: "Premium Cover",
      description: "Complete protection with higher coverage limits",
      price: 1999,
      coverage: [
        "Trip cancellation up to ₹1,00,000",
        "Lost baggage up to ₹50,000",
        "Medical emergencies up to ₹5,00,000",
        "Travel delay compensation",
        "Missed connection coverage",
        "Personal accident cover",
        "24/7 emergency assistance",
      ],
    },
  ]

  // const isItemSelected = (serviceType, itemId) => {
  //   if (serviceType === "insurance") {
  //     return addOns.insurance && addOns.insurance.id === itemId;
  //   }
  //   // For dynamic service types, check if item is in the corresponding addOns array
  //   const serviceKey = serviceType.toLowerCase();
  //   console.log(serviceKey)
  //   const items = addOns[serviceKey];

  //   console.log(items)
  //   const optionalServices = Array.isArray(items?.optionalService?.optionalService) ? items?.optionalService?.optionalService : [items?.optionalService?.optionalService]

  //   console.log(itemId)
  //   if (items?.optionalService) {
  //     console.log(optionalServices)
  //     return optionalServices.some((item) => item.Key === itemId);
  //   }
  //   return false;
  // };

  const isItemSelected = (serviceType, travelerKey, itemId) => {
    if (serviceType === "insurance") {
      return addOns.insurance && addOns.insurance.id === itemId
    }
    
    const serviceKey = serviceType.toLowerCase()

    // console.log(serviceKey)

    // console.log(travelerRef)
    const selected = addOns[serviceKey]?.[travelerKey]
    return selected && selected.id === itemId
  }

  // const handleItemToggle = (serviceType, segmentRef, optionalService) => {
  //   const isSelected = isItemSelected(serviceType, optionalService.id)

  //   // Convert service type to lowercase for consistency
  //   const serviceTypeKey = serviceType.toLowerCase()
  //   // Call the parent's onAddOnChange function
  //   onAddOnChange(serviceTypeKey, segmentRef, optionalService, !isSelected)
  // }

  // const handleItemToggle = (serviceType, travelerKey, optionalService) => {
  //   const isSelected = isItemSelected(serviceType, travelerKey, optionalService.id)

  //   const serviceTypeKey = serviceType.toLowerCase()

  //   // Notify parent with traveler info and selection status
  //   onAddOnChange(serviceTypeKey, travelerKey, optionalService, !isSelected)
  // }

  const handleItemToggle = (serviceType, travelerKey, travelerRef, optionalService) => {

    console.log(optionalService)
    const isSelected = isItemSelected(serviceType, travelerKey, optionalService.id)
    onAddOnChange(serviceType, travelerKey, travelerRef, optionalService, !isSelected)
  }

  // Group seat selections by flight segment
  const groupedSeats = {}
  if (selectedSeats) {
    Object.keys(selectedSeats).forEach((segmentId) => {
      if (selectedSeats[segmentId] && selectedSeats[segmentId].length > 0) {
        const firstSeat = selectedSeats[segmentId][0]
        const flightInfo = firstSeat.segmentInfo || {
          origin: "Unknown",
          destination: "Unknown",
          carrier: "",
          flightNumber: "",
        }

        const flightKey = `${flightInfo.origin}-${flightInfo.destination}`

        if (!groupedSeats[flightKey]) {
          groupedSeats[flightKey] = {
            segmentId,
            flightInfo,
            seats: [],
          }
        }

        groupedSeats[flightKey].seats = selectedSeats[segmentId]
      }
    })
  }

  const totalSeatsSelected = Object.values(groupedSeats).reduce((total, flight) => total + flight.seats.length, 0)

  const getSeatTypeDescription = (seatType) => {
    switch (seatType) {
      case "extraLegroom":
        return "Extra Legroom"
      case "preferred":
        return "Preferred Seat"
      default:
        return "Standard Seat"
    }
  }

  const getSeatPositionDescription = (position) => {
    return position.charAt(0).toUpperCase() + position.slice(1)
  }

  const getFlightInfoForSegment = (segmentRef) => {
    // console.log(airSegments)
    // console.log(selectedSeats)
    for (const segmentId in selectedSeats) {
      if (selectedSeats[segmentId] && selectedSeats[segmentId].length > 0) {
        const seat = selectedSeats[segmentId][0]
        return {
          origin: seat.segmentInfo?.origin || "Unknown",
          destination: seat.segmentInfo?.destination || "Unknown",
          carrier: seat.segmentInfo?.carrier || "",
          flightNumber: seat.segmentInfo?.flightNumber || "",
          departureTime: seat.segmentInfo?.departureTime || new Date().toISOString(),
          cabinClass: seat.segmentInfo?.cabinClass || "Economy",
        }
      }
    }

    return {
      origin: "Unknown",
      destination: "Unknown",
      carrier: "",
      flightNumber: "",
      departureTime: new Date().toISOString(),
      cabinClass: "Economy",
    }
  }
  
  const stripCurrency = (priceString) => {
    if (!priceString) return 0;
    return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
  };

  // Get services by type for the active tab
  const getServicesByType = (serviceType) => {
    if (!alloptionalServicewithSegmentRef || alloptionalServicewithSegmentRef.length === 0) {
      return []
    }

    const servicesBySegment = []
    // console.log(alloptionalServicewithSegmentRef)

    alloptionalServicewithSegmentRef.forEach((segmentServices) => {
      const segmentRef = segmentServices.segmentRef
      // console.log(segmentServices)
      // console.log(segmentRef)

      // console.log(segmentServices?.searchTravelers)
      const flightInfo =  segmentServices.segmentInfo //getFlightInfoForSegment(segmentRef)
      const optionalServices = segmentServices.optionalServices?.["air:OptionalService"] || []

      const searchTravelers = Array.isArray(segmentServices?.searchTravelers) ? segmentServices?.searchTravelers : [segmentServices?.searchTravelers]
      
      const OptionalServices = Array.isArray(optionalServices) ? optionalServices : [optionalServices]

      // console.log(OptionalServices)

      // const services = OptionalServices.map((service) =>{
      //   const BookingTravelerRef = service?.['common_v52_0:ServiceData']?.BookingTravelerRef
      //   searchTravelers.map((traveler) =>{
      //     if(traveler?.Key === BookingTravelerRef){
      //       service?.['common_v52_0:ServiceData']?.BookingTravelerRefDetails = traveler
      //     }
      //   })
      // })

      OptionalServices.forEach((service) => {
        const BookingTravelerRef = service?.['common_v52_0:ServiceData']?.BookingTravelerRef;

        const matchedTraveler = searchTravelers.find((traveler) => traveler?.Key === BookingTravelerRef);

        if (matchedTraveler) {
          service['common_v52_0:ServiceData'].BookingTravelerRefDetails = matchedTraveler;
        }
      });
      console.log(OptionalServices)

      const filteredServices = OptionalServices.filter(
        (service) => service.Type === serviceType && service.ViewableOnly !== "true",
      )
      if (filteredServices.length > 0) {
        servicesBySegment.push({
          segmentRef,
          flightInfo,
          services: filteredServices,
        })
      }
    })
    console.log(servicesBySegment)
    return servicesBySegment
  }

  const renderServiceIcon = (serviceType) => {
    const IconComponent = getTabIcon(serviceType)
    return <IconComponent className="w-20 h-20 text-gray-400 p-4 bg-gray-100 rounded" />
  }

  return (
    <div>
      {/* Reservation Info */}
      {reservationData && (
        <div className="mb-6">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="font-medium text-gray-800 mb-2">Reservation Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div>
                <span className="font-medium">Locator Code:</span> {reservationData.airReservationLocatorCode}
              </div>
              {reservationData.airPricingSolutionRef && (
                <div>
                  <span className="font-medium">Pricing Ref:</span> {reservationData.airPricingSolutionRef}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Tabs */}
      <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
        {tabs.map((tab) => {
          const IconComponent = tab.icon
          const isActive = activeTab === tab.id

          // For seats tab, only show if there are seats selected
          // if (tab.id === "seats" && totalSeatsSelected === 0) {
          //   return null
          // }

          return (
            <button
              key={tab.id}
              className={`py-3 px-4 font-medium text-sm border-b-2 flex items-center whitespace-nowrap ${
                isActive
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <IconComponent className="w-4 h-4 mr-2" />
              {tab.label}
              {tab.id === "seats" && totalSeatsSelected > 0 && (
                <span className="ml-2 bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full">
                  {totalSeatsSelected}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Seats Tab Content */}
      {activeTab === "seats" && (
        <div>
          <p className="text-sm text-gray-600 mb-4">
            Review your seat selections for each flight segment. These seats have been reserved for your journey.
          </p>

          {Object.keys(groupedSeats).length > 0 ? (
            <div className="space-y-6">
              {Object.values(groupedSeats).map((flight) => (
                <div key={flight.segmentId} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between items-center">
                    <div className="flex items-center">
                      <Plane className="w-5 h-5 text-gray-600 mr-2" />
                      <h3 className="font-medium text-gray-800">
                        {flight.flightInfo.origin} to {flight.flightInfo.destination}
                      </h3>
                      <span className="ml-2 text-sm text-gray-500">
                        {flight.flightInfo.carrier} {flight.flightInfo.flightNumber}
                      </span>
                    </div>
                    <button
                      className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded-lg text-sm flex items-center"
                      onClick={() => onNavigateToSeatSelection(flight.segmentId)}
                    >
                      Change Seats
                    </button>
                  </div>

                  <div className="p-4">
                    <div className="space-y-3">
                      {flight.seats.map((seat) => (
                        <div
                          key={`${seat.passengerId}-${seat.seatNumber}`}
                          className="flex justify-between items-center p-3 bg-white border border-gray-200 rounded-lg hover:border-orange-300 transition-colors"
                        >
                          <div className="flex-grow">
                            <div className="flex justify-between">
                              <div>
                                <p className="font-medium text-gray-800">{seat.passengerName}</p>
                                <div className="flex items-center mt-1">
                                  <div className="flex items-center">
                                    <Armchair className="w-4 h-4 text-gray-500 mr-1" />
                                    <span className="text-sm text-gray-600">Seat {seat.seatNumber}</span>
                                  </div>
                                  <button
                                    className="ml-2 text-blue-600 hover:text-blue-800 text-xs flex items-center"
                                    onClick={() => setShowSeatDetails(seat)}
                                  >
                                    <Info className="w-3 h-3 mr-1" />
                                    Details
                                  </button>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-medium text-orange-500">₹{seat.price}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              {/* Seat details modal */}
              {showSeatDetails && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg">Seat {showSeatDetails.seatNumber} Details</h3>
                      <button onClick={() => setShowSeatDetails(null)} className="text-gray-500 hover:text-gray-700">
                        ✕
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500">Passenger</p>
                        <p className="font-medium">{showSeatDetails.passengerName}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Flight</p>
                        <p className="font-medium">
                          {showSeatDetails.segmentInfo?.origin || ""} to{" "}
                          {showSeatDetails.segmentInfo?.destination || ""}
                        </p>
                        <p className="text-sm text-gray-600">
                          {showSeatDetails.segmentInfo?.carrier || ""} {showSeatDetails.segmentInfo?.flightNumber || ""}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Seat Type</p>
                        <p className="font-medium">
                          {showSeatDetails.type ? getSeatTypeDescription(showSeatDetails.type) : "Standard Seat"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Position</p>
                        <p className="font-medium">
                          {showSeatDetails.position ? getSeatPositionDescription(showSeatDetails.position) : "Standard"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Price</p>
                        <p className="font-medium text-orange-500">₹{showSeatDetails.price}</p>
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                      <button
                        onClick={() => setShowSeatDetails(null)}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
              <Armchair className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="font-medium text-gray-700 mb-1">No seats selected</h3>
              <p className="text-sm text-gray-500">
                You haven't selected any seats for your flights yet. Return to the seat selection step to choose your
                preferred seats.
              </p>
              <button
                className="mt-4 bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 rounded-lg transition-colors"
                onClick={() => onNavigateToSeatSelection()}
              >
                Select Seats Now
              </button>
            </div>
          )}

          <div className="mt-6 bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Note:</strong> Seat selections are confirmed and will be included in your final booking. If you
              need to change your seat selections, please return to the seat selection step.
            </p>
          </div>
        </div>
      )}

      {/* Insurance Tab Content */}
      {activeTab === "insurance" && (
        <div>
          <p className="text-sm text-gray-600 mb-4">
            Protect your journey with travel insurance. Choose the coverage that best suits your needs.
          </p>

          <div className="grid grid-cols-1 gap-4">
            {insuranceOptions.map((insurance) => (
              <div
                key={insurance.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  isItemSelected("insurance", insurance.id)
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-orange-300"
                }`}
                onClick={() => handleItemToggle("insurance", insurance)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-gray-800">{insurance.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{insurance.description}</p>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-orange-600 mr-2">₹{insurance.price}</span>
                    {isItemSelected("insurance", insurance.id) && (
                      <span className="bg-orange-500 text-white p-1 rounded-full">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Coverage includes:</h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                    {insurance.coverage.map((item, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-start">
                        <Check className="w-3 h-3 text-green-500 mr-2 mt-1 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 text-xs text-gray-500">Covers all passengers in this booking</div>
              </div>
            ))}
          </div>

          <div className="mt-4 bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">
              <strong>Note:</strong> Insurance covers all passengers in this booking. Please review the policy details
              before purchase. Terms and conditions apply.
            </p>
          </div>
        </div>
      )}

      {/* Dynamic Service Type Tabs Content */}
      {tabs.map((tab) => {
        if (tab.id === "seats" || tab.id === "insurance" || activeTab !== tab.id) {
          return null
        }

        const servicesBySegment = getServicesByType(tab.type)

        return (
          <div key={tab.id}>
            <p className="text-sm text-gray-600 mb-4">
              {`Select ${tab.label.toLowerCase()} options to enhance your flight experience.`}
            </p>

            {servicesBySegment.length > 0 ? (
              <div className="space-y-6">
                {servicesBySegment.map((segmentData) => {
                  const { segmentRef, flightInfo, services} = segmentData

                  return (
                    <div key={segmentRef} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 p-4 border-b border-gray-200">
                        <div className="flex items-center">
                          <Plane className="w-5 h-5 text-gray-600 mr-2" />
                          <h3 className="font-medium text-gray-800">
                            {flightInfo.origin} to {flightInfo.destination}
                          </h3>
                          <span className="ml-2 text-sm text-gray-500">
                            {flightInfo.carrier} {flightInfo.flightNumber}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(flightInfo.departureTime).toLocaleDateString()} • {flightInfo.cabinClass} Class
                        </p>
                      </div>

                      <div className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {services.map((service) => {
                            const serviceId = service.Key
                            const serviceName = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || `${tab.type} Service`
                            const servicePrice = stripCurrency(service.TotalPrice)
                            const serviceDescription = service["air:FeeApplication"]?.["_"] || `Additional ${tab.type.toLowerCase()} service`
                            const travelerRef = service["common_v52_0:ServiceData"]?.BookingTravelerRef
                            const travelerType = service["common_v52_0:ServiceData"]?.TravelerType
                            const travelerKey = `${travelerType}_${travelerRef}_${segmentRef}`
                            return (
                              <div
                                key={serviceId}
                                // className={`border rounded-lg p-4 flex cursor-pointer transition-all ${
                                //   isItemSelected(tab.type, serviceId)
                                //     ? "border-orange-500 bg-orange-50"
                                //     : "border-gray-200 hover:border-orange-300"
                                // }`
                                className={`border rounded-lg p-4 flex cursor-pointer transition-all ${
                                  isItemSelected(tab.type, travelerKey, serviceId)
                                    ? "border-orange-500 bg-orange-50"
                                    : "border-gray-200 hover:border-orange-300"
                                }`                             
                              }
                                // onClick={() =>
                                //   handleItemToggle(tab.type, segmentRef, {
                                //     optionalService: service
                                //   })
                                // }
                                onClick={() => {
                                  const travelerKey = `${travelerType}_${travelerRef}_${segmentRef}`
                                  handleItemToggle(tab.type, travelerKey, travelerRef, {
                                    id: serviceId,
                                    name: serviceName,
                                    description: serviceDescription,
                                    price: servicePrice,
                                    optionalService: service,
                                    segmentRef,
                                    travelerRef,
                                  })
                                }}
                              >
                                <div className="flex-shrink-0 mr-4">{renderServiceIcon(tab.type)}</div>
                                <div className="flex-grow">
                                  <div className="flex justify-between items-start">
                                    <h3 className="font-medium text-gray-800">{serviceName}</h3>
                                    <div className="flex items-center">
                                      <span className="font-medium text-orange-600 mr-2">{servicePrice}</span>
                                      {/* {isItemSelected(tab.type, serviceId) && (
                                        <span className="bg-orange-500 text-white p-1 rounded-full">
                                          <Check className="w-3 h-3" />
                                        </span>
                                      )} */}
                                      {isItemSelected(tab.type, travelerKey, serviceId) && (
                                        <span className="bg-orange-500 text-white p-1 rounded-full">
                                          <Check className="w-3 h-3" />
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-sm text-gray-600 mt-1">{serviceDescription}</p>
                                  <div className="mt-2 text-xs text-gray-500">
                                    For{" "}
                                    {travelerType === "ADT" ? "Adult" : travelerType === "CNN" ? "Child" : travelerType}
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                {renderServiceIcon(tab.type)}
                <h3 className="font-medium text-gray-700 mb-1 mt-3">No {tab.label.toLowerCase()} available</h3>
                <p className="text-sm text-gray-500">
                  There are no {tab.label.toLowerCase()} options available for your selected flights.
                </p>
              </div>
            )}

            <div className="mt-4 bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>Note:</strong> {tab.label} must be purchased in advance for the best rates. Services purchased
                at the airport may be subject to higher fees.
              </p>
            </div>
          </div>
        )
      })}

    </div>
  )
}

export default FlightAddOns




function FlightAddOnss({
  addOns,
  onAddOnChange,
  travelers,
  reservationData,
  selectedSeats,
  alloptionalServicewithSegmentRef,
  onNavigateToSeatSelection,
}) {
  console.log(alloptionalServicewithSegmentRef)
  // Initialize with default tabs that should always be present
  const [tabs, setTabs] = useState([])

  const [activeTab, setActiveTab] = useState("seats")
  const [showSeatDetails, setShowSeatDetails] = useState(null)

  useEffect(() => {
    if (!alloptionalServicewithSegmentRef || alloptionalServicewithSegmentRef.length === 0) {
      return
    }

    const serviceTypes = new Set()

    alloptionalServicewithSegmentRef.forEach((segmentServices) => {
      const optionalServicesBlock = segmentServices.optionalServices

      // Skip if no optional services
      if (!optionalServicesBlock || !optionalServicesBlock["air:OptionalService"]) {
        return
      }
      const rawServices = optionalServicesBlock["air:OptionalService"]

      // Normalize: if it's an array use as-is, otherwise wrap single object
      const services = Array.isArray(rawServices) ? rawServices : [rawServices]

      console.log(services)

      services.forEach((service) => {
        const viewableOnly = String(service.ViewableOnly || "")

        if (service.Type) {
          const type = service.Type

          // Exclude Seats and Insurance
          if (type !== "Seats" && type !== "Insurance") {
            serviceTypes.add(type)
          }
        }
      })
    })

    const dynamicTabs = [
      {
        id: "seats",
        label: "Seat Selection",
        icon: Armchair,
        type: "Seats",
      },
    ]

    serviceTypes.forEach((type) => {
      dynamicTabs.push({
        id: type.toLowerCase(),
        label: getTabLabel(type),
        icon: getTabIcon(type),
        type,
      })
    })

    dynamicTabs.push({
      id: "insurance",
      label: "Travel Insurance",
      icon: Shield,
      type: "Insurance",
    })

    console.log("Final tabs:", dynamicTabs)
    setTabs(dynamicTabs)
  }, [alloptionalServicewithSegmentRef])

  const totalPassengers = travelers?.adults + (travelers?.children || 0)

  // Helper functions for tab labels and icons
  function getTabLabel(type) {
    switch (type) {
      case "Baggage":
        return "Extra Baggage"
      case "MealOrBeverage":
        return "Meals & Beverages"
      case "Lounge":
        return "Lounge Access"
      case "Pets":
        return "Pet Services"
      default:
        return type
    }
  }

  function getTabIcon(type) {
    switch (type) {
      case "Baggage":
        return Briefcase
      case "MealOrBeverage":
        return Utensils
      case "Lounge":
        return Crown
      case "Pets":
        return Heart
      default:
        return Coffee
    }
  }

  // Insurance options (static)
  const insuranceOptions = [
    {
      id: "basic-cover",
      name: "Basic Cover",
      description: "Coverage for trip cancellation and lost baggage",
      price: 699,
      coverage: ["Trip cancellation up to ₹25,000", "Lost baggage up to ₹10,000", "Travel delay compensation"],
    },
    {
      id: "standard-cover",
      name: "Standard Cover",
      description: "Comprehensive coverage including medical emergencies",
      price: 1299,
      coverage: [
        "Trip cancellation up to ₹50,000",
        "Lost baggage up to ₹25,000",
        "Medical emergencies up to ₹2,00,000",
        "Travel delay compensation",
        "Missed connection coverage",
      ],
    },
    {
      id: "premium-cover",
      name: "Premium Cover",
      description: "Complete protection with higher coverage limits",
      price: 1999,
      coverage: [
        "Trip cancellation up to ₹1,00,000",
        "Lost baggage up to ₹50,000",
        "Medical emergencies up to ₹5,00,000",
        "Travel delay compensation",
        "Missed connection coverage",
        "Personal accident cover",
        "24/7 emergency assistance",
      ],
    },
  ]

  const isItemSelected = (serviceType, itemId) => {
    if (serviceType === "insurance") {
      return addOns.insurance && addOns.insurance.id === itemId
    }

    // For dynamic service types, check if item is in the corresponding addOns array
    const serviceKey = serviceType.toLowerCase()
    if (addOns[serviceKey]) {
      return addOns[serviceKey].some((item) => item.id === itemId)
    }

    return false
  }

  const handleItemToggle = (serviceType, item, isSelected) => {
    onAddOnChange(serviceType, item, isSelected)
  }

  // Calculate total selected seats
  const totalSelectedSeats = Object.values(selectedSeats || {}).reduce((total, segmentSeats) => {
    return total + (segmentSeats?.length || 0)
  }, 0)

  // Calculate seats total price
  const seatsTotal = Object.values(selectedSeats || {}).reduce((total, segmentSeats) => {
    return total + segmentSeats.reduce((segmentTotal, seat) => segmentTotal + (seat.price || 0), 0)
  }, 0)

  // Get services for a specific type from all segments
  const getServicesForType = (serviceType) => {
    const services = []

    if (!alloptionalServicewithSegmentRef || alloptionalServicewithSegmentRef.length === 0) {
      return services
    }

    alloptionalServicewithSegmentRef.forEach((segmentServices) => {
      const optionalServicesBlock = segmentServices.optionalServices

      if (!optionalServicesBlock || !optionalServicesBlock["air:OptionalService"]) {
        return
      }

      const rawServices = optionalServicesBlock["air:OptionalService"]
      const normalizedServices = Array.isArray(rawServices) ? rawServices : [rawServices]

      normalizedServices.forEach((service) => {
        if (service.Type === serviceType) {
          // Parse price from TotalPrice or Amount
          let price = 0
          if (service.TotalPrice) {
            price = Number.parseFloat(service.TotalPrice.replace(/[^\d.]/g, "")) || 0
          } else if (service.Amount) {
            price = Number.parseFloat(service.Amount.replace(/[^\d.]/g, "")) || 0
          }

          services.push({
            id: `${segmentServices.segmentRef}-${service.Key}`,
            name: service.Description || service.Type,
            description: service.Description || `${service.Type} service`,
            price: price,
            segmentRef: segmentServices.segmentRef,
            optionalService: service,
            type: serviceType,
          })
        }
      })
    })

    return services
  }

  const renderSeatSelection = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Armchair className="w-6 h-6 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Seat Selection Status</h3>
              <p className="text-sm text-gray-600">Choose your preferred seats for a comfortable journey</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">{totalSelectedSeats}</div>
            <div className="text-sm text-gray-500">seats selected</div>
          </div>
        </div>

        {totalSelectedSeats > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white rounded-lg p-4 border border-blue-100">
              <div className="flex items-center">
                <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                <span className="font-medium text-gray-800">
                  {totalSelectedSeats} seats selected for {totalPassengers} passengers
                </span>
              </div>
              <div className="text-lg font-bold text-green-600">₹{seatsTotal.toLocaleString()}</div>
            </div>

            {/* Display seat details by flight */}
            {Object.keys(selectedSeats).map((segmentId) => {
              const segmentSeats = selectedSeats[segmentId]
              if (!segmentSeats || segmentSeats.length === 0) return null

              const firstSeat = segmentSeats[0]
              const flightInfo = firstSeat.segmentInfo || {}

              return (
                <div key={segmentId} className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center">
                      <Plane className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="font-medium text-gray-800">
                        {flightInfo.origin} → {flightInfo.destination}
                      </span>
                    </div>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {flightInfo.carrier} {flightInfo.flightNumber}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {segmentSeats.map((seat, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-800">{seat.passengerName}</div>
                            <div className="text-sm text-gray-600">Seat {seat.seatNumber}</div>
                          </div>
                        </div>
                        <span className="font-bold text-blue-600">₹{seat.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            <button
              onClick={() => onNavigateToSeatSelection()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Modify Seat Selection
            </button>
          </div>
        ) : (
          <div className="text-center py-8">
            <Armchair className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h4 className="font-medium text-gray-700 mb-2">No seats selected</h4>
            <p className="text-gray-500 mb-4">Choose your preferred seats to ensure the best travel experience</p>
            <button
              onClick={() => onNavigateToSeatSelection()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Select Seats Now
            </button>
          </div>
        )}
      </div>
    </div>
  )

  const renderServiceOptions = (serviceType) => {
    const services = getServicesForType(serviceType)

    if (services.length === 0) {
      return (
        <div className="text-center py-12">
          <Coffee className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h4 className="font-medium text-gray-700 mb-2">No {getTabLabel(serviceType)} Available</h4>
          <p className="text-gray-500">
            {getTabLabel(serviceType)} options are not available for your selected flights.
          </p>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
          <h3 className="font-semibold text-gray-800 mb-2">Available {getTabLabel(serviceType)}</h3>
          <p className="text-sm text-gray-600">
            Enhance your travel experience with our {getTabLabel(serviceType).toLowerCase()} options
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service) => {
            const isSelected = isItemSelected(serviceType, service.id)

            return (
              <div
                key={service.id}
                className={`border-2 rounded-xl p-6 transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "border-purple-500 bg-purple-50 shadow-md"
                    : "border-gray-200 bg-white hover:border-purple-300 hover:shadow-sm"
                }`}
                onClick={() => handleItemToggle(serviceType, service, !isSelected)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800 mb-1">{service.name}</h4>
                    <p className="text-sm text-gray-600">{service.description}</p>
                  </div>
                  <div className="ml-4 text-right">
                    <div className="text-lg font-bold text-purple-600">₹{service.price.toLocaleString()}</div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto mt-1" />}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">Per passenger</span>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isSelected ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-purple-100"
                    }`}
                  >
                    {isSelected ? "Selected" : "Select"}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderInsurance = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
        <div className="flex items-center mb-4">
          <Shield className="w-6 h-6 text-green-600 mr-3" />
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Travel Insurance</h3>
            <p className="text-sm text-gray-600">Protect your trip with comprehensive coverage</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-green-100">
          <div className="flex items-center text-sm text-green-700">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            <span>Recommended for international travel</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {insuranceOptions.map((option) => {
          const isSelected = isItemSelected("insurance", option.id)

          return (
            <div
              key={option.id}
              className={`border-2 rounded-xl p-6 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-green-500 bg-green-50 shadow-lg"
                  : "border-gray-200 bg-white hover:border-green-300 hover:shadow-md"
              }`}
              onClick={() => handleItemToggle("insurance", option, !isSelected)}
            >
              <div className="text-center mb-6">
                <h4 className="font-bold text-lg text-gray-800 mb-2">{option.name}</h4>
                <p className="text-sm text-gray-600 mb-4">{option.description}</p>
                <div className="text-3xl font-bold text-green-600 mb-2">₹{option.price.toLocaleString()}</div>
                <div className="text-sm text-gray-500">per person</div>
              </div>

              <div className="space-y-3 mb-6">
                {option.coverage.map((item, idx) => (
                  <div key={idx} className="flex items-start text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>

              <button
                className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                  isSelected ? "bg-green-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-green-100"
                }`}
              >
                {isSelected ? "Selected" : "Select Plan"}
              </button>
            </div>
          )
        })}
      </div>

      {addOns.insurance && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <CheckCircle2 className="w-6 h-6 text-green-500 mr-3" />
              <div>
                <h4 className="font-semibold text-green-800">{addOns.insurance.name} Selected</h4>
                <p className="text-sm text-green-600">
                  Coverage for {totalPassengers} passenger{totalPassengers > 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                ₹{(addOns.insurance.price * totalPassengers).toLocaleString()}
              </div>
              <div className="text-sm text-green-500">Total coverage</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const renderTabContent = () => {
    const activeTabData = tabs.find((tab) => tab.id === activeTab)

    if (!activeTabData) {
      return (
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h4 className="font-medium text-gray-700 mb-2">Loading Add-ons</h4>
          <p className="text-gray-500">Please wait while we load available options...</p>
        </div>
      )
    }

    switch (activeTabData.id) {
      case "seats":
        return renderSeatSelection()
      case "insurance":
        return renderInsurance()
      default:
        return renderServiceOptions(activeTabData.type)
    }
  }

  if (tabs.length === 0) {
    return (
      <div className="text-center py-12">
        <Coffee className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h4 className="font-medium text-gray-700 mb-2">Loading Add-ons</h4>
        <p className="text-gray-500">Please wait while we load available options...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">{renderTabContent()}</div>

      {/* Summary Section */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-800 mb-4">Add-ons Summary</h3>

        <div className="space-y-3">
          {/* Seats Summary */}
          {totalSelectedSeats > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Seat Selection ({totalSelectedSeats} seats)</span>
              <span className="font-semibold text-gray-800">₹{seatsTotal.toLocaleString()}</span>
            </div>
          )}

          {/* Insurance Summary */}
          {addOns.insurance && (
            <div className="flex justify-between items-center">
              <span className="text-gray-700">
                {addOns.insurance.name} ({totalPassengers} passenger{totalPassengers > 1 ? "s" : ""})
              </span>
              <span className="font-semibold text-gray-800">
                ₹{(addOns.insurance.price * totalPassengers).toLocaleString()}
              </span>
            </div>
          )}

          {/* Other Services Summary */}
          {Object.keys(addOns).map((serviceKey) => {
            if (
              serviceKey === "insurance" ||
              serviceKey === "seats" ||
              !addOns[serviceKey] ||
              addOns[serviceKey].length === 0
            ) {
              return null
            }

            const services = addOns[serviceKey]
            const totalPrice = services.reduce((sum, service) => sum + (service.price || 0), 0)

            return (
              <div key={serviceKey} className="flex justify-between items-center">
                <span className="text-gray-700 capitalize">
                  {getTabLabel(serviceKey)} ({services.length} item{services.length > 1 ? "s" : ""})
                </span>
                <span className="font-semibold text-gray-800">₹{totalPrice.toLocaleString()}</span>
              </div>
            )
          })}

          {/* Total */}
          <div className="border-t border-gray-300 pt-3 mt-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-800">Total Add-ons</span>
              <span className="font-bold text-lg text-blue-600">
                ₹
                {(
                  seatsTotal +
                  (addOns.insurance ? addOns.insurance.price * totalPassengers : 0) +
                  Object.keys(addOns).reduce((total, key) => {
                    if (key === "insurance" || key === "seats") return total
                    if (!addOns[key] || addOns[key].length === 0) return total
                    return total + addOns[key].reduce((sum, service) => sum + (service.price || 0), 0)
                  }, 0)
                ).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
