// import {
//   Clock,
//   Plane,
//   Luggage,
//   Info,
//   CreditCard,
//   AlertCircle,
//   Wifi,
//   MapPin,
//   Calendar,
//   ChevronDown,
//   ChevronUp,
//   Utensils,
//   Monitor,
//   Headphones,
//   Briefcase,
//   XCircle,
//   Armchair,
//   Star
// } from "lucide-react";

// function FlightDetailsCombined({ flight, type, className = "" }) {
//   if (!flight) {
//     return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
//   }

//   const outboundSegments = flight?.airSegments?.outboundFlight?.airSegments || [];
//   const returnSegments = flight?.airSegments?.returnFlight?.airSegments || [];

//   // Calculate journey details for each leg
//   const getLegDetails = (segments) => {
//     if (!segments.length) return null;
//     const firstSegment = segments[0];
//     const lastSegment = segments[segments.length - 1];

//     const departureDateTime = new Date(firstSegment?.DepartureTime || "");
//     const arrivalDateTime = new Date(lastSegment?.ArrivalTime || "");

//     const departTime = departureDateTime.toLocaleTimeString("en-US", {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true,
//     }) || "N/A";
//     const arriveTime = arrivalDateTime.toLocaleTimeString("en-US", {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true,
//     }) || "N/A";
//     const departDate = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleDateString("en-US", {
//       weekday: "short",
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     });

//     let totalDuration = 0;
//     segments.forEach((segment) => {
//       totalDuration += Number.parseInt(segment?.FlightTime || "0");
//     });
//     const hours = Math.floor(totalDuration / 60);
//     const minutes = totalDuration % 60;
//     const duration = totalDuration > 0 ? `${hours}h ${minutes}m` : "N/A";

//     const flightType = segments.length > 1 ? `${segments.length - 1} ${segments.length === 2 ? "stop" : "stops"}` : "Non-stop";

//     return {
//       from: firstSegment?.Origin || "N/A",
//       to: lastSegment?.Destination || "N/A",
//       departTime,
//       arriveTime,
//       departDate,
//       duration,
//       flightType,
//       carrier: firstSegment?.Carrier || "N/A",
//       flightNumber: firstSegment?.FlightNumber || "N/A",
//       equipment: firstSegment?.Equipment || "N/A",
//     };
//   };

//   const outboundDetails = getLegDetails(outboundSegments);
//   const returnDetails = getLegDetails(returnSegments);

//   // Pricing information
//   const basePrice = Number.parseInt(flight.pricingSolution?.ApproximateBasePrice?.replace(/\D/g, "") || "0");
//   const taxes = Number.parseInt(flight.pricingSolution?.Taxes?.replace(/\D/g, "") || "0");
//   const totalPrice = Number.parseInt(flight.pricingSolution?.TotalPrice?.replace(/\D/g, "") || "0");

//   // Fare and baggage information
//   const airPricingInfos = flight.pricingSolution?.["air:AirPricingInfo"];
//   const pricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos : [airPricingInfos] || [];
//   const fareInfo = pricingInfo?.[0]?.['air:FareInfo'];
//   const fareInfoss = Array.isArray(fareInfo) ? fareInfo : [fareInfo];
//   const OptionalServices = fareInfoss[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService'];

//   const passengerTypeMap = {
//     ADT: "Adult",
//     CNN: "Child",
//     INF: "Infant",
//   };

//   // Consolidate carry-on baggage info by trip direction
//   const getConsolidatedCarryOn = (carryOnAllowanceInfo, outboundDetails, returnDetails) => {
//     if (!Array.isArray(carryOnAllowanceInfo)) {
//       return [
//         { text: convertToKgLabel(carryOnAllowanceInfo?.['air:TextInfo']?.['air:Text'] || carryOnAllowanceInfo?.['air:Amount']), route: '' }
//       ];
//     }

//     const outbound = { text: 'Not specified', route: outboundDetails ? `(${outboundDetails.from} → ${outboundDetails.to})` : '' };
//     const returnTrip = { text: 'Not specified', route: returnDetails ? `(${returnDetails.from} → ${returnDetails.to})` : '' };

//     carryOnAllowanceInfo.forEach((info) => {
//       const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
//       const route = info?.Origin && info?.Destination ? `(${info.Origin} → ${info.Destination})` : '';

//       // Prioritize specific weight (e.g., 7KG) over generic (1P)
//       if (text !== '1P' && text !== 'Not specified') {
//         if (route.includes(outboundDetails?.from) && route.includes(outboundDetails?.to)) {
//           outbound.text = text;
//           outbound.route = route;
//         } else if (route.includes(returnDetails?.from) && route.includes(returnDetails?.to)) {
//           returnTrip.text = text;
//           returnTrip.route = route;
//         }
//       }
//     });

//     // If no specific weight found, use the first '1P' for each direction if available
//     if (outbound.text === 'Not specified') {
//       const firstSegment = carryOnAllowanceInfo.find(info => info?.Origin === outboundDetails?.from);
//       if (firstSegment) {
//         outbound.text = convertToKgLabel(firstSegment?.['air:TextInfo']?.['air:Text'] || firstSegment?.['air:Amount']);
//       }
//     }
//     if (returnTrip.text === 'Not specified' && returnDetails) {
//       const firstSegment = carryOnAllowanceInfo.find(info => info?.Origin === returnDetails?.from);
//       if (firstSegment) {
//         returnTrip.text = convertToKgLabel(firstSegment?.['air:TextInfo']?.['air:Text'] || firstSegment?.['air:Amount']);
//       }
//     }

