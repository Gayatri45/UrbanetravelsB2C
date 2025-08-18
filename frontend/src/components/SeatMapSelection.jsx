// "use client"

// import { useState, useEffect, useRef } from "react"
// import { AlertCircle, ChevronLeft, ChevronRight, Users, Calendar, Plane, Clock, User, Baby, BabyIcon as Child, CheckCircle, XCircle } from 'lucide-react'
// import planeVertical4 from "../assets/plane-top-big.svg"
// import planeVertical from "../assets/plane-top-small.svg"
// import planebottom from "../assets/plane-bottom2.svg"
// import SeatSelectedSvg from "../assets/seatavailable.svg"
// import SeatUnavailableSvg from "../assets/seatUnavailable.svg"
// import aisleExtraLegroom from "../assets/aisle-extralegroom.svg"
// import aislePreferred from "../assets/aisle-preferred.svg"
// import aisleStandard from "../assets/aisle-standard.svg"
// import windowExtraLegroom from "../assets/window-extralegroom.svg"
// import windowPreferred from "../assets/window-preferred.svg"
// import windowStandard from "../assets/window-standard.svg"
// import middleExtraLegroom from "../assets/middle-extralegroom.svg"
// import middlePreferred from "../assets/middle-preferred.svg"
// import middleStandard from "../assets/middle-standard.svg"

// const SeatMapSelection = ({ seatData, passengers, onSeatSelect, selectedSeats: initialSelectedSeats }) => {
//   const [activeSegmentIndex, setActiveSegmentIndex] = useState(0)
//   const [selectedPassenger, setSelectedPassenger] = useState(null)
//   const [seatMaps, setSeatMaps] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [showSeatInfo, setShowSeatInfo] = useState(null)
//   const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
//   const [selectedSeats, setSelectedSeats] = useState({})
//   const [IsSeatSelect, SetIsSeatSelect] = useState(false)
//   const seatMapRef = useRef(null)
//   const [error, setError] = useState(null)
//   const [showSuccessMessage, setShowSuccessMessage] = useState(false)
//   const [successMessage, setSuccessMessage] = useState("") 

//   const searchTravelers = passengers[0]?.searchTravelers;
//   // Process passengers and associate them with their respective AirSegmentRef
//   const allPassengers = []
//     .concat(searchTravelers || []) // Normalize to array
//     .map((traveler) => {
//       const nameObj = traveler?.["common_v52_0:Name"] || {}
//       const firstName = nameObj.First || "Unknown"
//       const lastName = nameObj.Last || "Unknown"
//       const travelerType = traveler?.Code || "ADT" // Default to ADT if missing

//       return {
//         ...traveler,
//         firstName,
//         lastName,
//         type:
//           travelerType === "ADT"
//             ? "adult"
//             : travelerType === "CNN"
//             ? "child"
//             : travelerType === "INF"
//             ? "infant"
//             : "other",
//         id: `${travelerType.toLowerCase()}-${firstName}-${lastName}-${traveler.Key}`,
//         key: traveler?.Key,
//         travelerType,
//       }
//     })

//   // Handle mouse movement for tooltip positioning
//   useEffect(() => {
//     const handleMouseMove = (e) => {
//       setMousePosition({ x: e.clientX, y: e.clientY })
//     }

//     if (showSeatInfo) {
//       document.addEventListener("mousemove", handleMouseMove)
//       return () => document.removeEventListener("mousemove", handleMouseMove)
//     }
//   }, [showSeatInfo])

//   // Initialize with previously selected seats if available
//   useEffect(() => {
//     if (initialSelectedSeats && Object.keys(initialSelectedSeats).length > 0) {
//       setSelectedSeats(initialSelectedSeats)
//       SetIsSeatSelect(true)
//     }
//   }, [initialSelectedSeats])

//   // Function to determine aisle placement dynamically
//   const determineAisleLayout = (columns) => {
//     const sortedColumns = [...columns].sort()
//     const columnsWithAisles = []

//     for (let i = 0; i < sortedColumns.length; i++) {
//       const currentCol = sortedColumns[i]
//       const nextCol = sortedColumns[i + 1]

//       columnsWithAisles.push(currentCol)

//       if (nextCol) {
//         if (
//           (currentCol === "C" && nextCol === "D") ||
//           (currentCol === "F" && nextCol === "G") ||
//           (currentCol === "C" && nextCol > "D") ||
//           (currentCol === "F" && nextCol > "G")
//         ) {
//           columnsWithAisles.push("aisle")
//         }
//       }
//     }

//     return columnsWithAisles
//   }

//   const determineAisleLayouts = (facilitiesForColumns) => {
//     const columnsWithAisles = []

//     facilitiesForColumns.forEach((item) => {
//       if (item.Type === "Aisle") {
//         columnsWithAisles.push("aisle")
//       } else if (item.Type === "Seat" && item.SeatCode) {
//         const columnLetter = item.SeatCode.split("-")[1]
//         if (columnLetter) {
//           columnsWithAisles.push(columnLetter)
//         }
//       }
//     })

//     return columnsWithAisles
//   }

//   useEffect(() => {
//     if (seatData && Array.isArray(seatData) && seatData.length > 0) {
//       setLoading(true)
//       const parseSeatMaps = () => {
//         try {
//           const maps = [];
//           let mapIndex = 0;

//           seatData.forEach((dataItem, dataIndex) => {
//             const segments = Array.isArray(dataItem?.["air:AirSegment"]) 
//               ? dataItem["air:AirSegment"] 
//               : dataItem?.["air:AirSegment"] 
//               ? [dataItem["air:AirSegment"]] 
//               : [];
//             const rows = Array.isArray(dataItem?.["air:Rows"]) 
//               ? dataItem["air:Rows"] 
//               : dataItem?.["air:Rows"] 
//               ? [dataItem["air:Rows"]] 
//               : [];
//             const optionalServiceList = dataItem?.["air:OptionalServices"]?.['air:OptionalService'];
//             const optionalServicesArray = Array.isArray(optionalServiceList)
//               ? optionalServiceList
//               : optionalServiceList
//               ? [optionalServiceList]
//               : [];

//             // Match segments and optional services to rows
//             rows.forEach((row) => {
//               const matchingSegment = segments.find((seg) => seg?.Key === row?.SegmentRef);
//               row.segment = matchingSegment || null;

//               const matchedOptionalServices = optionalServicesArray.filter((opt) => {
//                 const serviceData = opt?.['common_v52_0:ServiceData'];
//                 return serviceData?.AirSegmentRef === row?.SegmentRef;
//               });

//               row.optionalService = matchedOptionalServices;
//             });

//             // Process each segment in order
//             segments.forEach((segment, segmentIndex) => {
//               const matchingRows = rows.filter((row) => row.SegmentRef === segment.Key);
              
//               matchingRows.forEach((data, rowIndex) => {
//                 const airSegment = segment;
//                 const rowArray = Array.isArray(data["air:Row"]) ? data["air:Row"] : data["air:Row"] ? [data["air:Row"]] : [];

//                 const flight = {
//                   carrier: airSegment?.Carrier || "Unknown",
//                   flightNumber: airSegment?.FlightNumber || "Unknown",
//                   origin: airSegment?.Origin || "Unknown",
//                   destination: airSegment?.Destination || "Unknown",
//                   departureTime: airSegment?.DepartureTime || new Date().toISOString(),
//                   arrivalTime: airSegment?.ArrivalTime || new Date().toISOString(),
//                   aircraft: airSegment?.Equipment || "Aircraft",
//                   duration: calculateDuration(
//                     airSegment?.DepartureTime || new Date().toISOString(),
//                     airSegment?.ArrivalTime || new Date().toISOString(),
//                   ),
//                 };

//                 let optService = [];
//                 const groupedByTraveler = data?.optionalService?.reduce((acc, service) => {
//                   const travelerRef = service?.["common_v52_0:ServiceData"]?.BookingTravelerRef;
//                   if (!travelerRef) return acc;
//                   if (!acc[travelerRef]) {
//                     acc[travelerRef] = [];
//                   }
//                   acc[travelerRef].push(service);
//                   return acc;
//                 }, {});

//                 if (groupedByTraveler) {
//                   optService = Object.entries(groupedByTraveler).map(([travelerRefKey, services]) => ({
//                     travelerRefKey,
//                     services,
//                   }));
//                 }

//                 const processedRows = [];
//                 const rowsByNumber = {};
//                 rowArray.forEach((row) => {
//                   if (!rowsByNumber[row.Number]) {
//                     rowsByNumber[row.Number] = [];
//                   }
//                   rowsByNumber[row.Number].push(row);
//                 });

//                 let totalColumn = 0;
//                 let facility = null;
//                 Object.entries(rowsByNumber).forEach(([rowNumber, rowGroup]) => {
//                   rowGroup.forEach((row, groupIndex) => {
//                     const facilities = Array.isArray(row["air:Facility"]) 
//                       ? row["air:Facility"] 
//                       : row["air:Facility"] 
//                       ? [row["air:Facility"]] 
//                       : [];
//                     facility = facilities;
//                     const travelerRef = row.SearchTravelerRef || "unknown";
//                     const uniqueRowId = `${rowNumber}-${travelerRef}-${groupIndex}`;
//                     totalColumn = 0;
//                     processedRows.push({
//                       rowNumber: row.Number,
//                       uniqueRowId: uniqueRowId,
//                       travelerRef: travelerRef,
//                       seats: facilities
//                         .filter((facility) => facility.Type === "Seat")
//                         .map((facility) => {
//                           totalColumn = totalColumn + 1;
//                           const seatCode = facility.SeatCode || "";
//                           const availability = facility.Availability || "Available";
//                           const characteristics = Array.isArray(facility["air:Characteristic"])
//                             ? facility["air:Characteristic"].map((char) => char.Value)
//                             : [];
//                           const uniqueSeatId = `${seatCode}-${travelerRef}-${groupIndex}`;

//                           let price = 0;
//                           let optionalServices = null;
//                           let optionalServicess = null;
//                           let tf = null;

//                           optService.forEach(({ travelerRefKey, services }) => {
//                             if (travelerRefKey === travelerRef) {
//                               optionalServicess = services;
//                               tf = travelerRef;
//                             }
//                           });

//                           if (facility.OptionalServiceRef && Array.isArray(optionalServicess)) {
//                             const optionalService = optionalServicess.find(
//                               (os) => os.Key?.trim() === facility.OptionalServiceRef?.trim()
//                             );
//                             if (optionalService) {
//                               price = Number.parseFloat(optionalService.TotalPrice.replace("INR", ""));
//                               optionalServices = optionalService;
//                             }
//                           }

//                           return {
//                             number: seatCode,
//                             uniqueId: uniqueSeatId,
//                             available: availability === "Available",
//                             characteristics: characteristics,
//                             type: characteristics.includes("ExtraLegRoom")
//                               ? "extraLegroom"
//                               : characteristics.includes("Preferential")
//                               ? "preferred"
//                               : "standard",
//                             position: characteristics.includes("Aisle")
//                               ? "aisle"
//                               : characteristics.includes("Window")
//                               ? "window"
//                               : "middle",
//                             price: price,
//                             unavailable: availability !== "Available",
//                             booked: availability === "Booked",
//                             blocked: availability === "Blocked",
//                             travelerRef: travelerRef,
//                             optionalServices: optionalServices,
//                           };
//                         }),
//                     });
//                   });
//                 });

