


  // const renderFlightCard = (pricing, index, direction) => {
  //   if (!pricing) {
  //     return null;
  //   }

  //   const bookingInfo = Array.isArray(pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']) 
  //       ? pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'] 
  //       : [pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']];
    
  //   let tripKey = 0;
  //   bookingInfo.forEach((info) => {
  //     tripKey = tripKey + info?.segmentDetails.Key;
  //   });

  //   const flightId = `${direction}-${bookingInfo[0]?.segmentDetails.Key}-${index}`;
  //   const isExpanded = expandedFlights[flightId] || false;

  //   const { baseStyle, headerStyle } = getCardStyle(bookingClass);
  //   const colorScheme = getColorScheme(bookingClass);
  //   const { accentColor, accentBg, accentBorder, accentGradient, accentHover } = colorScheme;

  //   const departureTime = bookingInfo[0]?.segmentDetails?.DepartureTime;
  //   const arrivalTime = bookingInfo[bookingInfo.length - 1].segmentDetails?.ArrivalTime;

  //   const duration = calculateDuration(departureTime, arrivalTime);

  //   const isSelected = (() => {
  //     if (tripType === "multi-city") {
  //       return (
  //         selectedFlight &&
  //         selectedFlight[direction] &&
  //         selectedFlight[direction].flightDetails === pricing
  //       );
  //     } else {
  //       return (
  //         selectedFlight &&
  //         ((direction === "outbound" && selectedFlight.outbound?.flightDetails === pricing) ||
  //          (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
  //       );
  //     }
  //   })();

  //   let price = 0;
  //   let TotalPrice = stripCurrency(pricing.TotalPrice);
  //   let BasePrice = stripCurrency(pricing.ApproximateBasePrice);
  //   let taxes = stripCurrency(pricing.Taxes);

  //   const getDisplayedFareName = () => {
  //       if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //         return bookingClass;
  //       }
  //       const targetSegmentRefs = pricing.segmentRefs;
  //       const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //         const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
  //         const sortedCurrent = [...currentSegmentRefs].sort();
  //         const sortedTarget = [...targetSegmentRefs].sort();
  //         return (
  //           Array.isArray(sortedCurrent) &&
  //           sortedCurrent.length === sortedTarget.length &&
  //           sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //         );
  //       });
  //       const match = selectedFare.selectedPricingSolutions.find(
  //         (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
  //       );
  //       if (!match) return bookingClass;
  //       if (tripType === "multi-city" && matchedSegment) {
  //         return fareNamesByGroup[direction] || bookingClass;
  //       } else {
  //         if (direction === "outbound" && matchedSegment) {
  //           return fareNameOutbound || bookingClass;
  //         } else if (direction === "inbound" && matchedSegment) {
  //           return fareNameInbound || bookingClass;
  //         }
  //       }
  //       return bookingClass;
  //   };

  //   const getDisplayedFarePricing = () => {
  //       if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //         return TotalPrice.toLocaleString();
  //       }
  //       const targetSegmentRefs = pricing.segmentRefs;
  //       const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //         const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
  //         const sortedCurrent = [...currentSegmentRefs].sort();
  //         const sortedTarget = [...targetSegmentRefs].sort();
  //         return (
  //           Array.isArray(sortedCurrent) &&
  //           sortedCurrent.length === sortedTarget.length &&
  //           sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //         );
  //       });
  //       const match = selectedFare.selectedPricingSolutions.find(
  //         (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
  //       );
  //       if (!match) return TotalPrice.toLocaleString();
  //       if (tripType === "multi-city" && matchedSegment) {
  //         return farePricingsByGroup[direction] || TotalPrice.toLocaleString();
  //       } else {
  //         if (direction === "outbound" && matchedSegment) {
  //           return farePricingOutbound || TotalPrice.toLocaleString();
  //         } else if (direction === "inbound" && matchedSegment) {
  //           return farePricingInbound || TotalPrice.toLocaleString();
  //         }
  //       }
  //       return TotalPrice.toLocaleString();
  //   };

  //   const handleCardClick = async (e) => {
  //     if (e.target.closest("button") || e.target.closest(".price-container")) {
  //       return;
  //     }
  //     if (isSelected) {
  //       handleSelectFlight(direction, null);
  //     } else {
  //       handleSelectFlight(direction, { flightDetails: pricing });
  //     }
  //   };

  //   const [activeTab, setActiveTab] = React.useState('flight-details');

  //   return (
  //       <div
  //         key={`${direction}-${tripKey}-${index}`}
  //         className={`${baseStyle} ${isSelected ? `ring-2 ring-${colorScheme.primary}-500` : ""}`}
  //         data-aos="fade-up"
  //         onClick={handleCardClick}
  //       >
  //         {/* Header with airline and price */}
  //         <div className={`flex justify-between items-center p-3 ${headerStyle}`}>
  //           <div className="flex items-center">
  //             <div
  //               className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
  //             >
  //               <img
  //                 src={getAirlineLogo(bookingInfo[0]?.segmentDetails?.Carrier) || "/placeholder.svg"}
  //                 alt={bookingInfo[0]?.segmentDetails?.Carrier}
  //                 className="h-8 w-full object-contain"
  //               />
  //             </div>
  //             <div>
  //               <div className="flex items-center">
  //                 <p className={`text-xs font-semibold ${accentColor} uppercase tracking-wider`}>
  //                   {bookingInfo[0]?.segmentDetails?.Carrier} •{" "}
  //                   {bookingInfo[0]?.segmentDetails?.FlightNumber}
  //                   {bookingInfo[1]?.segmentDetails && ` • ${bookingInfo[1]?.segmentDetails?.FlightNumber}`}
  //                 </p>
  //                 <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${accentBg} text-white`}>{bookingClass}</span>
  //               </div>
  //               <div className={`flex items-center text-xs ${accentColor} mt-0.5`}>
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className="h-3 w-3 mr-1"
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
  //                 </svg>
  //                 {bookingInfo.length > 1
  //                   ? `Stops in ${bookingInfo
  //                       .slice(0, -1)
  //                       .map((leg) => leg?.segmentDetails?.Destination)
  //                       .join(", ")}`
  //                   : "Nonstop"}
  //               </div>
  //             </div>
  //           </div>
      
  //           <div className="text-right price-container">
  //             {TotalPrice ? (
  //               <div>
  //                 <p
  //                   className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")}`}
  //                 >
  //                   ₹{getDisplayedFarePricing()}
  //                 </p>
  //                 <p className={`flex items-center justify-end text-xs ${accentColor}`}>
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className="h-3 w-3 mr-1"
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
  //                   Total
  //                 </p>
  //               </div>
  //             ) : (
  //               <div className="flex items-center">
  //                 <svg className={`animate-spin h-3 w-3 ${accentColor} mr-1`} viewBox="0 0 24 24">
  //                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
  //                   <path
  //                     className="opacity-75"
  //                     fill="currentColor"
  //                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
  //                   ></path>
  //                 </svg>
  //                 <span className={`text-xs ${accentColor}`}>Loading...</span>
  //               </div>
  //             )}
  //           </div>

  //           <div>   
  //             {bookingInfo.map((leg, legIndex) =>{         
  //              return (
  //                   <div key={leg.segmentDetails.Key} >
                     
  //                     <p>{leg?.segmentDetails?.Equipment}</p>
  //                    <p>{leg?.segmentDetails?.FlightTime}</p>
                
  //                   </div>
  //                 )})}     
  //             </div>
  //         </div>

  //         {/* Flight route */}
  //         <div className="p-3">
  //           <div className="flex items-center justify-between">
  //             <div className="text-center">
  //               <div className="flex items-center justify-center mb-0.5">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-4 w-4 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
  //                   />
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-base font-bold text-gray-800">{bookingInfo[0]?.segmentDetails.Origin}</p>
  //               </div>
  //               <div className="flex items-center justify-center">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-3 w-3 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-xs text-gray-600">
  //                   {new Date(bookingInfo[0].segmentDetails?.DepartureTime).toLocaleTimeString("en-US", {
  //                     hour: "2-digit",
  //                     minute: "2-digit",
  //                   })}
  //                 </p>
  //               </div>
  //             </div>

  //             <div className="mx-2 flex-1 relative">
  //               <div className="absolute inset-0 flex items-center">
  //                 <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
  //               </div>
  //               <div className="relative flex justify-center">
  //                 <div
  //                   className={`${
  //                     colorScheme.primary === "blue" ? "bg-blue-50" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100" : "bg-orange-50"
  //                   } p-0.5`}
  //                 >
  //                   <span
  //                     className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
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
  //                         d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                       />
  //                     </svg>
  //                     {duration}
  //                   </span>
  //                 </div>
  //               </div>
  //             </div>

  //             <div className="text-center">
  //               <div className="flex items-center justify-center mb-0.5">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-4 w-4 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
  //                   />
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-base font-bold text-gray-800">
  //                   {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
  //                 </p>
  //               </div>
  //               <div className="flex items-center justify-center">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-3 w-3 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-xs text-gray-600">
  //                   {new Date(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).toLocaleTimeString(
  //                     "en-US",
  //                     {
  //                       hour: "2-digit",
  //                       minute: "2-digit",
  //                     }
  //                   )}
  //                 </p>
  //               </div>
  //             </div>
  //           </div>

  //           <div className="mt-2 text-center">
  //             <p className={`text-xs ${accentColor} flex items-center justify-center`}>
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-3 w-3 mr-1"
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
  //                 />
  //               </svg>
  //               {formatDate(bookingInfo[0]?.segmentDetails?.DepartureTime)}
  //             </p>
  //           </div>
  //         </div>

  //         {bookingInfo.length > 1 && (
  //           <div className="mt-2 space-y-2">
  //             {bookingInfo.slice(0, -1).map((leg, index) => {
  //               const nextLeg = bookingInfo[index + 1];
  //               const layoverDuration = calculateDuration(
  //                 leg?.segmentDetails?.ArrivalTime,
  //                 nextLeg?.segmentDetails?.DepartureTime
  //               );

  //               return (
  //                 <div
  //                   key={index}
  //                   className="p-2 rounded-md"
  //                 >
  //                   <div className="flex items-center justify-center space-x-2">
  //                     <Clock className="h-4 w-4 text-orange-600" />
  //                     <p className="text-sm font-semibold text-orange-700">
  //                       Layover in {leg?.segmentDetails?.Destination}
  //                     </p>
  //                   </div>
  //                   <p className="text-sm flex items-center justify-center font-medium">{layoverDuration}</p>
  //                 </div>
  //               );
  //             })}
  //           </div>
  //         )}

  //         <div className="px-3 pb-3">
  //           <div className="flex justify-between items-center">
  //             <span
  //               className={`text-xs font-semibold py-1 px-2 rounded-full bg-gradient-to-r ${accentGradient} text-white flex items-center shadow-xs`}
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-3 w-3 mr-0.5"
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
  //                 />
  //               </svg>
  //               {getDisplayedFareName()}
  //             </span>

  //             <div className="flex space-x-2">
  //               <button
  //                 onClick={(e) => {
  //                   e.stopPropagation();
  //                   handlePreviewPricing(direction, { flightDetails: pricing.flightDetails });
  //                 }}
  //                 className={`text-xs ${
  //                   colorScheme.primary === "blue"
  //                     ? "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100"
  //                     : colorScheme.primary === "orange" && bookingClass === "First"
  //                     ? "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200"
  //                     : "bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100"
  //                 } font-medium px-2 py-1 rounded-md hover:shadow-xs transition flex items-center border`}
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
  //                     d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 Pricing
  //               </button>
  //               <button
  //                 onClick={(e) => {
  //                   e.stopPropagation();
  //                   if (isSelected) {
  //                     handleSelectFlight(direction, null);
  //                   } else {
  //                     handleSelectFlight(direction, { flightDetails: pricing.flightDetails });
  //                   }
  //                 }}
  //                 className={`text-xs font-medium px-3 py-1.5 rounded-md hover:shadow-sm transition flex items-center ${
  //                   isSelected ? "bg-green-500 text-white" : `bg-gradient-to-r ${accentGradient} text-white`
  //                 }`}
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
  //                     d={isSelected ? "M5 13l4 4L19 7" : "M12 19l9 2-9-18-9 18 9-2zm0 0v-8"}
  //                   />
  //                 </svg>
  //                 {isSelected ? "Selected" : "Select"}
  //               </button>
  //             </div>
  //           </div>
  //         </div>

  //         {isSelected && (
  //           <div
  //             className={`${
  //               colorScheme.primary === "blue"
  //                 ? "bg-blue-50 border-blue-100"
  //                 : colorScheme.primary === "orange" && bookingClass === "First"
  //                 ? "bg-orange-100 border-orange-200"
  //                 : "bg-orange-50 border-orange-100"
  //             } border-t p-3 transition-all duration-300`}
  //           >
  //             <div className="flex border-b border-gray-200 mb-4">
  //               <button
  //                 className={`px-4 py-2 text-sm font-medium ${activeTab === 'flight-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                 onClick={() => setActiveTab('flight-details')}
  //               >
  //                 Flight Details
  //               </button>
  //               <button
  //                 className={`px-4 py-2 text-sm font-medium ${activeTab === 'baggage-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                 onClick={() => setActiveTab('baggage-details')}
  //               >
  //                 Baggage Details
  //               </button>
  //               <button
  //                 className={`px-4 py-2 text-sm font-medium ${activeTab === 'passenger-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                 onClick={() => setActiveTab('passenger-details')}
  //               >
  //                 Passenger Details
  //               </button>
  //               <button
  //                 className={`px-4 py-2 text-sm font-medium ${activeTab === 'cancellation-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                 onClick={() => setActiveTab('cancellation-details')}
  //               >
  //                 Cancellation & Change
  //               </button>
  //             </div>

  //             {activeTab === 'flight-details' && (
  //               <div>
  //                 <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
  //                     fill="none"
  //                     viewBox="0 0 24 24"
  //                     stroke="currentColor"
  //                   >
  //                     <path
  //                       strokeLinecap="round"
  //                       strokeLinejoin="round"
  //                       strokeWidth={2}
  //                       d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                     />
  //                   </svg>
  //                   Flight Details
  //                 </h3>
  //                 {bookingInfo.map((leg, legIndex) =>{ 
  //                   console.log(leg?.segmentDetails?.['air:FlightDetailsRef']?.FlightDetail?.OriginTerminal)
  //                   console.log(leg?.segmentDetails?.['air:FlightDetailsRef']?.FlightDetail?.DestinationTerminal)
            
  //                   return (
  //                   <div key={leg.segmentDetails.Key} className="mb-3 last:mb-0">
  //                     <div className="flex items-start">
  //                       <div
  //                         className={`h-5 w-5 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center mr-2 mt-0.5`}
  //                       >
  //                         <span className="text-[10px] font-medium text-white">{legIndex + 1}</span>
  //                       </div>
  //                       <div className="flex-1">
  //                         <div className="flex justify-between items-start">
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
  //                               {leg.segmentDetails.Origin} → {leg.segmentDetails.Destination}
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
  //                               {leg.segmentDetails.Carrier} {leg.segmentDetails.FlightNumber} • {leg.segmentDetails.Equipment || "N/A"}
  //                             </p>
  //                           </div>
  //                           <span
  //                             className={`text-[11px] ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-1.5 py-0.5 rounded flex items-center font-medium`}
  //                           >
  //                             <svg
  //                               xmlns="http://www.w3.org/2000/svg"
  //                               className="h-2.5 w-2.5 mr-0.5"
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
  //                             {calculateDuration(leg.segmentDetails.DepartureTime, leg.segmentDetails.ArrivalTime)}
  //                           </span>
  //                         </div>
  //                         <div className="mt-2 grid grid-cols-2 gap-2">
  //                           <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
  //                             <p className={`text-[11px] ${accentColor} flex items-center`}>
  //                               <svg
  //                                 xmlns="http://www.w3.org/2000/svg"
  //                                 className="h-2.5 w-2.5 mr-0.5 transform rotate-45"
  //                                 fill="none"
  //                                 viewBox="0 0 24 24"
  //                                 stroke="currentColor"
  //                               >
  //                                 <path
  //                                   strokeLinecap="round"
  //                                   strokeLinejoin="round"
  //                                   strokeWidth={2}
  //                                   d="M5 10l7-7m0 0l7 7m-7-7v18"
  //                                 />
  //                               </svg>
  //                               Departure
  //                             </p>
  //                             <p className="text-xs font-medium text-gray-800 mt-0.5">
  //                               {new Date(leg.segmentDetails.DepartureTime).toLocaleTimeString("en-US", {
  //                                 hour: "2-digit",
  //                                 minute: "2-digit",
  //                               })}
  //                             </p>
  //                           </div>
  //                           <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
  //                             <p className={`text-[11px] ${accentColor} flex items-center`}>
  //                               <svg
  //                                 xmlns="http://www.w3.org/2000/svg"
  //                                 className="h-2.5 w-2.5 mr-0.5 transform -rotate-45"
  //                                 fill="none"
  //                                 viewBox="0 0 24 24"
  //                                 stroke="currentColor"
  //                               >
  //                                 <path
  //                                   strokeLinecap="round"
  //                                   strokeLinejoin="round"
  //                                   strokeWidth={2}
  //                                   d="M19 14l-7 7m0 0l-7-7m7 7V3"
  //                                 />
  //                               </svg>
  //                               Arrival
  //                             </p>
  //                             <p className="text-xs font-medium text-gray-800 mt-0.5">
  //                               {new Date(leg.segmentDetails.ArrivalTime).toLocaleTimeString("en-US", {
  //                                 hour: "2-digit",
  //                                 minute: "2-digit",
  //                               })}
  //                             </p>
  //                           </div>
  //                         </div>
  //                       </div>
  //                     </div>
  //                   </div>
  //                 )})}
  //               </div>
  //             )}

  //             {activeTab === 'baggage-details' && (
  //               <div>
  //                 <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
  //                     fill="none"
  //                     viewBox="0 0 24 24"
  //                     stroke="currentColor"
  //                   >
  //                     <path
  //                       strokeLinecap="round"
  //                       strokeLinejoin="round"
  //                       strokeWidth={2}
  //                       d="M12 11c0-1.1.9-2 2-2h2a2 2 0 012 2v3a2 2 0 01-2 2h-2a2 2 0 01-2-2v-3zm0 0V7a4 4 0 00-4-4H6a4 4 0 00-4 4v10a4 4 0 004 4h2a4 4 0 004-4v-4"
  //                     />
  //                   </svg>
  //                   Baggage Details
  //                 </h3>
  //                 {pricing?.['air:AirPricingInfo'].map((info, legIndex) => {

  //                   console.log(info?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'])
  //                   const bookingInfo = Array.isArray(info?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']) ? info?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'] : [info?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']];
  //                   let weight = null;
  //                   bookingInfo.map((leg)=>{
  //                     weight = leg.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']
  //                   })

  //                   return (
  //                     <div className="space-y-3">
  //                       <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                         <p className="text-xs font-medium text-gray-800">Carry-on Baggage</p>
  //                         <p className={`text-[11px] ${accentColor} mt-1`}>
  //                           {pricing.baggageInfo?.carryOn || "1 piece up to 7kg included"}
  //                         </p>
  //                       </div>
  //                       <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                         <p className="text-xs font-medium text-gray-800">Checked Baggage</p>
  //                         <p className={`text-[11px] ${accentColor} mt-1`}>
  //                           {pricing.baggageInfo?.checked || "1 piece up to 23kg included"}
  //                         </p>
  //                       </div>
  //                       <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                         <p className="text-xs font-medium text-gray-800">Additional Baggage Fees</p>
  //                         <p className={`text-[11px] ${accentColor} mt-1`}>
  //                           {pricing.baggageInfo?.additionalFees || "Additional fees may apply for extra baggage. Contact airline for details."}
  //                         </p>
  //                       </div>
  //                     </div>
  //                     )
  //                 })}
  //               </div>
  //             )}

  //             {activeTab === 'passenger-details' && (
  //               <div>
  //                 <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
  //                     fill="none"
  //                     viewBox="0 0 24 24"
  //                     stroke="currentColor"
  //                   >
  //                     <path
  //                       strokeLinecap="round"
  //                       strokeLinejoin="round"
  //                       strokeWidth={2}
  //                       d="M12 4.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 0c2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4 1.79-4 4-4zm0 10.5c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
  //                     />
  //                   </svg>
  //                   Passenger Details
  //                 </h3>
  //                 <div className="space-y-3">
  //                   <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                     <p className="text-xs font-medium text-gray-800">Adults</p>
  //                     <p className={`text-[11px] ${accentColor} mt-1`}>
  //                       {searchParams.adults || 1} adult(s)
  //                     </p>
  //                   </div>
  //                   <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                     <p className="text-xs font-medium text-gray-800">Children</p>
  //                     <p className={`text-[11px] ${accentColor} mt-1`}>
  //                       {searchParams.children || 0} child(ren)
  //                     </p>
  //                   </div>
  //                   <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                     <p className="text-xs font-medium text-gray-800">Infants</p>
  //                     <p className={`text-[11px] ${accentColor} mt-1`}>
  //                       {searchParams.infants || 0} infant(s)
  //                     </p>
  //                   </div>
  //                 </div>
  //               </div>
  //             )}

  //             {activeTab === 'cancellation-details' && (
  //               <div>
  //                 <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
  //                     fill="none"
  //                     viewBox="0 0 24 24"
  //                     stroke="currentColor"
  //                   >
  //                     <path
  //                       strokeLinecap="round"
  //                       strokeLinejoin="round"
  //                       strokeWidth={2}
  //                       d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
  //                     />
  //                   </svg>
  //                   Cancellation & Change Details
  //                 </h3>
  //                 <div className="space-y-3">
  //                   <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                     <p className="text-xs font-medium text-gray-800">Cancellation Policy</p>
  //                     <p className={`text-[11px] ${accentColor} mt-1`}>
  //                       {pricing.cancellationPolicy || "Cancellation fees may apply. Contact airline for details."}
  //                     </p>
  //                   </div>
  //                   <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                     <p className="text-xs font-medium text-gray-800">Change Policy</p>
  //                     <p className={`text-[11px] ${accentColor} mt-1`}>
  //                       {pricing.changePolicy || "Changes may incur fees. Contact airline for details."}
  //                     </p>
  //                   </div>
  //                   <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                     <p className="text-xs font-medium text-gray-800">Refund Eligibility</p>
  //                     <p className={`text-[11px] ${accentColor} mt-1`}>
  //                       {pricing.refundPolicy || "Refunds subject to fare rules. Contact airline for details."}
  //                     </p>
  //                   </div>
  //                 </div>
  //               </div>
  //             )}

  //             {TotalPrice && (
  //               <div className={`mt-3 pt-3 border-t ${accentBorder}`}>
  //                 <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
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
  //                   Price Breakdown
  //                 </h3>
  //                 <div className="space-y-1.5">
  //                   <div className="flex justify-between text-xs">
  //                     <span className={`${accentColor}`}>Base Fare</span>
  //                     <span className="font-medium">₹{BasePrice}</span>
  //                   </div>
  //                   <div className="flex justify-between text-xs">
  //                     <span className={`${accentColor}`}>Taxes & Fees</span>
  //                     <span className="font-medium">₹{taxes}</span>
  //                   </div>
  //                   <div className={`flex justify-between text-xs font-semibold pt-2 mt-1 border-t ${accentBorder}`}>
  //                     <span className="text-gray-800">Total</span>
  //                     <span className={accentColor.replace("text-", "text-")}>₹{TotalPrice}</span>
  //                   </div>
  //                 </div>
  //                 <button
  //                   onClick={(e) => {
  //                     e.stopPropagation();
  //                     handleBookNow();
  //                   }}
  //                   className={`mt-3 w-full bg-gradient-to-r ${accentGradient} text-white py-2 rounded-md font-medium hover:shadow-sm transition flex items-center justify-center text-sm ${accentHover}`}
  //                 >
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className="h-3.5 w-3.5 mr-1.5"
  //                     fill="none"
  //                     viewBox="0 0 24 24"
  //                     stroke="currentColor"
  //                   >
  //                     <path
  //                       strokeLinecap="round"
  //                       strokeLinejoin="round"
  //                       strokeWidth={2}
  //                       d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
  //                     />
  //                   </svg>
  //                   Book Now
  //                 </button>
  //               </div>
  //             )}
  //           </div>
  //         )}
  //       </div>
  //   );
  // };

  // const renderFlightCard = (pricing, index, direction) => {

  //   if (!pricing) {
  //     return null;
  //   }

  //   // console.log(pricing);

  //   // console.log(pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'])
  //   const bookingInfo = Array.isArray(pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']) ? pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'] : [pricing?.['air:AirPricingInfo'][0]?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo']]
    
  //   // console.log(bookingInfo)
  //   let tripKey = 0;
  //   bookingInfo.forEach((info) => {
  //     tripKey = tripKey + info?.segmentDetails.Key;
  //   });

  //   const flightId = `${direction}-${bookingInfo[0]?.segmentDetails.Key}-${index}`;
  //   const isExpanded = expandedFlights[flightId] || false;

  //   const { baseStyle, headerStyle } = getCardStyle(bookingClass)
  //   const colorScheme = getColorScheme(bookingClass)
  //   const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

  //   // const [pricingSolution, setPricingSolution] = useState(null);
  //   // useEffect(() => {
  //   //   const fetchPricingSolution = async () => {
  //   //     if (pricing?.segmentDetails) {
  //   //       const selectedObsegment = pricing?.segmentDetails;
  //   //       const selectedOutboundflights = [];
  //   //       const reservationFlight = [];
  //   //       selectedObsegment.forEach((obf) => {
  //   //         selectedOutboundflights.push(obf);
  //   //         reservationFlight.push(obf);
  //   //       });
  //   //       const outboundData = {
  //   //         flights: selectedOutboundflights,
  //   //         cabinClass: searchParams.bookingClass,
  //   //         adults: searchParams.adults,
  //   //         children: searchParams.children,
  //   //         infants: searchParams.infants,
  //   //         traceId: searchParams.traceId,
  //   //       };
  //   //       console.log("Outbound Data:", outboundData);
  //   //       const outboundResponse = await flightsPricing(outboundData);
  //   //       const outboundPricing = outboundResponse.data;
  //   //       console.log("Outbound Pricing Solution:", outboundPricing?.pricing?.[0]);
  //   //       setPricingSolution(outboundPricing?.pricing?.[0]);
  //   //     }
  //   //   };
  //   //   fetchPricingSolution();
  //   // }, [pricing, searchParams]); // Re-fetch if pricing or searchParams change

  //   const departureTime = bookingInfo[0]?.segmentDetails?.DepartureTime;
  //   const arrivalTime = bookingInfo[bookingInfo.length - 1].segmentDetails?.ArrivalTime;

  //   const duration = calculateDuration(departureTime, arrivalTime);

  //   const isSelected = (() => {
  //     if (tripType === "multi-city") {
  //       return (
  //         selectedFlight &&
  //         selectedFlight[direction] &&
  //         selectedFlight[direction].flightDetails === pricing
  //       );
  //     } else {
  //       return (
  //         selectedFlight &&
  //         ((direction === "outbound" && selectedFlight.outbound?.flightDetails === pricing) ||
  //           (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
  //       );
  //     }
  //   })();

  //   let price = 0;
  //   let pricingError = null;
  //   // const pricePoint = pricing.pricePoint || [];
  //   let TotalPrice = stripCurrency(pricing.TotalPrice);
  //   let BasePrice = stripCurrency(pricing.ApproximateBasePrice);
  //   let taxes = stripCurrency(pricing.Taxes);

  //   const getDisplayedFareName = () => {
  //       if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //         return bookingClass;
  //       }
  //       const targetSegmentRefs = pricing.segmentRefs;
  //       const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //         const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
  //         const sortedCurrent = [...currentSegmentRefs].sort();
  //         const sortedTarget = [...targetSegmentRefs].sort();
  //         return (
  //           Array.isArray(sortedCurrent) &&
  //           sortedCurrent.length === sortedTarget.length &&
  //           sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //         );
  //       });
  //       const match = selectedFare.selectedPricingSolutions.find(
  //         (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
  //       );
  //       if (!match) return bookingClass;
  //       if (tripType === "multi-city" && matchedSegment) {
  //         return fareNamesByGroup[direction] || bookingClass;
  //       } else {
  //         if (direction === "outbound" && matchedSegment) {
  //           return fareNameOutbound || bookingClass;
  //         } else if (direction === "inbound" && matchedSegment) {
  //           return fareNameInbound || bookingClass;
  //         }
  //       }
  //       return bookingClass;
  //   };
  //   const getDisplayedFarePricing = () => {
  //       if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //         return TotalPrice.toLocaleString();
  //       }
  //       const targetSegmentRefs = pricing.segmentRefs;
  //       const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //         const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
  //         const sortedCurrent = [...currentSegmentRefs].sort();
  //         const sortedTarget = [...targetSegmentRefs].sort();
  //         return (
  //           Array.isArray(sortedCurrent) &&
  //           sortedCurrent.length === sortedTarget.length &&
  //           sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //         );
  //       });
  //       const match = selectedFare.selectedPricingSolutions.find(
  //         (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
  //       );
  //       if (!match) return TotalPrice.toLocaleString();
  //       if (tripType === "multi-city" && matchedSegment) {
  //         return farePricingsByGroup[direction] || TotalPrice.toLocaleString();
  //       } else {
  //         if (direction === "outbound" && matchedSegment) {
  //           return farePricingOutbound || TotalPrice.toLocaleString();
  //         } else if (direction === "inbound" && matchedSegment) {
  //           return farePricingInbound || TotalPrice.toLocaleString();
  //         }
  //       }
  //       return TotalPrice.toLocaleString();
  //   };
  //   const handleCardClick = async (e) => {
  //     if (e.target.closest("button") || e.target.closest(".price-container")) {
  //       return;
  //     }
  //     if (isSelected) {
  //       handleSelectFlight(direction, null);
  //     } else {
  //       handleSelectFlight(direction, { flightDetails: pricing });
  //     }
  //   };

  //   // Rest of the JSX remains the same, using pricingSolution from state
  //   return (
  //       <div
  //         key={`${direction}-${tripKey}-${index}`}
  //         className={`${baseStyle} ${isSelected ? `ring-2 ring-${colorScheme.primary}-500` : ""}`}
  //         data-aos="fade-up"
  //         onClick={handleCardClick}
  //       >
  //         {/* Header with airline and price */}
  //         <div className={`flex justify-between items-center p-3 ${headerStyle}`}>
  //           <div className="flex items-center">
  //             <div
  //               className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
  //             >
  //               <img
  //                 src={getAirlineLogo(bookingInfo[0]?.segmentDetails?.Carrier) || "/placeholder.svg"}
  //                 alt={bookingInfo[0]?.segmentDetails?.Carrier}
  //                 className="h-8 w-full object-contain"
  //               />
  //             </div>
  //             <div>
  //               <div className="flex items-center">
  //                 <p className={`text-xs font-semibold ${accentColor} uppercase tracking-wider`}>
  //                   {bookingInfo[0]?.segmentDetails?.Carrier} •{" "}
  //                   {bookingInfo[0]?.segmentDetails?.FlightNumber}
  //                   {bookingInfo[1]?.segmentDetails && ` • ${bookingInfo[1]?.segmentDetails?.FlightNumber}`}
  //                 </p>
  //                 <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${accentBg} text-white`}>{bookingClass}</span>
  //               </div>
  //               <div className={`flex items-center text-xs ${accentColor} mt-0.5`}>
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className="h-3 w-3 mr-1"
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
  //                 </svg>
  //                 {bookingInfo.length > 1
  //                   ? `Stops in ${bookingInfo
  //                       .slice(0, -1)
  //                       .map((leg) => leg?.segmentDetails?.Destination)
  //                       .join(", ")}`
  //                   : "Nonstop"}
  //               </div>
  //             </div>
  //           </div>
      
  //           <div className="text-right price-container">
  //             {TotalPrice ? (
  //               <div>
  //                 <p
  //                   className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")}`}
  //                 >
  //                   ₹{getDisplayedFarePricing()}
  //                 </p>
  //                 <p className={`flex items-center justify-end text-xs ${accentColor}`}>
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className="h-3 w-3 mr-1"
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
  //                   Total
  //                 </p>
  //               </div>
  //             ) : (
  //               <div className="flex items-center">
  //                 <svg className={`animate-spin h-3 w-3 ${accentColor} mr-1`} viewBox="0 0 24 24">
  //                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
  //                   <path
  //                     className="opacity-75"
  //                     fill="currentColor"
  //                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
  //                   ></path>
  //                 </svg>
  //                 <span className={`text-xs ${accentColor}`}>Loading...</span>
  //               </div>
  //             )}
  //           </div>
  //         </div>

  //         {/* Flight route */}
  //         <div className="p-3">
  //           <div className="flex items-center justify-between">
  //             {/* Departure */}
  //             <div className="text-center">
  //               <div className="flex items-center justify-center mb-0.5">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-4 w-4 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
  //                   />
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-base font-bold text-gray-800">{bookingInfo[0]?.segmentDetails.Origin}</p>
  //               </div>
  //               <div className="flex items-center justify-center">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-3 w-3 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-xs text-gray-600">
  //                   {new Date(bookingInfo[0].segmentDetails?.DepartureTime).toLocaleTimeString("en-US", {
  //                     hour: "2-digit",
  //                     minute: "2-digit",
  //                   })}
  //                 </p>
  //               </div>
  //             </div>

  //             {/* Flight path */}
  //             <div className="mx-2 flex-1 relative">
  //               <div className="absolute inset-0 flex items-center">
  //                 <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
  //               </div>
  //               <div className="relative flex justify-center">
  //                 <div
  //                   className={`${
  //                     colorScheme.primary === "blue" ? "bg-blue-50" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100" : "bg-orange-50"
  //                   } p-0.5`}
  //                 >
  //                   <span
  //                     className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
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
  //                         d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                       />
  //                     </svg>
  //                     {duration}
  //                   </span>
  //                 </div>
  //               </div>
  //             </div>

  //             {/* Arrival */}
  //             <div className="text-center">
  //               <div className="flex items-center justify-center mb-0.5">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-4 w-4 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
  //                   />
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-base font-bold text-gray-800">
  //                   {bookingInfo[bookingInfo.length - 1].segmentDetails.Destination}
  //                 </p>
  //               </div>
  //               <div className="flex items-center justify-center">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-3 w-3 ${accentColor} mr-1`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 <p className="text-xs text-gray-600">
  //                   {new Date(bookingInfo[bookingInfo.length - 1].segmentDetails.ArrivalTime).toLocaleTimeString(
  //                     "en-US",
  //                     {
  //                       hour: "2-digit",
  //                       minute: "2-digit",
  //                     }
  //                   )}
  //                 </p>
  //               </div>
  //             </div>
  //           </div>

  //           <div className="mt-2 text-center">
  //             <p className={`text-xs ${accentColor} flex items-center justify-center`}>
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-3 w-3 mr-1"
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
  //                 />
  //               </svg>
  //               {formatDate(bookingInfo[0]?.segmentDetails?.DepartureTime)}
  //             </p>
  //           </div>
  //         </div>

  //         {bookingInfo.length > 1 && (
  //           <div className="mt-2 space-y-2">
  //                 {bookingInfo.slice(0, -1).map((leg, index) => {
  //                   const nextLeg = bookingInfo[index + 1];
  //                   const layoverDuration = calculateDuration(
  //                     leg?.segmentDetails?.ArrivalTime,
  //                     nextLeg?.segmentDetails?.DepartureTime
  //                   );

  //                   return (
  //                     <div
  //                       key={index}
  //                       className="p-2 rounded-md"
  //                     >
  //                       <div className="flex items-center justify-center space-x-2">
  //                         <Clock className="h-4 w-4 text-orange-600" />
  //                         <p className="text-sm font-semibold text-orange-700">
  //                           Layover in {leg?.segmentDetails?.Destination}
  //                         </p>
  //                       </div>
  //                       <p className="text-sm flex items-center justify-center font-medium">{layoverDuration}</p>
  //                     </div>
  //                   );
  //                 })}
  //           </div>
  //         )}

  //         {/* Footer with actions */}
  //         <div className="px-3 pb-3">
  //           <div className="flex justify-between items-center">
  //             <span
  //               className={`text-xs font-semibold py-1 px-2 rounded-full bg-gradient-to-r ${accentGradient} text-white flex items-center shadow-xs`}
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-3 w-3 mr-0.5"
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
  //                 />
  //               </svg>
  //               {getDisplayedFareName()}
  //             </span>

  //             <div className="flex space-x-2">
  //               <button
  //                 onClick={(e) => {
  //                   e.stopPropagation();
  //                   handlePreviewPricing(direction, { flightDetails: pricing.flightDetails });
  //                 }}
  //                 className={`text-xs ${
  //                   colorScheme.primary === "blue"
  //                     ? "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100"
  //                     : colorScheme.primary === "orange" && bookingClass === "First"
  //                     ? "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200"
  //                     : "bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100"
  //                 } font-medium px-2 py-1 rounded-md hover:shadow-xs transition flex items-center border`}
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
  //                     d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 Pricing
  //               </button>
  //               <button
  //                 onClick={(e) => {
  //                   e.stopPropagation();
  //                   if (isSelected) {
  //                     handleSelectFlight(direction, null);
  //                   } else {
  //                     handleSelectFlight(direction, { flightDetails: pricing.flightDetails });
  //                   }
  //                 }}
  //                 className={`text-xs font-medium px-3 py-1.5 rounded-md hover:shadow-sm transition flex items-center ${
  //                   isSelected ? "bg-green-500 text-white" : `bg-gradient-to-r ${accentGradient} text-white`
  //                 }`}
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
  //                     d={isSelected ? "M5 13l4 4L19 7" : "M12 19l9 2-9-18-9 18 9-2zm0 0v-8"}
  //                   />
  //                 </svg>
  //                 {isSelected ? "Selected" : "Select"}
  //               </button>
  //             </div>
  //           </div>
  //         </div>

  //         {/* Expanded details */}
  //         {isSelected && (
  //           <div
  //             className={`${
  //               colorScheme.primary === "blue"
  //                 ? "bg-blue-50 border-blue-100"
  //                 : colorScheme.primary === "orange" && bookingClass === "First"
  //                 ? "bg-orange-100 border-orange-200"
  //                 : "bg-orange-50 border-orange-100"
  //             } border-t p-3 transition-all duration-300`}
  //           >
  //             <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                 />
  //               </svg>
  //               Flight Details
  //             </h3>

  //             {bookingInfo.map((leg, legIndex) => (
  //               <div key={leg.segmentDetails.Key} className="mb-3 last:mb-0">
  //                 <div className="flex items-start">
  //                   <div
  //                     className={`h-5 w-5 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center mr-2 mt-0.5`}
  //                   >
  //                     <span className="text-[10px] font-medium text-white">{legIndex + 1}</span>
  //                   </div>
  //                   <div className="flex-1">
  //                     <div className="flex justify-between items-start">
  //                       <div>
  //                         <p className="font-medium text-gray-800 text-xs flex items-center">
  //                           <svg
  //                             xmlns="http://www.w3.org/2000/svg"
  //                             className={`h-3.5 w-3.5 mr-1 ${accentColor}`}
  //                             fill="none"
  //                             viewBox="0 0 24 24"
  //                             stroke="currentColor"
  //                           >
  //                             <path
  //                               strokeLinecap="round"
  //                               strokeLinejoin="round"
  //                               strokeWidth={2}
  //                               d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
  //                             />
  //                           </svg>
  //                           {leg.segmentDetails.Origin} → {leg.segmentDetails.Destination}
  //                         </p>
  //                         <p className={`text-[11px] ${accentColor} flex items-center mt-0.5`}>
  //                           <svg
  //                             xmlns="http://www.w3.org/2000/svg"
  //                             className="h-2.5 w-2.5 mr-0.5"
  //                             fill="none"
  //                             viewBox="0 0 24 24"
  //                             stroke="currentColor"
  //                           >
  //                             <path
  //                               strokeLinecap="round"
  //                               strokeLinejoin="round"
  //                               strokeWidth={2}
  //                               d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                             />
  //                           </svg>
  //                           {leg.segmentDetails.Carrier} {leg.segmentDetails.FlightNumber} • {leg.segmentDetails.Equipment || "N/A"}
  //                         </p>
  //                       </div>
  //                       <span
  //                         className={`text-[11px] ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-1.5 py-0.5 rounded flex items-center font-medium`}
  //                       >
  //                         <svg
  //                           xmlns="http://www.w3.org/2000/svg"
  //                           className="h-2.5 w-2.5 mr-0.5"
  //                           fill="none"
  //                           viewBox="0 0 24 24"
  //                           stroke="currentColor"
  //                         >
  //                           <path
  //                             strokeLinecap="round"
  //                             strokeLinejoin="round"
  //                             strokeWidth={2}
  //                             d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                           />
  //                         </svg>
  //                         {calculateDuration(leg.segmentDetails.DepartureTime, leg.segmentDetails.ArrivalTime)}
  //                       </span>
  //                     </div>

  //                     <div className="mt-2 grid grid-cols-2 gap-2">
  //                       <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
  //                         <p className={`text-[11px] ${accentColor} flex items-center`}>
  //                           <svg
  //                             xmlns="http://www.w3.org/2000/svg"
  //                             className="h-2.5 w-2.5 mr-0.5 transform rotate-45"
  //                             fill="none"
  //                             viewBox="0 0 24 24"
  //                             stroke="currentColor"
  //                           >
  //                             <path
  //                               strokeLinecap="round"
  //                               strokeLinejoin="round"
  //                               strokeWidth={2}
  //                               d="M5 10l7-7m0 0l7 7m-7-7v18"
  //                             />
  //                           </svg>
  //                           Departure
  //                         </p>
  //                         <p className="text-xs font-medium text-gray-800 mt-0.5">
  //                           {new Date(leg.DepartureTime).toLocaleTimeString("en-US", {
  //                             hour: "2-digit",
  //                             minute: "2-digit",
  //                           })}
  //                         </p>
  //                       </div>
  //                       <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
  //                         <p className={`text-[11px] ${accentColor} flex items-center`}>
  //                           <svg
  //                             xmlns="http://www.w3.org/2000/svg"
  //                             className="h-2.5 w-2.5 mr-0.5 transform -rotate-45"
  //                             fill="none"
  //                             viewBox="0 0 24 24"
  //                             stroke="currentColor"
  //                           >
  //                             <path
  //                               strokeLinecap="round"
  //                               strokeLinejoin="round"
  //                               strokeWidth={2}
  //                               d="M19 14l-7 7m0 0l-7-7m7 7V3"
  //                             />
  //                           </svg>
  //                           Arrival
  //                         </p>
  //                         <p className="text-xs font-medium text-gray-800 mt-0.5">
  //                           {new Date(leg.ArrivalTime).toLocaleTimeString("en-US", {
  //                             hour: "2-digit",
  //                             minute: "2-digit",
  //                           })}
  //                         </p>
  //                       </div>
  //                     </div>
  //                   </div>
  //                 </div>
  //               </div>
  //             ))}
          
  //             {TotalPrice && (
  //               <div className={`mt-3 pt-3 border-t ${accentBorder}`}>
  //                 <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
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
  //                   Price Breakdown
  //                 </h3>
  //                 <div className="space-y-1.5">
  //                   <div className="flex justify-between text-xs">
  //                     <span className={`${accentColor}`}>Base Fare</span>
  //                     <span className="font-medium">₹{BasePrice}</span>
  //                   </div>
  //                   <div className="flex justify-between text-xs">
  //                     <span className={`${accentColor}`}>Taxes & Fees</span>
  //                     <span className="font-medium">₹{taxes}</span>
  //                   </div>
  //                   <div className={`flex justify-between text-xs font-semibold pt-2 mt-1 border-t ${accentBorder}`}>
  //                     <span className="text-gray-800">Total</span>
  //                     <span className={accentColor.replace("text-", "text-")}>₹{TotalPrice}</span>
  //                   </div>
  //                 </div>

  //                 <button
  //                   onClick={(e) => {
  //                     e.stopPropagation();
  //                     handleBookNow();
  //                   }}
  //                   className={`mt-3 w-full bg-gradient-to-r ${accentGradient} text-white py-2 rounded-md font-medium hover:shadow-sm transition flex items-center justify-center text-sm ${accentHover}`}
  //                 >
  //                   <svg
  //                     xmlns="http://www.w3.org/2000/svg"
  //                     className="h-3.5 w-3.5 mr-1.5"
  //                     fill="none"
  //                     viewBox="0 0 24 24"
  //                     stroke="currentColor"
  //                   >
  //                     <path
  //                       strokeLinecap="round"
  //                       strokeLinejoin="round"
  //                       strokeWidth={2}
  //                       d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
  //                     />
  //                   </svg>
  //                   Book Now
  //                 </button>
  //               </div>
  //             )}
  //           </div>
  //         )}
  //       </div>
  //   );
  // };






























  // const renderFlightCard = (pricing, index, direction) => {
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
  //           (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
  //         );
  //       }
  //     })();

  //     let price = 0;
  //     let TotalPrice = stripCurrency(pricing.TotalPrice);
  //     let BasePrice = stripCurrency(pricing.ApproximateBasePrice);
  //     let taxes = stripCurrency(pricing.Taxes);

  //     const getDisplayedFareName = () => {
  //         if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //           return bookingClass;
  //         }
  //         const targetSegmentRefs = pricing.segmentRefs;
  //         const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //           const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
  //           const sortedCurrent = [...currentSegmentRefs].sort();
  //           const sortedTarget = [...targetSegmentRefs].sort();
  //           return (
  //             Array.isArray(sortedCurrent) &&
  //             sortedCurrent.length === sortedTarget.length &&
  //             sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //           );
  //         });
  //         const match = selectedFare.selectedPricingSolutions.find(
  //           (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
  //         );
  //         if (!match) return bookingClass;
  //         if (tripType === "multi-city" && matchedSegment) {
  //           return fareNamesByGroup[direction] || bookingClass;
  //         } else {
  //           if (direction === "outbound" && matchedSegment) {
  //             return fareNameOutbound || bookingClass;
  //           } else if (direction === "inbound" && matchedSegment) {
  //             return fareNameInbound || bookingClass;
  //           }
  //         }
  //         return bookingClass;
  //     };

  //     const getDisplayedFarePricing = () => {
  //         if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //           return TotalPrice.toLocaleString();
  //         }
  //         const targetSegmentRefs = pricing.segmentRefs;
  //         const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //           const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
  //           const sortedCurrent = [...currentSegmentRefs].sort();
  //           const sortedTarget = [...targetSegmentRefs].sort();
  //           return (
  //             Array.isArray(sortedCurrent) &&
  //             sortedCurrent.length === sortedTarget.length &&
  //             sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //           );
  //         });
  //         const match = selectedFare.selectedPricingSolutions.find(
  //           (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
  //         );
  //         if (!match) return TotalPrice.toLocaleString();
  //         if (tripType === "multi-city" && matchedSegment) {
  //           return farePricingsByGroup[direction] || TotalPrice.toLocaleString();
  //         } else {
  //           if (direction === "outbound" && matchedSegment) {
  //             return farePricingOutbound || TotalPrice.toLocaleString();
  //           } else if (direction === "inbound" && matchedSegment) {
  //             return farePricingInbound || TotalPrice.toLocaleString();
  //           }
  //         }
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

  //     const [activeTab, setActiveTab] = React.useState('flight-details');

  //     return (
  //         <div
  //           key={`${direction}-${tripKey}-${index}`}
  //           className={`${baseStyle} ${isSelected ? `ring-2 ring-${colorScheme.primary}-500` : ""}`}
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
  //                 <div className="flex items-center">
  //                   <p className={`text-xs font-semibold ${accentColor} uppercase tracking-wider`}>
  //                     {bookingInfo[0]?.segmentDetails?.Carrier} •{" "}
  //                     {bookingInfo[0]?.segmentDetails?.FlightNumber}
  //                     {bookingInfo[1]?.segmentDetails && ` • ${bookingInfo[1]?.segmentDetails?.FlightNumber}`}
  //                   </p>
  //                   <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${accentBg} text-white`}>{bookingClass}</span>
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
  //                     handlePreviewPricing(direction, { flightDetails: pricing.flightDetails });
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
  //                       handleSelectFlight(direction, { flightDetails: pricing.flightDetails });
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
  //                   className={`px-4 py-2 text-sm font-medium ${activeTab === 'flight-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                   onClick={() => setActiveTab('flight-details')}
  //                 >
  //                   Flight Details
  //                 </button>
  //                 <button
  //                   className={`px-4 py-2 text-sm font-medium ${activeTab === 'baggage-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                   onClick={() => setActiveTab('baggage-details')}
  //                 >
  //                   Baggage Details
  //                 </button>
  //                 <button
  //                   className={`px-4 py-2 text-sm font-medium ${activeTab === 'passenger-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                   onClick={() => setActiveTab('passenger-details')}
  //                 >
  //                   Passenger Details
  //                 </button>
  //                 <button
  //                   className={`px-4 py-2 text-sm font-medium ${activeTab === 'cancellation-details' ? `border-b-2 border-${colorScheme.primary}-500 text-${colorScheme.primary}-700` : 'text-gray-500'}`}
  //                   onClick={() => setActiveTab('cancellation-details')}
  //                 >
  //                   Cancellation & Change
  //                 </button>
  //               </div>

  //               {activeTab === 'flight-details' && (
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
  //                             <div>
  //                               <p className="font-medium text-gray-800 text-xs flex items-center">
  //                                 <svg
  //                                   xmlns="http://www.w3.org/2000/svg"
  //                                   className={`h-3.5 w-3.5 mr-1 ${accentColor}`}
  //                                   fill="none"
  //                                   viewBox="0 0 24 24"
  //                                   stroke="currentColor"
  //                                 >
  //                                   <path
  //                                     strokeLinecap="round"
  //                                     strokeLinejoin="round"
  //                                     strokeWidth={2}
  //                                     d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
  //                                   />
  //                                 </svg>
  //                                 {leg.segmentDetails.Origin} (Terminal {leg?.segmentDetails?.['air:FlightDetailsRef']?.FlightDetail?.OriginTerminal || 'N/A'}) → {leg.segmentDetails.Destination} (Terminal {leg?.segmentDetails?.['air:FlightDetailsRef']?.FlightDetail?.DestinationTerminal || 'N/A'})
  //                               </p>
  //                               <p className={`text-[11px] ${accentColor} flex items-center mt-0.5`}>
  //                                 <svg
  //                                   xmlns="http://www.w3.org/2000/svg"
  //                                   className="h-2.5 w-2.5 mr-0.5"
  //                                   fill="none"
  //                                   viewBox="0 0 24 24"
  //                                   stroke="currentColor"
  //                                 >
  //                                   <path
  //                                     strokeLinecap="round"
  //                                     strokeLinejoin="round"
  //                                     strokeWidth={2}
  //                                     d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                                   />
  //                                 </svg>
  //                                 {leg.segmentDetails.Carrier} {leg.segmentDetails.FlightNumber} • {leg.segmentDetails.Equipment || "N/A"}
  //                               </p>
  //                             </div>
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

  //               {activeTab === 'baggage-details' && (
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
  //                   {/* {pricing?.['air:AirPricingInfo'].map((info, infoIndex) => (
  //                     <div key={info.Key} className="mb-4">
  //                       <p className="text-sm font-semibold text-gray-800 mb-2">
  //                         {info?.['air:PassengerType'].Code === 'ADT' ? 'Adult' : info?.['air:PassengerType'].Code  === 'CNN' ? 'Child' : 'Infant'}
  //                       </p>
  //                       {info?.['air:FlightOptionsList']?.['air:FlightOption'][0]?.['air:Option'][0]?.['air:BookingInfo'].map((booking, bookingIndex) => (
  //                         <div key={booking.SegmentRef} className={`bg-white p-3 rounded-md border ${accentBorder} mb-2`}>
  //                           <p className="text-xs font-medium text-gray-800">
  //                             Flight: {booking.segmentDetails.Origin} → {booking.segmentDetails.Destination}
  //                           </p>
  //                           <p className={`text-[11px] ${accentColor} mt-1`}>
  //                             Carry-on: {booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Value 
  //                               ? `1 piece up to ${booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Value} ${booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Unit}` 
  //                               : "1 piece up to 7kg included"}
  //                           </p>
  //                           <p className={`text-[11px] ${accentColor} mt-1`}>
  //                             Checked Baggage: {booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Value 
  //                               ? `1 piece up to ${booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Value} ${booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Unit}` 
  //                               : "1 piece up to 23kg included"}
  //                           </p>
  //                           <p className={`text-[11px] ${accentColor} mt-1`}>
  //                             Additional Baggage Fees: {pricing.baggageInfo?.additionalFees || "Additional fees may apply for extra baggage. Contact airline for details."}
  //                           </p>
  //                         </div>
  //                       ))}
  //                     </div>
  //                   ))} */}
  //                   {pricing?.['air:AirPricingInfo'].map((info, infoIndex) => (
  //                     <div key={info.Key} className="mb-4">
  //                       <p className="text-sm font-semibold text-gray-800 mb-2">
  //                         {info?.['air:PassengerType'].Code === 'ADT'
  //                           ? 'Adult'
  //                           : info?.['air:PassengerType'].Code === 'CNN'
  //                           ? 'Child'
  //                           : 'Infant'}
  //                       </p>

  //                       {(Array.isArray(info?.['air:FlightOptionsList']?.['air:FlightOption']) 
  //                         ? info['air:FlightOptionsList']['air:FlightOption'] 
  //                         : [info['air:FlightOptionsList']?.['air:FlightOption']]
  //                       ).flatMap((flightOption) =>
  //                         (Array.isArray(flightOption?.['air:Option']) 
  //                           ? flightOption['air:Option'] 
  //                           : [flightOption?.['air:Option']]
  //                         ).flatMap((option) => 
  //                           (Array.isArray(option?.['air:BookingInfo']) 
  //                             ? option['air:BookingInfo'] 
  //                             : [option?.['air:BookingInfo']]
  //                           ).map((booking, bookingIndex) => (
  //                             <div
  //                               key={booking.SegmentRef}
  //                               className={`bg-white p-3 rounded-md border ${accentBorder} mb-2`}
  //                             >
  //                               <p className="text-xs font-medium text-gray-800">
  //                                 Flight: {booking.segmentDetails?.Origin} → {booking.segmentDetails?.Destination}
  //                               </p>
  //                               <p className={`text-[11px] ${accentColor} mt-1`}>
  //                                 Carry-on: {booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Value 
  //                                   ? `1 piece up to ${booking.fareInfoDetails['air:BaggageAllowance']['air:MaxWeight'].Value} ${booking.fareInfoDetails['air:BaggageAllowance']['air:MaxWeight'].Unit}` 
  //                                   : "1 piece up to 7kg included"}
  //                               </p>
  //                               <p className={`text-[11px] ${accentColor} mt-1`}>
  //                                 Checked Baggage: {booking.fareInfoDetails?.['air:BaggageAllowance']?.['air:MaxWeight']?.Value 
  //                                   ? `1 piece up to ${booking.fareInfoDetails['air:BaggageAllowance']['air:MaxWeight'].Value} ${booking.fareInfoDetails['air:BaggageAllowance']['air:MaxWeight'].Unit}` 
  //                                   : "1 piece up to 23kg included"}
  //                               </p>
  //                               <p className={`text-[11px] ${accentColor} mt-1`}>
  //                                 Additional Baggage Fees: {pricing.baggageInfo?.additionalFees || "Additional fees may apply for extra baggage. Contact airline for details."}
  //                               </p>
  //                             </div>
  //                           ))
  //                         )
  //                       )}
  //                     </div>
  //                   ))}
  //                 </div>
  //               )}

  //               {activeTab === 'passenger-details' && (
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
                    
  //                   {pricing?.['air:AirPricingInfo'].map((info, infoIndex) => (
  //                     <div key={info.Key} className="mb-4">
  //                       <p className="text-sm font-semibold text-gray-800 mb-2">
  //                         {info?.['air:PassengerType'].Code === 'ADT'
  //                           ? 'Adult'
  //                           : info?.['air:PassengerType'].Code === 'CNN'
  //                           ? 'Child'
  //                           : 'Infant'}
  //                       </p>                      
  //                       <div className="space-y-3">
  //                         <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                           <p className="text-xs font-medium text-gray-800">Adults</p>
  //                           <p className={`text-[11px] ${accentColor} mt-1`}>
  //                             {searchParams.adults || 1} adult(s)
  //                           </p>
  //                         </div>
  //                         <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                           <p className="text-xs font-medium text-gray-800">Children</p>
  //                           <p className={`text-[11px] ${accentColor} mt-1`}>
  //                             {searchParams.children || 0} child(ren)
  //                           </p>
  //                         </div>
  //                         <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                           <p className="text-xs font-medium text-gray-800">Infants</p>
  //                           <p className={`text-[11px] ${accentColor} mt-1`}>
  //                             {searchParams.infants || 0} infant(s)
  //                           </p>
  //                         </div>
  //                       </div>
  //                       </div>
  //                     ))}
  //                 </div>
  //               )}

  //               {activeTab === 'cancellation-details' && (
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
  //                   <div className="space-y-3">
  //                     <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                       <p className="text-xs font-medium text-gray-800">Cancellation Policy</p>
  //                       <p className={`text-[11px] ${accentColor} mt-1`}>
  //                         {pricing?.['air:AirPricingInfo'][0]?.['air:CancelPenalty']?.['air:Amount'] 
  //                           ? `Cancellation fee: ${pricing?.['air:AirPricingInfo'][0]?.['air:CancelPenalty']?.['air:Amount']}` 
  //                           : "Cancellation fees may apply. Contact airline for details."}
  //                       </p>
  //                     </div>
  //                     <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                       <p className="text-xs font-medium text-gray-800">Change Policy</p>
  //                       <p className={`text-[11px] ${accentColor} mt-1`}>
  //                         {pricing?.['air:AirPricingInfo'][0]?.['air:ChangePenalty']?.['air:Amount'] 
  //                           ? `Change fee: ${pricing?.['air:AirPricingInfo'][0]?.['air:ChangePenalty']?.['air:Amount']}` 
  //                           : "Changes may incur fees. Contact airline for details."}
  //                       </p>
  //                     </div>
  //                     <div className={`bg-white p-3 rounded-md border ${accentBorder}`}>
  //                       <p className="text-xs font-medium text-gray-800">Refund Eligibility</p>
  //                       <p className={`text-[11px] ${accentColor} mt-1`}>
  //                         {pricing?.['air:AirPricingInfo'][0]?.Refundable 
  //                           ? "Refundable subject to fare rules" 
  //                           : "Refunds subject to fare rules. Contact airline for details."}
  //                       </p>
  //                     </div>
  //                   </div>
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
  // };

  const FlightCardListsd = ({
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
  onFareSelection,
  originAirport,
  destinationAirport,
  traceId
}) => {

  const navigate = useNavigate()
  const [outboundPage, setOutboundPage] = useState(1)
  const [inboundPage, setInboundPage] = useState(1)
  const [multiCityPages, setMultiCityPages] = useState({})
  const [bookingClass, setBookingClass] = useState("Economy")
  const itemsPerPage = 5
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
  const [isLoading, setIsLoading] = useState(true)
  const [pricingSolutions, setPricingSolutions] = useState({})

  useEffect(() => {
    if (searchParams?.bookingClass) {
      setBookingClass(searchParams.bookingClass)
    }
  }, [searchParams?.bookingClass])

  useEffect(() => {
    if (tripType === "multi-city" && multiCitySegments > 0) {
      const initialPages = {}
      for (let i = 0; i < multiCitySegments; i++) {
        initialPages[`group${i}`] = 1
      }
      setMultiCityPages(initialPages)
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

  useEffect(() => {
    const fetchPaginatedPricing = async () => {
      try {
        setIsLoading(true)
        const paginatedFlights = getPaginatedFlights()
        const outboundFlights = paginatedFlights.outbound?.flights || []
        const inboundFlights = tripType === "round-trip" ? paginatedFlights.inbound?.flights || [] : []
        const multiCityFlights = tripType === "multi-city" ? Object.keys(paginatedFlights).map(key => paginatedFlights[key].flights).flat() : []

        const fetchPricingForFlights = async (flights, direction) => {
          if (flights.length > 0) {

            for(const flight of flights){
              const data = {
                flights: flight?.segmentDetails,            
                cabinClass: searchParams.bookingClass,
                adults: searchParams.adults,
                children: searchParams.children,
                infants: searchParams.infants,
                traceId: traceId,
              }
              const response = await flightsPricing(data)
              console.log(response)
              setPricingSolutions(prev => ({
                ...prev,
                [direction]: response.data?.pricing?.[0] || null,
              }))
            }
          
          }
        }
        await Promise.all([
          fetchPricingForFlights(outboundFlights, "outbound"),
          tripType === "round-trip" && fetchPricingForFlights(inboundFlights, "inbound"),
          tripType === "multi-city" && multiCityFlights.length > 0 && fetchPricingForFlights(multiCityFlights, activeTab),
        ])
      } catch (error) {
        if (error.response?.status === 413) {
          toast.error("The request contains too much data. Please reduce the number of flights or contact support.")
        } else {
          toast.error("Failed to load paginated pricing information")
        }
      } finally {
        setIsLoading(false)
      }
    }

    if (flightsData && searchParams) {
      fetchPaginatedPricing()
    }
  }, [flightsData, searchParams, tripType, outboundPage, inboundPage, multiCityPages, activeTab])

  const fetchIndividualFlightPricing = async (flight, direction) => {

    try {
      const data = {
        flights: flight,
        cabinClass: searchParams.bookingClass,
        adults: searchParams.adults,
        children: searchParams.children,
        infants: searchParams.infants,
        traceId: traceId,
      }

      console.log(data)
      const response = await flightsPricing(data)

      console.log("Response",response)
      setPricingSolutions(prev => ({
        ...prev,
        [direction]: response.data?.pricing?.[0] || null,
      }))
      return response.data?.pricing?.[0]
    } catch (error) {
      toast.error("Failed to load pricing for this flight")
      return null
    }
  }

  const paginateFlights = (flights, page) => {
    if (!flights || !Array.isArray(flights)) return []
    const startIndex = (page - 1) * itemsPerPage
    return flights.slice(startIndex, startIndex + itemsPerPage)
  }

  const getFlattenedFlights = (data) => {
    if (!data) return [];
    return [
      ...(data.nonstop || []),
      ...(data.oneStop || []),
      ...(data.twoStops || []),
    ];
  }

  const getFlightsByTripType = () => {
    if (tripType === "multi-city") {
      const activeTabFlights = getFlattenedFlights(flightsData[activeTab]) || [];
      return {
        flights: activeTabFlights,
        page: multiCityPages[activeTab] || 1,
        setPage: (page) => setMultiCityPages((prev) => ({ ...prev, [activeTab]: page })),
        totalPages: Math.ceil((activeTabFlights.length || 0) / itemsPerPage),
      };
    } else {
      return {
        outbound: {
          flights: getFlattenedFlights(flightsData?.outbound),
          page: outboundPage,
          setPage: setOutboundPage,
          totalPages: Math.ceil((getFlattenedFlights(flightsData?.outbound).length || 0) / itemsPerPage),
        },
        inbound: {
          flights: tripType === "round-trip" ? getFlattenedFlights(flightsData?.inbound) : [],
          page: inboundPage,
          setPage: setInboundPage,
          totalPages: Math.ceil((getFlattenedFlights(flightsData?.inbound).length || 0) / itemsPerPage),
        },
      };
    }
  }

  const getPaginatedFlights = () => {
    if (tripType === "multi-city") {
      const activeTabFlights = getFlattenedFlights(flightsData[activeTab]);
      return {
        [activeTab]: {
          flights: paginateFlights(activeTabFlights, multiCityPages[activeTab] || 1),
          totalPages: Math.ceil((activeTabFlights.length || 0) / itemsPerPage),
        }
      }
    } else {
      return {
        outbound: {
          flights: paginateFlights(getFlightsByTripType().outbound.flights, getFlightsByTripType().outbound.page),
          totalPages: getFlightsByTripType().outbound.totalPages,
        },
        inbound: {
          flights: paginateFlights(getFlightsByTripType().inbound.flights, getFlightsByTripType().inbound.page),
          totalPages: getFlightsByTripType().inbound.totalPages,
        },
      }
    }
  }

  const paginatedFlights = getPaginatedFlights()

  const handleSelectFlight = async (direction, flight) => {
    if (tripType === "multi-city") {
      const isCurrentlySelected = selectedFlight && selectedFlight[direction] && selectedFlight[direction].flightDetails.segmentRefs[0] === flight?.flightDetails.segmentRefs[0]

      if (isCurrentlySelected) {
        onSelect({
          type: direction,
          flight: null,
        })
        toast.success("Flight deselected!")
      } else {
        // Fetch pricing for individual flight
        const pricing = await fetchIndividualFlightPricing(flight, direction)
        if (pricing) {
          onSelect({
            type: direction,
            flight: flight,
          })
          toast.success("Flight selected successfully!")
        }
      }
    } else {

      console.log(flight?.flightDetails?.segmentDetails)

      // Fetch pricing for individual flight
      const pricing = await fetchIndividualFlightPricing(flight?.flightDetails?.segmentDetails, direction)
      if (pricing) {
        onSelect({
          type: direction,
          flight: flight,
        })
        toast.success("Flight selected successfully!")
      }
    }
  }

  const handlePreviewPricing = async (direction, flight, uniqueKey) => {   
    const pricing = await fetchIndividualFlightPricing(flight, direction)
    if (pricing) {
      onPreviewPricing({
        type: direction,
        flight: flight,
        uniqueKey: uniqueKey,
      })
      toast.success("Flight pricing loaded successfully!")
    }
  }

  const handleSelectFare = (selection) => {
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

  const gotoanotherpage = () => {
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
      destinationAirport: destinationAirport
    }

    console.log(data)
    navigate("/travelerDetails", { state: { data } })
  }

  const handleCloseFareSidebar = () => {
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
    return `https://content.airhex.com/content/logos/airlines_${carrier}_150_50_r.png`
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading flight pricing...</p>
        </div>
      </div>
    )
  }

  if (
    (!flightsData.outbound || flightsData.outbound.length === 0) &&
    (!flightsData.group0 || flightsData.group0.length === 0)
  ) {
    return <p className="text-center text-gray-600 py-8">No flight data available</p>
  }

  const handleBookNow = () => {
    if (onProceed && !proceedCalled) {
      onProceed()
      setProceedCalled(true)
    }
    setSidebarOpen(true)
  }

  const getColorScheme = (bookingClass) => {
    switch (bookingClass) {
      case "Economy":
        return {
          primary: "blue",
          accentColor: "text-blue-600",
          accentBg: "bg-blue-600",
          accentBorder: "border-blue-200",
          accentHover: "hover:bg-blue-100",
          accentGradient: "from-blue-500 to-blue-600",
          baseStyle:
            "bg-gradient-to-br from-white to-blue-50 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-blue-100 hover:shadow-lg",
          headerStyle: "bg-gradient-to-r from-blue-100 to-blue-50 border-b border-blue-100",
        }
      case "First":
        return {
          primary: "orange",
          accentColor: "text-orange-700",
          accentBg: "bg-orange-700",
          accentBorder: "border-orange-300",
          accentHover: "hover:bg-orange-200",
          accentGradient: "from-orange-600 to-orange-700",
          baseStyle:
            "bg-gradient-to-br from-white to-orange-100 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-orange-200 hover:shadow-lg",
          headerStyle: "bg-gradient-to-r from-orange-200 to-orange-100 border-b border-orange-200",
        }
      default: // Premium/Business
        return {
          primary: "orange",
          accentColor: "text-orange-500",
          accentBg: "bg-orange-500",
          accentBorder: "border-orange-200",
          accentHover: "hover:bg-orange-100",
          accentGradient: "from-orange-500 to-amber-500",
          baseStyle:
            "bg-gradient-to-br from-white to-orange-50 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-orange-100 hover:shadow-lg",
          headerStyle: "bg-gradient-to-r from-orange-100 to-amber-100 border-b border-orange-100",
        }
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
  
  const renderPagination = (direction, currentPage, totalPages, setPage) => {
    if (totalPages <= 1) return null

    const getVisiblePages = () => {
      const visibleCount = Math.min(5, totalPages)
      let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2))
      const endPage = Math.min(totalPages, startPage + visibleCount - 1)

      if (endPage - startPage + 1 < visibleCount) {
        startPage = Math.max(1, endPage - visibleCount + 1)
      }

      return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
    }

    const visiblePages = getVisiblePages()
    const colorScheme = getColorScheme(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    return (
      <div className="mt-4 flex justify-center items-center space-x-2" data-aos="fade-up">
        {currentPage > 3 && (
          <button
            onClick={() => setPage(1)}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}

        <button
          onClick={() => setPage(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {visiblePages[0] > 1 && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <div className="flex items-center space-x-2 overflow-hidden transition-all duration-300 relative">
          {visiblePages.map((page) => (
            <button
              key={page}
              onClick={() => setPage(page)}
              className={`h-10 w-10 rounded-md flex items-center justify-center transition-all duration-300 transform ${
                currentPage === page
                  ? `bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md scale-105`
                  : `${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} ${accentHover} ${accentBorder}`
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        {visiblePages[visiblePages.length - 1] < totalPages && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <button
          onClick={() => setPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {currentPage < totalPages - 2 && (
          <button
            onClick={() => setPage(totalPages)}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    )
  }

  const renderMultiCityPagination = (segmentKey) => {
    const currentPage = multiCityPages[segmentKey] || 1
    const activeTabFlights = getFlattenedFlights(flightsData[segmentKey]) || [];
    const totalPages = Math.ceil((activeTabFlights.length || 0) / itemsPerPage)

    if (totalPages <= 1) return null

    const getVisiblePages = () => {
      const visibleCount = Math.min(5, totalPages)
      let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2))
      const endPage = Math.min(totalPages, startPage + visibleCount - 1)

      if (endPage - startPage + 1 < visibleCount) {
        startPage = Math.max(1, endPage - visibleCount + 1)
      }

      return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
    }

    const visiblePages = getVisiblePages()
    const colorScheme = getColorScheme(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    return (
      <div className="mt-4 flex justify-center items-center space-x-2" data-aos="fade-up">
        {currentPage > 3 && (
          <button
            onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: 1 }))}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}

        <button
          onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: currentPage - 1 }))}
          disabled={currentPage === 1}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {visiblePages[0] > 1 && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <div className="flex items-center space-x-2 overflow-hidden transition-all duration-300 relative">
          {visiblePages.map((page) => (
            <button
              key={page}
              onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: page }))}
              className={`h-10 w-10 rounded-md flex items-center justify-center transition-all duration-300 transform ${
                currentPage === page
                  ? `bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md scale-105`
                  : `${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} ${accentHover} ${accentBorder}`
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        {visiblePages[visiblePages.length - 1] < totalPages && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <button
          onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: currentPage + 1 }))}
          disabled={currentPage === totalPages}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {currentPage < totalPages - 2 && (
          <button
            onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: totalPages }))}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    )
  }

  const renderFlightCard = (pricing, index, direction) => {
    if (!pricing || !pricing.segmentDetails) {
      return null;
    }
    let tripKey = 0;
    pricing.segmentDetails.forEach((seg) => {
      tripKey = tripKey + seg.Key;
    });
    const flightId = `${direction}-${pricing.segmentDetails[0].Key}-${index}`;
    const isExpanded = expandedFlights[flightId] || false;

    const { baseStyle, headerStyle } = getCardStyle(bookingClass)
    const colorScheme = getColorScheme(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    const departureTime = pricing.segmentDetails[0]?.DepartureTime;
    const arrivalTime = pricing.segmentDetails[pricing.segmentDetails.length - 1]?.ArrivalTime;
    const duration = calculateDuration(departureTime, arrivalTime);

    const isSelected = (() => {
      if (tripType === "multi-city") {
        return (
          selectedFlight &&
          selectedFlight[direction] &&
          selectedFlight[direction].flightDetails === pricing
        );
      } else {
        return (
          selectedFlight &&
          ((direction === "outbound" && selectedFlight.outbound?.flightDetails === pricing) ||
            (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
        );
      }
    })();

    let price = 0;
    let pricingError = null;
    const pricePoint = pricing.pricePoint || [];
    let TotalPrice = stripCurrency(pricePoint.TotalPrice);
    let BasePrice = stripCurrency(pricePoint.ApproximateBasePrice);
    let taxes = stripCurrency(pricePoint.Taxes);

    const getDisplayedFareName = () => {
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return bookingClass;
        }
        const targetSegmentRefs = pricing.segmentRefs;
        const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
          const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
          const sortedCurrent = [...currentSegmentRefs].sort();
          const sortedTarget = [...targetSegmentRefs].sort();
          return (
            Array.isArray(sortedCurrent) &&
            sortedCurrent.length === sortedTarget.length &&
            sortedCurrent.every((ref, index) => ref === sortedTarget[index])
          );
        });
        const match = selectedFare.selectedPricingSolutions.find(
          (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
        );
        if (!match) return bookingClass;
        if (tripType === "multi-city" && matchedSegment) {
          return fareNamesByGroup[direction] || bookingClass;
        } else {
          if (direction === "outbound" && matchedSegment) {
            return fareNameOutbound || bookingClass;
          } else if (direction === "inbound" && matchedSegment) {
            return fareNameInbound || bookingClass;
          }
        }
        return bookingClass;
    };

    const getDisplayedFarePricing = () => {
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return TotalPrice.toLocaleString();
        }
        const targetSegmentRefs = pricing.segmentRefs;
        const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
          const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
          const sortedCurrent = [...currentSegmentRefs].sort();
          const sortedTarget = [...targetSegmentRefs].sort();
          return (
            Array.isArray(sortedCurrent) &&
            sortedCurrent.length === sortedTarget.length &&
            sortedCurrent.every((ref, index) => ref === sortedTarget[index])
          );
        });
        const match = selectedFare.selectedPricingSolutions.find(
          (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0]
        );
        if (!match) return TotalPrice.toLocaleString();
        if (tripType === "multi-city" && matchedSegment) {
          return farePricingsByGroup[direction] || TotalPrice.toLocaleString();
        } else {
          if (direction === "outbound" && matchedSegment) {
            return farePricingOutbound || TotalPrice.toLocaleString();
          } else if (direction === "inbound" && matchedSegment) {
            return farePricingInbound || TotalPrice.toLocaleString();
          }
        }
        return TotalPrice.toLocaleString();
    };

    const handleCardClick = async (e) => {
      if (e.target.closest("button") || e.target.closest(".price-container")) {
        return;
      }
      if (isSelected) {
        handleSelectFlight(direction, null);
      } else {
        handleSelectFlight(direction, { flightDetails: pricing });
      }
    };

    console.log(pricingSolutions)

    return (
        <div
          key={`${direction}-${tripKey}-${index}`}
          className={`${baseStyle} ${isSelected ? `ring-2 ring-${colorScheme.primary}-500` : ""}`}
          data-aos="fade-up"
          onClick={handleCardClick}
        >
          <div className={`flex justify-between items-center p-3 ${headerStyle}`}>
            <div className="flex items-center">
              <div
                className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
              >
                <img
                  src={getAirlineLogo(pricing.segmentDetails?.[0].Carrier) || "/placeholder.svg"}
                  alt={pricing.segmentDetails?.[0].Carrier}
                  className="h-8 w-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center">
                  <p className={`text-xs font-semibold ${accentColor} uppercase tracking-wider`}>
                    {pricing.segmentDetails?.[0].Carrier} •{" "}
                    {pricing.segmentDetails?.[0].FlightNumber}
                    {pricing.segmentDetails?.[1] && ` • ${pricing.segmentDetails?.[1].FlightNumber}`}
                  </p>
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${accentBg} text-white`}>{bookingClass}</span>
                </div>
                <div className={`flex items-center text-xs ${accentColor} mt-0.5`}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3 mr-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  </svg>
                  {pricing.segmentDetails.length > 1
                    ? `Stops in ${pricing.segmentDetails
                        .slice(0, -1)
                        .map((leg) => leg.Destination)
                        .join(", ")}`
                    : "Nonstop"}
                </div>
              </div>
            </div>
            <div className="text-right price-container">
              {TotalPrice ? (
                <div>
                  <p
                    className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")}`}
                  >
                    ₹{getDisplayedFarePricing()}
                  </p>
                  <p className={`flex items-center justify-end text-xs ${accentColor}`}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Total
                  </p>
                </div>
              ) : (
                <div className="flex items-center">
                  <svg className={`animate-spin h-3 w-3 ${accentColor} mr-1`} viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span className={`text-xs ${accentColor}`}>Loading...</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-3">
            <div className="flex items-center justify-between">
              <div className="text-center">
                <div className="flex items-center justify-center mb-0.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-4 w-4 ${accentColor} mr-1`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <p className="text-base font-bold text-gray-800">{pricing.segmentDetails?.[0].Origin}</p>
                </div>
                <div className="flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-3 w-3 ${accentColor} mr-1`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-xs text-gray-600">
                    {new Date(pricing.segmentDetails?.[0].DepartureTime).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              <div className="mx-2 flex-1 relative">
                <div className="absolute inset-0 flex items-center">
                  <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
                </div>
                <div className="relative flex justify-center">
                  <div
                    className={`${
                      colorScheme.primary === "blue" ? "bg-blue-50" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100" : "bg-orange-50"
                    } p-0.5`}
                  >
                    <span
                      className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 mr-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      {duration}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center mb-0.5">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-4 w-4 ${accentColor} mr-1`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <p className="text-base font-bold text-gray-800">
                    {pricing.segmentDetails[pricing.segmentDetails.length - 1].Destination}
                  </p>
                </div>
                <div className="flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-3 w-3 ${accentColor} mr-1`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-xs text-gray-600">
                    {new Date(pricing.segmentDetails[pricing.segmentDetails.length - 1].ArrivalTime).toLocaleTimeString(
                      "en-US",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-2 text-center">
              <p className={`text-xs ${accentColor} flex items-center justify-center`}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3 w-3 mr-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {formatDate(pricing.segmentDetails?.[0].DepartureTime)}
              </p>
            </div>
          </div>

          <div className="px-3 pb-3">
            <div className="flex justify-between items-center">
              <span
                className={`text-xs font-semibold py-1 px-2 rounded-full bg-gradient-to-r ${accentGradient} text-white flex items-center shadow-xs`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3 w-3 mr-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
                {getDisplayedFareName()}
              </span>

              <div className="flex space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreviewPricing(direction, { flightDetails: pricing }, pricing.segmentDetails[0].Key);
                  }}
                  className={`text-xs ${
                    colorScheme.primary === "blue"
                      ? "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100"
                      : colorScheme.primary === "orange" && bookingClass === "First"
                      ? "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200"
                      : "bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100"
                  } font-medium px-2 py-1 rounded-md hover:shadow-xs transition flex items-center border`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3 mr-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Pricing
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isSelected) {
                      handleSelectFlight(direction, null);
                    } else {
                      handleSelectFlight(direction, { flightDetails: pricing });
                    }
                  }}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md hover:shadow-sm transition flex items-center ${
                    isSelected ? "bg-green-500 text-white" : `bg-gradient-to-r ${accentGradient} text-white`
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3 mr-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={isSelected ? "M5 13l4 4L19 7" : "M12 19l9 2-9-18-9 18 9-2zm0 0v-8"}
                    />
                  </svg>
                  {isSelected ? "Selected" : "Select"}
                </button>
              </div>
            </div>
          </div>

          {isSelected && (
            <div
              className={`${
                colorScheme.primary === "blue"
                  ? "bg-blue-50 border-blue-100"
                  : colorScheme.primary === "orange" && bookingClass === "First"
                  ? "bg-orange-100 border-orange-200"
                  : "bg-orange-50 border-orange-100"
              } border-t p-3 transition-all duration-300`}
            >
              <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Flight Details
              </h3>

              {pricing.segmentDetails.map((leg, legIndex) => (
                <div key={leg.Key} className="mb-3 last:mb-0">
                  <div className="flex items-start">
                    <div
                      className={`h-5 w-5 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center mr-2 mt-0.5`}
                    >
                      <span className="text-[10px] font-medium text-white">{legIndex + 1}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-800 text-xs flex items-center">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-3.5 w-3.5 mr-1 ${accentColor}`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                              />
                            </svg>
                            {leg.Origin} → {leg.Destination}
                          </p>
                          <p className={`text-[11px] ${accentColor} flex items-center mt-0.5`}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-2.5 w-2.5 mr-0.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {leg.Carrier} {leg.FlightNumber} • {leg.Equipment || "N/A"}
                          </p>
                        </div>
                        <span
                          className={`text-[11px] ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-1.5 py-0.5 rounded flex items-center font-medium`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-2.5 w-2.5 mr-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {calculateDuration(leg.DepartureTime, leg.ArrivalTime)}
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
                          <p className={`text-[11px] ${accentColor} flex items-center`}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-2.5 w-2.5 mr-0.5 transform rotate-45"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 10l7-7m0 0l7 7m-7-7v18"
                              />
                            </svg>
                            Departure
                          </p>
                          <p className="text-xs font-medium text-gray-800 mt-0.5">
                            {new Date(leg.DepartureTime).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                        <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
                          <p className={`text-[11px] ${accentColor} flex items-center`}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-2.5 w-2.5 mr-0.5 transform -rotate-45"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 14l-7 7m0 0l-7-7m7 7V3"
                              />
                            </svg>
                            Arrival
                          </p>
                          <p className="text-xs font-medium text-gray-800 mt-0.5">
                            {new Date(leg.ArrivalTime).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {pricingSolution?.['air:AirPricingInfo']?.map((pricingInfo, idx) => {
                const passengerType = pricingInfo['air:PassengerType'].Code;
                const age = pricingInfo['air:PassengerType'].Age;
                const baggageAllowance = pricingInfo['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
                const carryOnAllowance = pricingInfo['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'];
                const optionalServices = pricingInfo['air:FareInfo']?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService'] || [];
                const changePenalty = pricingInfo['air:ChangePenalty']?.['air:Amount'] || 'N/A';
                const cancelPenalty = pricingInfo['air:CancelPenalty']?.['air:Amount'] || 'N/A';
                const fareInfo = pricingInfo['air:FareInfo'];

                return (
                  <div key={idx} className="mt-4 border-t pt-2">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">
                      Passenger {idx + 1} - {passengerType} (Age: {age})
                    </h4>
                    <div className="mb-2">
                      <p className={`text-xs ${accentColor} font-medium`}>Carry-on Baggage:</p>
                      <p className="text-xs">
                        {carryOnAllowance?.['air:TextInfo']?.['air:Text'] || 'N/A'}
                      </p>
                      {carryOnAllowance?.['air:CarryOnDetails']?.map((detail, dIdx) => (
                        <p key={dIdx} className="text-xs ml-2">
                          - {detail.ApplicableCarryOnBags} bag(s): {detail['air:BaggageRestriction']?.['air:TextInfo']?.['air:Text'] || 'No restrictions'}
                        </p>
                      ))}
                    </div>
                    <div className="mb-2">
                      <p className={`text-xs ${accentColor} font-medium`}>Check-in Baggage:</p>
                      <p className="text-xs">
                        {baggageAllowance?.['air:TextInfo']?.['air:Text']?.join(', ') || 'N/A'}
                      </p>
                      {baggageAllowance?.['air:BagDetails']?.map((detail, dIdx) => (
                        <p key={dIdx} className="text-xs ml-2">
                          - {detail.ApplicableBags}: {detail['air:BaggageRestriction']?.['air:TextInfo']?.['air:Text'] || 'No restrictions'}
                        </p>
                      ))}
                    </div>
                    <div className="mb-2">
                      <p className={`text-xs ${accentColor} font-medium`}>Optional Services:</p>
                      <ul className="text-xs list-disc list-inside">
                        {optionalServices.map((service, sIdx) => (
                          <li key={sIdx}>
                            {service.Tag}: {service['common_v52_0:ServiceInfo']?.['common_v52_0:Description']} (Chargeable: {service.Chargeable})
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mb-2">
                      <p className={`text-xs ${accentColor} font-medium`}>Baggage Info:</p>
                      <p className="text-xs">
                        {baggageAllowance?.['air:URLInfo']?.['air:URL'] || 'No URL provided'}
                      </p>
                    </div>
                    <div className="mb-2">
                      <p className={`text-xs ${accentColor} font-medium`}>Carry-on Info:</p>
                      <p className="text-xs">
                        {carryOnAllowance?.['air:TextInfo']?.['air:Text'] || 'N/A'}
                      </p>
                    </div>
                    <div className="mb-2">
                      <p className={`text-xs ${accentColor} font-medium`}>Penalties:</p>
                      <p className="text-xs">Change Penalty: ₹{changePenalty}</p>
                      <p className="text-xs">Cancel Penalty: ₹{cancelPenalty}</p>
                    </div>
                    <div className="mb-2">
                      <p className={`text-xs ${accentColor} font-medium`}>Fare Info:</p>
                      <p className="text-xs">Fare Basis: {fareInfo.FareBasis}</p>
                      <p className="text-xs">Amount: ₹{fareInfo.Amount}</p>
                      <p className="text-xs">Tax Amount: ₹{fareInfo.TaxAmount}</p>
                      <p className="text-xs">Origin: {fareInfo.Origin}</p>
                      <p className="text-xs">Destination: {fareInfo.Destination}</p>
                      <p className="text-xs">Departure Date: {fareInfo.DepartureDate}</p>
                      {fareInfo['common_v52_0:Endorsement']?.map((endorsement, eIdx) => (
                        <p key={eIdx} className="text-xs ml-2">- {endorsement.Value}</p>
                      ))}
                    </div>
                  </div>
                );
              })}

              {TotalPrice && (
                <div className={`mt-3 pt-3 border-t ${accentBorder}`}>
                  <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Price Breakdown
                  </h3>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className={`${accentColor}`}>Base Fare</span>
                      <span className="font-medium">₹{BasePrice}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className={`${accentColor}`}>Taxes & Fees</span>
                      <span className="font-medium">₹{taxes}</span>
                    </div>
                    <div className={`flex justify-between text-xs font-semibold pt-2 mt-1 border-t ${accentBorder}`}>
                      <span className="text-gray-800">Total</span>
                      <span className={accentColor.replace("text-", "text-")}>₹{TotalPrice}</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookNow();
                    }}
                    className={`mt-3 w-full bg-gradient-to-r ${accentGradient} text-white py-2 rounded-md font-medium hover:shadow-sm transition flex items-center justify-center text-sm ${accentHover}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3.5 w-3.5 mr-1.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                      />
                    </svg>
                    Book Now
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
    );
  };

  // const renderMultiCityTabs = () => {
  //   if (tripType !== "multi-city") return null

  //   const segmentKeys = Object.keys(flightsData)
  //     .filter((key) => key.startsWith("group"))
  //     .sort()

  //   return (
  //     <div className="mb-6 border-b border-gray-200">
  //       <div className="flex overflow-x-auto scrollbar-hide">
  //         {segmentKeys.map((segmentKey) => {
  //           const segmentIndex = segmentKey.replace("group", "")
  //           const segmentName =
  //             multiCityData && multiCityData[segmentIndex]
  //               ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
  //               : `Segment ${Number.parseInt(segmentIndex) + 1}`

  //           const isSelected = activeTab === segmentKey
  //           const isComplete = selectedFlight && selectedFlight[segmentKey]

  //           return (
  //             <button
  //               key={segmentKey}
  //               onClick={() => setActiveTab(segmentKey)}
  //               className={`px-4 py-3 whitespace-nowrap font-medium text-sm transition-all duration-300 relative ${
  //                 isSelected ? "text-orange-600 border-b-2 border-orange-500" : "text-gray-600 hover:text-orange-500"
  //               }`}
  //             >
  //               {segmentName}
  //               {isComplete && <span className="absolute top-2 right-1 h-2 w-2 bg-green-500 rounded-full"></span>}
  //             </button>
  //           )
  //         })}
  //       </div>
  //     </div>
  //   )
  // }

  const renderSelectedFlightsSummary = () => {
    const hasSelectedFlights = (() => {
      if (tripType === "multi-city") {
        return (
          selectedFlight && Object.keys(selectedFlight).some((key) => key.startsWith("group") && selectedFlight[key])
        )
      } else {
        return selectedFlight && (selectedFlight.outbound || selectedFlight.inbound)
      }
    })()

    if (!hasSelectedFlights) return null

    const colorScheme = getColorScheme(bookingClass)
    const { baseStyle, headerStyle } = getCardStyle(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    const getTotalPrice = () => {
      let totalPrice = 0

      if (tripType === "multi-city") {
        Object.keys(selectedFlight).forEach((key) => {
          if (key.startsWith("group") && selectedFlight[key]?.flightDetails.pricePoint) {
            totalPrice += stripCurrency(selectedFlight[key].flightDetails.pricePoint.TotalPrice || "0")         
          }
        })
      } else {
        if (selectedFlight?.outbound?.flightDetails.pricePoint) {
          totalPrice += stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice || "0")         
        }
        if (selectedFlight?.inbound?.flightDetails.pricePoint) {         
          totalPrice += stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice || "0")          
        }
      }
      return totalPrice
    }

    const getMultiCityTotalPrice = () => {
      let totalPrice = 0
      Object.keys(selectedFlight).forEach((key) => {
        if (key.startsWith("group") && selectedFlight[key]?.flightDetails?.pricingInfoDetails) {
          selectedFlight[key].flightDetails.pricingInfoDetails.forEach((pricing) => {
            totalPrice += stripCurrency(pricing.TotalPrice || "0")
          })
        }
      })
      return totalPrice.toFixed(2)
    }
     
    const getDisplayedFareName = () => {
      if (!selectedFare || !selectedFare.selectedPricingSolutions) {
        return bookingClass
      }
      
      if(selectedFlight.outbound){
        const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
        )
        if (!match) {
        return bookingClass
        }
        return fareNameOutbound || bookingClass
      }else if(selectedFlight.inbound){
        const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.inbound.flightDetails.uniqueKey,
        )
        if (!match) {
        return bookingClass
        }
        return fareNameInbound || bookingClass
      }

      return bookingClass
    }

    const getDisplayedFarePricing = (direction) => {
     
      if(direction === "outbound"){
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
        }
          
        const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
        )
        if (!match) {
        return stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
        }
        return farePricingOutbound || stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
      }
      if(direction === "inbound"){
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
        }
          
        const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.inbound.flightDetails.uniqueKey,
        )
        if (!match) {
        return stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
        }
        return farePricingInbound || stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
      }
      if (tripType === "multi-city") {
        return farePricingsByGroup[direction] 
      } else {
        if (direction === "outbound") {
          return farePricingOutbound || stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
        } else if (direction === "inbound") {
          return farePricingInbound || stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
        }
      }
    }

    return (
      <div className={`mt-8 ${baseStyle} ${headerStyle} p-6`} data-aos="fade-up">
        <h2 className={`text-2xl font-bold text-gray-800 mb-6 pb-3 border-b ${accentBorder} flex items-center`}>
          <svg className={`h-6 w-6 ${accentColor} mr-2`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Selected Flights Summary
        </h2>

        <div
          className={`grid grid-cols-1 ${
            tripType === "round-trip" && selectedFlight.outbound && selectedFlight.inbound
              ? "lg:grid-cols-2"
              : "lg:grid-cols-1 gap-6"
          } gap-6`}
        >
          {tripType === "multi-city" &&
            Object.keys(selectedFlight)
              .filter((key) => key.startsWith("group") && selectedFlight[key])
              .map((segmentKey, index) => {
                const segment = selectedFlight[segmentKey]
                if (!segment) return null

                const segmentIndex = segmentKey.replace("group", "")
                const segmentName =
                  multiCityData && multiCityData[segmentIndex]
                    ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
                    : `Segment ${Number.parseInt(segmentIndex) + 1}`
                return (
                  <div key={segmentKey} className={`${baseStyle}`}>
                    <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
                      <div className="flex items-center">
                        <div
                          className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
                        >
                          <img
                            src={getAirlineLogo(segment.flightDetails.segmentDetails[0].Carrier) || "/placeholder.svg"}
                            alt={segment.flightDetails.segmentDetails[0].Carrier}
                            className="h-8 w-full object-contain"
                          />
                        </div>
                        <div>
                          <p
                            className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                          >
                            {segmentName}
                          </p>
                          <p
                            className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                          >
                            {segment.flightDetails.segmentDetails[0].Carrier} •{" "}
                            {segment.flightDetails.segmentDetails[0].FlightNumber}
                          </p>
                          <div
                            className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3 w-3 mr-1"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 5l7 7-7-7M5 5l7 7-7 7" />
                            </svg>
                            {segment.flightDetails.segmentDetails.length === 1
                              ? "Nonstop"
                              : `${segment.flightDetails.segmentDetails.length - 1} stop${
                                  segment.flightDetails.segmentDetails.length > 2 ? "s" : ""
                                }`}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
                        >
                          ₹{getDisplayedFarePricing(segmentKey)}
                        </p>
                        <p
                          className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          Total
                        </p>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-0.5">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-4 w-4 ${accentColor} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <p className="text-base font-bold text-gray-800">
                              {segment.flightDetails.segmentDetails[0].Origin}
                            </p>
                          </div>
                          <div className="flex items-center justify-center">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-3 w-3 ${accentColor} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            <p className="text-xs text-gray-600">
                              {new Date(segment.flightDetails.segmentDetails[0].DepartureTime).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="mx-2 flex-1 relative">
                          <div className="absolute inset-0 flex items-center">
                            <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
                          </div>
                          <div className="relative flex justify-center">
                            <div
                              className={`${
                                colorScheme.primary === "blue"
                                  ? "bg-blue-50"
                                  : colorScheme.primary === "orange" && bookingClass === "First"
                                  ? "bg-orange-100"
                                  : "bg-orange-50"
                              } p-0.5`}
                            >
                              <span
                                className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3 w-3 mr-0.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                {calculateDuration(
                                  segment.flightDetails.segmentDetails[0].DepartureTime,
                                  segment.flightDetails.segmentDetails[
                                    segment.flightDetails.segmentDetails.length - 1
                                  ].ArrivalTime
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-0.5">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-4 w-4 ${accentColor} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <p className="text-base font-bold text-gray-800">
                              {
                                segment.flightDetails.segmentDetails[
                                  segment.flightDetails.segmentDetails.length - 1
                                ].Destination
                              }
                            </p>
                          </div>
                          <div className="flex items-center justify-center">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-3 w-3 ${accentColor} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            <p className="text-xs text-gray-600">
                              {new Date(
                                segment.flightDetails.segmentDetails[
                                  segment.flightDetails.segmentDetails.length - 1
                                ].ArrivalTime
                              ).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 text-center">
                        <p className={`text-xs ${accentColor} flex items-center justify-center`}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          {formatDate(segment.flightDetails.segmentDetails[0].DepartureTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}

          {tripType !== "multi-city" && selectedFlight.outbound && (
            <div className={`${baseStyle}`}>
              <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
                <div className="flex items-center">
                  <div
                    className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
                  >
                    <img
                      src={
                        getAirlineLogo(selectedFlight.outbound.flightDetails.segmentDetails[0].Carrier) ||
                        "/placeholder.svg"
                      }
                      alt={selectedFlight.outbound.flightDetails.segmentDetails[0].Carrier}
                      className="h-8 w-full object-contain"
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                    >
                      {originAirport} → {destinationAirport}
                    </p>
                    <p
                      className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                    >
                      {selectedFlight.outbound.flightDetails.segmentDetails[0].Carrier} •{" "}
                      {selectedFlight.outbound.flightDetails.segmentDetails[0].FlightNumber}
                    </p>
                    <div
                      className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 5l7 7-7 7M5 5l7 7-7 7"
                        />
                      </svg>
                      {selectedFlight.outbound.flightDetails.segmentDetails.length === 1
                        ? "Nonstop"
                        : `${selectedFlight.outbound.flightDetails.segmentDetails.length - 1} stop${
                            selectedFlight.outbound.flightDetails.segmentDetails.length > 2 ? "s" : ""
                          }`}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
                  >
                    ₹{getDisplayedFarePricing("outbound")}
                  </p>
                  <p
                    className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Total
                  </p>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-0.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {selectedFlight.outbound.flightDetails.segmentDetails[0].Origin}
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.outbound.flightDetails.segmentDetails[0].DepartureTime
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="mx-2 flex-1 relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
                    </div>
                    <div className="relative flex justify-center">
                      <div
                        className={`${
                          colorScheme.primary === "blue"
                            ? "bg-blue-50"
                            : colorScheme.primary === "orange" && bookingClass === "First"
                            ? "bg-orange-100"
                            : "bg-orange-50"
                        } p-0.5`}
                      >
                        <span
                          className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {calculateDuration(
                            selectedFlight.outbound.flightDetails.segmentDetails[0].DepartureTime,
                            selectedFlight.outbound.flightDetails.segmentDetails[
                              selectedFlight.outbound.flightDetails.segmentDetails.length - 1
                            ].ArrivalTime
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-0.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {
                          selectedFlight.outbound.flightDetails.segmentDetails[
                            selectedFlight.outbound.flightDetails.segmentDetails.length - 1
                          ].Destination
                        }
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.outbound.flightDetails.segmentDetails[
                            selectedFlight.outbound.flightDetails.segmentDetails.length - 1
                          ].ArrivalTime
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-center">
                  <p className={`text-xs ${accentColor} flex items-center justify-center`}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    {formatDate(selectedFlight.outbound.flightDetails.segmentDetails[0].DepartureTime)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tripType === "round-trip" && selectedFlight.inbound && (
            <div className={`${baseStyle}`}>
              <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
                <div className="flex items-center">
                  <div
                    className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
                  >
                    <img
                      src={
                        getAirlineLogo(selectedFlight.inbound.flightDetails.segmentDetails[0].Carrier) ||
                        "/placeholder.svg"
                      }
                      alt={selectedFlight.inbound.flightDetails.segmentDetails[0].Carrier}
                      className="h-8 w-full object-contain"
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                    >
                      {destinationAirport} → {originAirport}
                    </p>
                    <p
                      className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                    >
                      {selectedFlight.inbound.flightDetails.segmentDetails[0].Carrier} •{" "}
                      {selectedFlight.inbound.flightDetails.segmentDetails[0].FlightNumber}
                    </p>
                    <div
                      className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 5l7 7-7 7M5 5l7 7-7 7"
                        />
                      </svg>
                      {selectedFlight.inbound.flightDetails.segmentDetails.length === 1
                        ? "Nonstop"
                        : `${selectedFlight.inbound.flightDetails.segmentDetails.length - 1} stop${
                            selectedFlight.inbound.flightDetails.segmentDetails.length > 2 ? "s" : ""
                          }`}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
                  >
                    ₹{getDisplayedFarePricing("inbound")}
                  </p>
                  <p
                    className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Total
                  </p>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-0.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {selectedFlight.inbound.flightDetails.segmentDetails[0].Origin}
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.inbound.flightDetails.segmentDetails[0].DepartureTime
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="mx-2 flex-1 relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
                    </div>
                    <div className="relative flex justify-center">
                      <div
                        className={`${
                          colorScheme.primary === "blue"
                            ? "bg-blue-50"
                            : colorScheme.primary === "orange" && bookingClass === "First"
                            ? "bg-orange-100"
                            : "bg-orange-50"
                        } p-0.5`}
                      >
                        <span
                          className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {calculateDuration(
                            selectedFlight.inbound.flightDetails.segmentDetails[0].DepartureTime,
                            selectedFlight.inbound.flightDetails.segmentDetails[
                              selectedFlight.inbound.flightDetails.segmentDetails.length - 1
                            ].ArrivalTime
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-0.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {
                          selectedFlight.inbound.flightDetails.segmentDetails[
                            selectedFlight.inbound.flightDetails.segmentDetails.length - 1
                          ].Destination
                        }
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.inbound.flightDetails.segmentDetails[
                            selectedFlight.inbound.flightDetails.segmentDetails.length - 1
                          ].ArrivalTime
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-center">
                  <p className={`text-xs ${accentColor} flex items-center justify-center`}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    {formatDate(selectedFlight.inbound.flightDetails.segmentDetails[0].DepartureTime)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={`mt-6 p-4 ${baseStyle}`}>
          <div className="flex justify-between items-center">
            <h3 className={`text-lg font-bold text-gray-800 ${accentColor.replace("text-", "text-")}`}>
              Total Price
            </h3>
            <p
              className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
            >
              ₹{tripType === "multi-city" ? getMultiCityTotalPrice() : getTotalPrice().toLocaleString()}
            </p>
          </div>
          <button
            onClick={gotoanotherpage}
            className={`mt-4 w-full bg-gradient-to-r ${accentGradient} text-white py-2.5 rounded-md font-semibold hover:shadow-md transition-all duration-300 flex items-center justify-center text-sm`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Proceed to Traveler Details
          </button>
        </div>
      </div>
    )
  }

  const renderMultiCityTabs = () => {
    if (tripType !== "multi-city") return null

    const segmentKeys = Object.keys(flightsData)
      .filter((key) => key.startsWith("group"))
      .sort()

    return (
      <div className="mb-6 border-b border-gray-200">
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
                className={`px-4 py-3 whitespace-nowrap font-medium text-sm transition-all duration-300 relative ${
                  isSelected ? "text-orange-600 border-b-2 border-orange-500" : "text-gray-600 hover:text-orange-500"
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

  return (
    <div className="container mx-auto px-4 py-6">
      {renderMultiCityTabs()}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {tripType === "multi-city" ? (
            <div>
              {Object.keys(flightsData)
                .filter((key) => key.startsWith("group"))
                .map((segmentKey) => {
                  const segmentFlights = paginateFlights(
                    getFlattenedFlights(flightsData[segmentKey]),
                    multiCityPages[segmentKey] || 1
                  )
                  if (segmentFlights.length === 0) return null

                  return (
                    <div key={segmentKey} className="mb-8">
                      <h2 className="text-xl font-semibold text-gray-800 mb-4">
                        {multiCityData &&
                        multiCityData[segmentKey.replace("group", "")] &&
                        `${multiCityData[segmentKey.replace("group", "")].origin} → ${
                          multiCityData[segmentKey.replace("group", "")].destination
                        }`}
                        {!multiCityData &&
                          `Segment ${Number.parseInt(segmentKey.replace("group", "")) + 1}`}
                      </h2>
                      <div className="space-y-6">
                        {segmentFlights.map((pricing, index) =>
                          renderFlightCard(pricing, index, segmentKey)
                        )}
                      </div>
                      {renderMultiCityPagination(segmentKey)}
                    </div>
                  )
                })}
            </div>
          ) : (
            <div>
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Outbound Flights</h2>
                <div className="space-y-6">
                  {paginatedFlights.outbound.flights.map((pricing, index) =>
                    renderFlightCard(pricing, index, "outbound")
                  )}
                </div>
                {renderPagination("outbound", outboundPage, paginatedFlights.outbound.totalPages, setOutboundPage)}
              </div>
              {tripType === "round-trip" && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-gray-800 mb-4">Inbound Flights</h2>
                  <div className="space-y-6">
                    {paginatedFlights.inbound.flights.map((pricing, index) =>
                      renderFlightCard(pricing, index, "inbound")
                    )}
                  </div>
                  {renderPagination("inbound", inboundPage, paginatedFlights.inbound.totalPages, setInboundPage)}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="lg:col-span-1">
          {isSidebarOpen && (
            <FareSidebar
              isOpen={isSidebarOpen}
              onClose={handleCloseFareSidebar}
              onSelectFare={handleSelectFare}
              selectedFlight={selectedFlight}
              pricingSolution={pricingSolution}
              tripType={tripType}
              multiCitySegments={multiCitySegments}
              multiCityData={multiCityData}
              bookingClass={bookingClass}
            />
          )}
          {renderSelectedFlightsSummary()}
        </div>
      </div>
    </div>
  )
}

  // {pricingSolution?.['air:AirPricingInfo']?.map((pricingInfo, idx) => {
  //               const passengerType = pricingInfo['air:PassengerType'].Code;
  //               const age = pricingInfo['air:PassengerType'].Age;
  //               const baggageAllowance = pricingInfo['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
  //               const carryOnAllowance = pricingInfo['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'];
  //               const optionalServices = pricingInfo['air:FareInfo']?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService'] || [];
  //               const changePenalty = pricingInfo['air:ChangePenalty']?.['air:Amount'] || 'N/A';
  //               const cancelPenalty = pricingInfo['air:CancelPenalty']?.['air:Amount'] || 'N/A';
  //               const fareInfo = pricingInfo['air:FareInfo'];

  //               return (
  //                 <div key={idx} className="mt-4 border-t pt-2">
  //                   <h4 className="text-sm font-semibold text-gray-800 mb-2">
  //                     Passenger {idx + 1} - {passengerType} (Age: {age})
  //                   </h4>
  //                   {/* Carry-on Baggage */}
  //                   <div className="mb-2">
  //                     <p className={`text-xs ${accentColor} font-medium`}>Carry-on Baggage:</p>
  //                     <p className="text-xs">
  //                       {carryOnAllowance?.['air:TextInfo']?.['air:Text'] || 'N/A'}
  //                     </p>
  //                     {carryOnAllowance?.['air:CarryOnDetails']?.map((detail, dIdx) => (
  //                       <p key={dIdx} className="text-xs ml-2">
  //                         - {detail.ApplicableCarryOnBags} bag(s): {detail['air:BaggageRestriction']?.['air:TextInfo']?.['air:Text'] || 'No restrictions'}
  //                       </p>
  //                     ))}
  //                   </div>
  //                   {/* Check-in Baggage */}
  //                   <div className="mb-2">
  //                     <p className={`text-xs ${accentColor} font-medium`}>Check-in Baggage:</p>
  //                     <p className="text-xs">
  //                       {baggageAllowance?.['air:TextInfo']?.['air:Text']?.join(', ') || 'N/A'}
  //                     </p>
  //                     {baggageAllowance?.['air:BagDetails']?.map((detail, dIdx) => (
  //                       <p key={dIdx} className="text-xs ml-2">
  //                         - {detail.ApplicableBags}: {detail['air:BaggageRestriction']?.['air:TextInfo']?.['air:Text'] || 'No restrictions'}
  //                       </p>
  //                     ))}
  //                   </div>
  //                   {/* Optional Services */}
  //                   <div className="mb-2">
  //                     <p className={`text-xs ${accentColor} font-medium`}>Optional Services:</p>
  //                     <ul className="text-xs list-disc list-inside">
  //                       {optionalServices.map((service, sIdx) => (
  //                         <li key={sIdx}>
  //                           {service.Tag}: {service['common_v52_0:ServiceInfo']?.['common_v52_0:Description']} (Chargeable: {service.Chargeable})
  //                         </li>
  //                       ))}
  //                     </ul>
  //                   </div>
  //                   {/* Baggage Info */}
  //                   <div className="mb-2">
  //                     <p className={`text-xs ${accentColor} font-medium`}>Baggage Info:</p>
  //                     <p className="text-xs">
  //                       {baggageAllowance?.['air:URLInfo']?.['air:URL'] || 'No URL provided'}
  //                     </p>
  //                   </div>
  //                   {/* Carry-on Info */}
  //                   <div className="mb-2">
  //                     <p className={`text-xs ${accentColor} font-medium`}>Carry-on Info:</p>
  //                     <p className="text-xs">
  //                       {carryOnAllowance?.['air:TextInfo']?.['air:Text'] || 'N/A'}
  //                     </p>
  //                   </div>
  //                   {/* Cancel and Change Penalties */}
  //                   <div className="mb-2">
  //                     <p className={`text-xs ${accentColor} font-medium`}>Penalties:</p>
  //                     <p className="text-xs">Change Penalty: ₹{changePenalty}</p>
  //                     <p className="text-xs">Cancel Penalty: ₹{cancelPenalty}</p>
  //                   </div>
  //                   {/* Fare Info Details */}
  //                   <div className="mb-2">
  //                     <p className={`text-xs ${accentColor} font-medium`}>Fare Info:</p>
  //                     <p className="text-xs">Fare Basis: {fareInfo.FareBasis}</p>
  //                     <p className="text-xs">Amount: ₹{fareInfo.Amount}</p>
  //                     <p className="text-xs">Tax Amount: ₹{fareInfo.TaxAmount}</p>
  //                     <p className="text-xs">Origin: {fareInfo.Origin}</p>
  //                     <p className="text-xs">Destination: {fareInfo.Destination}</p>
  //                     <p className="text-xs">Departure Date: {fareInfo.DepartureDate}</p>
  //                     {fareInfo['common_v52_0:Endorsement']?.map((endorsement, eIdx) => (
  //                       <p key={eIdx} className="text-xs ml-2">- {endorsement.Value}</p>
  //                     ))}
  //                   </div>
  //                 </div>
  //               );
  //             })}

const FlightCardLists = ({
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
  // Add these new props
  isPricingLoaded,
  onFareSelection,
  originAirport,
  destinationAirport
}) => {

  console.log(searchParams)
  console.log(multiCitySegments)
  console.log(tripType)
  console.log(flightsData)
  const navigate = useNavigate()
  const [outboundPage, setOutboundPage] = useState(1)
  const [inboundPage, setInboundPage] = useState(1)
  const [multiCityPages, setMultiCityPages] = useState({})
  const [bookingClass, setBookingClass] = useState("Economy")
  const itemsPerPage = 5
  const [activeTab, setActiveTab] = useState("0")
  const [proceedClicked, setProceedClicked] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    if (searchParams?.bookingClass) {
      setBookingClass(searchParams.bookingClass)
    }
  }, [searchParams?.bookingClass])

  // Initialize multi-city pages state
  useEffect(() => {
    if (tripType === "multi-city" && multiCitySegments > 0) {
      const initialPages = {}
      for (let i = 0; i < multiCitySegments; i++) {
        initialPages[`group${i}`] = 1
      }
      setMultiCityPages(initialPages)
      setActiveTab("group0")
    }
  }, [tripType, multiCitySegments, searchParams])

  // Set the first tab as active when flightsData is loaded for multi-city
  useEffect(() => {
    if (tripType === "multi-city" && flightsData && Object.keys(flightsData).length > 0) {
      const firstGroupKey = Object.keys(flightsData).find((key) => key.startsWith("group"))
      if (firstGroupKey) {
        setActiveTab(firstGroupKey)
      }
    }
  }, [flightsData, tripType])

  const paginateFlights = (flights, page) => {
    if (!flights || !Array.isArray(flights)) return []    
    const startIndex = (page - 1) * itemsPerPage
    return flights.slice(startIndex, startIndex + itemsPerPage)
  }

  const getFlattenedFlights = (data) => {
    if (!data) return [];
    return [
      ...(data.nonstop || []),
      ...(data.oneStop || []),
      ...(data.twoStops || []),
    ];
  };

  const getFlightsByTripType = () => {
    if (tripType === "multi-city") {

      console.log(activeTab)
      const activeTabFlights = getFlattenedFlights(flightsData[activeTab]) || [];
      console.log(activeTabFlights)
      return {
        flights: activeTabFlights,
        page: multiCityPages[activeTab] || 1,
        setPage: (page) => setMultiCityPages((prev) => ({ ...prev, [activeTab]: page })),
        totalPages: Math.ceil((activeTabFlights.length || 0) / itemsPerPage),
      };
    } else {
      return {
        outbound: {
          flights: getFlattenedFlights(flightsData?.outbound),
          page: outboundPage,
          setPage: setOutboundPage,
          totalPages: Math.ceil((getFlattenedFlights(flightsData?.outbound).length || 0) / itemsPerPage),
        },
        inbound: {
          flights: tripType === "round-trip" ? getFlattenedFlights(flightsData?.inbound) : [],
          page: inboundPage,
          setPage: setInboundPage,
          totalPages: Math.ceil((getFlattenedFlights(flightsData?.inbound).length || 0) / itemsPerPage),
        },
      };
    }
  };

  const flightsByTripType = getFlightsByTripType()

  console.log(flightsByTripType)
  
  // Get paginated flights
  const getPaginatedFlights = () => {
    if (tripType === "multi-city") {
      return {
        flights: paginateFlights(flightsByTripType.flights, flightsByTripType.page),
        totalPages: flightsByTripType.totalPages,
      }
    } else {
      return {
        outbound: {
          flights: paginateFlights(flightsByTripType.outbound.flights, flightsByTripType.outbound.page),
          totalPages: flightsByTripType.outbound.totalPages,
        },
        inbound: {
          flights: paginateFlights(flightsByTripType.inbound.flights, flightsByTripType.inbound.page),
          totalPages: flightsByTripType.inbound.totalPages,
        },
      }
    }
  }

  const paginatedFlights = getPaginatedFlights()

  console.log(paginatedFlights)

  // Handle flight selection with toggle behavior for multi-city
  const handleSelectFlight = (direction, flight) => {

    console.log(flight)

    if (tripType === "multi-city") {
      // Check if this flight is already selected for this segment
      const isCurrentlySelected = selectedFlight && selectedFlight[direction] && selectedFlight[direction].flightDetails.segmentRefs[0] === flight?.flightDetails.segmentRefs[0]

      if (isCurrentlySelected) {
        // Deselect the flight
        onSelect({
          type: direction,
          flight: null,
        })
        toast.success("Flight deselected!")
      } else {
        // Select the flight
        onSelect({
          type: direction,
          flight: flight,
        })
        toast.success("Flight selected successfully!")
      }
    } else {
      // For one-way and round-trip, maintain existing behavior
      onSelect({
        type: direction,
        flight: flight,
      })
      toast.success("Flight selected successfully!")
    }
  }

  const handlePreviewPricing = (direction, flight, uniqueKey) => {   
    onPreviewPricing({
      type: direction,
      flight: flight,
      uniqueKey: uniqueKey,
    })
    toast.success("Flight pricing loaded successfully!")
  }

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

  const handleSelectFare = (selection) => {

    console.log(selection)
    // Build a dynamic map of fare names per group index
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
    // Call the parent's fare selection handler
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

  const gotoanotherpage = () => {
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
      destinationAirport: destinationAirport
    }

    console.log(data)
    navigate("/travelerDetails", { state: { data } })
  }

  const handleCloseFareSidebar = () => {
    setIsSidebarOpen(false)
  }

  // Helper functions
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

  // Get airline logo by carrier code
  const getAirlineLogo = (carrier) => {
    return `https://content.airhex.com/content/logos/airlines_${carrier}_150_50_r.png`
  }

  // Check if we have flight data
  if (
    (!flightsData.outbound || flightsData.outbound.length === 0) &&
    (!flightsData.group0 || flightsData.group0.length === 0)
  ) {
    return <p className="text-center text-gray-600 py-8">No flight data available</p>
  }

  const handleBookNow = () => {
    if (onProceed && !proceedCalled) {
      onProceed()
      setProceedCalled(true)
    }
    setSidebarOpen(true)
  }

  // Get color scheme based on booking class
  const getColorScheme = (bookingClass) => {
    switch (bookingClass) {
      case "Economy":
        return {
          primary: "blue",
          accentColor: "text-blue-600",
          accentBg: "bg-blue-600",
          accentBorder: "border-blue-200",
          accentHover: "hover:bg-blue-100",
          accentGradient: "from-blue-500 to-blue-600",
          baseStyle:
            "bg-gradient-to-br from-white to-blue-50 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-blue-100 hover:shadow-lg",
          headerStyle: "bg-gradient-to-r from-blue-100 to-blue-50 border-b border-blue-100",
        }
      case "First":
        return {
          primary: "orange",
          accentColor: "text-orange-700",
          accentBg: "bg-orange-700",
          accentBorder: "border-orange-300",
          accentHover: "hover:bg-orange-200",
          accentGradient: "from-orange-600 to-orange-700",
          baseStyle:
            "bg-gradient-to-br from-white to-orange-100 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-orange-200 hover:shadow-lg",
          headerStyle: "bg-gradient-to-r from-orange-200 to-orange-100 border-b border-orange-200",
        }
      default: // Premium/Business
        return {
          primary: "orange",
          accentColor: "text-orange-500",
          accentBg: "bg-orange-500",
          accentBorder: "border-orange-200",
          accentHover: "hover:bg-orange-100",
          accentGradient: "from-orange-500 to-amber-500",
          baseStyle:
            "bg-gradient-to-br from-white to-orange-50 rounded-xl overflow-hidden transition-all duration-300 shadow-md border border-orange-100 hover:shadow-lg",
          headerStyle: "bg-gradient-to-r from-orange-100 to-amber-100 border-b border-orange-100",
        }
    }
  }

  const getCardStyle = (bookingClass) => {
    const colorScheme = getColorScheme(bookingClass)
    return {
      baseStyle: colorScheme.baseStyle,
      headerStyle: colorScheme.headerStyle,
    }
  }

  const renderFlightCard = (pricing, index, direction) => {
    if (!pricing || !pricing.segmentDetails) {
      return null
    }
    let tripKey = 0
    pricing.segmentDetails.forEach((seg) => {
      tripKey = tripKey + seg.Key
    })
    const flightId = `${direction}-${pricing.segmentDetails[0].Key}-${index}`
    const isExpanded = expandedFlights[flightId] || false

    const departureTime = pricing.segmentDetails[0]?.DepartureTime
    const arrivalTime = pricing.segmentDetails[pricing.segmentDetails.length - 1]?.ArrivalTime
    const duration = calculateDuration(departureTime, arrivalTime)

    // Check if this flight is selected based on trip type
    const isSelected = (() => {
      if (tripType === "multi-city") {
        return (
          selectedFlight &&
          selectedFlight[direction] &&
          selectedFlight[direction].flightDetails === pricing
        )
      } else {
        return (
          selectedFlight &&
          ((direction === "outbound" && selectedFlight.outbound?.flightDetails === pricing) ||
            (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
        )
      }
    })()

    // console.log(pricing)
    let price = 0
    let pricingError = null
    const pricePoint = pricing.pricePoint || []
    let TotalPrice = stripCurrency(pricePoint.TotalPrice);
    let BasePrice = stripCurrency(pricePoint.ApproximateBasePrice);
    let taxes = stripCurrency(pricePoint.Taxes);
    // console.log(pricePoint)
    // pricePoint.forEach((pricinginfo) => {
    //   // console.log(pricinginfo)
    //   const TotalPrice = stripCurrency(pricinginfo.TotalPrice)
    //   price = stripCurrency(pricinginfo.ApproximateBasePrice)
    //   pricingError = pricinginfo?.error || null
    // })
    // Get appropriate styles based on booking class
    const { baseStyle, headerStyle } = getCardStyle(bookingClass)
    const colorScheme = getColorScheme(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    const getDisplayedFareName = () => {
      
      if (!selectedFare || !selectedFare.selectedPricingSolutions) {
        return bookingClass
      }

      // console.log(pricing)
      // console.log(selectedFare)

      // let segments = [];
      // selectedFare.selectedPricingSolutions.find((seg) =>{
      //   segments.push(seg.flight.flightDetails.segmentRefs)
      // })
      // console.log(segments)
      // console.log(pricing.flightDetails.segmentRefs)

      // const targetSegmentRefs = pricing.flightDetails.segmentRefs;

      // const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
      //   const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
      //   console.log(currentSegmentRefs)
      //   console.log(targetSegmentRefs)
      //   // Check if both arrays contain the same elements (order-insensitive)
      //   return (
      //     Array.isArray(currentSegmentRefs) &&
      //     currentSegmentRefs.length === targetSegmentRefs.length &&
      //     currentSegmentRefs.every((ref) => targetSegmentRefs.includes(ref))
      //   );
      // });

      // console.log("Matched Segment Object:", matchedSegment);

      const targetSegmentRefs = pricing.segmentRefs;

      const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
        const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;

        // Sort both arrays for comparison (order-insensitive)
        const sortedCurrent = [...currentSegmentRefs].sort();
        const sortedTarget = [...targetSegmentRefs].sort();

        return (
          Array.isArray(sortedCurrent) &&
          sortedCurrent.length === sortedTarget.length &&
          sortedCurrent.every((ref, index) => ref === sortedTarget[index])
        );
      });

      // console.log("Matched Segment Object:", matchedSegment);

      const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0],
      )

      if (!match) {
        return bookingClass
      }

      if (tripType === "multi-city" && matchedSegment) {
        return fareNamesByGroup[direction] || bookingClass
      } else {
        if (direction === "outbound" && matchedSegment) {
          return fareNameOutbound || bookingClass
        } else if (direction === "inbound" && matchedSegment) {
          return fareNameInbound || bookingClass
        }
      }
      return bookingClass
    }

    const getDisplayedFarePricing = () => {

      if (!selectedFare || !selectedFare.selectedPricingSolutions) {
        return TotalPrice.toLocaleString()
      }

      console.log(selectedFare.selectedPricingSolutions[0].flight.flightDetails.segmentRefs[0])
      console.log(pricing)
      const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0],
      )

      if (!match) {
        return TotalPrice.toLocaleString()
      }

      const targetSegmentRefs = pricing.segmentRefs;

      const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
        const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;

        // Sort both arrays for comparison (order-insensitive)
        const sortedCurrent = [...currentSegmentRefs].sort();
        const sortedTarget = [...targetSegmentRefs].sort();

        return (
          Array.isArray(sortedCurrent) &&
          sortedCurrent.length === sortedTarget.length &&
          sortedCurrent.every((ref, index) => ref === sortedTarget[index])
        );
      });

      // console.log("Matched Segment Object:", matchedSegment);


      if (tripType === "multi-city" && matchedSegment) {
        return farePricingsByGroup[direction] || TotalPrice.toLocaleString()
      } else {
        if (direction === "outbound" && matchedSegment) {
          return farePricingOutbound || TotalPrice.toLocaleString()
        } else if (direction === "inbound" && matchedSegment) {
          return farePricingInbound || TotalPrice.toLocaleString()
        }
      }
      return TotalPrice.toLocaleString()
    }

    const handleCardClick = (e) => {
      // console.log(e)
      if (e.target.closest("button") || e.target.closest(".price-container")) {
        return
      }
      if (isSelected) {
        handleSelectFlight(direction, null)
      } else {
        handleSelectFlight(direction, { flightDetails: pricing })
      }
    }

    return (
      <div
        key={`${direction}-${tripKey}-${index}`}
        className={`${baseStyle} ${isSelected ? `ring-2 ring-${colorScheme.primary}-500` : ""}`}
        data-aos="fade-up"
        onClick={handleCardClick}
      >
        {/* Header with airline and price */}
        <div className={`flex justify-between items-center p-3 ${headerStyle}`}>
          <div className="flex items-center">
            <div
              className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
            >
              <img
                src={getAirlineLogo(pricing.segmentDetails?.[0].Carrier) || "/placeholder.svg"}
                alt={pricing.segmentDetails?.[0].Carrier}
                className="h-8 w-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center">
                <p className={`text-xs font-semibold ${accentColor} uppercase tracking-wider`}>
                  {pricing.segmentDetails?.[0].Carrier} •{" "}
                  {pricing.segmentDetails?.[0].FlightNumber}
                  {pricing.segmentDetails?.[1] &&
                    ` • ${pricing.segmentDetails?.[1].FlightNumber}`}
                </p>
                <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${accentBg} text-white`}>{bookingClass}</span>
              </div>
              <div className={`flex items-center text-xs ${accentColor} mt-0.5`}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3 w-3 mr-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
                {pricing.segmentDetails.length > 1
                  ? `Stops in ${pricing.segmentDetails
                      .slice(0, -1)
                      .map((leg) => leg.Destination)
                      .join(", ")}`
                  : "Nonstop"}
              </div>
            </div>
          </div>

          <div className="text-right price-container">
            {TotalPrice ? (
              <div>
                <p
                  className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")}`}
                >
                  ₹{getDisplayedFarePricing()}
                </p>
                <p className={`flex items-center justify-end text-xs ${accentColor}`}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3 w-3 mr-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Total
                </p>
              </div>
            ) : (
              <div className="flex items-center">
                <svg className={`animate-spin h-3 w-3 ${accentColor} mr-1`} viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span className={`text-xs ${accentColor}`}>Loading...</span>
              </div>
            )}
          </div>
        </div>

        {/* Flight route */}
        <div className="p-3">
          <div className="flex items-center justify-between">
            {/* Departure */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-0.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 ${accentColor} mr-1`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <p className="text-base font-bold text-gray-800">{pricing.segmentDetails?.[0].Origin}</p>
              </div>
              <div className="flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-3 w-3 ${accentColor} mr-1`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-xs text-gray-600">
                  {new Date(pricing.segmentDetails?.[0].DepartureTime).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>

            {/* Flight path */}
            <div className="mx-2 flex-1 relative">
              <div className="absolute inset-0 flex items-center">
                <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
              </div>
              <div className="relative flex justify-center">
                <div
                  className={`${colorScheme.primary === "blue" ? "bg-blue-50" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100" : "bg-orange-50"} p-0.5`}
                >
                  <span
                    className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {duration}
                  </span>
                </div>
              </div>
            </div>

            {/* Arrival */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-0.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 ${accentColor} mr-1`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <p className="text-base font-bold text-gray-800">
                  {pricing.segmentDetails[pricing.segmentDetails.length - 1].Destination}
                </p>
              </div>
              <div className="flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-3 w-3 ${accentColor} mr-1`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="text-xs text-gray-600">
                  {new Date(
                    pricing.segmentDetails[pricing.segmentDetails.length - 1].ArrivalTime,
                  ).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2 text-center">
            <p className={`text-xs ${accentColor} flex items-center justify-center`}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3 w-3 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              {formatDate(pricing.segmentDetails?.[0].DepartureTime)}
            </p>
          </div>
        </div>

        {/* Footer with actions */}
        <div className="px-3 pb-3">
          <div className="flex justify-between items-center">
            <span
              className={`text-xs font-semibold py-1 px-2 rounded-full bg-gradient-to-r ${accentGradient} text-white flex items-center shadow-xs`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3 w-3 mr-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
              {getDisplayedFareName()}
            </span>

            <div className="flex space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handlePreviewPricing(direction, { flightDetails: pricing.flightDetails })
                }}
                className={`text-xs ${colorScheme.primary === "blue" ? "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200" : "bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100"} font-medium px-2 py-1 rounded-md hover:shadow-xs transition flex items-center border`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3 w-3 mr-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Pricing
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (isSelected) {
                    handleSelectFlight(direction, null)
                  } else {
                    handleSelectFlight(direction, { flightDetails: pricing.flightDetails })
                  }
                }}
                className={`text-xs font-medium px-3 py-1.5 rounded-md hover:shadow-sm transition flex items-center ${
                  isSelected ? "bg-green-500 text-white" : `bg-gradient-to-r ${accentGradient} text-white`
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3 w-3 mr-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={isSelected ? "M5 13l4 4L19 7" : "M12 19l9 2-9-18-9 18 9-2zm0 0v-8"}
                  />
                </svg>
                {isSelected ? "Selected" : "Select"}
              </button>
            </div>
          </div>
        </div>

        {/* Expanded details */}
        {isSelected && (
          <div
            className={`${colorScheme.primary === "blue" ? "bg-blue-50 border-blue-100" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100 border-orange-200" : "bg-orange-50 border-orange-100"} border-t p-3 transition-all duration-300`}
          >
            <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Flight Details
            </h3>

            {pricing.segmentDetails.map((leg, legIndex) => (
              <div key={leg.Key} className="mb-3 last:mb-0">
                <div className="flex items-start">
                  <div
                    className={`h-5 w-5 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center mr-2 mt-0.5`}
                  >
                    <span className="text-[10px] font-medium text-white">{legIndex + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-800 text-xs flex items-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className={`h-3.5 w-3.5 mr-1 ${accentColor}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                            />
                          </svg>
                          {leg.Origin} → {leg.Destination}
                        </p>
                        <p className={`text-[11px] ${accentColor} flex items-center mt-0.5`}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-2.5 w-2.5 mr-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {leg.Carrier} {leg.FlightNumber} • {leg.Equipment || "N/A"}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-1.5 py-0.5 rounded flex items-center font-medium`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-2.5 w-2.5 mr-0.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        {calculateDuration(leg.DepartureTime, leg.ArrivalTime)}
                      </span>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
                        <p className={`text-[11px] ${accentColor} flex items-center`}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-2.5 w-2.5 mr-0.5 transform rotate-45"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 10l7-7m0 0l7 7m-7-7v18"
                            />
                          </svg>
                          Departure
                        </p>
                        <p className="text-xs font-medium text-gray-800 mt-0.5">
                          {new Date(leg.DepartureTime).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
                        <p className={`text-[11px] ${accentColor} flex items-center`}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-2.5 w-2.5 mr-0.5 transform -rotate-45"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 14l-7 7m0 0l-7-7m7 7V3"
                            />
                          </svg>
                          Arrival
                        </p>
                        <p className="text-xs font-medium text-gray-800 mt-0.5">
                          {new Date(leg.ArrivalTime).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {TotalPrice && (
              <div className={`mt-3 pt-3 border-t ${accentBorder}`}>
                <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Price Breakdown
                </h3>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className={`${accentColor}`}>Base Fare</span>
                    <span className="font-medium">₹{BasePrice}</span> 
                    {/* (Number.parseFloat(price) * 0.85).toFixed(2) */}
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className={`${accentColor}`}>Taxes & Fees</span>
                    <span className="font-medium">₹{taxes}</span> 
                    {/* (Number.parseFloat(price) * 0.15).toFixed(2) */}
                  </div>
                  <div className={`flex justify-between text-xs font-semibold pt-2 mt-1 border-t ${accentBorder}`}>
                    <span className="text-gray-800">Total</span>
                    <span className={accentColor.replace("text-", "text-")}>₹{TotalPrice}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleBookNow()
                  }}
                  className={`mt-3 w-full bg-gradient-to-r ${accentGradient} text-white py-2 rounded-md font-medium hover:shadow-sm transition flex items-center justify-center text-sm ${accentHover}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3.5 w-3.5 mr-1.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                  </svg>
                  Book Now
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const hasValidGroups = (flight) => {
    if (!flight || typeof flight !== "object") return false
    return Object.keys(flight).some((key) => key.startsWith("group") && flight[key]?.flightDetails)
  }

  // Render pagination controls
  const renderPagination = (direction, currentPage, totalPages, setPage) => {
    if (totalPages <= 1) return null

    const getVisiblePages = () => {
      const visibleCount = Math.min(5, totalPages)
      let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2))
      const endPage = Math.min(totalPages, startPage + visibleCount - 1)

      if (endPage - startPage + 1 < visibleCount) {
        startPage = Math.max(1, endPage - visibleCount + 1)
      }

      return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
    }

    const visiblePages = getVisiblePages()
    const colorScheme = getColorScheme(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    return (
      <div className="mt-4 flex justify-center items-center space-x-2" data-aos="fade-up">
        {currentPage > 3 && (
          <button
            onClick={() => setPage(1)}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}

        <button
          onClick={() => setPage(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {visiblePages[0] > 1 && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <div className="flex items-center space-x-2 overflow-hidden transition-all duration-300 relative">
          {visiblePages.map((page) => (
            <button
              key={page}
              onClick={() => setPage(page)}
              className={`h-10 w-10 rounded-md flex items-center justify-center transition-all duration-300 transform ${
                currentPage === page
                  ? `bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md scale-105`
                  : `${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} ${accentHover} ${accentBorder}`
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        {visiblePages[visiblePages.length - 1] < totalPages && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <button
          onClick={() => setPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {currentPage < totalPages - 2 && (
          <button
            onClick={() => setPage(totalPages)}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    )
  }

  // Render multi-city tabs
  const renderMultiCityTabs = () => {
    if (tripType !== "multi-city") return null

    const segmentKeys = Object.keys(flightsData)
      .filter((key) => key.startsWith("group"))
      .sort()

    return (
      <div className="mb-6 border-b border-gray-200">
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
                className={`px-4 py-3 whitespace-nowrap font-medium text-sm transition-all duration-300 relative ${
                  isSelected ? "text-orange-600 border-b-2 border-orange-500" : "text-gray-600 hover:text-orange-500"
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

  // Render selected flights summary with booking class colors
  const renderSelectedFlightsSummary = () => {

    const hasSelectedFlights = (() => {
      if (tripType === "multi-city") {
        return (
          selectedFlight && Object.keys(selectedFlight).some((key) => key.startsWith("group") && selectedFlight[key])
        )
      } else {
        return selectedFlight && (selectedFlight.outbound || selectedFlight.inbound)
      }
    })()

    if (!hasSelectedFlights) return null

    const colorScheme = getColorScheme(bookingClass)
    const { baseStyle, headerStyle } = getCardStyle(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    // Helper function to calculate total price
    const getTotalPrice = () => {
      let totalPrice = 0

      if (tripType === "multi-city") {
        Object.keys(selectedFlight).forEach((key) => {
          if (key.startsWith("group") && selectedFlight[key]?.flightDetails.pricePoint) {
            totalPrice = stripCurrency(selectedFlight[key].flightDetails.pricePoint.TotalPrice || "0")         
          }
        })
      } else {
        if (selectedFlight?.outbound?.flightDetails.pricePoint) {
          totalPrice += stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice || "0")         
        }
        if (selectedFlight?.inbound?.flightDetails.pricePoint) {         
          totalPrice += stripCurrency( selectedFlight.inbound.flightDetails.pricePoint.TotalPrice || "0")          
        }
      }
      return totalPrice
    }

    const getMultiCityTotalPrice = () => {
      let totalPrice = 0
      Object.keys(selectedFlight).forEach((key) => {
        if (key.startsWith("group") && selectedFlight[key]?.flightDetails?.pricingInfoDetails) {
          selectedFlight[key].flightDetails.pricingInfoDetails.forEach((pricing) => {
            totalPrice += stripCurrency(pricing.TotalPrice || "0")
          })
        }
      })
      return totalPrice.toFixed(2)
    }
     
    // console.log(selectedFlight)
     const getDisplayedFareName = () => {
      if (!selectedFare || !selectedFare.selectedPricingSolutions) {
        return bookingClass
      }
      
      if(selectedFlight.outbound){
        const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
        )
        if (!match) {
        return bookingClass
        }
        return fareNameOutbound || bookingClass
      }else if(selectedFlight.inbound){
        const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.inbound.flightDetails.uniqueKey,
        )
        if (!match) {
        return bookingClass
        }
        return fareNameInbound || bookingClass
      }

      // const match = selectedFare.selectedPricingSolutions.find(
      //   (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
      // )
      // if (tripType === "multi-city") {
      //   return fareNamesByGroup[direction] || bookingClass
      // } else {
      //   if (selectedFlight.outbound) {
          
      //   } else if (selectedFlight.inbound) {
      //     return fareNameInbound || bookingClass
      //   }
      // }

      return bookingClass
    }

    const getDisplayedFarePricing = (direction) => {
     
      if(direction === "outbound"){
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
        }
          console.log(selectedFare)
          console.log(selectedFlight)

          const match = selectedFare.selectedPricingSolutions.find(
          (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.outbound.flightDetails.uniqueKey,
          )
          console.log(match)
          if (!match) {
          return stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
          }
          return farePricingOutbound || stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
      }
      if(direction === "inbound"){
        if (!selectedFare || !selectedFare.selectedPricingSolutions) {
          return stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
        }
        console.log(selectedFare)
        console.log(selectedFlight)
          
        const match = selectedFare.selectedPricingSolutions.find(
        (seg) => seg.flight.flightDetails.uniqueKey === selectedFlight.inbound.flightDetails.uniqueKey,
        )
        console.log(match)

        if (!match) {
        return stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
        }
        return farePricingInbound || stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
      }
      if(tripType === "multi-city"){
        return farePricingsByGroup[direction]       
      }
      if (tripType === "multi-city") {
        return farePricingsByGroup[direction] 
      } else {
        if (direction === "outbound") {
          return farePricingOutbound || stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)
        } else if (direction === "inbound") {
          return farePricingInbound || stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)
        }
      }
    }

    return (
      <div className={`mt-8 ${baseStyle} ${headerStyle} p-6`} data-aos="fade-up">
        <h2 className={`text-2xl font-bold text-gray-800 mb-6 pb-3 border-b ${accentBorder} flex items-center`}>
          <svg className={`h-6 w-6 ${accentColor} mr-2`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Selected Flights Summary
        </h2>

        <div
          className={`grid grid-cols-1 ${
            tripType === "round-trip" && selectedFlight.outbound && selectedFlight.inbound
              ? "lg:grid-cols-2"
              : "lg:grid-cols-1 gap-6"
          } gap-6`}
        >
          {/* Multi-city flight summaries */}
          {tripType === "multi-city" &&
            Object.keys(selectedFlight)
              .filter((key) => key.startsWith("group") && selectedFlight[key])
              .map((segmentKey, index) => {

                const segment = selectedFlight[segmentKey]
                if (!segment) return null

                const segmentIndex = segmentKey.replace("group", "")
                const segmentName =
                  multiCityData && multiCityData[segmentIndex]
                    ? `${multiCityData[segmentIndex].origin} → ${multiCityData[segmentIndex].destination}`
                    : `Segment ${Number.parseInt(segmentIndex) + 1}`
                // console.log(segmentKey)
                return (
                  <div key={segmentKey} className={`${baseStyle}`}>
                    <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
                      <div className="flex items-center">
                        <div
                          className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
                        >
                          <img
                            src={getAirlineLogo(segment.flightDetails.segmentDetails[0].Carrier) || "/placeholder.svg"}
                            alt={segment.flightDetails.segmentDetails[0].Carrier}
                            className="h-8 w-full object-contain"
                          />
                        </div>
                        <div>
                          <p
                            className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                          >
                            {segmentName}
                          </p>
                          <p
                            className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                          >
                            {segment.flightDetails.segmentDetails[0].Carrier} •{" "}
                            {segment.flightDetails.segmentDetails[0].FlightNumber}
                          </p>
                          <div
                            className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3 w-3 mr-1"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 5l7 7-7 7M5 5l7 7-7 7"
                              />
                            </svg>
                            {segment.flightDetails.segmentDetails.length === 1
                              ? "Nonstop"
                              : `${segment.flightDetails.segmentDetails.length - 1} stop${segment.flightDetails.segmentDetails.length > 2 ? "s" : ""}`}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p
                          className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
                        >
                          {selectedFare
                            ? getDisplayedFarePricing(segmentKey)
                            : segment.flightDetails.pricingInfoDetails &&
                                segment.flightDetails.pricingInfoDetails.length > 0
                              ? `₹${stripCurrency(segment.flightDetails.pricePoint.TotalPrice)}`
                              : "Price unavailable"}                            
                        </p>
                        <p
                          className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          Total
                        </p>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        {/* Departure */}
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-4 w-4 ${accentColor} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <p className="text-base font-bold text-gray-800">
                              {segment.flightDetails.segmentDetails[0].Origin}
                            </p>
                          </div>
                          <div className="flex items-center justify-center">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-400").replace("-500", "-400")} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            <p className="text-xs text-gray-600">
                              {new Date(segment.flightDetails.segmentDetails[0].DepartureTime).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Flight path */}
                        <div className="mx-2 flex-1 relative">
                          <div className="absolute inset-0 flex items-center">
                            <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
                          </div>
                          <div className="relative flex justify-center">
                            <div className={`${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} p-0.5`}>
                              <span
                                className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} px-2 py-0.5 rounded-full flex items-center font-medium`}
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3 w-3 mr-0.5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                {calculateDuration(
                                  segment.flightDetails.segmentDetails[0].DepartureTime,
                                  segment.flightDetails.segmentDetails[segment.flightDetails.segmentDetails.length - 1]
                                    .ArrivalTime,
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Arrival */}
                        <div className="text-center">
                          <div className="flex items-center justify-center mb-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-4 w-4 ${accentColor} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <p className="text-base font-bold text-gray-800">
                              {
                                segment.flightDetails.segmentDetails[segment.flightDetails.segmentDetails.length - 1]
                                  .Destination
                              }
                            </p>
                          </div>
                          <div className="flex items-center justify-center">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-500").replace("-500", "-500")} mr-1`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            <p className="text-xs text-gray-600">
                              {new Date(
                                segment.flightDetails.segmentDetails[segment.flightDetails.segmentDetails.length - 1]
                                  .ArrivalTime,
                              ).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 text-center">
                        <p
                          className={`text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")} flex items-center justify-center`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          {formatDate(segment.flightDetails.segmentDetails[0].DepartureTime)}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}

          {/* Outbound Flight Summary */}
          {selectedFlight.outbound && (
            <div className={baseStyle}>
              <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
                <div className="flex items-center">
                  <div
                    className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
                  >
                    <img
                      src={
                        getAirlineLogo(selectedFlight.outbound.flightDetails.segmentDetails[0].Carrier) ||
                        "/placeholder.svg" ||
                        "/placeholder.svg"
                      }
                      alt={selectedFlight.outbound.flightDetails.segmentDetails[0].Carrier}
                      className="h-8 w-full object-contain"
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                    >
                      {selectedFlight.outbound.flightDetails.segmentDetails[0].Carrier} •{" "}
                      {selectedFlight.outbound.flightDetails.segmentDetails[0].FlightNumber}
                    </p>
                    <div
                      className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 5l7 7-7 7M5 5l7 7-7 7"
                        />
                      </svg>
                      {selectedFlight.outbound.flightDetails.segmentDetails.length === 1
                        ? "Nonstop"
                        : `${selectedFlight.outbound.flightDetails.segmentDetails.length - 1} stop${selectedFlight.outbound.flightDetails.segmentDetails.length > 2 ? "s" : ""}`}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
                  >
                    {/* {selectedFare && selectedFare.outbound
                      ? `₹${selectedFare.outbound.amount.toLocaleString("en-IN")}`
                      : selectedFlight.outbound.flightDetails.pricingInfoDetails &&
                          selectedFlight.outbound.flightDetails.pricingInfoDetails.length > 0
                        ? `₹${stripCurrency(selectedFlight.outbound.flightDetails.pricePoint.TotalPrice)}`
                        : "Price unavailable"} */}

                        {getDisplayedFarePricing("outbound")}
                  </p>
                  <p
                    className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Total
                  </p>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between">
                  {/* Departure */}
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {selectedFlight.outbound.flightDetails.segmentDetails[0].Origin}
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-400").replace("-500", "-400")} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.outbound.flightDetails.segmentDetails[0].DepartureTime,
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Flight path */}
                  <div className="mx-2 flex-1 relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
                    </div>
                    <div className="relative flex justify-center">
                      <div className={`${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} p-0.5`}>
                        <span
                          className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} px-2 py-0.5 rounded-full flex items-center font-medium`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {calculateDuration(
                            selectedFlight.outbound.flightDetails.segmentDetails[0].DepartureTime,
                            selectedFlight.outbound.flightDetails.segmentDetails[
                              selectedFlight.outbound.flightDetails.segmentDetails.length - 1
                            ].ArrivalTime,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Arrival */}
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {
                          selectedFlight.outbound.flightDetails.segmentDetails[
                            selectedFlight.outbound.flightDetails.segmentDetails.length - 1
                          ].Destination
                        }
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-500").replace("-500", "-500")} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.outbound.flightDetails.segmentDetails[
                            selectedFlight.outbound.flightDetails.segmentDetails.length - 1
                          ].ArrivalTime,
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-center">
                  <p
                    className={`text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")} flex items-center justify-center`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    {formatDate(selectedFlight.outbound.flightDetails.segmentDetails[0].DepartureTime)}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4">
                <div className="flex justify-between items-center">
                  <span
                    className={`text-xs font-semibold py-1 px-2 rounded-full ${accentBg} text-white flex items-center shadow-xs`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                    {/* {fareNameOutbound || bookingClass} */}
                    {getDisplayedFareName()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Inbound Flight Summary */}
          {tripType === "round-trip" && selectedFlight.inbound && (
            <div className={baseStyle}>
              <div className={`flex justify-between items-center p-4 ${headerStyle}`}>
                <div className="flex items-center">
                  <div
                    className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
                  >
                    <img
                      src={
                        getAirlineLogo(selectedFlight.inbound.flightDetails.segmentDetails[0].Carrier) ||
                        "/placeholder.svg" ||
                        "/placeholder.svg"
                      }
                      alt={selectedFlight.inbound.flightDetails.segmentDetails[0].Carrier}
                      className="h-8 w-full object-contain"
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-semibold ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} uppercase tracking-wider`}
                    >
                      {selectedFlight.inbound.flightDetails.segmentDetails[0].Carrier} •{" "}
                      {selectedFlight.inbound.flightDetails.segmentDetails[0].FlightNumber}
                    </p>
                    <div
                      className={`flex items-center text-xs ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")} mt-0.5`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 5l7 7-7 7M5 5l7 7-7 7"
                        />
                      </svg>
                      {selectedFlight.inbound.flightDetails.segmentDetails.length === 1
                        ? "Nonstop"
                        : `${selectedFlight.inbound.flightDetails.segmentDetails.length - 1} stop${selectedFlight.inbound.flightDetails.segmentDetails.length > 2 ? "s" : ""}`}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-900").replace("-500", "-900")}`}
                  >
                    {/* {selectedFare && selectedFare.return
                      ? `₹${selectedFare.return.amount.toLocaleString("en-IN")}`
                      : selectedFlight.inbound.flightDetails.pricingInfoDetails &&
                          selectedFlight.inbound.flightDetails.pricingInfoDetails.length > 0
                        ? `₹${stripCurrency(selectedFlight.inbound.flightDetails.pricePoint.TotalPrice)}`
                        : "Price unavailable"} */}

                        {getDisplayedFarePricing("inbound")}
                  </p>
                  <p
                    className={`flex items-center justify-end text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Total
                  </p>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between">
                  {/* Departure */}
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {selectedFlight.inbound.flightDetails.segmentDetails[0].Origin}
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-400").replace("-500", "-400")} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.inbound.flightDetails.segmentDetails[0].DepartureTime,
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Flight path */}
                  <div className="mx-2 flex-1 relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
                    </div>
                    <div className="relative flex justify-center">
                      <div className={`${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} p-0.5`}>
                        <span
                          className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor.replace("text-", "text-").replace("-600", "-800").replace("-500", "-800")} px-2 py-0.5 rounded-full flex items-center font-medium`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 mr-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {calculateDuration(
                            selectedFlight.inbound.flightDetails.segmentDetails[0].DepartureTime,
                            selectedFlight.inbound.flightDetails.segmentDetails[
                              selectedFlight.inbound.flightDetails.segmentDetails.length - 1
                            ].ArrivalTime,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Arrival */}
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 ${accentColor} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <p className="text-base font-bold text-gray-800">
                        {
                          selectedFlight.inbound.flightDetails.segmentDetails[
                            selectedFlight.inbound.flightDetails.segmentDetails.length - 1
                          ].Destination
                        }
                      </p>
                    </div>
                    <div className="flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 ${accentColor.replace("text-", "text-").replace("-600", "-500").replace("-500", "-500")} mr-1`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p className="text-xs text-gray-600">
                        {new Date(
                          selectedFlight.inbound.flightDetails.segmentDetails[
                            selectedFlight.inbound.flightDetails.segmentDetails.length - 1
                          ].ArrivalTime,
                        ).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-center">
                  <p
                    className={`text-xs ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")} flex items-center justify-center`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    {formatDate(selectedFlight.inbound.flightDetails.segmentDetails[0].DepartureTime)}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4">
                <div className="flex justify-between items-center">
                  <span
                    className={`text-xs font-semibold py-1 px-2 rounded-full ${accentBg} text-white flex items-center shadow-xs`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                    {/* {fareNameInbound || bookingClass} */}
                     {getDisplayedFareName()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Total Price Summary */}
        <div className={`mt-6 pt-6 border-t ${accentBorder}`}>
          <div
            className={`flex justify-between items-center ${colorScheme.primary === "blue" ? "bg-gradient-to-r from-blue-50 to-blue-50" : "bg-gradient-to-r from-orange-50 to-amber-50"} p-4 rounded-lg border ${accentBorder}`}
          >
            <div>
              <p className="font-semibold text-gray-800">Total Price</p>
              <p
                className={`text-sm ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
              >
                All taxes and fees included
              </p>
            </div>
            <div className="text-right">
              <p
                className={`text-2xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
              >
                {selectedFare
                  ? `₹${selectedFare.totalAmount?.toLocaleString("en-IN") || "0"}`
                  : tripType === "multi-city"
                    ? `₹${getMultiCityTotalPrice()}`
                    : `₹${getTotalPrice()}`}
              </p>
              <p
                className={`text-sm ${accentColor.replace("text-", "text-").replace("-600", "-600").replace("-500", "-600")}`}
              >
                For all passengers
              </p>
            </div>
          </div>

          {/* Step 1: Proceed Button - Show when flights selected but pricing not loaded */}
          {!isPricingLoaded && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => {
                  setProceedClicked(true)
                  onProceed().finally(() => setProceedClicked(false))
                }}
                disabled={proceedClicked}
                className={`px-8 py-4 ${
                  proceedClicked
                    ? "bg-gray-400"
                    : `${accentBg} hover:${accentBg.replace("bg-", "bg-").replace("-600", "-700").replace("-500", "-600")}`
                } text-white font-semibold rounded-lg transition shadow-lg flex items-center`}
              >
                {proceedClicked ? (
                  <>
                    <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Loading Pricing...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Proceed with selected flights
                  </>
                )}
              </button>
            </div>
          )}

          {/* Step 2: Pricing loaded message - Show when pricing loaded but fare not selected */}
          {isPricingLoaded && !selectedFare && (
            <div className="mt-6 flex justify-center">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 max-w-md text-center">
                <div className="flex items-center justify-center mb-2">
                  <svg className="h-6 w-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span className="text-green-800 font-semibold">Pricing Loaded!</span>
                </div>
                <p className="text-green-700 text-sm">
                  Please select your preferred fare from the pricing options to continue.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Continue to Booking - Show only when pricing loaded AND fare selected */}
          {isPricingLoaded && selectedFare && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => gotoanotherpage()}
                className={`bg-gradient-to-r ${accentGradient} text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 
                        focus:ring-2 focus:ring-${colorScheme.primary}-500 focus:outline-none shadow-md flex items-center`}
              >
                Continue to Booking
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 ml-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderMultiCityPagination = (segmentKey) => {
    const currentPage = multiCityPages[segmentKey] || 1
    const totalPages = Math.ceil((getFlattenedFlights(flightsData[activeTab])?.length || 0) / 10)

    console.log(segmentKey)
    if (totalPages < 1) return null

    const getVisiblePages = () => {
      const visibleCount = Math.min(5, totalPages)
      let startPage = Math.max(1, currentPage - Math.floor(visibleCount / 2))
      const endPage = Math.min(totalPages, startPage + visibleCount - 1)

      if (endPage - startPage + 1 < visibleCount) {
        startPage = Math.max(1, endPage - visibleCount + 1)
      }

      return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
    }

    const visiblePages = getVisiblePages()
    const colorScheme = getColorScheme(bookingClass)
    const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

    return (
      <div className="mt-4 flex justify-center items-center space-x-2" data-aos="fade-up">
        {currentPage > 3 && (
          <button
            onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: 1 }))}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}

        <button
          onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: currentPage - 1 }))}
          disabled={currentPage === 1}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {visiblePages[0] > 1 && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <div className="flex items-center space-x-2 overflow-hidden transition-all duration-300 relative">
          {visiblePages.map((page) => (
            <button
              key={page}
              onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: page }))}
              className={`h-10 w-10 rounded-md flex items-center justify-center transition-all duration-300 transform ${
                currentPage === page
                  ? `bg-gradient-to-r ${accentGradient} text-white font-medium shadow-md scale-105`
                  : `${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} ${accentHover} ${accentBorder}`
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        {visiblePages[visiblePages.length - 1] < totalPages && (
          <div className={`h-10 w-10 flex items-center justify-center ${accentColor} font-medium`}>
            <span>...</span>
          </div>
        )}

        <button
          onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: currentPage + 1 }))}
          disabled={currentPage === totalPages}
          className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm transition-all duration-300`}
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {currentPage < totalPages - 2 && (
          <button
            onClick={() => setMultiCityPages((prev) => ({ ...prev, [segmentKey]: totalPages }))}
            className={`px-3 py-2 ${colorScheme.primary === "blue" ? "bg-blue-50" : "bg-orange-50"} ${accentColor} rounded-md ${accentHover} ${accentBorder} flex items-center justify-center shadow-sm`}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="w-full">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6" data-aos="fade-up">
        {tripType === "round-trip"
          ? "Round Trip Flights"
          : tripType === "multi-city"
            ? "Multi-City Flights"
            : "One Way Flights"}
      </h2>
      {/* Multi-city tabs */}
      {tripType === "multi-city" && renderMultiCityTabs()}

      {tripType === "multi-city" ? (
        // Multi-city layout with tabs
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-700">
              {multiCityData && multiCityData[activeTab.replace("group", "")]
                ? `${multiCityData[activeTab.replace("group", "")].origin} → ${multiCityData[activeTab.replace("group", "")].destination}`
                : `Segment ${Number.parseInt(activeTab.replace("group", "")) + 1} Flights`}
            </h3>
            {flightsData[activeTab] && flightsData[activeTab].length > 0 && (
              <span className="text-sm text-gray-500">
                Page {multiCityPages[activeTab] || 1} of {Math.ceil((flightsData[activeTab].length || 0) / 10)}
              </span>
            )}
          </div>
          {paginatedFlights?.flights && paginatedFlights?.flights.length > 0 ? (
            <>
              {paginateFlights(paginatedFlights?.flights, multiCityPages[activeTab] || 1).map((flight, index) =>
                renderFlightCard(flight, index, activeTab),
              )}
              {renderMultiCityPagination(activeTab)}
            </>
          ) : (
            <p className="text-center text-gray-600 py-8">No flights available for this segment</p>
          )}
        </div>
      ) : tripType === "round-trip" ? (
        // Round Trip Layout with separate pagination
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Outbound Column */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-700">Outbound Flight</h3>
              {flightsByTripType.outbound.totalPages > 1 && (
                <span className="text-sm text-gray-500">
                  Page {outboundPage} of {flightsByTripType.outbound.totalPages}
                </span>
              )}
            </div>

            {paginatedFlights.outbound.flights.length > 0 ? (
              <>
                {paginatedFlights.outbound.flights.map((flight, index) => renderFlightCard(flight, index, "outbound"))}
                {renderPagination("outbound", outboundPage, flightsByTripType.outbound.totalPages, setOutboundPage)}
              </>
            ) : (
              <p className="text-gray-600 py-4">No outbound flights available</p>
            )}
          </div>

          {/* Inbound Column */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-700">Return Flight</h3>
              {flightsByTripType.inbound.totalPages > 1 && (
                <span className="text-sm text-gray-500">
                  Page {inboundPage} of {flightsByTripType.inbound.totalPages}
                </span>
              )}
            </div>

            {paginatedFlights.inbound.flights.length > 0 ? (
              <>
                {paginatedFlights.inbound.flights.map((flight, index) => renderFlightCard(flight, index, "inbound"))}
                {renderPagination("inbound", inboundPage, flightsByTripType.inbound.totalPages, setInboundPage)}
              </>
            ) : (
              <p className="text-gray-600 py-4">No return flights available</p>
            )}
          </div>
        </div>
      ) : (
        // One Way Layout (single pagination)
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-700">Available Flights</h3>
            {paginatedFlights.outbound.totalPages > 1 && (
              <span className="text-sm text-gray-500">
                Page {outboundPage} of {paginatedFlights.outbound.totalPages}
              </span>
            )}
          </div>

          {paginatedFlights.outbound.flights.length > 0 ? (
            <>
              {paginatedFlights.outbound.flights.map((flight, index) => renderFlightCard(flight, index, "outbound"))}
              {renderPagination("outbound", outboundPage, flightsByTripType.outbound.totalPages, setOutboundPage)}
            </>
          ) : (
            <p className="text-center text-gray-600 py-8">No flights available</p>
          )}
        </div>
      )}

      {/* Selected Flights Summary Section */}
      {renderSelectedFlightsSummary()}

      {/* Fare Sidebar */}
      {isSidebarOpen && (
        <FareSidebar
          isOpen={isSidebarOpen}
          onClose={handleCloseFareSidebar}
          segmentDetails={previewFlight ? previewFlight : selectedFlight?.outbound || selectedFlight?.inbound ? selectedFlight: hasValidGroups(selectedFlight) ? selectedFlight : selectedFlight}
          // segmentDetails={
          //   selectedFlight?.outbound || selectedFlight?.inbound
          //     ? selectedFlight
          //     : hasValidGroups(selectedFlight)
          //       ? selectedFlight
          //       : previewFlight
          // }
          onSelectFare={handleSelectFare}
          onBookNow={handleBookNow}
          pricingSolution={pricingSolution}
          isMultiCity={tripType === "multi-city"}
        />
      )}
    </div>
  )
}


  // const renderFlightCard = (pricing, index, direction) => {
  //   if (!pricing || !pricing.segmentDetails) {
  //     return null
  //   }
  //   console.log(pricing)
  //   let tripKey = 0
  //   pricing.segmentDetails.forEach((seg) => {
  //     tripKey = tripKey + seg.Key
  //   })
  //   const flightId = `${direction}-${pricing.segmentDetails[0].Key}-${index}`
  //   const isExpanded = expandedFlights[flightId] || false

  //   const departureTime = pricing.segmentDetails[0]?.DepartureTime
  //   const arrivalTime = pricing.segmentDetails[pricing.segmentDetails.length - 1]?.ArrivalTime
  //   const duration = calculateDuration(departureTime, arrivalTime)

  //   // Check if this flight is selected based on trip type
  //   const isSelected = (() => {
  //     if (tripType === "multi-city") {
  //       return (
  //         selectedFlight &&
  //         selectedFlight[direction] &&
  //         selectedFlight[direction].flightDetails === pricing
  //       )
  //     } else {
  //       return (
  //         selectedFlight &&
  //         ((direction === "outbound" && selectedFlight.outbound?.flightDetails === pricing) ||
  //           (direction === "inbound" && selectedFlight.inbound?.flightDetails === pricing))
  //       )
  //     }
  //   })()

  //   let price = 0
  //   let pricingError = null
  //   const pricePoint = pricing.pricePoint || []
  //   let TotalPrice = stripCurrency(pricePoint.TotalPrice);
  //   let BasePrice = stripCurrency(pricePoint.ApproximateBasePrice);
  //   let taxes = stripCurrency(pricePoint.Taxes);    

  //   // console.log(pricePoint)
  //   // pricePoint.forEach((pricinginfo) => {
  //   //   // console.log(pricinginfo)
  //   //   const TotalPrice = stripCurrency(pricinginfo.TotalPrice)
  //   //   price = stripCurrency(pricinginfo.ApproximateBasePrice)
  //   //   pricingError = pricinginfo?.error || null
  //   // })
  //   // Get appropriate styles based on booking class
  //   const { baseStyle, headerStyle } = getCardStyle(bookingClass)
  //   const colorScheme = getColorScheme(bookingClass)
  //   const { accentColor, accentBg, accentBorder, accentHover, accentGradient } = colorScheme

  //   const getDisplayedFareName = () => {
      
  //     if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //       return bookingClass
  //     }

  //     // console.log(pricing)
  //     // console.log(selectedFare)

  //     // let segments = [];
  //     // selectedFare.selectedPricingSolutions.find((seg) =>{
  //     //   segments.push(seg.flight.flightDetails.segmentRefs)
  //     // })
  //     // console.log(segments)
  //     // console.log(pricing.flightDetails.segmentRefs)

  //     // const targetSegmentRefs = pricing.flightDetails.segmentRefs;

  //     // const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //     //   const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;
  //     //   console.log(currentSegmentRefs)
  //     //   console.log(targetSegmentRefs)
  //     //   // Check if both arrays contain the same elements (order-insensitive)
  //     //   return (
  //     //     Array.isArray(currentSegmentRefs) &&
  //     //     currentSegmentRefs.length === targetSegmentRefs.length &&
  //     //     currentSegmentRefs.every((ref) => targetSegmentRefs.includes(ref))
  //     //   );
  //     // });

  //     // console.log("Matched Segment Object:", matchedSegment);

  //     const targetSegmentRefs = pricing.segmentRefs;

  //     const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //       const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;

  //       // Sort both arrays for comparison (order-insensitive)
  //       const sortedCurrent = [...currentSegmentRefs].sort();
  //       const sortedTarget = [...targetSegmentRefs].sort();

  //       return (
  //         Array.isArray(sortedCurrent) &&
  //         sortedCurrent.length === sortedTarget.length &&
  //         sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //       );
  //     });

  //     // console.log("Matched Segment Object:", matchedSegment);

  //     const match = selectedFare.selectedPricingSolutions.find(
  //       (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0],
  //     )

  //     if (!match) {
  //       return bookingClass
  //     }

  //     if (tripType === "multi-city" && matchedSegment) {
  //       return fareNamesByGroup[direction] || bookingClass
  //     } else {
  //       if (direction === "outbound" && matchedSegment) {
  //         return fareNameOutbound || bookingClass
  //       } else if (direction === "inbound" && matchedSegment) {
  //         return fareNameInbound || bookingClass
  //       }
  //     }
  //     return bookingClass
  //   }

  //   const getDisplayedFarePricing = () => {

  //     if (!selectedFare || !selectedFare.selectedPricingSolutions) {
  //       return TotalPrice.toLocaleString()
  //     }

  //     console.log(selectedFare.selectedPricingSolutions[0].flight.flightDetails.segmentRefs[0])
  //     console.log(pricing)
  //     const match = selectedFare.selectedPricingSolutions.find(
  //       (seg) => seg.flight.flightDetails.segmentRefs[0] === pricing.segmentRefs[0],
  //     )

  //     if (!match) {
  //       return TotalPrice.toLocaleString()
  //     }

  //     const targetSegmentRefs = pricing.segmentRefs;

  //     const matchedSegment = selectedFare.selectedPricingSolutions.find((solution) => {
  //       const currentSegmentRefs = solution.flight.flightDetails.segmentRefs;

  //       // Sort both arrays for comparison (order-insensitive)
  //       const sortedCurrent = [...currentSegmentRefs].sort();
  //       const sortedTarget = [...targetSegmentRefs].sort();

  //       return (
  //         Array.isArray(sortedCurrent) &&
  //         sortedCurrent.length === sortedTarget.length &&
  //         sortedCurrent.every((ref, index) => ref === sortedTarget[index])
  //       );
  //     });

  //     // console.log("Matched Segment Object:", matchedSegment);


  //     if (tripType === "multi-city" && matchedSegment) {
  //       return farePricingsByGroup[direction] || TotalPrice.toLocaleString()
  //     } else {
  //       if (direction === "outbound" && matchedSegment) {
  //         return farePricingOutbound || TotalPrice.toLocaleString()
  //       } else if (direction === "inbound" && matchedSegment) {
  //         return farePricingInbound || TotalPrice.toLocaleString()
  //       }
  //     }
  //     return TotalPrice.toLocaleString()
  //   }
  //   let pricingSolution = null;

  //   const handleCardClick = async(e) => {
  //     // console.log(e)
  //     if (e.target.closest("button") || e.target.closest(".price-container")) {
  //       return
  //     }
  //     let pricings = null;

  //     if (pricing?.segmentDetails) {
  //       const selectedObsegment = pricing?.segmentDetails
  //       const selectedOutboundflights = []
  //       const reservationFlight = []

  //         selectedObsegment.forEach((obf) => {
  //           selectedOutboundflights.push(obf)
  //           reservationFlight.push(obf)
  //         })

  //         const outboundData = {
  //           flights: selectedOutboundflights,
  //           cabinClass: searchParams.bookingClass,
  //           adults: searchParams.adults,
  //           children: searchParams.children,
  //           infants: searchParams.infants,
  //           traceId: searchParams.traceId,
  //         }
  //         console.log("Outbound Data:", outboundData)

  //         const outboundResponse = await flightsPricing(outboundData)
  //         const outboundPricing = outboundResponse.data
  //         console.log("Outbound Pricing Solution:", outboundPricing?.pricing?.[0])    
  //         pricings = outboundPricing?.pricing?.[0];           
  //     }

  //     pricingSolution = pricings;
  //     if (isSelected) {
  //       handleSelectFlight(direction, null)
  //     } else {
  //       handleSelectFlight(direction, { flightDetails: pricing })
  //     }

      
  //     console.log(pricingSolution)
  //   }

  //   return (
  //     <div
  //       key={`${direction}-${tripKey}-${index}`}
  //       className={`${baseStyle} ${isSelected ? `ring-2 ring-${colorScheme.primary}-500` : ""}`}
  //       data-aos="fade-up"
  //       onClick={handleCardClick}
  //     >
  //       {/* Header with airline and price */}
  //       <div className={`flex justify-between items-center p-3 ${headerStyle}`}>
  //         <div className="flex items-center">
  //           <div
  //             className={`h-12 w-12 rounded-lg bg-white p-1 flex items-center justify-center shadow-xs mr-3 border ${accentBorder}`}
  //           >
  //             <img
  //               src={getAirlineLogo(pricing.segmentDetails?.[0].Carrier) || "/placeholder.svg"}
  //               alt={pricing.segmentDetails?.[0].Carrier}
  //               className="h-8 w-full object-contain"
  //             />
  //           </div>
  //           <div>
  //             <div className="flex items-center">
  //               <p className={`text-xs font-semibold ${accentColor} uppercase tracking-wider`}>
  //                 {pricing.segmentDetails?.[0].Carrier} •{" "}
  //                 {pricing.segmentDetails?.[0].FlightNumber}
  //                 {pricing.segmentDetails?.[1] &&
  //                   ` • ${pricing.segmentDetails?.[1].FlightNumber}`}
  //               </p>
  //               <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${accentBg} text-white`}>{bookingClass}</span>
  //             </div>
  //             <div className={`flex items-center text-xs ${accentColor} mt-0.5`}>
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-3 w-3 mr-1"
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
  //               </svg>
  //               {pricing.segmentDetails.length > 1
  //                 ? `Stops in ${pricing.segmentDetails
  //                     .slice(0, -1)
  //                     .map((leg) => leg.Destination)
  //                     .join(", ")}`
  //                 : "Nonstop"}
  //             </div>
  //           </div>
  //         </div>

  //         <div className="text-right price-container">
  //           {TotalPrice ? (
  //             <div>
  //               <p
  //                 className={`text-xl font-bold ${accentColor.replace("text-", "text-").replace("-600", "-700").replace("-500", "-700")}`}
  //               >
  //                 ₹{getDisplayedFarePricing()}
  //               </p>
  //               <p className={`flex items-center justify-end text-xs ${accentColor}`}>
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
  //                     d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 Total
  //               </p>
  //             </div>
  //           ) : (
  //             <div className="flex items-center">
  //               <svg className={`animate-spin h-3 w-3 ${accentColor} mr-1`} viewBox="0 0 24 24">
  //                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
  //                 <path
  //                   className="opacity-75"
  //                   fill="currentColor"
  //                   d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
  //                 ></path>
  //               </svg>
  //               <span className={`text-xs ${accentColor}`}>Loading...</span>
  //             </div>
  //           )}
  //         </div>
  //       </div>

  //       {/* Flight route */}
  //       <div className="p-3">
  //         <div className="flex items-center justify-between">
  //           {/* Departure */}
  //           <div className="text-center">
  //             <div className="flex items-center justify-center mb-0.5">
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className={`h-4 w-4 ${accentColor} mr-1`}
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
  //                 />
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
  //                 />
  //               </svg>
  //               <p className="text-base font-bold text-gray-800">{pricing.segmentDetails?.[0].Origin}</p>
  //             </div>
  //             <div className="flex items-center justify-center">
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className={`h-3 w-3 ${accentColor} mr-1`}
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                 />
  //               </svg>
  //               <p className="text-xs text-gray-600">
  //                 {new Date(pricing.segmentDetails?.[0].DepartureTime).toLocaleTimeString("en-US", {
  //                   hour: "2-digit",
  //                   minute: "2-digit",
  //                 })}
  //               </p>
  //             </div>
  //           </div>

  //           {/* Flight path */}
  //           <div className="mx-2 flex-1 relative">
  //             <div className="absolute inset-0 flex items-center">
  //               <div className={`w-full border-t border-dotted ${accentBorder}`}></div>
  //             </div>
  //             <div className="relative flex justify-center">
  //               <div
  //                 className={`${colorScheme.primary === "blue" ? "bg-blue-50" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100" : "bg-orange-50"} p-0.5`}
  //               >
  //                 <span
  //                   className={`text-xs ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-2 py-0.5 rounded-full flex items-center font-medium`}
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
  //                       d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                     />
  //                   </svg>
  //                   {duration}
  //                 </span>
  //               </div>
  //             </div>
  //           </div>

  //           {/* Arrival */}
  //           <div className="text-center">
  //             <div className="flex items-center justify-center mb-0.5">
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className={`h-4 w-4 ${accentColor} mr-1`}
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
  //                 />
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
  //                 />
  //               </svg>
  //               <p className="text-base font-bold text-gray-800">
  //                 {pricing.segmentDetails[pricing.segmentDetails.length - 1].Destination}
  //               </p>
  //             </div>
  //             <div className="flex items-center justify-center">
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className={`h-3 w-3 ${accentColor} mr-1`}
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
  //                 />
  //               </svg>
  //               <p className="text-xs text-gray-600">
  //                 {new Date(
  //                   pricing.segmentDetails[pricing.segmentDetails.length - 1].ArrivalTime,
  //                 ).toLocaleTimeString("en-US", {
  //                   hour: "2-digit",
  //                   minute: "2-digit",
  //                 })}
  //               </p>
  //             </div>
  //           </div>
  //         </div>

  //         <div className="mt-2 text-center">
  //           <p className={`text-xs ${accentColor} flex items-center justify-center`}>
  //             <svg
  //               xmlns="http://www.w3.org/2000/svg"
  //               className="h-3 w-3 mr-1"
  //               fill="none"
  //               viewBox="0 0 24 24"
  //               stroke="currentColor"
  //             >
  //               <path
  //                 strokeLinecap="round"
  //                 strokeLinejoin="round"
  //                 strokeWidth={2}
  //                 d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
  //               />
  //             </svg>
  //             {formatDate(pricing.segmentDetails?.[0].DepartureTime)}
  //           </p>
  //         </div>
  //       </div>

  //       {/* Footer with actions */}
  //       <div className="px-3 pb-3">
  //         <div className="flex justify-between items-center">
  //           <span
  //             className={`text-xs font-semibold py-1 px-2 rounded-full bg-gradient-to-r ${accentGradient} text-white flex items-center shadow-xs`}
  //           >
  //             <svg
  //               xmlns="http://www.w3.org/2000/svg"
  //               className="h-3 w-3 mr-0.5"
  //               fill="none"
  //               viewBox="0 0 24 24"
  //               stroke="currentColor"
  //             >
  //               <path
  //                 strokeLinecap="round"
  //                 strokeLinejoin="round"
  //                 strokeWidth={2}
  //                 d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
  //               />
  //             </svg>
  //             {getDisplayedFareName()}
  //           </span>

  //           <div className="flex space-x-2">
  //             <button
  //               onClick={(e) => {
  //                 e.stopPropagation()
  //                 handlePreviewPricing(direction, { flightDetails: pricing.flightDetails })
  //               }}
  //               className={`text-xs ${colorScheme.primary === "blue" ? "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200" : "bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100"} font-medium px-2 py-1 rounded-md hover:shadow-xs transition flex items-center border`}
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-3 w-3 mr-0.5"
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                 />
  //               </svg>
  //               Pricing
  //             </button>
  //             <button
  //               onClick={(e) => {
  //                 e.stopPropagation()
  //                 if (isSelected) {
  //                   handleSelectFlight(direction, null)
  //                 } else {
  //                   handleSelectFlight(direction, { flightDetails: pricing.flightDetails })
  //                 }
  //               }}
  //               className={`text-xs font-medium px-3 py-1.5 rounded-md hover:shadow-sm transition flex items-center ${
  //                 isSelected ? "bg-green-500 text-white" : `bg-gradient-to-r ${accentGradient} text-white`
  //               }`}
  //             >
  //               <svg
  //                 xmlns="http://www.w3.org/2000/svg"
  //                 className="h-3 w-3 mr-0.5"
  //                 fill="none"
  //                 viewBox="0 0 24 24"
  //                 stroke="currentColor"
  //               >
  //                 <path
  //                   strokeLinecap="round"
  //                   strokeLinejoin="round"
  //                   strokeWidth={2}
  //                   d={isSelected ? "M5 13l4 4L19 7" : "M12 19l9 2-9-18-9 18 9-2zm0 0v-8"}
  //                 />
  //               </svg>
  //               {isSelected ? "Selected" : "Select"}
  //             </button>
  //           </div>
  //         </div>
  //       </div>

  //       {/* Expanded details */}
  //       {isSelected && (
  //         <div
  //           className={`${colorScheme.primary === "blue" ? "bg-blue-50 border-blue-100" : colorScheme.primary === "orange" && bookingClass === "First" ? "bg-orange-100 border-orange-200" : "bg-orange-50 border-orange-100"} border-t p-3 transition-all duration-300`}
  //         >
  //           <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //             <svg
  //               xmlns="http://www.w3.org/2000/svg"
  //               className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
  //               fill="none"
  //               viewBox="0 0 24 24"
  //               stroke="currentColor"
  //             >
  //               <path
  //                 strokeLinecap="round"
  //                 strokeLinejoin="round"
  //                 strokeWidth={2}
  //                 d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //               />
  //             </svg>
  //             Flight Details
  //           </h3>

  //           {pricing.segmentDetails.map((leg, legIndex) => (
  //             <div key={leg.Key} className="mb-3 last:mb-0">
  //               <div className="flex items-start">
  //                 <div
  //                   className={`h-5 w-5 rounded-full bg-gradient-to-r ${accentGradient} flex items-center justify-center mr-2 mt-0.5`}
  //                 >
  //                   <span className="text-[10px] font-medium text-white">{legIndex + 1}</span>
  //                 </div>
  //                 <div className="flex-1">
  //                   <div className="flex justify-between items-start">
  //                     <div>
  //                       <p className="font-medium text-gray-800 text-xs flex items-center">
  //                         <svg
  //                           xmlns="http://www.w3.org/2000/svg"
  //                           className={`h-3.5 w-3.5 mr-1 ${accentColor}`}
  //                           fill="none"
  //                           viewBox="0 0 24 24"
  //                           stroke="currentColor"
  //                         >
  //                           <path
  //                             strokeLinecap="round"
  //                             strokeLinejoin="round"
  //                             strokeWidth={2}
  //                             d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
  //                           />
  //                         </svg>
  //                         {leg.Origin} → {leg.Destination}
  //                       </p>
  //                       <p className={`text-[11px] ${accentColor} flex items-center mt-0.5`}>
  //                         <svg
  //                           xmlns="http://www.w3.org/2000/svg"
  //                           className="h-2.5 w-2.5 mr-0.5"
  //                           fill="none"
  //                           viewBox="0 0 24 24"
  //                           stroke="currentColor"
  //                         >
  //                           <path
  //                             strokeLinecap="round"
  //                             strokeLinejoin="round"
  //                             strokeWidth={2}
  //                             d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                           />
  //                         </svg>
  //                         {leg.Carrier} {leg.FlightNumber} • {leg.Equipment || "N/A"}
  //                       </p>
  //                     </div>
  //                     <span
  //                       className={`text-[11px] ${headerStyle.replace("bg-gradient-to-r ", "bg-gradient-to-r ")} ${accentColor} px-1.5 py-0.5 rounded flex items-center font-medium`}
  //                     >
  //                       <svg
  //                         xmlns="http://www.w3.org/2000/svg"
  //                         className="h-2.5 w-2.5 mr-0.5"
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
  //                       {calculateDuration(leg.DepartureTime, leg.ArrivalTime)}
  //                     </span>
  //                   </div>

  //                   <div className="mt-2 grid grid-cols-2 gap-2">
  //                     <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
  //                       <p className={`text-[11px] ${accentColor} flex items-center`}>
  //                         <svg
  //                           xmlns="http://www.w3.org/2000/svg"
  //                           className="h-2.5 w-2.5 mr-0.5 transform rotate-45"
  //                           fill="none"
  //                           viewBox="0 0 24 24"
  //                           stroke="currentColor"
  //                         >
  //                           <path
  //                             strokeLinecap="round"
  //                             strokeLinejoin="round"
  //                             strokeWidth={2}
  //                             d="M5 10l7-7m0 0l7 7m-7-7v18"
  //                           />
  //                         </svg>
  //                         Departure
  //                       </p>
  //                       <p className="text-xs font-medium text-gray-800 mt-0.5">
  //                         {new Date(leg.DepartureTime).toLocaleTimeString("en-US", {
  //                           hour: "2-digit",
  //                           minute: "2-digit",
  //                         })}
  //                       </p>
  //                     </div>
  //                     <div className={`bg-white p-1.5 rounded-md border ${accentBorder}`}>
  //                       <p className={`text-[11px] ${accentColor} flex items-center`}>
  //                         <svg
  //                           xmlns="http://www.w3.org/2000/svg"
  //                           className="h-2.5 w-2.5 mr-0.5 transform -rotate-45"
  //                           fill="none"
  //                           viewBox="0 0 24 24"
  //                           stroke="currentColor"
  //                         >
  //                           <path
  //                             strokeLinecap="round"
  //                             strokeLinejoin="round"
  //                             strokeWidth={2}
  //                             d="M19 14l-7 7m0 0l-7-7m7 7V3"
  //                           />
  //                         </svg>
  //                         Arrival
  //                       </p>
  //                       <p className="text-xs font-medium text-gray-800 mt-0.5">
  //                         {new Date(leg.ArrivalTime).toLocaleTimeString("en-US", {
  //                           hour: "2-digit",
  //                           minute: "2-digit",
  //                         })}
  //                       </p>
  //                     </div>
  //                   </div>
  //                 </div>
  //               </div>
  //             </div>
  //           ))}

  //           {pricingSolution?.['air:AirPricingInfo'].map((pricingInfo) =>{

  //           })}

  //           {TotalPrice && (
  //             <div className={`mt-3 pt-3 border-t ${accentBorder}`}>
  //               <h3 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className={`h-3.5 w-3.5 ${accentColor} mr-1.5`}
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  //                   />
  //                 </svg>
  //                 Price Breakdown
  //               </h3>
  //               <div className="space-y-1.5">
  //                 <div className="flex justify-between text-xs">
  //                   <span className={`${accentColor}`}>Base Fare</span>
  //                   <span className="font-medium">₹{BasePrice}</span> 
  //                   {/* (Number.parseFloat(price) * 0.85).toFixed(2) */}
  //                 </div>
  //                 <div className="flex justify-between text-xs">
  //                   <span className={`${accentColor}`}>Taxes & Fees</span>
  //                   <span className="font-medium">₹{taxes}</span> 
  //                   {/* (Number.parseFloat(price) * 0.15).toFixed(2) */}
  //                 </div>
  //                 <div className={`flex justify-between text-xs font-semibold pt-2 mt-1 border-t ${accentBorder}`}>
  //                   <span className="text-gray-800">Total</span>
  //                   <span className={accentColor.replace("text-", "text-")}>₹{TotalPrice}</span>
  //                 </div>
  //               </div>

  //               <button
  //                 onClick={(e) => {
  //                   e.stopPropagation()
  //                   handleBookNow()
  //                 }}
  //                 className={`mt-3 w-full bg-gradient-to-r ${accentGradient} text-white py-2 rounded-md font-medium hover:shadow-sm transition flex items-center justify-center text-sm ${accentHover}`}
  //               >
  //                 <svg
  //                   xmlns="http://www.w3.org/2000/svg"
  //                   className="h-3.5 w-3.5 mr-1.5"
  //                   fill="none"
  //                   viewBox="0 0 24 24"
  //                   stroke="currentColor"
  //                 >
  //                   <path
  //                     strokeLinecap="round"
  //                     strokeLinejoin="round"
  //                     strokeWidth={2}
  //                     d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
  //                   />
  //                 </svg>
  //                 Book Now
  //               </button>
  //             </div>
  //           )}
  //         </div>
  //       )}
  //     </div>
  //   )
  // }