//     return returnDetails ? [outbound, returnTrip] : [outbound];
//   };

//   // Render leg section
//   const renderLeg = (legDetails, segments, legType) => {
//     if (!legDetails || !segments.length) return null;

//     return (
//       <div className="mb-8">
//         {/* Header */}
//         <div className="flex justify-between items-center mb-6">
//           <div className="flex items-center">
//             <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-3 rounded-full mr-4 shadow-md">
//               <Plane className="w-5 h-5 text-white" />
//             </div>
//             <div>
//               <div className="text-lg font-semibold text-gray-800 flex items-center">
//                 <span>{legDetails.from}</span>
//                 <span className="mx-2 text-amber-500">→</span>
//                 <span>{legDetails.to}</span>
//               </div>
//               <div className="flex items-center text-gray-500 mt-1">
//                 <Calendar className="w-3.5 h-3.5 mr-1" />
//                 <span className="text-sm">{legDetails.departDate}</span>
//                 <span className="mx-2">•</span>
//                 <span className="text-sm font-medium">
//                   {legDetails.carrier} {legDetails.flightNumber}
//                 </span>
//               </div>
//             </div>
//           </div>
//           <div className="flex items-center space-x-3">
//             {legDetails.brandName && (
//               <div className="bg-gradient-to-r from-sky-50 to-sky-100 text-sky-700 px-4 py-1.5 rounded-full text-sm font-medium border border-sky-200">
//                 {legDetails.brandName}
//               </div>
//             )}
//             <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
//               {legType}
//             </div>
//           </div>
//         </div>

//         {/* Flight Path */}
//         <div className="flex justify-between items-center my-8 relative">
//           <div className="text-center">
//             <div className="text-sm font-medium text-gray-500 mb-1">{legDetails.from}</div>
//             <div className="text-2xl font-bold text-gray-800">{legDetails.departTime}</div>
//             <div className="text-sm text-gray-500 mt-1">{legDetails.departDate}</div>
//           </div>
//           <div className="flex-1 px-6 relative">
//             <div className="relative">
//               <div className="border-t-2 border-amber-300 border-dashed"></div>
//               <div className="absolute left-0 top-1/2 -mt-2 -ml-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//               <div className="absolute right-0 top-1/2 -mt-2 -mr-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//               <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-3 py-1.5 rounded-full shadow-md border border-gray-100 flex items-center">
//                 <Clock className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
//                 <span className="text-sm font-medium text-gray-700">{legDetails.duration}</span>
//               </div>
//             </div>
//             {segments.length > 1 && (
//               <div className="text-center mt-3">
//                 <span className="text-sm bg-amber-50 text-amber-600 font-medium px-3 py-1 rounded-full border border-amber-100">
//                   {legDetails.flightType}
//                 </span>
//               </div>
//             )}
//           </div>
//           <div className="text-center">
//             <div className="text-sm font-medium text-gray-500 mb-1">{legDetails.to}</div>
//             <div className="text-2xl font-bold text-gray-800">{legDetails.arriveTime}</div>
//             <div className="text-sm text-gray-500 mt-1">{legDetails.departDate}</div>
//           </div>
//         </div>

//         {/* Connecting Flights */}
//         {segments.length > 1 && (
//           <div className="mt-6 mb-8 bg-gray-50 p-5 rounded-xl border border-gray-100">
//             <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
//               <Info className="w-4 h-4 text-amber-500 mr-2" />
//               Flight Connections
//             </h4>
//             <div className="space-y-4">
//               {segments.map((segment, index) => {
//                 const segmentDepartTime = new Date(segment?.DepartureTime || "").toLocaleTimeString("en-US", {
//                   hour: "2-digit",
//                   minute: "2-digit",
//                   hour12: true,
//                 }) || "N/A";
//                 const segmentArriveTime = new Date(segment?.ArrivalTime || "").toLocaleTimeString("en-US", {
//                   hour: "2-digit",
//                   minute: "2-digit",
//                   hour12: true,
//                 }) || "N/A";
//                 const segmentDuration = segment?.FlightTime
//                   ? `${Math.floor(Number.parseInt(segment.FlightTime) / 60)}h ${Number.parseInt(segment.FlightTime) % 60}m`
//                   : "N/A";

//                 return (
//                   <div key={segment?.Key || index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
//                     <div className="flex justify-between text-sm mb-2">
//                       <div className="font-semibold text-gray-800 flex items-center">
//                         <Plane className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                         {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                       </div>
//                       <div className="flex items-center text-gray-600">
//                         <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                         {segmentDuration}
//                       </div>
//                     </div>
//                     <div className="flex justify-between text-sm text-gray-600 items-center">
//                       <div className="flex items-center">
//                         <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                         <span>{segment?.Origin || "N/A"}</span>
//                         <span className="ml-1 text-gray-500">{segmentDepartTime}</span>
//                       </div>
//                       <div className="text-amber-500">→</div>
//                       <div className="flex items-center">
//                         <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                         <span>{segment?.Destination || "N/A"}</span>
//                         <span className="ml-1 text-gray-500">{segmentArriveTime}</span>
//                       </div>
//                     </div>
//                     {index < segments.length - 1 && (
//                       <div className="mt-3 flex items-center">
//                         {(() => {
//                           const currentArrival = new Date(segment?.ArrivalTime || "");
//                           const nextDeparture = new Date(segments[index + 1]?.DepartureTime || "");
//                           const layoverMinutes = !isNaN(currentArrival) && !isNaN(nextDeparture)
//                             ? Math.round((nextDeparture - currentArrival) / 60000)
//                             : 0;
//                           const layoverHours = Math.floor(layoverMinutes / 60);
//                           const remainingMinutes = layoverMinutes % 60;