//                 const allColumns = new Set();
//                 processedRows.forEach((row) => {
//                   row.seats.forEach((seat) => {
//                     const seatColumn = seat.number.split("-")[1];
//                     if (seatColumn) {
//                       allColumns.add(seatColumn);
//                     }
//                   });
//                 });

//                 const columnsWithAisles = determineAisleLayout(Array.from(allColumns));
//                 const colums = determineAisleLayouts(facility || []);

//                 maps.push({
//                   id: `${mapIndex}`,
//                   segmentRef: airSegment?.Key || `segment-${mapIndex}`,
//                   flight: flight,
//                   seats: processedRows,
//                   columns: colums.length,
//                   columnLetters: colums,
//                   columnsLet: colums,
//                 });

//                 mapIndex++;
//               });
//             });
//           });

//           setSeatMaps(maps);

//           if (!initialSelectedSeats || Object.keys(initialSelectedSeats).length === 0) {
//             const initialSelectedSeats = {};
//             maps.forEach((map) => {
//               initialSelectedSeats[map.id] = [];
//             });
//             setSelectedSeats(initialSelectedSeats);
//           }

//           setLoading(false);
//           if (allPassengers.length > 0) {
//             const firstNonInfant = allPassengers.find((p) => p.type !== "infant");
//             if (firstNonInfant) {
//               setSelectedPassenger(firstNonInfant);
//             } else if (allPassengers.length > 0) {
//               setSelectedPassenger(allPassengers[0]);
//             }
//           }
//         } catch (err) {
//           console.error("Error parsing seat maps:", err);
//           setError("Failed to load seat maps. Please try again.");
//           setLoading(false);
//         }
//       };

//       setTimeout(parseSeatMaps, 500);
//     } else {
//       setLoading(false);
//       setError("No seat data available.");
//     }
//   }, [seatData, passengers, initialSelectedSeats]);

//   // Update selected passenger when active segment changes
//   useEffect(() => {
//     if (seatMaps.length > 0) {
//       const firstNonInfant = allPassengers.find((p) => p.type !== "infant");
//       if (firstNonInfant) {
//         setSelectedPassenger(firstNonInfant);
//       } else if (allPassengers.length > 0) {
//         setSelectedPassenger(allPassengers[0]);
//       } else {
//         setSelectedPassenger(null);
//       }
//     }
//   }, [activeSegmentIndex, seatMaps]);

//   const calculateDuration = (departureTime, arrivalTime) => {
//     try {
//       const departure = new Date(departureTime);
//       const arrival = new Date(arrivalTime);
//       const durationMs = arrival - departure;
//       const hours = Math.floor(durationMs / (1000 * 60 * 60));
//       const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
//       return `${hours}h ${minutes}m`;
//     } catch (e) {
//       return "2h 30m";
//     }
//   };

//   const getSeatStatus = (seat, segmentIndex) => {
//     const segmentId = segmentIndex.toString();
//     const seatSegmentRef = seat.optionalServices?.["common_v52_0:ServiceData"]?.AirSegmentRef;
//     const seatNumber = seat.number;

//     const isSelected = selectedSeats[segmentId]?.some(
//       (s) =>
//         s.seatNumber === seatNumber &&
//         s.optionalService?.["common_v52_0:ServiceData"]?.AirSegmentRef === seatSegmentRef
//     );

//     if (seat.unavailable) return "unavailable";
//     if (seat.blocked) return "blocked";
//     if (seat.booked) return "booked";
//     if (isSelected) return "selected";
//     return "available";
//   };

//   const handleSeatClick = (seat, status) => {
//     if (status === "selected") {
//       setError("This seat is already selected by another passenger.");
//       alert("This seat is already selected by another passenger.");
//       return;
//     }
//     setError(null);
//     setSuccessMessage("");

//     if (!selectedPassenger || !seat.available) {
//       setError("Please select a valid passenger and available seat.");
//       return;
//     }

//     if (selectedPassenger.type === "infant") {
//       setError("Infants must sit on an adult passenger's lap and cannot have their own seat.");
//       return;
//     }

//     const segmentId = activeSegmentIndex.toString();
//     const updatedSeats = { ...selectedSeats };

//     if (!updatedSeats[segmentId]) {
//       updatedSeats[segmentId] = [];
//     }

//     const existingIndex = updatedSeats[segmentId].findIndex(
//       (s) => s.passengerId === selectedPassenger.id
//     );

//     if (existingIndex >= 0) {
//       updatedSeats[segmentId][existingIndex] = {
//         ...updatedSeats[segmentId][existingIndex],
//         seatNumber: seat.number,
//         uniqueSeatId: seat.uniqueId,
//         price: seat.price,
//         optionalService: seat.optionalServices,
//       };
//       setSuccessMessage(`Seat ${seat.number} updated for ${selectedPassenger.firstName}.`);
//     } else {
//       updatedSeats[segmentId].push({
//         passengerId: selectedPassenger.id,
//         passengerName: `${selectedPassenger.firstName} ${selectedPassenger.lastName}`,
//         passengerType: selectedPassenger.type,
//         seatNumber: seat.number,
//         uniqueSeatId: seat.uniqueId,
//         price: seat.price,
//         optionalService: seat.optionalServices,
//         segmentInfo: {
//           origin: seatMaps[activeSegmentIndex].flight.origin,
//           destination: seatMaps[activeSegmentIndex].flight.destination,
//           carrier: seatMaps[activeSegmentIndex].flight.carrier,
//           flightNumber: seatMaps[activeSegmentIndex].flight.flightNumber,
//         },
//       });
//       setSuccessMessage(`Seat ${seat.number} selected for ${selectedPassenger.firstName}.`);
//     }

//     setSelectedSeats(updatedSeats);
//     SetIsSeatSelect(true);
//     setShowSuccessMessage(true);
//     setTimeout(() => setShowSuccessMessage(false), 3000);

//     const passengersWithoutSeats = allPassengers.filter(
//       (p) =>
//         p.type !== "infant" &&
//         !updatedSeats[segmentId]?.some((s) => s.passengerId === p.id)
//     );

//     if (passengersWithoutSeats.length > 0) {
//       setSelectedPassenger(passengersWithoutSeats[0]);
//     }

//     if (onSeatSelect) {
//       onSeatSelect(updatedSeats);
//     }
//   };

//   const getPassengerSeat = (passenger, segmentIndex) => {
//     const segmentId = segmentIndex.toString();
//     const seat = selectedSeats[segmentId]?.find((s) => s.passengerId === passenger.id);
//     return seat ? seat.seatNumber : "Not selected";
//   };

//   const nextSegment = () => {
//     if (activeSegmentIndex < seatMaps.length - 1) {
//       setActiveSegmentIndex(activeSegmentIndex + 1);
//     }
//   };

//   const prevSegment = () => {
//     if (activeSegmentIndex > 0) {
//       setActiveSegmentIndex(activeSegmentIndex - 1);
//     }
//   };

//   const getColumnCount = (seatMap) => {
//     if (!seatMap || !seatMap.seats || seatMap.seats.length === 0) return 0;

//     const allSeats = seatMap.seats.flatMap((row) => row.seats);
//     const columns = new Set();

//     allSeats.forEach((seat) => {
//       const seatColumn = seat.number.split("-")[1];
//       if (seatColumn) columns.add(seatColumn);
//     });

//     return columns.size;
//   };

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="text-center">
//           <div className="spinner-border text-orange-500 mb-3" role="status">
//             <svg
//               className="animate-spin h-8 w-8 text-orange-500"
//               xmlns="http://www.w3.org/2000/svg"
//               fill="none"
//               viewBox="0 0 24 24"
//             >
//               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//               <path
//                 className="opacity-75"
//                 fill="currentColor"
//                 d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//               ></path>
//             </svg>
//           </div>
//           <p className="text-gray700">Loading seat maps...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!seatMaps || seatMaps.length === 0) {
//     return (
//       <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 my-4">
//         <div className="flex items-start">
//           <AlertCircle className="text-orange-500 w-6 h-6 mr-3 mt-0.5" />
//           <div>
//             <p className="font-medium text-orange-800">No seat maps available</p>
//             <p className="text-orange-700 mt-1">
//               We couldn't retrieve seat mapstotal for this flight. Please continue to the next step or contact customer
//               support for assistance.
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const activeSeatMap = seatMaps[activeSegmentIndex];
//   const currentSegmentId = activeSegmentIndex.toString();
//   const totalPassengersNeedingSeats = allPassengers.filter((p) => p.type !== "infant").length;
//   const selectedSeatsCount = selectedSeats[currentSegmentId]?.length || 0;
//   const remainingSeatsToSelect = totalPassengersNeedingSeats - selectedSeatsCount;
//   const columnCount = getColumnCount(activeSeatMap);
//   const gridTemplate = `repeat(${activeSeatMap.columnLetters.length}, minmax(0, 1fr))`;

//   return (
//     <div className="space-y-6">
//       {error && (
//         <div className="text-red-600 bg-red-100 border border-red-300 rounded p-2 my-2">
//           {error}
//         </div>
//       )}

//       {showSuccessMessage && (
//         <div className="text-green-600 bg-green-100 border border-green-300 rounded p-2 my-2">
//           {successMessage}
//         </div>
//       )}

//       {seatMaps.length > 1 && (
//         <div className="flex items-center justify-between border-b border-gray-200 pb-2">
//           <button
//             className="p-2 text-gray-600 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
//             onClick={prevSegment}
//             disabled={activeSegmentIndex === 0}
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>

//           <div className="flex overflow-x-auto scrollbar-hide space-x-2">
//             {seatMaps.map((seatMap, index) => (
//               <button
//                 key={seatMap.id}
//                 className={`py-2 px-4 whitespace-nowrap font-medium rounded-t-lg text-sm ${
//                   activeSegmentIndex === index
//                     ? "border-b-2 border-orange-500 text-orange-500 bg-orange-50"
//                     : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
//                 }`}
//                 onClick={() => setActiveSegmentIndex(index)}
//               >
//                 {seatMap.flight.origin} - {seatMap.flight.destination}
//                 <span className="ml-2 text-xs text-gray-500">
//                   {seatMap.flight.carrier} {seatMap.flight.flightNumber}
//                 </span>
//               </button>
//             ))}
//           </div>

//           <button
//             className="p-2 text-gray-600 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
//             onClick={nextSegment}
//             disabled={activeSegmentIndex === seatMaps.length - 1}
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>
//       )}