//                           return (
//                             <div className="w-full bg-amber-50 text-amber-700 px-3 py-2 rounded-lg border border-amber-100 text-sm flex items-center">
//                               <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                               <span className="font-medium">
//                                 Layover: {layoverHours}h {remainingMinutes}m in {segment?.Destination || "N/A"}
//                               </span>
//                             </div>
//                           );
//                         })()}
//                       </div>
//                     )}
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   };

//   function convertToKgLabel(input) {
//     if (typeof input === 'string' && input.toLowerCase().endsWith('k')) {
//       const numberPart = input.slice(0, -1);
//       if (!isNaN(numberPart)) {
//         return `${numberPart}Kg`;
//       }
//     } else if (input === '0P') {
//       return '0Kg';
//     } else if (input === '1P') {
//       return '1 Piece';
//     }
//     return input || 'Not specified';
//   }

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0
//     }).format(amount);
//   };

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0;
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
//   };

//   const serviceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />
//   };

//   return (
//     <div className={`bg-white border border-gray-100 rounded-xl p-6 ${className} shadow-lg hover:shadow-xl transition-all duration-300`}>
//       {/* International Flight Header */}
//       <div className="mb-6">
//         <div className="flex items-center justify-between">
//           <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//             <Plane className="w-5 h-5 text-amber-500 mr-2" />
//             International Round-Trip
//           </h3>
//           <div className="bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium border border-blue-200">
//             International
//           </div>
//         </div>
//       </div>

//       {/* Outbound Flight */}
//       {outboundDetails && renderLeg(outboundDetails, outboundSegments, "Outbound")}

//       {/* Return Flight */}
//       {returnDetails && renderLeg(returnDetails, returnSegments, "Return")}

//       {/* Pricing and Aircraft Info */}
//       <div className="mt-6 pt-5 border-t border-gray-100">
//         <div className="flex flex-col md:flex-row md:justify-between">
//           <div className="mb-4 md:mb-0 bg-gray-50 px-3 rounded-lg border border-gray-100 flex items-center">
//             <div className="bg-white p-2 rounded-full mr-3 shadow-sm">
//               <Plane className="w-4 h-4 text-amber-500" />
//             </div>
//             <div>
//               <div className="text-xs text-gray-500 uppercase">Aircraft</div>
//               <div className="text-sm font-medium text-gray-800">{outboundDetails?.equipment || "N/A"}</div>
//             </div>
//           </div>
//           <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
//             <div className="flex justify-between text-sm mb-1">
//               <div className="text-gray-500 mr-6">Base Fare:</div>
//               <div className="font-medium">₹{basePrice.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between text-sm mb-2">
//               <div className="text-gray-500 mr-6">Taxes & Fees:</div>
//               <div className="font-medium">₹{taxes.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between font-semibold text-base pt-2 border-t border-gray-200">
//               <div className="mr-6">Total:</div>
//               <div className="text-amber-600">₹{totalPrice.toLocaleString()}</div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Fare Details Accordion */}
//       <div className="mt-6">
//         <details className="group">
//           <summary className="flex justify-between items-center cursor-pointer list-none pt-4 border-t border-gray-100">
//             <div className="flex items-center text-sm font-semibold text-gray-700">
//               <Info className="w-4 h-4 mr-2 text-amber-500" />
//               Fare Details & Policies
//             </div>
//             <div className="text-amber-500 group-open:hidden">
//               <ChevronDown className="w-5 h-5" />
//             </div>
//             <div className="text-amber-500 hidden group-open:block">
//               <ChevronUp className="w-5 h-5" />
//             </div>
//           </summary>

//           <div className="mt-5 bg-gray-50 rounded-xl p-5 text-sm">
//             <div className="grid grid-cols-1 gap-4">
//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Luggage className="w-4 h-4 mr-2 text-amber-500" />
//                   Baggage Information
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 overflow-x-auto">
//                   <table className="min-w-full border border-gray-200 text-sm text-left">
//                     <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
//                       <tr>
//                         <th className="px-4 py-2 border">Passenger Type</th>
//                         <th className="px-4 py-2 border">Check-In Baggage</th>
//                         <th className="px-4 py-2 border">Cabin Baggage</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {pricingInfo.map((info, index) => {
//                         const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
//                         const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
//                         const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
//                           ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//                           : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