//       <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl shadow-sm">
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
//           <div className="flex-1">
//             <div className="flex items-center space-x-3 mb-2">
//               <div className="w-3 h-3 rounded-full text-blue-700">
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   width="18"
//                   height="18"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   className="lucide lucide-route-icon lucide-route"
//                 >
//                   <circle cx="6" cy="19" r="3" />
//                   <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
//                   <circle cx="18" cy="5" r="3" />
//                 </svg>
//               </div>
//               <h3 className="font-bold text-xl text-gray-800">
//                 {activeSeatMap.flight.origin} → {activeSeatMap.flight.destination}
//               </h3>
//             </div>
//             <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
//               <span className="bg-white px-3 py-1 rounded-full font-medium">
//                 {activeSeatMap.flight.carrier} {activeSeatMap.flight.flightNumber}
//               </span>
//               <span className="flex items-center">
//                 <Calendar className="w-4 h-4 mr-1" />
//                 {new Date(activeSeatMap.flight.departureTime).toLocaleDateString("en-US", {
//                   weekday: "short",
//                   month: "short",
//                   day: "numeric",
//                 })}
//               </span>
//             </div>
//           </div>
//           <div className="mt-4 md:mt-0">
//             <div className="bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center shadow-md">
//               <Users className="w-4 h-4 mr-2" />
//               {remainingSeatsToSelect > 0 ? (
//                 <span>
//                   Select {remainingSeatsToSelect} more seat{remainingSeatsToSelect !== 1 ? "s" : ""}
//                 </span>
//               ) : (
//                 <span className="flex items-center">
//                   <CheckCircle className="w-4 h-4 mr-1" />
//                   All passengers seated
//                 </span>
//               )}
//             </div>
//           </div>
//         </div>
//         <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
//           <div className="bg-white p-3 rounded-lg shadow-sm">
//             <div className="text-xs text-gray-500 uppercase tracking-wide">Aircraft</div>
//             <div className="font-semibold text-gray-800">{activeSeatMap.flight.aircraft}</div>
//           </div>
//           <div className="bg-white p-3 rounded-lg shadow-sm">
//             <div className="text-xs text-gray-500 uppercase tracking-wide">Duration</div>
//             <div className="font-semibold text-gray-800 flex items-center">
//               <Clock className="w-4 h-4 mr-1" />
//               {activeSeatMap.flight.duration}
//             </div>
//           </div>
//           <div className="bg-white p-3 rounded-lg shadow-sm">
//             <div className="text-xs text-gray-500 uppercase tracking-wide">Departure</div>
//             <div className="font-semibold text-gray-800 flex items-center">
//               <Plane className="w-4 h-4 mr-1" />
//               {new Date(activeSeatMap.flight.departureTime).toLocaleTimeString([], {
//                 hour: "2-digit",
//                 minute: "2-digit",
//               })}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="flex flex-col md:flex-row gap-6">
//         <div className="md:w-1/3">
//           <h3 className="font-bold text-lg mb-4 text-gray-800">Select Passenger</h3>
//           <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
//             {allPassengers.map((passenger) => {
//               const seatNumber = getPassengerSeat(passenger, activeSegmentIndex);
//               const hasSelectedSeat = seatNumber !== "Not selected";

//               return (
//                 <div
//                   key={passenger.id}
//                   className={`p-4 rounded-xl cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${
//                     selectedPassenger?.id === passenger.id
//                       ? "bg-orange-100 border-2 border-orange-300 shadow-md"
//                       : hasSelectedSeat
//                       ? "bg-green-50 border-2 border-green-200 hover:border-green-300 shadow-sm"
//                       : "bg-white border-2 border-gray-200 hover:border-orange-200 shadow-sm"
//                   }`}
//                   onClick={() => setSelectedPassenger(passenger)}
//                 >
//                   <div className="flex justify-between items-center">
//                     <div>
//                       <p className="font-bold text-gray-800">
//                         {passenger.firstName} {passenger.lastName}
//                       </p>
//                       <p className="text-sm text-gray-600 capitalize font-medium flex items-center">
//                         {passenger.type === "adult" ? (
//                           <User className="w-4 h-4 mr-1" />
//                         ) : passenger.type === "child" ? (
//                           <Child className="w-4 h-4 mr-1" />
//                         ) : (
//                           <Baby className="w-4 h-4 mr-1" />
//                         )}
//                         {passenger.type}
//                       </p>
//                     </div>
//                     <div className="text-right">
//                       <p className="text-sm font-bold">
//                         Seat:{" "}
//                         <span
//                           className={`px-2 py-1 rounded-full text-xs ${
//                             hasSelectedSeat ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
//                           }`}
//                         >
//                           {seatNumber}
//                         </span>
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//             {allPassengers.length === 0 && (
//               <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-xl">
//                 <p className="text-sm text-orange-800 font-medium">
//                   No passengers available for this flight segment.
//                 </p>
//               </div>
//             )}
//           </div>

//           {selectedPassenger?.type === "infant" && (
//             <div className="mt-4 p-4 bg-orange-50 border-2 border-orange-200 rounded-xl">
//               <div className="flex items-start">
//                 <AlertCircle className="text-orange-500 w-5 h-5 mr-3 mt-0.5 shrink-0" />
//                 <p className="text-sm text-orange-800 font-medium flex items-center">
//                   <Baby className="w-4 h-4 mr-1" />
//                   Infants must sit on an adult passenger's lap and cannot have their own seat.
//                 </p>
//               </div>
//             </div>
//           )}
//         </div>

//         <div className="md:w-2/3">
//           <div className="bg-gray-50 border-2 border-gray-200 rounded-xl overflow-hidden shadow-lg">
//             <div ref={seatMapRef} className="p-4">
//               <div className="flex justify-center mb-6">
//                 <img
//                   src={columnCount <= 4 ? planeVertical4 : planeVertical}
//                   alt="Aircraft nose"
//                   className="w-3/4 h-auto"
//                 />
//               </div>

//               <div
//                 className="flex flex-col items-center space-y-2 max-w-4xl mx-auto overflow-y-auto"
//                 style={{ height: "600px" }}
//               >
//                 <div
//                   className="grid gap-3 w-3/4 mb-3"
//                   style={{ gridTemplateColumns: gridTemplate }}
//                 >
//                   {activeSeatMap.columnLetters.map((col, index) => (
//                     <div key={index} className="text-center text-sm font-bold text-gray-700">
//                       {col === "aisle" ? (
//                         <div className="text-blue-500 text-xs">AISLE</div>
//                       ) : (
//                         <div className="bg-white rounded-full w-8 h-8 flex items-center justify-center mx-auto shadow-sm border">
//                           {col}
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//                 {activeSeatMap?.seats
//                   ?.filter((row) => row.travelerRef === selectedPassenger?.key)
//                   .map((row) => (
//                     <div key={row.uniqueRowId} className="relative w-3/4">
//                       <div className="absolute top-1/2 pr-12 transform text-xs font-medium text-gray-500">
//                         {row.rowNumber}
//                       </div>
//                       <div
//                         className="grid gap-1 w-full place-items-center pl-5 py-1"
//                         style={{ gridTemplateColumns: gridTemplate }}
//                       >
//                         {activeSeatMap.columnLetters.map((columnLetter, idx) => {
//                           if (columnLetter === "aisle") {
//                             return (
//                               <div key={`aisle-${idx}-${row.rowNumber}`} className="w-4 h-8 flex items-center justify-center">
//                               </div>
//                             );
//                           }

//                           const seat = row.seats.find((s) => s.number.split("-")[1] === columnLetter);
//                           if (!seat) {
//                             return <div key={columnLetter} className="w-8 h-8"></div>;
//                           }
//                           const status = getSeatStatus(seat, activeSegmentIndex);

//                           return (
//                             <div
//                               key={seat.uniqueId}
//                               className={`
//                                 w-8 h-8 flex items-center justify-center cursor-pointer text-xs relative
//                                 transition-all duration-200 hover:scale-110 hover:z-10
//                                 ${["unavailable", "blocked", "booked"].includes(status) ? "cursor-not-allowed opacity-50" : ""}
//                                 ${status === "available" ? "hover:brightness-110 hover:shadow-lg" : ""}
//                               `}
//                               onClick={() => handleSeatClick(seat, status)}
//                               onMouseEnter={() => setShowSeatInfo(seat)}
//                               onMouseLeave={() => setShowSeatInfo(null)}
//                             >
//                               {status === "available" &&
//                                 (() => {
//                                   if (seat.type === "extraLegroom" && seat.position === "aisle") {
//                                     return (
//                                       <img
//                                         src={aisleExtraLegroom || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "preferred" && seat.position === "aisle") {
//                                     return (
//                                       <img
//                                         src={aislePreferred || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "standard" && seat.position === "aisle") {
//                                     return (
//                                       <img
//                                         src={aisleStandard || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "extraLegroom" && seat.position === "middle") {
//                                     return (
//                                       <img
//                                         src={middleExtraLegroom || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "preferred" && seat.position === "middle") {
//                                     return (
//                                       <img
//                                         src={middlePreferred || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "standard" && seat.position === "middle") {
//                                     return (
//                                       <img
//                                         src={middleStandard || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "extraLegroom" && seat.position === "window") {
//                                     return (
//                                       <img
//                                         src={windowExtraLegroom || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "preferred" && seat.position === "window") {
//                                     return (
//                                       <img
//                                         src={windowPreferred || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   } else if (seat.type === "standard" && seat.position === "window") {
//                                     return (
//                                       <img
//                                         src={windowStandard || "/placeholder.svg"}
//                                         alt={`Seat ${seat.number}`}
//                                         className="w-full h-full object-contain"
//                                       />
//                                     );
//                                   }
//                                   return null;
//                                 })()}
//                               {status === "selected" && (
//                                 <img
//                                   src={SeatSelectedSvg || "/placeholder.svg"}
//                                   alt={`Seat ${seat.number}`}
//                                   className="w-full h-full object-contain"
//                                 />
//                               )}
//                               {status === "unavailable" && (
//                                 <img
//                                   src={SeatUnavailableSvg || "/placeholder.svg"}
//                                   alt={`Seat ${seat.number}`}
//                                   className="w-full h-full object-contain"
//                                 />
//                               )}
//                               {status === "blocked" && (
//                                 <img
//                                   src={SeatUnavailableSvg || "/placeholder.svg"}
//                                   alt={`Seat ${seat.number}`}
//                                   className="w-full h-full object-contain"
//                                 />
//                               )}
//                               {status === "booked" && (
//                                 <img
//                                   src={SeatUnavailableSvg || "/placeholder.svg"}
//                                   alt={`Seat ${seat.number}`}
//                                   className="w-full h-full object-contain"
//                                 />
//                               )}
//                             </div>
//                           );
//                         })}
//                       </div>
//                     </div>
//                   ))}
//               </div>

//               <div className="flex justify-center mt-6">
//                 <img src={planebottom || "/placeholder.svg"} alt="Aircraft tail" className="w-3/4 h-auto" />
//               </div>
//             </div>

//             {showSeatInfo && (
//               <div
//                 className="fixed bg-white border-2 border-gray-300 shadow-2xl rounded-xl p-4 z-50 max-w-sm pointer-events-none"
//                 style={{
//                   left: mousePosition.x + 15,
//                   top: mousePosition.y - 10,
//                   transform: mousePosition.x > window.innerWidth - 300 ? "translateX(-100%)" : "none",
//                 }}
//               >
//                 <div className="flex justify-between items-start mb-3">
//                   <h4 className="font-bold text-lg text-gray-800">Seat {showSeatInfo.number}</h4>
//                 </div>