//                         const checkedBaggage = baggageAllowanceInfo
//                           ? Array.isArray(baggageAllowanceInfo)
//                             ? baggageAllowanceInfo.map((b) => ({
//                                 text: convertToKgLabel(b?.['air:TextInfo']?.['air:Text']?.[0] || b?.['air:Amount']),
//                                 route: b?.Origin && b?.Destination ? `(${b.Origin} → ${b.Destination})` : ''
//                               }))
//                             : [{
//                                 text: convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0] || baggageAllowanceInfo?.['air:Amount']),
//                                 route: baggageAllowanceInfo?.Origin && baggageAllowanceInfo?.Destination ? `(${baggageAllowanceInfo.Origin} → ${baggageAllowanceInfo.Destination})` : ''
//                               }]
//                           : [{ text: 'Not specified', route: '' }];

//                         const carryOnBaggage = getConsolidatedCarryOn(carryOnAllowanceInfo, outboundDetails, returnDetails);

//                         return (
//                           <tr key={index} className="bg-white">
//                             <td className="px-4 py-2 border font-medium">
//                               {passengerTypeMap[passengerType] || passengerType}
//                             </td>
//                             <td className="px-4 py-2 border">
//                               {checkedBaggage.map((bag, idx) => (
//                                 <div key={idx} className="flex items-center mb-1">
//                                   <Luggage className={`w-4 h-4 mr-1 ${bag.text === '0Kg' ? 'text-red-500' : 'text-green-600'}`} />
//                                   <span>{bag.text} {bag.route}</span>
//                                 </div>
//                               ))}
//                             </td>
//                             <td className="px-4 py-2 border">
//                               {carryOnBaggage.map((bag, idx) => (
//                                 <div key={idx} className="flex items-center mb-1">
//                                   <Briefcase className={`w-4 h-4 mr-1 ${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-600'}`} />
//                                   <span>{bag.text} {bag.route}</span>
//                                 </div>
//                               ))}
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <CreditCard className="w-4 h-4 mr-2 text-amber-500" />
//                   Fare & Cancellation, Change Details
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 space-y-6">
//                   {pricingInfo.map((info, idx) => {
//                     const fareInfo = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'][0] : info['air:FareInfo'];
//                     const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
//                     const fareBasis = fareInfo?.FareBasis || 'N/A';
//                     const basePrice = info?.BasePrice || info?.ApproximateBasePrice || 'N/A';
//                     const taxes = info?.Taxes || info?.ApproximateTaxes || 'N/A';
//                     const totalPrice = info?.TotalPrice || info?.ApproximateTotalPrice || 'N/A';
                    
//                     const changePenalty = info?.['air:ChangePenalty'];
//                     const cancelPenalty = info?.['air:CancelPenalty'];

//                     const getPenaltyText = (penalty) => {
//                       const percentage = penalty?.['air:Percentage'];
//                       const amount = penalty?.['air:Amount'];
//                       const applies = penalty?.['PenaltyApplies'] || 'Applies';

//                       if (percentage === '100.00') {
//                         return 'Non-refundable';
//                       }

//                       if (percentage === '0.00') {
//                         return 'Service Charge Only';
//                       }

//                       if (amount) {
//                         return `${formatCurrency(stripCurrency(amount))} (${applies})`;
//                       }
//                       return 'Applies';
//                     };

//                     const changePenaltyText = getPenaltyText(changePenalty);
//                     const cancelPenaltyText = getPenaltyText(cancelPenalty);