//                 <div className="flex items-center mb-4">
//                   {showSeatInfo.type === "extraLegroom" && showSeatInfo.position === "aisle" && (
//                     <img src={aisleExtraLegroom || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "preferred" && showSeatInfo.position === "aisle" && (
//                     <img src={aislePreferred || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "standard" && showSeatInfo.position === "aisle" && (
//                     <img src={aisleStandard || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "extraLegroom" && showSeatInfo.position === "middle" && (
//                     <img src={middleExtraLegroom || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "preferred" && showSeatInfo.position === "middle" && (
//                     <img src={middlePreferred || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "standard" && showSeatInfo.position === "middle" && (
//                     <img src={middleStandard || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "extraLegroom" && showSeatInfo.position === "window" && (
//                     <img src={windowExtraLegroom || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "preferred" && showSeatInfo.position === "window" && (
//                     <img src={windowPreferred || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}
//                   {showSeatInfo.type === "standard" && showSeatInfo.position === "window" && (
//                     <img src={windowStandard || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
//                   )}

//                   <div>
//                     <p className="text-2xl font-bold text-orange-600">₹{showSeatInfo.price}</p>
//                     <p className="text-sm text-gray-600 capitalize font-medium">
//                       {showSeatInfo.type === "extraLegroom"
//                         ? "Extra Legroom"
//                         : showSeatInfo.type === "preferred"
//                         ? "Preferred Seat"
//                         : "Standard Seat"}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="space-y-2 text-sm">
//                   <div className="flex justify-between">
//                     <span className="font-medium text-gray-700">Position:</span>
//                     <span className="capitalize font-semibold">{showSeatInfo.position}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="font-medium text-gray-700">Row:</span>
//                     <span className="font-semibold">{showSeatInfo.number.split("-")[0]}</span>
//                   </div>
//                 </div>

//                 {showSeatInfo.characteristics?.length > 0 && (
//                   <div className="mt-3 pt-3 border-t border-gray-200">
//                     <p className="text-sm font-medium mb-2 text-gray-700">Features:</p>
//                     <div className="flex flex-wrap gap-1">
//                       {showSeatInfo.characteristics
//                         .filter((char) => !["Aisle", "Window", "PaidGeneralSeat"].includes(char))
//                         .map((char, index) => (
//                           <span
//                             key={index}
//                             className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full font-medium"
//                           >
//                             {char}
//                           </span>
//                         ))}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>

//           <div className="mt-6 space-y-4">
//             <h4 className="font-bold text-xl text-center text-gray-800 flex items-center justify-center">
//               <Users className="w-6 h-6 mr-2" />
//               Seat Types & Pricing
//             </h4>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div className="bg-green-50 rounded-xl border-2 border-green-300 p-5 shadow-lg hover:shadow-xl transition-all duration-200">
//                 <div className="text-center mb-4">
//                   <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
//                     <CheckCircle className="text-white w-6 h-6" />
//                   </div>
//                   <h5 className="font-bold text-lg text-green-800 mb-2">Standard Seats</h5>
//                 </div>
//                 <div className="flex justify-center space-x-3 mb-4">
//                   <div className="text-center">
//                     <img
//                       src={aisleStandard || "/placeholder.svg"}
//                       alt="Aisle Standard"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Aisle</p>
//                   </div>
//                   <div className="text-center">
//                     <img
//                       src={middleStandard || "/placeholder.svg"}
//                       alt="Middle Standard"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Middle</p>
//                   </div>
//                   <div className="text-center">
//                     <img
//                       src={windowStandard || "/placeholder.svg"}
//                       alt="Window Standard"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Window</p>
//                   </div>
//                 </div>
//                 <ul className="text-xs text-gray-700 space-y-1 font-medium">
//                   <li>✓ Standard legroom</li>
//                   <li>✓ Basic seat comfort</li>
//                   <li>✓ All positions available</li>
//                 </ul>
//               </div>

//               <div className="bg-cyan-50 rounded-xl border-2 border-cyan-300 p-5 shadow-lg hover:shadow-xl transition-all duration-200">
//                 <div className="text-center mb-4">
//                   <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center mx-auto mb-3">
//                     <Users className="text-white w-6 h-6" />
//                   </div>
//                   <h5 className="font-bold text-lg text-cyan-800 mb-2">Preferred Seats</h5>
//                 </div>
//                 <div className="flex justify-center space-x-3 mb-4">
//                   <div className="text-center">
//                     <img
//                       src={aislePreferred || "/placeholder.svg"}
//                       alt="Aisle Preferred"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Aisle</p>
//                   </div>
//                   <div className="text-center">
//                     <img
//                       src={middlePreferred || "/placeholder.svg"}
//                       alt="Middle Preferred"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Middle</p>
//                   </div>
//                   <div className="text-center">
//                     <img
//                       src={windowPreferred || "/placeholder.svg"}
//                       alt="Window Preferred"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Window</p>
//                   </div>
//                 </div>
//                 <ul className="text-xs text-gray-700 space-y-1 font-medium">
//                   <li>✓ Prime location</li>
//                   <li>✓ Enhanced comfort</li>
//                   <li>✓ Priority boarding area</li>
//                 </ul>
//               </div>

//               <div className="bg-purple-50 rounded-xl border-2 border-purple-300 p-5 shadow-lg hover:shadow-xl transition-all duration-200">
//                 <div className="text-center mb-4">
//                   <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
//                     <Plane className="text-white w-6 h-6" />
//                   </div>
//                   <h5 className="font-bold text-lg text-purple-800 mb-2">Extra Legroom</h5>
//                 </div>
//                 <div className="flex justify-center space-x-3 mb-4">
//                   <div className="text-center">
//                     <img
//                       src={aisleExtraLegroom || "/placeholder.svg"}
//                       alt="Aisle Extra Legroom"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Aisle</p>
//                   </div>
//                   <div className="text-center">
//                     <img
//                       src={middleExtraLegroom || "/placeholder.svg"}
//                       alt="Middle Extra Legroom"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Middle</p>
//                   </div>
//                   <div className="text-center">
//                     <img
//                       src={windowExtraLegroom || "/placeholder.svg"}
//                       alt="Window Extra Legroom"
//                       className="w-10 h-10 mx-auto mb-1"
//                     />
//                     <p className="text-xs font-medium">Window</p>
//                   </div>
//                 </div>
//                 <ul className="text-xs text-gray-700 space-y-1 font-medium">
//                   <li>✓ Extra legroom space</li>
//                   <li>✓ Premium comfort</li>
//                   <li>✓ Easy access to aisle</li>
//                 </ul>
//               </div>
//             </div>
//           </div>

//           <div className="mt-6 bg-gray-50 border-2 border-gray-200 rounded-xl p-5 shadow-lg">
//             <h4 className="font-bold text-lg text-center mb-4 text-gray-800 flex items-center justify-center">
//               <CheckCircle className="w-5 h-5 mr-2" />
//               Seat Status Legend
//             </h4>
//             <div className="flex flex-wrap justify-center gap-6 text-sm">
//               <div className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow-sm border">
//                 <img src={aisleStandard || "/placeholder.svg"} alt="Available" className="w-8 h-8" />
//                 <span className="font-semibold text-gray-700">Available</span>
//               </div>
//               <div className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow-sm border">
//                 <img src={SeatSelectedSvg || "/placeholder.svg"} alt="Selected" className="w-8 h-8" />
//                 <span className="font-semibold text-gray-700">Selected</span>
//               </div>
//               <div className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow-sm border">
//                 <img src={SeatUnavailableSvg || "/placeholder.svg"} alt="Unavailable" className="w-8 h-8" />
//                 <span className="font-semibold text-gray-700 flex items-center">
//                   <XCircle className="w-4 h-4 mr-1" />
//                   Unavailable/Booked
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SeatMapSelection;


"use client"

import { useState, useEffect, useRef } from "react"
import { AlertCircle, ChevronLeft, ChevronRight, Users, Calendar, Plane, Clock, User, Baby, BabyIcon as Child, CheckCircle, XCircle } from 'lucide-react'
import planeVertical4 from "../assets/plane-top-big.svg"
import planeVertical from "../assets/plane-top-small.svg"
import planebottom from "../assets/plane-bottom2.svg"
import SeatSelectedSvg from "../assets/seatavailable.svg"
import SeatUnavailableSvg from "../assets/seatUnavailable.svg"
import aisleExtraLegroom from "../assets/aisle-extralegroom.svg"
import aislePreferred from "../assets/aisle-preferred.svg"
import aisleStandard from "../assets/aisle-standard.svg"
import windowExtraLegroom from "../assets/window-extralegroom.svg"
import windowPreferred from "../assets/window-preferred.svg"
import windowStandard from "../assets/window-standard.svg"
import middleExtraLegroom from "../assets/middle-extralegroom.svg"
import middlePreferred from "../assets/middle-preferred.svg"
import middleStandard from "../assets/middle-standard.svg"