//                     return (
//                       <div key={idx} className="overflow-x-auto">
//                         <table className="min-w-full border border-gray-200 text-sm text-left">
//                           <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
//                             <tr>
//                               <th className="px-4 py-2 border">Passenger Type</th>
//                               <th className="px-4 py-2 border">Base Fare</th>
//                               <th className="px-4 py-2 border">Taxes</th>
//                               <th className="px-4 py-2 border">Total Price</th>
//                               <th className="px-4 py-2 border">Cancellation Price</th>
//                               <th className="px-4 py-2 border">Change Price</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             <tr className="bg-white">
//                               <td className="px-4 py-2 border font-medium">
//                                 {passengerTypeMap[passengerType] || passengerType}
//                               </td>
//                               <td className="px-4 py-2 border">{basePrice}</td>
//                               <td className="px-4 py-2 border">{taxes}</td>
//                               <td className="px-4 py-2 border">{totalPrice}</td>
//                               <td className="px-4 py-2 border">{changePenaltyText}</td>
//                               <td className="px-4 py-2 border">{cancelPenaltyText}</td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Utensils className="w-4 h-4 mr-2 text-amber-500" />
//                   Onboard Services
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                   {OptionalServices && OptionalServices.length > 0 && (
//                     <div className="mt-3 pt-3 border-t border-orange-200">
//                       <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//                         <Star className="w-4 h-4 mr-2 text-orange-500" /> Included Services
//                       </h4>
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         {OptionalServices.map((service, index) => {
//                           if (service?.Type !== "Branded Fares") {
//                             const name = service['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || service.Tag;
//                             const status = service.Chargeable === 'Included in the brand'
//                               ? 'Included'
//                               : service.Chargeable === 'Not offered'
//                               ? 'Not offered'
//                               : 'Available for charge';
//                             return (
//                               <div
//                                 key={index}
//                                 className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
//                               >
//                                 <span className="mr-2">{serviceIcons[name] || <Star className="w-4 h-4 text-orange-500" />}</span>
//                                 <div>
//                                   <p className="font-semibold">{name}</p>
//                                   <p className={`text-xs ${status === 'Included' ? 'text-green-600' : status === 'Not offered' ? 'text-gray-500' : 'text-orange-500'}`}>
//                                     {status}
//                                   </p>
//                                 </div>
//                               </div>
//                             );
//                           }
//                           return null;
//                         })}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </details>
//       </div>
//     </div>
//   );
// }

// export default FlightDetailsCombined;





import {
  Clock,
  Plane,
  Luggage,
  Info,
  CreditCard,
  AlertCircle,
  Wifi,
  MapPin,
  Calendar,
  ChevronDown,
  ChevronUp,
  Utensils,
  Monitor,
  Headphones,
  Briefcase,
  XCircle,
  Armchair,
  Star,
  X 
} from "lucide-react";

function FlightDetailsCombined({ flight, type, className = "" }) {
  if (!flight) {
    return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
  }

  const outboundSegments = flight?.airSegments?.outboundFlight?.airSegments || [];
  const returnSegments = flight?.airSegments?.returnFlight?.airSegments || [];

  // Calculate journey details for each leg
  const getLegDetails = (segments) => {
    if (!segments.length) return null;
    const firstSegment = segments[0];
    const lastSegment = segments[segments.length - 1];

    const departureDateTime = new Date(firstSegment?.DepartureTime || "");
    const arrivalDateTime = new Date(lastSegment?.ArrivalTime || "");

    const departTime = departureDateTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }) || "N/A";
    const arriveTime = arrivalDateTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }) || "N/A";
    const departDate = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    let totalDuration = 0;
    segments.forEach((segment) => {
      totalDuration += Number.parseInt(segment?.FlightTime || "0");
    });
    const hours = Math.floor(totalDuration / 60);
    const minutes = totalDuration % 60;
    const duration = totalDuration > 0 ? `${hours}h ${minutes}m` : "N/A";

    const flightType = segments.length > 1 ? `${segments.length - 1} ${segments.length === 2 ? "stop" : "stops"}` : "Non-stop";

    return {
      from: firstSegment?.Origin || "N/A",
      to: lastSegment?.Destination || "N/A",
      departTime,
      arriveTime,
      departDate,
      duration,
      flightType,
      carrier: firstSegment?.Carrier || "N/A",
      flightNumber: firstSegment?.FlightNumber || "N/A",
      equipment: firstSegment?.Equipment || "N/A",
    };
  };

  const outboundDetails = getLegDetails(outboundSegments);
  const returnDetails = getLegDetails(returnSegments);

  // Pricing information
  const basePrice = Number.parseInt(flight.pricingSolution?.ApproximateBasePrice?.replace(/\D/g, "") || "0");
  const taxes = Number.parseInt(flight.pricingSolution?.Taxes?.replace(/\D/g, "") || "0");
  const totalPrice = Number.parseInt(flight.pricingSolution?.TotalPrice?.replace(/\D/g, "") || "0");

  // Fare and baggage information
  const airPricingInfos = flight.pricingSolution?.["air:AirPricingInfo"];
  const pricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos : [airPricingInfos] || [];
  const fareInfo = pricingInfo?.[0]?.['air:FareInfo'];
  const fareInfoss = Array.isArray(fareInfo) ? fareInfo : [fareInfo];
  const OptionalServices = fareInfoss[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService'];
  const brandName = fareInfoss[0]?.["air:Brand"]?.["Name"] || "";

  const passengerTypeMap = {
    ADT: "Adult",
    CNN: "Child",
    INF: "Infant",
  };

  // Consolidate carry-on baggage info by trip direction
  const getConsolidatedCarryOn = (carryOnAllowanceInfo, outboundDetails, returnDetails) => {
    if (!Array.isArray(carryOnAllowanceInfo)) {
      return [
        { text: convertToKgLabel(carryOnAllowanceInfo?.['air:TextInfo']?.['air:Text'] || carryOnAllowanceInfo?.['air:Amount']), route: '' }
      ];
    }

    const outbound = { text: 'Not specified', route: outboundDetails ? `(${outboundDetails.from} → ${outboundDetails.to})` : '' };
    const returnTrip = { text: 'Not specified', route: returnDetails ? `(${returnDetails.from} → ${returnDetails.to})` : '' };

    carryOnAllowanceInfo.forEach((info) => {
      const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
      const route = info?.Origin && info?.Destination ? `(${info.Origin} → ${info.Destination})` : '';

      // Prioritize specific weight (e.g., 7KG) over generic (1P)
      if (text !== '1P' && text !== 'Not specified') {
        if (route.includes(outboundDetails?.from) && route.includes(outboundDetails?.to)) {
          outbound.text = text;
          outbound.route = route;
        } else if (route.includes(returnDetails?.from) && route.includes(returnDetails?.to)) {
          returnTrip.text = text;
          returnTrip.route = route;
        }
      }
    });

    // If no specific weight found, use the first '1P' for each direction if available
    if (outbound.text === 'Not specified') {
      const firstSegment = carryOnAllowanceInfo.find(info => info?.Origin === outboundDetails?.from);
      if (firstSegment) {
        outbound.text = convertToKgLabel(firstSegment?.['air:TextInfo']?.['air:Text'] || firstSegment?.['air:Amount']);
      }
    }
    if (returnTrip.text === 'Not specified' && returnDetails) {
      const firstSegment = carryOnAllowanceInfo.find(info => info?.Origin === returnDetails?.from);
      if (firstSegment) {
        returnTrip.text = convertToKgLabel(firstSegment?.['air:TextInfo']?.['air:Text'] || firstSegment?.['air:Amount']);
      }
    }

    return returnDetails ? [outbound, returnTrip] : [outbound];
  };

  // Render leg section
  const renderLeg = (legDetails, segments, legType) => {
    if (!legDetails || !segments.length) return null;

    return (
      <div className="mb-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-3 rounded-full mr-4 shadow-md">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold text-gray-800 flex items-center">
                <span>{legDetails.from}</span>
                <span className="mx-2 text-amber-500">→</span>
                <span>{legDetails.to}</span>
              </div>
              <div className="flex items-center text-gray-500 mt-1">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                <span className="text-sm">{legDetails.departDate}</span>
                <span className="mx-2">•</span>
                <span className="text-sm font-medium">
                  {legDetails.carrier} {legDetails.flightNumber}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* {legDetails.brandName && (
              <div className="bg-gradient-to-r from-sky-50 to-sky-100 text-sky-700 px-4 py-1.5 rounded-full text-sm font-medium border border-sky-200">
                {legDetails.brandName}
              </div>
            )} */}
             {brandName && (
              <div className="bg-gradient-to-r from-sky-50 to-sky-100 text-sky-700 px-4 py-1.5 rounded-full text-sm font-medium border border-sky-200">
                {brandName}
              </div>
            )}
            <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
              {legType}
            </div>
          </div>
        </div>

        {/* Flight Path */}
        <div className="flex justify-between items-center my-8 relative">
          <div className="text-center">
            <div className="text-sm font-medium text-gray-500 mb-1">{legDetails.from}</div>
            <div className="text-2xl font-bold text-gray-800">{legDetails.departTime}</div>
            <div className="text-sm text-gray-500 mt-1">{legDetails.departDate}</div>
          </div>
          <div className="flex-1 px-6 relative">
            <div className="relative">
              <div className="border-t-2 border-amber-300 border-dashed"></div>
              <div className="absolute left-0 top-1/2 -mt-2 -ml-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
              <div className="absolute right-0 top-1/2 -mt-2 -mr-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-3 py-1.5 rounded-full shadow-md border border-gray-100 flex items-center">
                <Clock className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
                <span className="text-sm font-medium text-gray-700">{legDetails.duration}</span>
              </div>
            </div>
            {segments.length > 1 && (
              <div className="text-center mt-3">
                <span className="text-sm bg-amber-50 text-amber-600 font-medium px-3 py-1 rounded-full border border-amber-100">
                  {legDetails.flightType}
                </span>
              </div>
            )}
          </div>
          <div className="text-center">
            <div className="text-sm font-medium text-gray-500 mb-1">{legDetails.to}</div>
            <div className="text-2xl font-bold text-gray-800">{legDetails.arriveTime}</div>
            <div className="text-sm text-gray-500 mt-1">{legDetails.departDate}</div>
          </div>
        </div>

        {/* Connecting Flights */}
        {segments.length > 1 && (
          <div className="mt-6 mb-8 bg-gray-50 p-5 rounded-xl border border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
              <Info className="w-4 h-4 text-amber-500 mr-2" />
              Flight Connections
            </h4>
            <div className="space-y-4">
              {segments.map((segment, index) => {
                const segmentDepartTime = new Date(segment?.DepartureTime || "").toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                }) || "N/A";
                const segmentArriveTime = new Date(segment?.ArrivalTime || "").toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                }) || "N/A";
                const segmentDuration = segment?.FlightTime
                  ? `${Math.floor(Number.parseInt(segment.FlightTime) / 60)}h ${Number.parseInt(segment.FlightTime) % 60}m`
                  : "N/A";

                return (
                  <div key={segment?.Key || index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                    <div className="flex justify-between text-sm mb-2">
                      <div className="font-semibold text-gray-800 flex items-center">
                        <Plane className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                        {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                        {segmentDuration}
                      </div>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 items-center">
                      <div className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
                        <span>{segment?.Origin || "N/A"}</span>
                        <span className="ml-1 text-gray-500">{segmentDepartTime}</span>
                      </div>
                      <div className="text-amber-500">→</div>
                      <div className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
                        <span>{segment?.Destination || "N/A"}</span>
                        <span className="ml-1 text-gray-500">{segmentArriveTime}</span>
                      </div>
                    </div>
                    {index < segments.length - 1 && (
                      <div className="mt-3 flex items-center">
                        {(() => {
                          const currentArrival = new Date(segment?.ArrivalTime || "");
                          const nextDeparture = new Date(segments[index + 1]?.DepartureTime || "");
                          const layoverMinutes = !isNaN(currentArrival) && !isNaN(nextDeparture)
                            ? Math.round((nextDeparture - currentArrival) / 60000)
                            : 0;
                          const layoverHours = Math.floor(layoverMinutes / 60);
                          const remainingMinutes = layoverMinutes % 60;

                          return (
                            <div className="w-full bg-amber-50 text-amber-700 px-3 py-2 rounded-lg border border-amber-100 text-sm flex items-center">
                              <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                              <span className="font-medium">
                                Layover: {layoverHours}h {remainingMinutes}m in {segment?.Destination || "N/A"}
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  function convertToKgLabel(input) {
    if (typeof input === 'string' && input.toLowerCase().endsWith('k')) {
      const numberPart = input.slice(0, -1);
      if (!isNaN(numberPart)) {
        return `${numberPart}Kg`;
      }
    } else if (input === '0P') {
      return '0Kg';
    } else if (input === '1P') {
      return '1 Piece';
    }
    return input || 'Not specified';
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  };

  const stripCurrency = (priceString) => {
    if (!priceString) return 0;
    return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
  };

  const serviceIcons = {
    'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
    'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
    'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
    'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
    'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
    'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
    'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
    'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
    'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />
  };

  return (
    <div className={`bg-white border border-gray-100 rounded-xl p-6 ${className} shadow-lg hover:shadow-xl transition-all duration-300`}>
      {/* International Flight Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <Plane className="w-5 h-5 text-amber-500 mr-2" />
            International Round-Trip
          </h3>
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium border border-blue-200">
            International
          </div>            
        </div>
      </div>

      {/* Outbound Flight */}
      {outboundDetails && renderLeg(outboundDetails, outboundSegments, "Outbound")}

      {/* Return Flight */}
      {returnDetails && renderLeg(returnDetails, returnSegments, "Return")}

      {/* Pricing and Aircraft Info */}
      <div className="mt-6 pt-5 border-t border-gray-100">
        <div className="flex flex-col md:flex-row md:justify-between">
          <div className="mb-4 md:mb-0 bg-gray-50 px-3 rounded-lg border border-gray-100 flex items-center">
            <div className="bg-white p-2 rounded-full mr-3 shadow-sm">
              <Plane className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <div className="text-xs text-gray-500 uppercase">Aircraft</div>
              <div className="text-sm font-medium text-gray-800">{outboundDetails?.equipment || "N/A"}</div>
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="flex justify-between text-sm mb-1">
              <div className="text-gray-500 mr-6">Base Fare:</div>
              <div className="font-medium">₹{basePrice.toLocaleString()}</div>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <div className="text-gray-500 mr-6">Taxes & Fees:</div>
              <div className="font-medium">₹{taxes.toLocaleString()}</div>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-gray-200">
              <div className="mr-6">Total:</div>
              <div className="text-amber-600">₹{totalPrice.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Fare Details Accordion */}
      <div className="mt-6">
        <details className="group">
          <summary className="flex justify-between items-center cursor-pointer list-none pt-4 border-t border-gray-100">
            <div className="flex items-center text-sm font-semibold text-gray-700">
              <Info className="w-4 h-4 mr-2 text-amber-500" />
              Fare Details & Policies
            </div>
            <div className="text-amber-500 group-open:hidden">
              <ChevronDown className="w-5 h-5" />
            </div>
            <div className="text-amber-500 hidden group-open:block">
              <ChevronUp className="w-5 h-5" />
            </div>
          </summary>

          <div className="mt-5 bg-gray-50 rounded-xl p-5 text-sm">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <h4 className="font-semibold flex items-center mb-3 text-gray-700">
                  <Luggage className="w-4 h-4 mr-2 text-amber-500" />
                  Baggage Information
                </h4>
                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 overflow-x-auto">
                  <table className="min-w-full border border-gray-200 text-sm text-left">
                    <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-2 border">Passenger Type</th>
                        <th className="px-4 py-2 border">Check-In Baggage</th>
                        <th className="px-4 py-2 border">Cabin Baggage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pricingInfo.map((info, index) => {
                    const passengers = Array.isArray(info?.['air:PassengerType']) ? info?.['air:PassengerType'] : [info?.['air:PassengerType']]
                    const passengerType = passengers[0]?.Code || 'N/A';
                        // const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
                        const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
                        const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
                          ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
                          : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

                        const checkedBaggage = baggageAllowanceInfo
                          ? Array.isArray(baggageAllowanceInfo)
                            ? baggageAllowanceInfo.map((b) => ({
                                text: convertToKgLabel(b?.['air:TextInfo']?.['air:Text']?.[0] || b?.['air:Amount']),
                                route: b?.Origin && b?.Destination ? `(${b.Origin} → ${b.Destination})` : ''
                              }))
                            : [{
                                text: convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0] || baggageAllowanceInfo?.['air:Amount']),
                                route: baggageAllowanceInfo?.Origin && baggageAllowanceInfo?.Destination ? `(${baggageAllowanceInfo.Origin} → ${baggageAllowanceInfo.Destination})` : ''
                              }]
                          : [{ text: 'Not specified', route: '' }];

                        const carryOnBaggage = getConsolidatedCarryOn(carryOnAllowanceInfo, outboundDetails, returnDetails);

                        return (
                          <tr key={index} className="bg-white">
                            <td className="px-4 py-2 border font-medium">
                              {/* {passengerTypeMap[passengerType] || passengerType} */}
                              <span className="flex">{passengerTypeMap[passengerType] || passengerType}  <X className="h-4 w-4 pt-1"/> {passengers.length}</span>
                            </td>
                            <td className="px-4 py-2 border">
                              {checkedBaggage.map((bag, idx) => (
                                <div key={idx} className="flex items-center mb-1">
                                  <Luggage className={`w-4 h-4 mr-1 ${bag.text === '0Kg' ? 'text-red-500' : 'text-green-600'}`} />
                                  <span>{bag.text} {bag.route}</span>
                                </div>
                              ))}
                            </td>
                            <td className="px-4 py-2 border">
                              {carryOnBaggage.map((bag, idx) => (
                                <div key={idx} className="flex items-center mb-1">
                                  <Briefcase className={`w-4 h-4 mr-1 ${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-600'}`} />
                                  <span>{bag.text} {bag.route}</span>
                                </div>
                              ))}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h4 className="font-semibold flex items-center mb-3 text-gray-700">
                  <CreditCard className="w-4 h-4 mr-2 text-amber-500" />
                  Fare & Cancellation, Change Details
                </h4>
                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 space-y-6">
                  {pricingInfo.map((info, idx) => {
                    const fareInfo = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'][0] : info['air:FareInfo'];
                    // const passengerType = info?.['air:PassengerType']?.Code || 'N/A';

                     const passengers = Array.isArray(info?.['air:PassengerType']) ? info?.['air:PassengerType'] : [info?.['air:PassengerType']]
                      const passengerType = passengers[0]?.Code || 'N/A';

                    const fareBasis = fareInfo?.FareBasis || 'N/A';
                    const basePrice = info?.BasePrice || info?.ApproximateBasePrice || 'N/A';
                    const taxes = info?.Taxes || info?.ApproximateTaxes || 'N/A';
                    const totalPrice = info?.TotalPrice || info?.ApproximateTotalPrice || 'N/A';
                    
                    const changePenalty = info?.['air:ChangePenalty'];
                    const cancelPenalty = info?.['air:CancelPenalty'];

                    const getPenaltyText = (penalty) => {
                      const percentage = penalty?.['air:Percentage'];
                      const amount = penalty?.['air:Amount'];
                      const applies = penalty?.['PenaltyApplies'] || 'Applies';

                      if (percentage === '100.00') {
                        return 'Non-refundable';
                      }

                      if (percentage === '0.00') {
                        return 'Service Charge Only';
                      }

                      if (amount) {
                        return `${formatCurrency(stripCurrency(amount))} (${applies})`;
                      }
                      return 'Applies';
                    };

                    const changePenaltyText = getPenaltyText(changePenalty);
                    const cancelPenaltyText = getPenaltyText(cancelPenalty);

                    return (
                      <div key={idx} className="overflow-x-auto">
                        <table className="min-w-full border border-gray-200 text-sm text-left">
                          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                            <tr>
                              <th className="px-4 py-2 border">Passenger Type</th>
                              <th className="px-4 py-2 border">Base Fare</th>
                              <th className="px-4 py-2 border">Taxes</th>
                              <th className="px-4 py-2 border">Total Price</th>
                              <th className="px-4 py-2 border">Cancellation Price</th>
                              <th className="px-4 py-2 border">Change Price</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="bg-white">
                              <td className="px-4 py-2 border font-medium ">
                                {/* {passengerTypeMap[passengerType] || passengerType} */}
                                    <span className="flex">{passengerTypeMap[passengerType] || passengerType}  <X className="h-4 w-4 pt-1"/> {passengers.length}</span>
                              </td>
                              <td className="px-4 py-2 border">{basePrice}</td>
                              <td className="px-4 py-2 border">{taxes}</td>
                              <td className="px-4 py-2 border">{totalPrice}</td>
                              <td className="px-4 py-2 border">{changePenaltyText}</td>
                              <td className="px-4 py-2 border">{cancelPenaltyText}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    );
                  })}
                </div>
              </div>

            {OptionalServices && OptionalServices.length > 0 && (

              <div>
                <h4 className="font-semibold flex items-center mb-3 text-gray-700">
                  <Utensils className="w-4 h-4 mr-2 text-amber-500" />
                  Onboard Services
                </h4>
                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                  {OptionalServices && OptionalServices.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-orange-200">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
                        <Star className="w-4 h-4 mr-2 text-orange-500" /> Included Services
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {OptionalServices.map((service, index) => {

                          // if (service?.Type === "Branded Fares" || service?.Type === "Baggage" || service?.Type === "Upgrades" || service?.Type === "GroundTransportation" || service?.Type === "RuleOverride" || service?.Type === "InFlightEntertainment") {
                          //   return null;
                          // }
                          
                          if(service.Chargeable === "Not offered"){
                            return null;
                          }

                          if (service?.Type !== "Branded Fares") {
                            const name = service['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || service.Tag;
                            const status = service.Chargeable === 'Included in the brand'
                              ? 'Included'
                              : service.Chargeable === 'Not offered'
                              ? 'Not offered'
                              : 'Available for charge';
                            return (
                              <div
                                key={index}
                                className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
                              >
                                <span className="mr-2">{serviceIcons[name] || <Star className="w-4 h-4 text-orange-500" />}</span>
                                <div>
                                  <p className="font-semibold">{name}</p>
                                  <p className={`text-xs ${status === 'Included' ? 'text-green-600' : status === 'Not offered' ? 'text-gray-500' : 'text-orange-500'}`}>
                                    {status}
                                  </p>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}

export default FlightDetailsCombined;