const SeatMapSelection = ({ seatData, passengers, onSeatSelect, selectedSeats: initialSelectedSeats }) => {
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0)
  const [selectedPassenger, setSelectedPassenger] = useState(null)
  const [seatMaps, setSeatMaps] = useState([])
  const [loading, setLoading] = useState(true)
  const [showSeatInfo, setShowSeatInfo] = useState(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [selectedSeats, setSelectedSeats] = useState({})
  const [IsSeatSelect, SetIsSeatSelect] = useState(false)
  const seatMapRef = useRef(null)
  const [error, setError] = useState(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [successMessage, setSuccessMessage] = useState("") 

  // console.log(seatData)

  // console.log(passengers)
  // const searchTravelers = passengers[0]?.searchTravelers;
  // // Process passengers and associate them with their respective AirSegmentRef
  // const allPassengers = []
  //   .concat(searchTravelers || []) // Normalize to array
  //   .map((traveler) => {
  //     const nameObj = traveler?.["common_v52_0:Name"] || {}
  //     const firstName = nameObj.First || "Unknown"
  //     const lastName = nameObj.Last || "Unknown"
  //     const travelerType = traveler?.Code || "ADT" // Default to ADT if missing
  //     return {
  //       ...traveler,
  //       firstName,
  //       lastName,
  //       type:
  //         travelerType === "ADT"
  //           ? "adult"
  //           : travelerType === "CNN"
  //           ? "child"
  //           : travelerType === "INF"
  //           ? "infant"
  //           : "other",
  //       id: `${travelerType.toLowerCase()}-${firstName}-${lastName}-${traveler.Key}`,
  //       key: traveler?.Key,
  //       travelerType,
  //     }
  //   })

  // console.log(allPassengers)
  
  // Add state for allPassengers at the top
  const [allPassengers, setAllPassengers] = useState([]);

  // Move passenger processing into a useEffect
  // useEffect(() => {
  //   if (seatMaps.length > 0) {
  //     const activeSeatMap = seatMaps[activeSegmentIndex];
  //     const searchTravelers = activeSeatMap.searchTraveler || [];
  //     const processedPassengers = []
  //       .concat(searchTravelers)
  //       .map((traveler) => {
  //         const nameObj = traveler?.["common_v52_0:Name"] || {};
  //         const firstName = nameObj.First || "Unknown";
  //         const lastName = nameObj.Last || "Unknown";
  //         const travelerType = traveler?.Code || "ADT";
  //         return {
  //           ...traveler,
  //           firstName,
  //           lastName,
  //           type:
  //             travelerType === "ADT"
  //               ? "adult"
  //               : travelerType === "CNN"
  //               ? "child"
  //               : travelerType === "INF"
  //               ? "infant"
  //               : "other",
  //           id: `${travelerType.toLowerCase()}-${firstName}-${lastName}-${traveler.Key}`,
  //           key: traveler?.Key,
  //           travelerType,
  //         };
  //       });
  //     setAllPassengers(processedPassengers); // Add state for allPassengers
  //     console.log(processedPassengers)
  //     const firstNonInfant = processedPassengers.find((p) => p.type !== "infant");
  //     setSelectedPassenger(firstNonInfant || processedPassengers[0] || null);
  //   }
  // }, [activeSegmentIndex, seatMaps]);

  // Update the passenger processing useEffect with immediate selection
  // useEffect(() => {
  //   let isMounted = true; // Flag to prevent state updates after unmount

  //   const processPassengers = () => {
  //     if (seatMaps.length > 0) {
  //       const activeSeatMap = seatMaps[activeSegmentIndex];
  //       const searchTravelers = activeSeatMap.searchTraveler || [];
        
  //       if (!searchTravelers.length) {
  //         if (isMounted) {
  //           setError("No passengers available for this segment.");
  //           setAllPassengers([]);
  //           setSelectedPassenger(null);
  //         }
  //         return;
  //       }
  //       const processedPassengers = []
  //         .concat(searchTravelers)
  //         .map((traveler) => {
  //           const nameObj = traveler?.["common_v52_0:Name"] || {};
  //           const firstName = nameObj.First || "Unknown";
  //           const lastName = nameObj.Last || "Unknown";
  //           const travelerType = traveler?.Code || "ADT";
  //           return {
  //             ...traveler,
  //             firstName,
  //             lastName,
  //             type:
  //               travelerType === "ADT"
  //                 ? "adult"
  //                 : travelerType === "CNN"
  //                 ? "child"
  //                 : travelerType === "INF"
  //                 ? "infant"
  //                 : "other",
  //             id: `${travelerType.toLowerCase()}-${firstName}-${lastName}-${traveler.Key}`,
  //             key: traveler?.Key,
  //             travelerType,
  //           };
  //         });

  //       if (isMounted) {
  //         setAllPassengers(processedPassengers);
  //         const firstNonInfant = processedPassengers.find((p) => p.type !== "infant");
  //         setSelectedPassenger(firstNonInfant || processedPassengers[0] || null);
  //       }
  //     }
  //   };

  //   processPassengers();

  //   return () => {
  //     isMounted = false; // Cleanup on unmount
  //   };
  // }, [activeSegmentIndex, seatMaps]); // Dependency array


  // Replace the individual state variables with a single state object
  const [passengerState, setPassengerState] = useState({ allPassengers: [], selectedPassenger: null });

  // Update the useEffect for passenger processing
  useEffect(() => {
    let isMounted = true; // Flag to prevent state updates after unmount

    const processPassengers = () => {
      if (seatMaps.length > 0) {
        const activeSeatMap = seatMaps[activeSegmentIndex];
        const searchTravelers = activeSeatMap.searchTraveler || [];
        
        if (!searchTravelers.length) {
          if (isMounted) {
            setError("No passengers available for this segment.");
            setPassengerState({ allPassengers: [], selectedPassenger: null });
          }
          return;
        }

        const processedPassengers = []
          .concat(searchTravelers)
          .map((traveler) => {
            const nameObj = traveler?.["common_v52_0:Name"] || {};
            const firstName = nameObj.First || "Unknown";
            const lastName = nameObj.Last || "Unknown";
            const travelerType = traveler?.Code || "ADT";
            return {
              ...traveler,
              firstName,
              lastName,
              type:
                travelerType === "ADT"
                  ? "ADT"
                  : travelerType === "CNN"
                  ? "CNN"
                  : travelerType === "INF"
                  ? "INF"
                  : "ADT",
              id: `${travelerType.toLowerCase()}-${firstName}-${lastName}-${traveler.Key}`,
              key: traveler?.Key,
              travelerType,
            };
          });

        if (isMounted) {
          const firstNonInfant = processedPassengers.find((p) => p.type !== "INF");
          setPassengerState({
            allPassengers: processedPassengers,
            selectedPassenger: firstNonInfant || processedPassengers[0] || null,
          });
        }
      }
    };

    processPassengers();

    return () => {
      isMounted = false; // Cleanup on unmount
    };
  }, [activeSegmentIndex, seatMaps]);

  // Handle mouse movement for tooltip positioning
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    if (showSeatInfo) {
      document.addEventListener("mousemove", handleMouseMove)
      return () => document.removeEventListener("mousemove", handleMouseMove)
    }
  }, [showSeatInfo])

  // Initialize with previously selected seats if available
  useEffect(() => {
    if (initialSelectedSeats && Object.keys(initialSelectedSeats).length > 0) {
      setSelectedSeats(initialSelectedSeats)
      SetIsSeatSelect(true)
    }
  }, [initialSelectedSeats])

  // Function to determine aisle placement dynamically
  const determineAisleLayout = (columns) => {
    const sortedColumns = [...columns].sort()
    const columnsWithAisles = []

    for (let i = 0; i < sortedColumns.length; i++) {
      const currentCol = sortedColumns[i]
      const nextCol = sortedColumns[i + 1]

      columnsWithAisles.push(currentCol)

      if (nextCol) {
        if (
          (currentCol === "C" && nextCol === "D") ||
          (currentCol === "F" && nextCol === "G") ||
          (currentCol === "C" && nextCol > "D") ||
          (currentCol === "F" && nextCol > "G")
        ) {
          columnsWithAisles.push("aisle")
        }
      }
    }

    return columnsWithAisles
  }

  const determineAisleLayouts = (facilitiesForColumns) => {
    const columnsWithAisles = []
    // console.log(facilitiesForColumns)
    facilitiesForColumns.forEach((item) => {
      if (item.Type === "Aisle") {
        columnsWithAisles.push("aisle")
      } else if (item.Type === "Seat" && item.SeatCode) {
        const columnLetter = item.SeatCode.split("-")[1]
        if (columnLetter) {
          columnsWithAisles.push(columnLetter)
        }
      }
    })

    return columnsWithAisles
  }

  useEffect(() => {
    if (seatData && Array.isArray(seatData) && seatData.length > 0) {
      setLoading(true)
      const parseSeatMaps = () => {
        try {
          const maps = [];
          let mapIndex = 0;

          seatData.forEach((dataItem, dataIndex) => {
            // console.log(dataItem)
            const segments = Array.isArray(dataItem?.["air:AirSegment"]) 
              ? dataItem["air:AirSegment"] 
              : dataItem?.["air:AirSegment"] 
              ? [dataItem["air:AirSegment"]] 
              : [];
            const rows = Array.isArray(dataItem?.["air:Rows"]) 
              ? dataItem["air:Rows"] 
              : dataItem?.["air:Rows"] 
              ? [dataItem["air:Rows"]] 
              : [];
            const optionalServiceList = dataItem?.["air:OptionalServices"]?.['air:OptionalService'];
            const optionalServicesArray = Array.isArray(optionalServiceList)
              ? optionalServiceList
              : optionalServiceList
              ? [optionalServiceList]
              : [];

            const searchTraveler = Array.isArray(dataItem?.['air:SearchTraveler']) ? dataItem?.['air:SearchTraveler'] : [dataItem?.['air:SearchTraveler']]

            // console.log(searchTraveler)

            // // Match segments and optional services to rows
            // rows.forEach((row) => {
            //   const matchingSegment = segments.find((seg) => seg?.Key === row?.SegmentRef);
            //   row.segment = matchingSegment || null;

            //   const matchedOptionalServices = optionalServicesArray.filter((opt) => {
            //     const serviceData = opt?.['common_v52_0:ServiceData'];

            //    const travelerKey = serviceData.BookingTravelerRef;
            //     searchTraveler.map((traveler) => {
            //       if(traveler?.Key === travelerKey){
            //         serviceData.BookingTravelerRefDetails = traveler;
            //       }
            //     })
            //     return serviceData?.AirSegmentRef === row?.SegmentRef;
            //   });

            //   row.optionalService = matchedOptionalServices;
            // });


            // Match segments and optional services to rows
            rows.forEach((row) => {
              // Attach matching segment
              const matchingSegment = segments.find((seg) => seg?.Key === row?.SegmentRef);
              row.segment = matchingSegment || null;

              // Attach matching optional services
              const matchedOptionalServices = optionalServicesArray
                .filter((opt) => {
                  const serviceData = opt?.['common_v52_0:ServiceData'];

                  if (!serviceData) return false;

                  // Attach traveler details
                  const travelerKey = serviceData.BookingTravelerRef;

                  const matchingTraveler = searchTraveler.find(
                    (traveler) => traveler?.Key === travelerKey
                  );

                  if (matchingTraveler) {
                    serviceData.BookingTravelerRefDetails = matchingTraveler;
                  }

                  // Filter by AirSegmentRef match
                  return serviceData?.AirSegmentRef === row?.SegmentRef;
                });

              row.optionalService = matchedOptionalServices;
            });
            // Process each segment in order
            segments.forEach((segment, segmentIndex) => {
              const matchingRows = rows.filter((row) => row.SegmentRef === segment.Key);
              
              matchingRows.forEach((data, rowIndex) => {
                const airSegment = segment;
                const rowArray = Array.isArray(data["air:Row"]) ? data["air:Row"] : data["air:Row"] ? [data["air:Row"]] : [];

                const flight = {
                  carrier: airSegment?.Carrier || "Unknown",
                  flightNumber: airSegment?.FlightNumber || "Unknown",
                  origin: airSegment?.Origin || "Unknown",
                  destination: airSegment?.Destination || "Unknown",
                  departureTime: airSegment?.DepartureTime || new Date().toISOString(),
                  arrivalTime: airSegment?.ArrivalTime || new Date().toISOString(),
                  aircraft: airSegment?.Equipment || "Aircraft",
                  duration: calculateDuration(
                    airSegment?.DepartureTime || new Date().toISOString(),
                    airSegment?.ArrivalTime || new Date().toISOString(),
                  ),
                  airSegment: airSegment
                };

                let optService = [];
                const groupedByTraveler = data?.optionalService?.reduce((acc, service) => {
                  const travelerRef = service?.["common_v52_0:ServiceData"]?.BookingTravelerRef;
                  if (!travelerRef) return acc;
                  if (!acc[travelerRef]) {
                    acc[travelerRef] = [];
                  }
                  acc[travelerRef].push(service);
                  return acc;
                }, {});

                if (groupedByTraveler) {
                  optService = Object.entries(groupedByTraveler).map(([travelerRefKey, services]) => ({
                    travelerRefKey,
                    services,
                  }));
                }

                const processedRows = [];
                const rowsByNumber = {};
                rowArray.forEach((row) => {
                  if (!rowsByNumber[row.Number]) {
                    rowsByNumber[row.Number] = [];
                  }
                  rowsByNumber[row.Number].push(row);
                });

                let totalColumn = 0;
                let facility = null;
                Object.entries(rowsByNumber).forEach(([rowNumber, rowGroup]) => {
                  rowGroup.forEach((row, groupIndex) => {
                    const facilities = Array.isArray(row["air:Facility"]) 
                      ? row["air:Facility"] 
                      : row["air:Facility"] 
                      ? [row["air:Facility"]] 
                      : [];
                    facility = facilities;
                    const travelerRef = row.SearchTravelerRef || "unknown";
                    const uniqueRowId = `${rowNumber}-${travelerRef}-${groupIndex}`;
                    totalColumn = 0;
                    processedRows.push({
                      rowNumber: row.Number,
                      uniqueRowId: uniqueRowId,
                      travelerRef: travelerRef,
                      seats: facilities
                        .filter((facility) => facility.Type === "Seat")
                        .map((facility) => {
                          totalColumn = totalColumn + 1;
                          const seatCode = facility.SeatCode || "";
                          const availability = facility.Availability || "Available";
                          const noSeat = facility.Availability || "NoSeat";
                          const characteristics = Array.isArray(facility["air:Characteristic"])
                            ? facility["air:Characteristic"].map((char) => char.Value)
                            : [];
                          const uniqueSeatId = `${seatCode}-${travelerRef}-${groupIndex}`;

                          let price = 0;
                          let optionalServices = null;
                          let optionalServicess = null;
                          let tf = null;
                          let Paid = facility.Paid ? true : false;
                          optService.forEach(({ travelerRefKey, services }) => {
                            if (travelerRefKey === travelerRef) {
                              optionalServicess = services;
                              tf = travelerRef;
                            }
                          });

                          if (facility.OptionalServiceRef && Array.isArray(optionalServicess)) {
                            const optionalService = optionalServicess.find(
                              (os) => os.Key?.trim() === facility.OptionalServiceRef?.trim()
                            );
                            if (optionalService) {
                              price = Number.parseFloat(optionalService.TotalPrice.replace("INR", ""));
                              optionalServices = optionalService;
                            }
                          }

                          return {
                            number: seatCode,
                            uniqueId: uniqueSeatId,
                            available: availability === "Available",
                            characteristics: characteristics,
                            type: characteristics.includes("ExtraLegRoom")
                              ? "extraLegroom"
                              : characteristics.includes("Preferential")
                              ? "preferred"
                              : "standard",
                            position: characteristics.includes("Aisle")
                              ? "aisle"
                              : characteristics.includes("Window")
                              ? "window"
                              : "middle",
                            price: price,
                            unavailable: availability !== "Available",
                            booked: availability === "Booked",
                            blocked: availability === "Blocked",
                            travelerRef: travelerRef,
                            optionalServices: optionalServices,
                            Paid: Paid,
                            NoSeat: noSeat === "NoSeat"
                          };
                        }),
                    });
                  });
                });

                const allColumns = new Set();
                processedRows.forEach((row) => {
                  row.seats.forEach((seat) => {
                    const seatColumn = seat.number.split("-")[1];
                    if (seatColumn) {
                      allColumns.add(seatColumn);
                    }
                  });
                });

                const columnsWithAisles = determineAisleLayout(Array.from(allColumns));
                const colums = determineAisleLayouts(facility || []);

                maps.push({
                  id: `${mapIndex}`,
                  segmentRef: airSegment?.Key || `segment-${mapIndex}`,
                  flight: flight,
                  seats: processedRows,
                  columns: colums.length,
                  columnLetters: colums,
                  columnsLet: colums,
                  searchTraveler: searchTraveler
                });
                mapIndex++;
              });
            });
          });

          setSeatMaps(maps);

          if (!initialSelectedSeats || Object.keys(initialSelectedSeats).length === 0) {
            const initialSelectedSeats = {};
            maps.forEach((map) => {
              initialSelectedSeats[map.id] = [];
            });
            setSelectedSeats(initialSelectedSeats);
          }

          setLoading(false);
          if (allPassengers.length > 0) {
            const firstNonInfant = allPassengers.find((p) => p.type !== "INF");
            if (firstNonInfant) {
              setSelectedPassenger(firstNonInfant);
            } else if (allPassengers.length > 0) {
              setSelectedPassenger(allPassengers[0]);
            }
          }
        } catch (err) {
          console.error("Error parsing seat maps:", err);
          setError("Failed to load seat maps. Please try again.");
          setLoading(false);
        }
      };

      setTimeout(parseSeatMaps, 500);
    } else {
      setLoading(false);
      setError("No seat data available.");
    }
  }, [seatData, passengers, initialSelectedSeats]);

  // Update selected passenger when active segment changes
  useEffect(() => {
    if (seatMaps.length > 0) {
      const firstNonInfant = allPassengers.find((p) => p.type !== "INF");
      if (firstNonInfant) {
        setSelectedPassenger(firstNonInfant);
      } else if (allPassengers.length > 0) {
        setSelectedPassenger(allPassengers[0]);
      } else {
        setSelectedPassenger(null);
      }
    }
  }, [activeSegmentIndex, seatMaps]);

  const calculateDuration = (departureTime, arrivalTime) => {
    try {
      const departure = new Date(departureTime);
      const arrival = new Date(arrivalTime);
      const durationMs = arrival - departure;
      const hours = Math.floor(durationMs / (1000 * 60 * 60));
      const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}h ${minutes}m`;
    } catch (e) {
      return "2h 30m";
    }
  };

  const getSeatStatus = (seat, segmentIndex) => {
    const segmentId = segmentIndex.toString();
    const seatSegmentRef = seat.optionalServices?.["common_v52_0:ServiceData"]?.AirSegmentRef;
    const seatNumber = seat.number;

    const isSelected = selectedSeats[segmentId]?.some(
      (s) =>
        s.seatNumber === seatNumber &&
        s.optionalService?.["common_v52_0:ServiceData"]?.AirSegmentRef === seatSegmentRef
    );

    if (seat.unavailable) return "unavailable";
    if (seat.blocked) return "blocked";
    if (seat.booked) return "booked";
    if (isSelected) return "selected";
    if(seat.NoSeat) return "noSeat";
    return "available";
  };

  const handleSeatClick = (seat, status) => {

    console.log(seat)
    if (status === "selected") {
      setError("This seat is already selected by another passenger.");
      alert("This seat is already selected by another passenger.");
      return;
    }
    setError(null);
    setSuccessMessage("");

    if (!passengerState.selectedPassenger || !seat.available) {
      setError("Please select a valid passenger and available seat.");
      return;
    }

    if (passengerState.selectedPassenger.type === "INF") {
      setError("Infants must sit on an adult passenger's lap and cannot have their own seat.");
      return;
    }
    console.log(passengerState.selectedPassenger)
    const segmentId = activeSegmentIndex.toString();
    const updatedSeats = { ...selectedSeats };

    if (!updatedSeats[segmentId]) {
      updatedSeats[segmentId] = [];
    }

    const existingIndex = updatedSeats[segmentId].findIndex(
      (s) => s.passengerId === passengerState?.selectedPassenger.id
    );

    if (existingIndex >= 0) {
      updatedSeats[segmentId][existingIndex] = {
        ...updatedSeats[segmentId][existingIndex],
        seatNumber: seat.number,
        uniqueSeatId: seat.uniqueId,
        price: seat.price,
        optionalService: seat.optionalServices,
        paid: seat.Paid
      };
      setSuccessMessage(`Seat ${seat.number} updated for ${passengerState?.selectedPassenger.firstName}.`);
    } else {
      updatedSeats[segmentId].push({
        passengerId: passengerState?.selectedPassenger.id,
        passengerKey: passengerState?.selectedPassenger.Key,        
        passengerName: `${passengerState?.selectedPassenger.firstName} ${passengerState?.selectedPassenger.lastName}`,
        passengerType: passengerState?.selectedPassenger.type,
        seatNumber: seat.number,
        uniqueSeatId: seat.uniqueId,
        price: seat.price,
        optionalService: seat.optionalServices,
        paid: seat.Paid,
        segmentInfo: {
          origin: seatMaps[activeSegmentIndex].flight.origin,
          destination: seatMaps[activeSegmentIndex].flight.destination,
          carrier: seatMaps[activeSegmentIndex].flight.carrier,
          flightNumber: seatMaps[activeSegmentIndex].flight.flightNumber,
          segment: seatMaps[activeSegmentIndex].flight.airSegment,
        },
      });
      setSuccessMessage(`Seat ${seat.number} selected for ${passengerState?.selectedPassenger.firstName}.`);
    }

    setSelectedSeats(updatedSeats);
    SetIsSeatSelect(true);
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);

    const passengersWithoutSeats = allPassengers.filter(
      (p) =>
        p.type !== "INF" &&
        !updatedSeats[segmentId]?.some((s) => s.passengerId === p.id)
    );

    if (passengersWithoutSeats.length > 0) {
      setSelectedPassenger(passengersWithoutSeats[0]);
    }

    if (onSeatSelect) {
      onSeatSelect(updatedSeats);
    }
  };

  const getPassengerSeat = (passenger, segmentIndex) => {
    const segmentId = segmentIndex.toString();
    const seat = selectedSeats[segmentId]?.find((s) => s.passengerId === passenger.id);
    return seat ? seat.seatNumber : "Not selected";
  };

  const nextSegment = () => {
    if (activeSegmentIndex < seatMaps.length - 1) {
      setActiveSegmentIndex(activeSegmentIndex + 1);
    }
  };

  const prevSegment = () => {
    if (activeSegmentIndex > 0) {
      setActiveSegmentIndex(activeSegmentIndex - 1);
    }
  };

  const getColumnCount = (seatMap) => {
    if (!seatMap || !seatMap.seats || seatMap.seats.length === 0) return 0;

    const allSeats = seatMap.seats.flatMap((row) => row.seats);
    const columns = new Set();

    allSeats.forEach((seat) => {
      const seatColumn = seat.number.split("-")[1];
      if (seatColumn) columns.add(seatColumn);
    });

    return columns.size;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="spinner-border text-orange-500 mb-3" role="status">
            <svg
              className="animate-spin h-8 w-8 text-orange-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          </div>
          <p className="text-gray700">Loading seat maps...</p>
        </div>
      </div>
    );
  }

  if (!seatMaps || seatMaps.length === 0) {
    return (
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 my-4">
        <div className="flex items-start">
          <AlertCircle className="text-orange-500 w-6 h-6 mr-3 mt-0.5" />
          <div>
            <p className="font-medium text-orange-800">No seat maps available</p>
            <p className="text-orange-700 mt-1">
              You can select seat for this flight after ticketing. Please continue to the next step or contact customer
              support for assistance.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const activeSeatMap = seatMaps[activeSegmentIndex];
  const currentSegmentId = activeSegmentIndex.toString();
  const totalPassengersNeedingSeats = allPassengers.filter((p) => p.type !== "INF").length;
  const selectedSeatsCount = selectedSeats[currentSegmentId]?.length || 0;
  const remainingSeatsToSelect = totalPassengersNeedingSeats - selectedSeatsCount;
  const columnCount = getColumnCount(activeSeatMap);
  const gridTemplate = `repeat(${activeSeatMap.columnLetters.length}, minmax(0, 1fr))`;

  // console.log(activeSeatMap)
  // console.log(selectedPassenger)
  return (
    <div className="space-y-6">
      {error && (
        <div className="text-red-600 bg-red-100 border border-red-300 rounded p-2 my-2">
          {error}
        </div>
      )}

      {showSuccessMessage && (
        <div className="text-green-600 bg-green-100 border border-green-300 rounded p-2 my-2">
          {successMessage}
        </div>
      )}

      {seatMaps.length > 1 && (
        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
          <button
            className="p-2 text-gray-600 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={prevSegment}
            disabled={activeSegmentIndex === 0}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex overflow-x-auto scrollbar-hide space-x-2">
            {seatMaps.map((seatMap, index) => (
              <button
                key={seatMap.id}
                className={`py-2 px-4 whitespace-nowrap font-medium rounded-t-lg text-sm ${
                  activeSegmentIndex === index
                    ? "border-b-2 border-orange-500 text-orange-500 bg-orange-50"
                    : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                }`}
                onClick={() => setActiveSegmentIndex(index)}
              >
                {seatMap.flight.origin} - {seatMap.flight.destination}
                <span className="ml-2 text-xs text-gray-500">
                  {seatMap.flight.carrier} {seatMap.flight.flightNumber}
                </span>
              </button>
            ))}
          </div>

          <button
            className="p-2 text-gray-600 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={nextSegment}
            disabled={activeSegmentIndex === seatMaps.length - 1}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-3 h-3 rounded-full text-blue-700">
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
                  className="lucide lucide-route-icon lucide-route"
                >
                  <circle cx="6" cy="19" r="3" />
                  <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
                  <circle cx="18" cy="5" r="3" />
                </svg>
              </div>
              <h3 className="font-bold text-xl text-gray-800">
                {activeSeatMap.flight.origin} → {activeSeatMap.flight.destination}
              </h3>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
              <span className="bg-white px-3 py-1 rounded-full font-medium">
                {activeSeatMap.flight.carrier} {activeSeatMap.flight.flightNumber}
              </span>
              <span className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                {new Date(activeSeatMap.flight.departureTime).toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
          <div className="mt-4 md:mt-0">
            <div className="bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center shadow-md">
              <Users className="w-4 h-4 mr-2" />
              {remainingSeatsToSelect > 0 ? (
                <span>
                  Select {remainingSeatsToSelect} more seat{remainingSeatsToSelect !== 1 ? "s" : ""}
                </span>
              ) : (
                <span className="flex items-center">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  All passengers seated
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <div className="text-xs text-gray-500 uppercase tracking-wide">Aircraft</div>
            <div className="font-semibold text-gray-800">{activeSeatMap.flight.aircraft}</div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <div className="text-xs text-gray-500 uppercase tracking-wide">Duration</div>
            <div className="font-semibold text-gray-800 flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {activeSeatMap.flight.duration}
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <div className="text-xs text-gray-500 uppercase tracking-wide">Departure</div>
            <div className="font-semibold text-gray-800 flex items-center">
              <Plane className="w-4 h-4 mr-1" />
              {new Date(activeSeatMap.flight.departureTime).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3">
          <h3 className="font-bold text-lg mb-4 text-gray-800">Select Passenger</h3>
          {/* <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
            {allPassengers.map((passenger) => {
              const seatNumber = getPassengerSeat(passenger, activeSegmentIndex);
              const hasSelectedSeat = seatNumber !== "Not selected";
              return (
                <div
                  key={passenger.id}
                  className={`p-4 rounded-xl cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${
                    selectedPassenger?.id === passenger.id
                      ? "bg-orange-100 border-2 border-orange-300 shadow-md"
                      : hasSelectedSeat
                      ? "bg-green-50 border-2 border-green-200 hover:border-green-300 shadow-sm"
                      : "bg-white border-2 border-gray-200 hover:border-orange-200 shadow-sm"
                  }`}
                  onClick={() => setSelectedPassenger(passenger)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-800">
                        {passenger.firstName} {passenger.lastName}
                      </p>
                      <p className="text-sm text-gray-600 capitalize font-medium flex items-center">
                        {passenger.type === "adult" ? (
                          <User className="w-4 h-4 mr-1" />
                        ) : passenger.type === "child" ? (
                          <Child className="w-4 h-4 mr-1" />
                        ) : (
                          <Baby className="w-4 h-4 mr-1" />
                        )}
                        {passenger.type}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">
                        Seat:{" "}
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            hasSelectedSeat ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {seatNumber}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            {allPassengers.length === 0 && (
              <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-xl">
                <p className="text-sm text-orange-800 font-medium">
                  No passengers available for this flight segment.
                </p>
              </div>
            )}
          </div> */}
          {/* <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
            {allPassengers.length > 0 ? (
              allPassengers.map((passenger) => {
                const seatNumber = getPassengerSeat(passenger, activeSegmentIndex);
                const hasSelectedSeat = seatNumber !== "Not selected";
                return (
                  <div
                    key={passenger.id}
                    className={`p-4 rounded-xl cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${
                      selectedPassenger?.id === passenger.id
                        ? "bg-orange-100 border-2 border-orange-300 shadow-md"
                        : hasSelectedSeat
                        ? "bg-green-50 border-2 border-green-200 hover:border-green-300 shadow-sm"
                        : "bg-white border-2 border-gray-200 hover:border-orange-200 shadow-sm"
                    }`}
                    onClick={() => setSelectedPassenger(passenger)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-800">
                          {passenger.firstName} {passenger.lastName}
                        </p>
                        <p className="text-sm text-gray-600 capitalize font-medium flex items-center">
                          {passenger.type === "adult" ? (
                            <User className="w-4 h-4 mr-1" />
                          ) : passenger.type === "child" ? (
                            <Child className="w-4 h-4 mr-1" />
                          ) : (
                            <Baby className="w-4 h-4 mr-1" />
                          )}
                          {passenger.type}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">
                          Seat:{" "}
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              hasSelectedSeat ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {seatNumber}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-4 bg-gray-100 border-2 border-gray-200 rounded-xl animate-pulse">
                <p className="text-sm text-gray-500 font-medium">Loading passengers...</p>
              </div>
            )}
            {allPassengers.length === 0 && !error && (
              <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-xl">
                <p className="text-sm text-orange-800 font-medium">
                  No passengers available for this flight segment.
                </p>
              </div>
            )}
          </div> */}

          <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
            {passengerState.allPassengers.length > 0 ? (
              passengerState.allPassengers.map((passenger) => {
                const seatNumber = getPassengerSeat(passenger, activeSegmentIndex);
                const hasSelectedSeat = seatNumber !== "Not selected";
                return (
                  <div
                    key={passenger.id}
                    className={`p-4 rounded-xl cursor-pointer transition-all duration-200 transform hover:scale-[1.02] ${
                      passengerState.selectedPassenger?.id === passenger.id
                        ? "bg-orange-100 border-2 border-orange-300 shadow-md"
                        : hasSelectedSeat
                        ? "bg-green-50 border-2 border-green-200 hover:border-green-300 shadow-sm"
                        : "bg-white border-2 border-gray-200 hover:border-orange-200 shadow-sm"
                    }`}
                    onClick={() => setPassengerState((prev) => ({
                      ...prev,
                      selectedPassenger: passenger,
                    }))}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-800">
                          {passenger.firstName} {passenger.lastName}
                        </p>
                        <p className="text-sm text-gray-600 capitalize font-medium flex items-center">
                          {passenger.type === "ADT" ? (
                            <User className="w-4 h-4 mr-1" />
                          ) : passenger.type === "CNN" ? (
                            <Child className="w-4 h-4 mr-1" />
                          ) : (
                            <Baby className="w-4 h-4 mr-1" />
                          )}
                          {passenger.type}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">
                          Seat:{" "}
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              hasSelectedSeat ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {seatNumber}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-4 bg-gray-100 border-2 border-gray-200 rounded-xl animate-pulse">
                <p className="text-sm text-gray-500 font-medium">Loading passengers...</p>
              </div>
            )}
            {passengerState.allPassengers.length === 0 && !error && (
              <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-xl">
                <p className="text-sm text-orange-800 font-medium">
                  No passengers available for this flight segment.
                </p>
              </div>
            )}
          </div>

          {selectedPassenger?.type === "INF" && (
            <div className="mt-4 p-4 bg-orange-50 border-2 border-orange-200 rounded-xl">
              <div className="flex items-start">
                <AlertCircle className="text-orange-500 w-5 h-5 mr-3 mt-0.5 shrink-0" />
                <p className="text-sm text-orange-800 font-medium flex items-center">
                  <Baby className="w-4 h-4 mr-1" />
                  Infants must sit on an adult passenger's lap and cannot have their own seat.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="md:w-2/3">
          <div className="bg-gray-50 border-2 border-gray-200 rounded-xl overflow-hidden shadow-lg">
            <div ref={seatMapRef} className="p-4">
              <div className="flex justify-center mb-6">
                <img
                  src={columnCount <= 4 ? planeVertical4 : planeVertical}
                  alt="Aircraft nose"
                  className="w-3/4 h-auto"
                />
              </div>

              <div
                className="flex flex-col items-center space-y-2 max-w-4xl mx-auto overflow-y-auto"
                style={{ height: "600px" }}
              >
                <div
                  className="grid gap-3 w-3/4 mb-3"
                  style={{ gridTemplateColumns: gridTemplate }}
                >
                  {activeSeatMap.columnLetters.map((col, index) => (
                    <div key={index} className="text-center text-sm font-bold text-gray-700">
                      {col === "aisle" ? (
                        <div className="text-blue-500 text-xs">AISLE</div>
                      ) : (
                        <div className="bg-white rounded-full w-8 h-8 flex items-center justify-center mx-auto shadow-sm border">
                          {col}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {activeSeatMap?.seats
                  ?.filter((row) => row.travelerRef ===  passengerState.selectedPassenger?.key)
                  .map((row) => {
                    // console.log(row)
                    // console.log(selectedPassenger)
                    return (
                    <div key={row.uniqueRowId} className="relative w-3/4">
                      <div className="absolute top-1/2 pr-12 transform text-xs font-medium text-gray-500">
                        {row.rowNumber}
                      </div>
                      <div
                        className="grid gap-1 w-full place-items-center pl-5 py-1"
                        style={{ gridTemplateColumns: gridTemplate }}
                      >
                        {activeSeatMap.columnLetters.map((columnLetter, idx) => {

                          // console.log(activeSeatMap)
                          if (columnLetter === "aisle") {
                            return (
                              <div key={`aisle-${idx}-${row.rowNumber}`} className="w-4 h-8 flex items-center justify-center">
                              </div>
                            );
                          }
                          const seat = row.seats.find((s) => s.number.split("-")[1] === columnLetter);
                          // console.log(seat)
                          if (!seat) {
                            return <div key={columnLetter} className="w-8 h-8"></div>;
                          }
                          const status = getSeatStatus(seat, activeSegmentIndex);

                          return (
                            <div
                              key={seat.uniqueId}
                              className={`w-8 h-8 items-center justify-center cursor-pointer text-xs relative
                                transition-all duration-200 hover:scale-110 hover:z-10
                                ${["unavailable", "blocked", "booked"].includes(status) ? "cursor-not-allowed opacity-50" : ""}
                                ${status === "available" ? "hover:brightness-110 hover:shadow-lg" : ""}
                              `}
                              onClick={() => handleSeatClick(seat, status)}
                              onMouseEnter={() => setShowSeatInfo(seat)}
                              onMouseLeave={() => setShowSeatInfo(null)}
                            >
                             {!seat.NoSeat && ( <>                             
                             {status === "available" &&
                                (() => {
                                  if (seat.type === "extraLegroom" && seat.position === "aisle") {
                                    return (
                                      <img
                                        src={aisleExtraLegroom || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "preferred" && seat.position === "aisle") {
                                    return (
                                      <img
                                        src={aislePreferred || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "standard" && seat.position === "aisle") {
                                    return (
                                      <img
                                        src={aisleStandard || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "extraLegroom" && seat.position === "middle") {
                                    return (
                                      <img
                                        src={middleExtraLegroom || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "preferred" && seat.position === "middle") {
                                    return (
                                      <img
                                        src={middlePreferred || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "standard" && seat.position === "middle") {
                                    return (
                                      <img
                                        src={middleStandard || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "extraLegroom" && seat.position === "window") {
                                    return (
                                      <img
                                        src={windowExtraLegroom || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "preferred" && seat.position === "window") {
                                    return (
                                      <img
                                        src={windowPreferred || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  } else if (seat.type === "standard" && seat.position === "window") {
                                    return (
                                      <img
                                        src={windowStandard || "/placeholder.svg"}
                                        alt={`Seat ${seat.number}`}
                                        className="w-full h-full object-contain"
                                      />
                                    );
                                  }
                                  return null;
                                })()}
                              {status === "selected" && (
                                <img
                                  src={SeatSelectedSvg || "/placeholder.svg"}
                                  alt={`Seat ${seat.number}`}
                                  className="w-full h-full object-contain"
                                />
                              )}
                              {status === "unavailable" && (
                                <img
                                  src={SeatUnavailableSvg || "/placeholder.svg"}
                                  alt={`Seat ${seat.number}`}
                                  className="w-full h-full object-contain"
                                />
                              )}
                              {status === "blocked" && (
                                <img
                                  src={SeatUnavailableSvg || "/placeholder.svg"}
                                  alt={`Seat ${seat.number}`}
                                  className="w-full h-full object-contain"
                                />
                              )}
                              {status === "booked" && (
                                <img
                                  src={SeatUnavailableSvg || "/placeholder.svg"}
                                  alt={`Seat ${seat.number}`}
                                  className="w-full h-full object-contain"
                                />
                              )}
                               <span className="ml-1 text-[10px]">{seat.Paid ? '' : "Free"}</span>   
                              </>
                              )}                                                  
                            </div>                                                        
                          );
                        })}
                      </div>
                    </div>
                  )})}
              </div>

              <div className="flex justify-center mt-6">
                <img src={planebottom || "/placeholder.svg"} alt="Aircraft tail" className="w-3/4 h-auto" />                
              </div>
            </div>

            {showSeatInfo && (
              <div
                className="fixed bg-white border-2 border-gray-300 shadow-2xl rounded-xl p-4 z-50 max-w-sm pointer-events-none"
                style={{
                  left: mousePosition.x + 15,
                  top: mousePosition.y - 10,
                  transform: mousePosition.x > window.innerWidth - 300 ? "translateX(-100%)" : "none",
                }}
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-bold text-lg text-gray-800">Seat {showSeatInfo.number}</h4>
                </div>

                <div className="flex items-center mb-4">
                  {showSeatInfo.type === "extraLegroom" && showSeatInfo.position === "aisle" && (
                    <img src={aisleExtraLegroom || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "preferred" && showSeatInfo.position === "aisle" && (
                    <img src={aislePreferred || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "standard" && showSeatInfo.position === "aisle" && (
                    <img src={aisleStandard || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "extraLegroom" && showSeatInfo.position === "middle" && (
                    <img src={middleExtraLegroom || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "preferred" && showSeatInfo.position === "middle" && (
                    <img src={middlePreferred || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "standard" && showSeatInfo.position === "middle" && (
                    <img src={middleStandard || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "extraLegroom" && showSeatInfo.position === "window" && (
                    <img src={windowExtraLegroom || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "preferred" && showSeatInfo.position === "window" && (
                    <img src={windowPreferred || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}
                  {showSeatInfo.type === "standard" && showSeatInfo.position === "window" && (
                    <img src={windowStandard || "/placeholder.svg"} alt="Seat" className="w-12 h-12 mr-3" />
                  )}

                  <div>
                    <p className="text-2xl font-bold text-orange-600">₹{showSeatInfo.price}</p>
                    <p className="text-sm text-gray-600 capitalize font-medium">
                      {showSeatInfo.type === "extraLegroom"
                        ? "Extra Legroom"
                        : showSeatInfo.type === "preferred"
                        ? "Preferred Seat"
                        : "Standard Seat"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Position:</span>
                    <span className="capitalize font-semibold">{showSeatInfo.position}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Row:</span>
                    <span className="font-semibold">{showSeatInfo.number.split("-")[0]}</span>
                  </div>
                </div>

                {showSeatInfo.characteristics?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm font-medium mb-2 text-gray-700">Features:</p>
                    <div className="flex flex-wrap gap-1">
                      {showSeatInfo.characteristics
                        .filter((char) => !["Aisle", "Window", "PaidGeneralSeat"].includes(char))
                        .map((char, index) => (
                          <span
                            key={index}
                            className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full font-medium"
                          >
                            {char}
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-4">
            <h4 className="font-bold text-xl text-center text-gray-800 flex items-center justify-center">
              <Users className="w-6 h-6 mr-2" />
              Seat Types & Pricing
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 rounded-xl border-2 border-green-300 p-5 shadow-lg hover:shadow-xl transition-all duration-200">
                <div className="text-center mb-4">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="text-white w-6 h-6" />
                  </div>
                  <h5 className="font-bold text-lg text-green-800 mb-2">Standard Seats</h5>
                </div>
                <div className="flex justify-center space-x-3 mb-4">
                  <div className="text-center">
                    <img
                      src={aisleStandard || "/placeholder.svg"}
                      alt="Aisle Standard"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Aisle</p>
                  </div>
                  <div className="text-center">
                    <img
                      src={middleStandard || "/placeholder.svg"}
                      alt="Middle Standard"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Middle</p>
                  </div>
                  <div className="text-center">
                    <img
                      src={windowStandard || "/placeholder.svg"}
                      alt="Window Standard"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Window</p>
                  </div>
                </div>
                <ul className="text-xs text-gray-700 space-y-1 font-medium">
                  <li>✓ Standard legroom</li>
                  <li>✓ Basic seat comfort</li>
                  <li>✓ All positions available</li>
                </ul>
              </div>

              <div className="bg-cyan-50 rounded-xl border-2 border-cyan-300 p-5 shadow-lg hover:shadow-xl transition-all duration-200">
                <div className="text-center mb-4">
                  <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="text-white w-6 h-6" />
                  </div>
                  <h5 className="font-bold text-lg text-cyan-800 mb-2">Preferred Seats</h5>
                </div>
                <div className="flex justify-center space-x-3 mb-4">
                  <div className="text-center">
                    <img
                      src={aislePreferred || "/placeholder.svg"}
                      alt="Aisle Preferred"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Aisle</p>
                  </div>
                  <div className="text-center">
                    <img
                      src={middlePreferred || "/placeholder.svg"}
                      alt="Middle Preferred"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Middle</p>
                  </div>
                  <div className="text-center">
                    <img
                      src={windowPreferred || "/placeholder.svg"}
                      alt="Window Preferred"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Window</p>
                  </div>
                </div>
                <ul className="text-xs text-gray-700 space-y-1 font-medium">
                  <li>✓ Prime location</li>
                  <li>✓ Enhanced comfort</li>
                  <li>✓ Priority boarding area</li>
                </ul>
              </div>

              <div className="bg-purple-50 rounded-xl border-2 border-purple-300 p-5 shadow-lg hover:shadow-xl transition-all duration-200">
                <div className="text-center mb-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Plane className="text-white w-6 h-6" />
                  </div>
                  <h5 className="font-bold text-lg text-purple-800 mb-2">Extra Legroom</h5>
                </div>
                <div className="flex justify-center space-x-3 mb-4">
                  <div className="text-center">
                    <img
                      src={aisleExtraLegroom || "/placeholder.svg"}
                      alt="Aisle Extra Legroom"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Aisle</p>
                  </div>
                  <div className="text-center">
                    <img
                      src={middleExtraLegroom || "/placeholder.svg"}
                      alt="Middle Extra Legroom"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Middle</p>
                  </div>
                  <div className="text-center">
                    <img
                      src={windowExtraLegroom || "/placeholder.svg"}
                      alt="Window Extra Legroom"
                      className="w-10 h-10 mx-auto mb-1"
                    />
                    <p className="text-xs font-medium">Window</p>
                  </div>
                </div>
                <ul className="text-xs text-gray-700 space-y-1 font-medium">
                  <li>✓ Extra legroom space</li>
                  <li>✓ Premium comfort</li>
                  <li>✓ Easy access to aisle</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-gray-50 border-2 border-gray-200 rounded-xl p-5 shadow-lg">
            <h4 className="font-bold text-lg text-center mb-4 text-gray-800 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              Seat Status Legend
            </h4>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <div className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow-sm border">
                <img src={aisleStandard || "/placeholder.svg"} alt="Available" className="w-8 h-8" />
                <span className="font-semibold text-gray-700">Available</span>
              </div>
              <div className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow-sm border">
                <img src={SeatSelectedSvg || "/placeholder.svg"} alt="Selected" className="w-8 h-8" />
                <span className="font-semibold text-gray-700">Selected</span>
              </div>
              <div className="flex items-center space-x-3 bg-white p-3 rounded-lg shadow-sm border">
                <img src={SeatUnavailableSvg || "/placeholder.svg"} alt="Unavailable" className="w-8 h-8" />
                <span className="font-semibold text-gray-700 flex items-center">
                  <XCircle className="w-4 h-4 mr-1" />
                  Unavailable/Booked
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatMapSelection;

