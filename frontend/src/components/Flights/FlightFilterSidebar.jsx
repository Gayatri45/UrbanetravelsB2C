// "use client"

// import { useState, useEffect } from "react"
// import airlines from 'airline-codes';

// import {
//   MoonIcon,
//   SunriseIcon,
//   SunIcon,
//   SunsetIcon,
//   DollarSignIcon,
//   ZapIcon,
//   PlaneIcon,
//   ArrowRightIcon,
//   RepeatIcon,
//   MenuIcon,
//   FilterIcon,
//   ClockIcon,
//   TrendingUpIcon,
//   RotateCcwIcon,
//   XIcon,
//   InfoIcon,
//   ArrowUpDownIcon,
// } from "lucide-react"

// function FlightFilterSidebar({ flights, loading, onSelectFlight, isOpen, tripType }) {
//   const [flightType, setFlightType] = useState("all")
//   const [timeFilter, setTimeFilter] = useState([])
//   const [airlineFilter, setAirlineFilter] = useState([])
//   const [currentPage, setCurrentPage] = useState(1)
//   const [isFilterOpen, setIsFilterOpen] = useState(isOpen)
//   const [activeTab, setActiveTab] = useState("cheapest")
//   const [filteredFlights, setFilteredFlights] = useState({})
//   const [priceRange, setPriceRange] = useState([0, 100000])
//   const [minPrice, setMinPrice] = useState(0)
//   const [maxPrice, setMaxPrice] = useState(100000)
//   const [refundableFilter, setRefundableFilter] = useState("all")

//   // Initialize AOS
//   useEffect(() => {
//     const script = document.createElement("script")
//     script.src = "https://unpkg.com/aos@2.3.1/dist/aos.js"
//     script.async = true
//     document.body.appendChild(script)

//     script.onload = () => {
//       window.AOS.init({
//         duration: 800,
//         once: true,
//         offset: 100,
//       })
//     }

//     return () => {
//       if (document.body.contains(script)) {
//         document.body.removeChild(script)
//       }
//     }
//   }, [])

//   // Update isFilterOpen when isOpen prop changes
//   useEffect(() => {
//     setIsFilterOpen(isOpen)
//   }, [isOpen])

//   // Find min and max prices when flights data changes
//   useEffect(() => {
//     if (flights && Object.keys(flights).length > 0) {
//       let allFlights = []

//       if (tripType === "multi-city") {
//         if (flights.flights && Array.isArray(flights.flights)) {
//           allFlights = [...flights.flights]
//         } else {
//           Object.keys(flights).forEach((key) => {
//             if (key.startsWith("group") && flights[key]) {
//               const group = flights[key]
//               allFlights = [
//                 ...allFlights,
//                 ...(group.nonstop || []),
//                 ...(group.oneStop || []),
//                 ...(group.twoStops || []),
//               ]
//             }
//           })
//         }
//       } else if (tripType === "round-trip") {
//         if (flights.flights && Array.isArray(flights.flights)) {
//           allFlights = [...flights.flights]
//         } else {
//           const outbound = flights.outboundSolutions || {}
//           const inbound = flights.returnSolutions || {}
//           allFlights = [
//             ...(outbound.nonstop || []),
//             ...(outbound.oneStop || []),
//             ...(outbound.twoStops || []),
//             ...(inbound.nonstop || []),
//             ...(inbound.oneStop || []),
//             ...(inbound.twoStops || []),
//           ]
//         }
//       } else {
//         const outbound = flights.outboundSolutions || {}
//         allFlights = [
//           ...(outbound.nonstop || []),
//           ...(outbound.oneStop || []),
//           ...(outbound.twoStops || []),
//         ]
//       }

//       if (allFlights.length > 0) {
//         const prices = allFlights
//           .map((flight) => getFlightPrice(flight))
//           .filter((price) => price !== Number.MAX_SAFE_INTEGER)

//         if (prices.length > 0) {
//           const min = Math.floor(Math.min(...prices))
//           const max = Math.ceil(Math.max(...prices))
//           setMinPrice(min)
//           setMaxPrice(max)
//           setPriceRange([min, max])
//         }
//       }
//     }
//   }, [flights, tripType])

//   // Apply filters and sorting when dependencies change
//   useEffect(() => {
//     const filteredAndSortedFlights = applySortingAndFilters()
//     setFilteredFlights(filteredAndSortedFlights)
//     if (onSelectFlight) {
//       onSelectFlight(filteredAndSortedFlights)
//     }
//   }, [flightType, timeFilter, airlineFilter, activeTab, priceRange, flights, refundableFilter])

//   const isFlightInTimeRange = (departureTime, ranges) => {
//     if (!departureTime || ranges.length === 0) return true
//     const hour = new Date(departureTime).getHours()
//     return ranges.some((range) => {
//       if (range === "midnight-6am") return hour >= 0 && hour < 6
//       if (range === "6am-noon") return hour >= 6 && hour < 12
//       if (range === "noon-6pm") return hour >= 12 && hour < 18
//       if (range === "6pm-midnight") return hour >= 18 && hour < 24
//       return false
//     })
//   }

//   const normalizeArray = (input) => (Array.isArray(input) ? input : input ? [input] : [])

//   const applySortingAndFilters = () => {
//     if (!flights || Object.keys(flights).length === 0) return {}

//     const processedFlights = {}
//     if (tripType === "multi-city") {
//       if (flights.flights && Array.isArray(flights.flights)) {
//         processedFlights.flights = filterAndSortFlights(flights.flights)
//       } else {
//         Object.keys(flights).forEach((key) => {
//           if (key.startsWith("group") && flights[key]) {
//             const group = flights[key]
//             processedFlights[key] = {
//               nonstop: filterAndSortFlights(group.nonstop || []),
//               oneStop: filterAndSortFlights(group.oneStop || []),
//               twoStops: filterAndSortFlights(group.twoStops || []),
//             }
//           }
//         })
//       }
//     } else if (tripType === "round-trip") {
//       if (flights.flights && Array.isArray(flights.flights)) {
//         processedFlights.flights = filterAndSortFlights(flights.flights)
//       } else {
//         const outbound = flights.outboundSolutions || {}
//         const inbound = flights.returnSolutions || {}
//         processedFlights.outboundSolutions = {
//           nonstop: filterAndSortFlights(outbound.nonstop || []),
//           oneStop: filterAndSortFlights(outbound.oneStop || []),
//           twoStops: filterAndSortFlights(outbound.twoStops || []),
//         }
//         processedFlights.returnSolutions = {
//           nonstop: filterAndSortFlights(inbound.nonstop || []),
//           oneStop: filterAndSortFlights(inbound.oneStop || []),
//           twoStops: filterAndSortFlights(inbound.twoStops || []),
//         }
//       }
//     } else {
//       const outbound = flights.outboundSolutions || {}
//       processedFlights.outboundSolutions = {
//         nonstop: filterAndSortFlights(outbound.nonstop || []),
//         oneStop: filterAndSortFlights(outbound.oneStop || []),
//         twoStops: filterAndSortFlights(outbound.twoStops || []),
//       }
//     }
//     return processedFlights
//   }

//   const filterAndSortFlights = (flightArray) => {
//     if (!Array.isArray(flightArray)) return []
//     return [...flightArray]
//       .filter((flight) => {
//         const allSegments = normalizeArray(
//           flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.["air:Option"]?.[0]?.["air:BookingInfo"]
//         )
//         if (flightType === "direct") {
//           return allSegments.length === 1
//         }
//         if (flightType === "stops") {
//           return allSegments.length > 1
//         }
//         return true
//       })
//       .filter((flight) => {
//         const refundable = flight?.["air:AirPricingInfo"]?.[0]?.Refundable === "true"
//         if (refundableFilter === "refundable") return refundable
//         if (refundableFilter === "non-refundable") return !refundable
//         return true
//       })
//       .filter((flight) => {
//         const allSegments = normalizeArray(
//           flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.["air:Option"]?.[0]?.["air:BookingInfo"]
//         )
//         if (airlineFilter.length > 0) {
//           return allSegments.some((segment) => airlineFilter.includes(segment?.segmentDetails?.Carrier))
//         }
//         return true
//       })
//       .filter((flight) => {
//         const allSegments = normalizeArray(
//           flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.["air:Option"]?.[0]?.["air:BookingInfo"]
//         )
//         if (timeFilter.length === 0) return true
//         return allSegments.some((segment) => isFlightInTimeRange(segment?.segmentDetails?.DepartureTime, timeFilter))
//       })
//       .filter((flight) => {
//         const price = getFlightPrice(flight)
//         return price >= priceRange[0] && price <= priceRange[1]
//       })
//       .sort((a, b) => {
//         if (activeTab === "cheapest") {
//           const priceA = getFlightPrice(a)
//           const priceB = getFlightPrice(b)
//           return priceA - priceB
//         } else if (activeTab === "fastest") {
//           const totalMinutesA = getTotalFlightTime(a)
//           const totalMinutesB = getTotalFlightTime(b)
//           return totalMinutesA - totalMinutesB
//         }
//         return 0
//       })
//   }

//   const getFlightPrice = (flight) => {
//     if (flight.TotalPrice) {
//       return Number.parseFloat(flight.TotalPrice.replace(/[^\d.]/g, "") || Number.MAX_SAFE_INTEGER)
//     }

//     const pricingInfoDetails = flight?.["air:AirPricingInfo"] || []
//     if (pricingInfoDetails.length === 0) return Number.MAX_SAFE_INTEGER

//     return Math.min(
//       ...pricingInfoDetails.map((priceObj) =>
//         Number.parseFloat((priceObj.TotalPrice || "").replace(/[^\d.]/g, "") || Number.MAX_SAFE_INTEGER),
//       ),
//     )
//   }

//   const getTotalFlightTime = (flight) => {
//     const segmentsRaw = flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.["air:Option"]?.[0]?.["air:BookingInfo"]
//     const segments = normalizeArray(segmentsRaw)

//     if (segments.length === 0) return 0

//     if (segments.some((seg) => seg?.segmentDetails?.FlightTime)) {
//       return segments.reduce((sum, segment) => sum + Number.parseInt(segment?.segmentDetails?.FlightTime || 0), 0)
//     }
//     let totalMinutes = 0
//     segments.forEach((segment) => {
//       const dep = segment?.segmentDetails?.DepartureTime
//       const arr = segment?.segmentDetails?.ArrivalTime

//       if (dep && arr) {
//         const departure = new Date(dep)
//         const arrival = new Date(arr)
//         const durationMs = arrival - departure
//         const minutes = Math.floor(durationMs / (1000 * 60))
//         totalMinutes += minutes
//       }
//     })

//     return totalMinutes
//   }

//   const getUniqueAirlines = () => {
//     if (!flights || Object.keys(flights).length === 0) return []

//     let allFlights = []

//     if (tripType === "multi-city") {
//       if (flights.flights && Array.isArray(flights.flights)) {
//         allFlights = [...flights.flights]
//       } else {
//         Object.keys(flights).forEach((key) => {
//           if (key.startsWith("group") && flights[key]) {
//             const group = flights[key]
//             allFlights = [
//               ...allFlights,
//               ...(group.nonstop || []),
//               ...(group.oneStop || []),
//               ...(group.twoStops || []),
//             ]
//           }
//         })
//       }
//     } else if (tripType === "round-trip") {
//       if (flights.flights && Array.isArray(flights.flights)) {
//         allFlights = [...flights.flights]
//       } else {
//         const outbound = flights.outboundSolutions || {}
//         const inbound = flights.returnSolutions || {}
//         allFlights = [
//           ...(outbound.nonstop || []),
//           ...(outbound.oneStop || []),
//           ...(outbound.twoStops || []),
//           ...(inbound.nonstop || []),
//           ...(inbound.oneStop || []),
//           ...(inbound.twoStops || []),
//         ]
//       }
//     } else {
//       const outbound = flights.outboundSolutions || {}
//       allFlights = [
//         ...(outbound.nonstop || []),
//         ...(outbound.oneStop || []),
//         ...(outbound.twoStops || []),
//       ]
//     }

//     const airlines = new Set()
//     allFlights.forEach((flight) => {
//       const segmentsRaw = flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.["air:Option"]?.[0]?.["air:BookingInfo"]
//       const segments = normalizeArray(segmentsRaw)

//       segments.forEach((segment) => {
//         if (segment?.segmentDetails?.Carrier) {
//           airlines.add(segment?.segmentDetails?.Carrier)
//         }
//       })
//     })

//     return Array.from(airlines)
//   }

//   const getFilteredFlightCount = () => {
//     let count = 0
//     if (tripType === "multi-city") {
//       if (filteredFlights.flights && Array.isArray(filteredFlights.flights)) {
//         count += filteredFlights.flights.length
//       } else {
//         Object.keys(filteredFlights).forEach((key) => {
//           if (key.startsWith("group") && filteredFlights[key]) {
//             const group = filteredFlights[key]
//             count += (group.nonstop?.length || 0) + (group.oneStop?.length || 0) + (group.twoStops?.length || 0)
//           }
//         })
//       }
//     } else if (tripType === "round-trip") {
//       if (filteredFlights.flights && Array.isArray(filteredFlights.flights)) {
//         count += filteredFlights.flights.length
//       } else {
//         const outbound = filteredFlights.outboundSolutions || {}
//         const inbound = filteredFlights.returnSolutions || {}
//         count +=
//           (outbound.nonstop?.length || 0) +
//           (outbound.oneStop?.length || 0) +
//           (outbound.twoStops?.length || 0) +
//           (inbound.nonstop?.length || 0) +
//           (inbound.oneStop?.length || 0) +
//           (inbound.twoStops?.length || 0)
//       }
//     } else {
//       const outbound = filteredFlights.outboundSolutions || {}
//       count += (outbound.nonstop?.length || 0) + (outbound.oneStop?.length || 0) + (outbound.twoStops?.length || 0)
//     }

//     return count
//   }

//   const handleTimeFilterChange = (range) => {
//     setTimeFilter((prev) => (prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range]))
//     setCurrentPage(1)
//   }

//   const handleAirlineFilterChange = (airline) => {
//     setAirlineFilter((prev) => (prev.includes(airline) ? prev.filter((a) => a !== airline) : [...prev, airline]))
//     setCurrentPage(1)
//   }

//   const toggleFilterSidebar = () => {
//     setIsFilterOpen(!isFilterOpen)
//   }

//   const allAirlines = airlines.toJSON(); // Array of {iata, name, icao, etc.}

//   const getAirlineName = (carrier) =>{    
//     const airlineName = allAirlines.find(a => a.iata === carrier)
//     return airlineName.name;
//   }

//   const getAirlineLogo = (carrier) => {
//     return `https://pics.avs.io/al_square/120/120/${carrier}.png`
//   }

//   const handlePriceRangeChange = (e, index) => {
//     const newValue = Number.parseInt(e.target.value)
//     const newRange = [...priceRange]
//     newRange[index] = newValue

//     if (index === 0 && newValue > newRange[1]) {
//       newRange[1] = newValue
//     } else if (index === 1 && newValue < newRange[0]) {
//       newRange[0] = newValue
//     }

//     setPriceRange(newRange)
//   }

//   const resetFilters = () => {
//     setFlightType("all")
//     setTimeFilter([])
//     setAirlineFilter([])
//     setActiveTab("cheapest")
//     setPriceRange([minPrice, maxPrice])
//     setRefundableFilter("all")
//     setCurrentPage(1)
//   }

//   return (
//     <>
//       {/* Mobile Filter Toggle Button */}
//       <button
//         className="lg:hidden fixed bottom-4 right-4 bg-blue-600 text-white rounded-full p-3 shadow-lg z-50 hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50"
//         onClick={toggleFilterSidebar}
//         aria-label="Toggle filters"
//       >
//         <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             strokeWidth="2"
//             d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
//           />
//         </svg>
//       </button>

//       {/* Filter Sidebar */}
//       <div
//         className={`lg:w-1/4 bg-gradient-to-b from-white to-blue-50 rounded-xl shadow-lg p-6 border border-blue-100 transition-all duration-300 ${
//           isFilterOpen ? "block fixed inset-0 z-50 overflow-y-auto" : "hidden lg:block"
//         } lg:sticky lg:top-6`}
//         data-aos="fade-right"
//       >
//         {/* Close Button (Mobile Only) */}
//         {isFilterOpen && (
//           <button
//             className="lg:hidden absolute top-4 right-4 text-blue-600 hover:text-blue-800 bg-white rounded-full p-2 shadow-md transition-all duration-300"
//             onClick={toggleFilterSidebar}
//             aria-label="Close filters"
//           >
//             <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//             </svg>
//           </button>
//         )}

//         <div className="flex items-center justify-between mb-6">
//           <h3 className="text-xl font-bold text-blue-800 flex items-center">
//             <svg className="h-6 w-6 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
//               />
//             </svg>
//             Filter Flights
//           </h3>

//           <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
//             {getFilteredFlightCount()}
//           </div>
//         </div>

//         {/* Filter Stats */}
//         {!loading && (
//           <div className="mb-6 p-3 bg-blue-100 rounded-lg text-sm text-blue-800 border border-blue-200">
//             <div className="flex items-center">
//               <svg className="h-5 w-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth="2"
//                   d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//                 />
//               </svg>
//               <p>
//                 <span className="font-semibold">{getFilteredFlightCount()}</span> flights found
//                 {tripType === "multi-city" && !flights.flights && (
//                   <> across {Object.keys(filteredFlights).filter((key) => key.startsWith("group")).length} segments</>
//                 )}
//               </p>
//             </div>
//           </div>
//         )}

//         {/* Sort By */}
//         <div className="mb-8">
//           <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center uppercase tracking-wider">
//             <svg className="h-5 w-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
//               />
//             </svg>
//             Sort Results
//           </h4>
//           <div className="grid grid-cols-2 gap-2">
//             {[
//               {
//                 label: "Cheapest",
//                 value: "cheapest",
//                 icon: "M12 8c-1.657 0-3 1.343-3 3v2c0 1.657 1.343 3 3 3s3-1.343 3-3v-2c0-1.657-1.343-3-3-3zm0 0V6m0 10v2",
//               },
//               { label: "Fastest", value: "fastest", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
//             ].map((sort) => (
//               <button
//                 key={sort.value}
//                 onClick={() => {
//                   setActiveTab(sort.value)
//                   setCurrentPage(1)
//                 }}
//                 className={`px-4 py-3 rounded-lg font-medium transition-all duration-300 flex flex-col items-center justify-center ${
//                   activeTab === sort.value
//                     ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md transform scale-105"
//                     : "bg-white text-blue-700 border border-blue-200 hover:border-blue-300 hover:bg-blue-50"
//                 }`}
//               >
//                 <svg className="h-5 w-5 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={sort.icon} />
//                 </svg>
//                 <span className="text-sm">{sort.label}</span>
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Flight Type */}
//         <div className="mb-8">
//           <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center uppercase tracking-wider">
//             <svg className="h-5 w-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//             </svg>
//             Flight Type
//           </h4>
//           <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
//             {[
//               { label: "All Flights", value: "all", icon: "M4 6h16M4 12h16M4 18h16" },
//               { label: "Direct Flights", value: "direct", icon: "M5 12h14M12 5l7 7-7 7" },
//               { label: "Flights with Stops", value: "stops", icon: "M17 8l4 4m0 0l-4 4m4-4H3" },
//             ].map((type, index) => (
//               <label
//                 key={type.value}
//                 className={`flex items-center px-4 py-3 transition-all duration-300 cursor-pointer ${
//                   index !== 0 ? "border-t border-blue-100" : ""
//                 } ${flightType === type.value ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-blue-50"}`}
//               >
//                 <input
//                   type="radio"
//                   name="flightType"
//                   value={type.value}
//                   checked={flightType === type.value}
//                   onChange={(e) => {
//                     setFlightType(e.target.value)
//                     setCurrentPage(1)
//                   }}
//                   className="h-4 w-4 text-blue-600 focus:ring-blue-500 mr-3"
//                 />
//                 <svg className="h-5 w-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={type.icon} />
//                 </svg>
//                 <span className="text-sm font-medium">{type.label}</span>
//               </label>
//             ))}
//           </div>
//         </div>

//         {/* Refundable */}
//         <div className="mb-8">
//           <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center uppercase tracking-wider">
//             <svg className="h-5 w-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//             </svg>
//             Refundable
//           </h4>
//           <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
//             {[
//               { label: "All Flights", value: "all", icon: "M4 6h16M4 12h16M4 18h16" },
//               { label: "Refundable", value: "refundable", icon: "M5 13l4 4L19 7" },
//               { label: "Non-Refundable", value: "non-refundable", icon: "M6 18L18 6M6 6l12 12" },
//             ].map((type, index) => (
//               <label
//                 key={type.value}
//                 className={`flex items-center px-4 py-3 transition-all duration-300 cursor-pointer ${
//                   index !== 0 ? "border-t border-blue-100" : ""
//                 } ${refundableFilter === type.value ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-blue-50"}`}
//               >
//                 <input
//                   type="radio"
//                   name="refundableFilter"
//                   value={type.value}
//                   checked={refundableFilter === type.value}
//                   onChange={(e) => {
//                     setRefundableFilter(e.target.value)
//                     setCurrentPage(1)
//                   }}
//                   className="h-4 w-4 text-blue-600 focus:ring-blue-500 mr-3"
//                 />
//                 <svg className="h-5 w-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={type.icon} />
//                 </svg>
//                 <span className="text-sm font-medium">{type.label}</span>
//               </label>
//             ))}
//           </div>
//         </div>

//         {/* Price Range */}
//         <div className="mb-8">
//           <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center uppercase tracking-wider">
//             <svg className="h-5 w-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//               />
//             </svg>
//             Price Range
//           </h4>
//           <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
//             <div className="flex justify-between mb-2">
//               <span className="text-sm font-medium text-blue-700">₹{priceRange[0].toLocaleString()}</span>
//               <span className="text-sm font-medium text-blue-700">₹{priceRange[1].toLocaleString()}</span>
//             </div>
//             <div className="relative mb-4 h-2 bg-blue-100 rounded-full">
//               <div
//                 className="absolute h-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
//                 style={{
//                   left: `${((priceRange[0] - minPrice) / (maxPrice - minPrice || 1)) * 100}%`,
//                   right: `${100 - ((priceRange[1] - minPrice) / (maxPrice - minPrice || 1)) * 100}%`,
//                 }}
//               ></div>
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-xs text-gray-600 mb-1">Min Price</label>
//                 <input
//                   type="number"
//                   min={minPrice}
//                   max={maxPrice}
//                   value={priceRange[0]}
//                   onChange={(e) => handlePriceRangeChange(e, 0)}
//                   className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-600 mb-1">Max Price</label>
//                 <input
//                   type="number"
//                   min={minPrice}
//                   max={maxPrice}
//                   value={priceRange[1]}
//                   onChange={(e) => handlePriceRangeChange(e, 1)}
//                   className="w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
//                 />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Departure Time */}
//         <div className="mb-8">
//           <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center uppercase tracking-wider">
//             <svg className="h-5 w-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//               />
//             </svg>
//             Departure Time
//           </h4>
//           <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
//             {[
//               {
//                 label: "12 AM - 6 AM",
//                 value: "midnight-6am",
//                 icon: "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z",
//               },
//               {
//                 label: "6 AM - 12 PM",
//                 value: "6am-noon",
//                 icon: "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z",
//               },
//               {
//                 label: "12 PM - 6 PM",
//                 value: "noon-6pm",
//                 icon: "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z",
//               },
//               {
//                 label: "6 PM - 12 AM",
//                 value: "6pm-midnight",
//                 icon: "M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z",
//               },
//             ].map((time, index) => (
//               <label
//                 key={time.value}
//                 className={`flex items-center px-4 py-3 transition-all duration-300 cursor-pointer ${
//                   index !== 0 ? "border-t border-blue-100" : ""
//                 } ${timeFilter.includes(time.value) ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-blue-50"}`}
//               >
//                 <input
//                   type="checkbox"
//                   checked={timeFilter.includes(time.value)}
//                   onChange={() => handleTimeFilterChange(time.value)}
//                   className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500 mr-3"
//                 />
//                 <svg className="h-5 w-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={time.icon} />
//                 </svg>
//                 <span className="text-sm font-medium">{time.label}</span>
//               </label>
//             ))}
//           </div>
//         </div>

//         {/* Airlines */}
//         <div className="mb-8">
//           <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center uppercase tracking-wider">
//             <svg className="h-5 w-5 text-orange-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//             </svg>
//             Airlines
//           </h4>
//           <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-2 overflow-y-auto">
//             {getUniqueAirlines().length > 0 ? (
//               getUniqueAirlines().map((airline, index) => (
//                 <label
//                   key={airline}
//                   className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-300 cursor-pointer ${
//                     airlineFilter.includes(airline) ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-blue-50"
//                   } ${index !== 0 ? "mt-1" : ""}`}
//                 >
//                   <input
//                     type="checkbox"
//                     checked={airlineFilter.includes(airline)}
//                     onChange={() => handleAirlineFilterChange(airline)}
//                     className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
//                   />
//                   <div className="flex items-center flex-1">
//                     <div className="h-8 w-12 bg-white rounded border border-gray-200 flex items-center justify-center mr-2 overflow-hidden">
//                       <img
//                         src={getAirlineLogo(airline) || "/placeholder.svg"}
//                         alt={airline}
//                         className="h-6 w-10 object-contain"
//                         onError={(e) => {
//                           e.target.onerror = null
//                           e.target.src = "#"
//                         }}
//                       />
//                     </div>
//                     <span className="text-sm font-medium">{getAirlineName(airline)}</span>
//                   </div>
//                 </label>
//               ))
//             ) : (
//               <div className="text-center py-4 text-gray-500">No airlines available</div>
//             )}
//           </div>
//         </div>

//         {/* Reset Filters Button */}
//         <button
//           onClick={resetFilters}
//           className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center shadow-md transform hover:translate-y-[-2px]"
//         >
//           <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth="2"
//               d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
//             />
//           </svg>
//           Reset All Filters
//         </button>
//       </div>
//     </>
//   )
// }

// export default FlightFilterSidebar


"use client"
import { useState, useEffect } from "react"
import airlines from "airline-codes"
import {
  Filter,
  X,
  Plane,
  Clock,
  DollarSign,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Building2,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  TrendingUp,
  Zap,
  Shield,
  CheckCircle,
  XCircle,
} from "lucide-react"

function FlightFilterSidebar({ flights, loading, onSelectFlight, isOpen, tripType }) {
  const [flightType, setFlightType] = useState("all")
  const [timeFilter, setTimeFilter] = useState([])
  const [airlineFilter, setAirlineFilter] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isFilterOpen, setIsFilterOpen] = useState(isOpen)
  const [activeTab, setActiveTab] = useState("cheapest")
  const [filteredFlights, setFilteredFlights] = useState({})
  const [priceRange, setPriceRange] = useState([0, 100000])
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(100000)
  const [refundableFilter, setRefundableFilter] = useState("all")
  const [expandedSections, setExpandedSections] = useState({
    sort: true,
    flightType: true,
    refundable: true,
    price: true,
    time: true,
    airlines: true,
  })

  // Update isFilterOpen when isOpen prop changes
  useEffect(() => {
    setIsFilterOpen(isOpen)
  }, [isOpen])

  // Find min and max prices when flights data changes
  useEffect(() => {
    if (flights && Object.keys(flights).length > 0) {
      let allFlights = []
      if (tripType === "multi-city") {
        if (flights.flights && Array.isArray(flights.flights)) {
          allFlights = [...flights.flights]
        } else {
          Object.keys(flights).forEach((key) => {
            if (key.startsWith("group") && flights[key]) {
              const group = flights[key]
              allFlights = [
                ...allFlights,
                ...(group.nonstop || []),
                ...(group.oneStop || []),
                ...(group.twoStops || []),
              ]
            }
          })
        }
      } else if (tripType === "round-trip") {
        if (flights.flights && Array.isArray(flights.flights)) {
          allFlights = [...flights.flights]
        } else {
          const outbound = flights.outboundSolutions || {}
          const inbound = flights.returnSolutions || {}
          allFlights = [
            ...(outbound.nonstop || []),
            ...(outbound.oneStop || []),
            ...(outbound.twoStops || []),
            ...(inbound.nonstop || []),
            ...(inbound.oneStop || []),
            ...(inbound.twoStops || []),
          ]
        }
      } else {
        const outbound = flights.outboundSolutions || {}
        allFlights = [...(outbound.nonstop || []), ...(outbound.oneStop || []), ...(outbound.twoStops || [])]
      }

      if (allFlights.length > 0) {
        const prices = allFlights
          .map((flight) => getFlightPrice(flight))
          .filter((price) => price !== Number.MAX_SAFE_INTEGER)

        if (prices.length > 0) {
          const min = Math.floor(Math.min(...prices))
          const max = Math.ceil(Math.max(...prices))
          setMinPrice(min)
          setMaxPrice(max)
          setPriceRange([min, max])
        }
      }
    }
  }, [flights, tripType])

  // Apply filters and sorting when dependencies change
  useEffect(() => {
    const filteredAndSortedFlights = applySortingAndFilters()
    setFilteredFlights(filteredAndSortedFlights)
    if (onSelectFlight) {
      onSelectFlight(filteredAndSortedFlights)
    }
  }, [flightType, timeFilter, airlineFilter, activeTab, priceRange, flights, refundableFilter])

  const isFlightInTimeRange = (departureTime, ranges) => {
    if (!departureTime || ranges.length === 0) return true
    const hour = new Date(departureTime).getHours()
    return ranges.some((range) => {
      if (range === "midnight-6am") return hour >= 0 && hour < 6
      if (range === "6am-noon") return hour >= 6 && hour < 12
      if (range === "noon-6pm") return hour >= 12 && hour < 18
      if (range === "6pm-midnight") return hour >= 18 && hour < 24
      return false
    })
  }

  const normalizeArray = (input) => (Array.isArray(input) ? input : input ? [input] : [])

  const applySortingAndFilters = () => {
    if (!flights || Object.keys(flights).length === 0) return {}

    const processedFlights = {}

    if (tripType === "multi-city") {
      if (flights.flights && Array.isArray(flights.flights)) {
        processedFlights.flights = filterAndSortFlights(flights.flights)
      } else {
        Object.keys(flights).forEach((key) => {
          if (key.startsWith("group") && flights[key]) {
            const group = flights[key]
            processedFlights[key] = {
              nonstop: filterAndSortFlights(group.nonstop || []),
              oneStop: filterAndSortFlights(group.oneStop || []),
              twoStops: filterAndSortFlights(group.twoStops || []),
            }
          }
        })
      }
    } else if (tripType === "round-trip") {
      if (flights.flights && Array.isArray(flights.flights)) {
        processedFlights.flights = filterAndSortFlights(flights.flights)
      } else {
        const outbound = flights.outboundSolutions || {}
        const inbound = flights.returnSolutions || {}

        processedFlights.outboundSolutions = {
          nonstop: filterAndSortFlights(outbound.nonstop || []),
          oneStop: filterAndSortFlights(outbound.oneStop || []),
          twoStops: filterAndSortFlights(outbound.twoStops || []),
        }

        processedFlights.returnSolutions = {
          nonstop: filterAndSortFlights(inbound.nonstop || []),
          oneStop: filterAndSortFlights(inbound.oneStop || []),
          twoStops: filterAndSortFlights(inbound.twoStops || []),
        }
      }
    } else {
      const outbound = flights.outboundSolutions || {}
      processedFlights.outboundSolutions = {
        nonstop: filterAndSortFlights(outbound.nonstop || []),
        oneStop: filterAndSortFlights(outbound.oneStop || []),
        twoStops: filterAndSortFlights(outbound.twoStops || []),
      }
    }

    return processedFlights
  }

  const filterAndSortFlights = (flightArray) => {
    if (!Array.isArray(flightArray)) return []

    return [...flightArray]
      .filter((flight) => {
        const allSegments = normalizeArray(
          flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.[
            "air:Option"
          ]?.[0]?.["air:BookingInfo"],
        )

        if (flightType === "direct") {
          return allSegments.length === 1
        }
        if (flightType === "stops") {
          return allSegments.length > 1
        }
        return true
      })
      .filter((flight) => {
        const refundable = flight?.["air:AirPricingInfo"]?.[0]?.Refundable === "true"
        if (refundableFilter === "refundable") return refundable
        if (refundableFilter === "non-refundable") return !refundable
        return true
      })
      .filter((flight) => {
        const allSegments = normalizeArray(
          flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.[
            "air:Option"
          ]?.[0]?.["air:BookingInfo"],
        )

        if (airlineFilter.length > 0) {
          return allSegments.some((segment) => airlineFilter.includes(segment?.segmentDetails?.Carrier))
        }
        return true
      })
      .filter((flight) => {
        const allSegments = normalizeArray(
          flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.[
            "air:Option"
          ]?.[0]?.["air:BookingInfo"],
        )

        if (timeFilter.length === 0) return true
        return allSegments.some((segment) => isFlightInTimeRange(segment?.segmentDetails?.DepartureTime, timeFilter))
      })
      .filter((flight) => {
        const price = getFlightPrice(flight)
        return price >= priceRange[0] && price <= priceRange[1]
      })
      .sort((a, b) => {
        if (activeTab === "cheapest") {
          const priceA = getFlightPrice(a)
          const priceB = getFlightPrice(b)
          return priceA - priceB
        } else if (activeTab === "fastest") {
          const totalMinutesA = getTotalFlightTime(a)
          const totalMinutesB = getTotalFlightTime(b)
          return totalMinutesA - totalMinutesB
        }
        return 0
      })
  }

  const getFlightPrice = (flight) => {
    if (flight.TotalPrice) {
      return Number.parseFloat(flight.TotalPrice.replace(/[^\d.]/g, "") || Number.MAX_SAFE_INTEGER)
    }

    const pricingInfoDetails = flight?.["air:AirPricingInfo"] || []
    if (pricingInfoDetails.length === 0) return Number.MAX_SAFE_INTEGER

    return Math.min(
      ...pricingInfoDetails.map((priceObj) =>
        Number.parseFloat((priceObj.TotalPrice || "").replace(/[^\d.]/g, "") || Number.MAX_SAFE_INTEGER),
      ),
    )
  }

  const getTotalFlightTime = (flight) => {
    const segmentsRaw =
      flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.["air:Option"]?.[0]?.[
        "air:BookingInfo"
      ]
    const segments = normalizeArray(segmentsRaw)

    if (segments.length === 0) return 0

    if (segments.some((seg) => seg?.segmentDetails?.FlightTime)) {
      return segments.reduce((sum, segment) => sum + Number.parseInt(segment?.segmentDetails?.FlightTime || 0), 0)
    }

    let totalMinutes = 0
    segments.forEach((segment) => {
      const dep = segment?.segmentDetails?.DepartureTime
      const arr = segment?.segmentDetails?.ArrivalTime
      if (dep && arr) {
        const departure = new Date(dep)
        const arrival = new Date(arr)
        const durationMs = arrival - departure
        const minutes = Math.floor(durationMs / (1000 * 60))
        totalMinutes += minutes
      }
    })
    return totalMinutes
  }

  const getUniqueAirlines = () => {
    if (!flights || Object.keys(flights).length === 0) return []

    let allFlights = []
    if (tripType === "multi-city") {
      if (flights.flights && Array.isArray(flights.flights)) {
        allFlights = [...flights.flights]
      } else {
        Object.keys(flights).forEach((key) => {
          if (key.startsWith("group") && flights[key]) {
            const group = flights[key]
            allFlights = [...allFlights, ...(group.nonstop || []), ...(group.oneStop || []), ...(group.twoStops || [])]
          }
        })
      }
    } else if (tripType === "round-trip") {
      if (flights.flights && Array.isArray(flights.flights)) {
        allFlights = [...flights.flights]
      } else {
        const outbound = flights.outboundSolutions || {}
        const inbound = flights.returnSolutions || {}
        allFlights = [
          ...(outbound.nonstop || []),
          ...(outbound.oneStop || []),
          ...(outbound.twoStops || []),
          ...(inbound.nonstop || []),
          ...(inbound.oneStop || []),
          ...(inbound.twoStops || []),
        ]
      }
    } else {
      const outbound = flights.outboundSolutions || {}
      allFlights = [...(outbound.nonstop || []), ...(outbound.oneStop || []), ...(outbound.twoStops || [])]
    }

    const airlines = new Set()
    allFlights.forEach((flight) => {
      const segmentsRaw =
        flight?.["air:AirPricingInfo"]?.[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]?.[0]?.[
          "air:Option"
        ]?.[0]?.["air:BookingInfo"]
      const segments = normalizeArray(segmentsRaw)
      segments.forEach((segment) => {
        if (segment?.segmentDetails?.Carrier) {
          airlines.add(segment?.segmentDetails?.Carrier)
        }
      })
    })

    return Array.from(airlines)
  }

  const getFilteredFlightCount = () => {
    let count = 0

    if (tripType === "multi-city") {
      if (filteredFlights.flights && Array.isArray(filteredFlights.flights)) {
        count += filteredFlights.flights.length
      } else {
        Object.keys(filteredFlights).forEach((key) => {
          if (key.startsWith("group") && filteredFlights[key]) {
            const group = filteredFlights[key]
            count += (group.nonstop?.length || 0) + (group.oneStop?.length || 0) + (group.twoStops?.length || 0)
          }
        })
      }
    } else if (tripType === "round-trip") {
      if (filteredFlights.flights && Array.isArray(filteredFlights.flights)) {
        count += filteredFlights.flights.length
      } else {
        const outbound = filteredFlights.outboundSolutions || {}
        const inbound = filteredFlights.returnSolutions || {}
        count +=
          (outbound.nonstop?.length || 0) +
          (outbound.oneStop?.length || 0) +
          (outbound.twoStops?.length || 0) +
          (inbound.nonstop?.length || 0) +
          (inbound.oneStop?.length || 0) +
          (inbound.twoStops?.length || 0)
      }
    } else {
      const outbound = filteredFlights.outboundSolutions || {}
      count += (outbound.nonstop?.length || 0) + (outbound.oneStop?.length || 0) + (outbound.twoStops?.length || 0)
    }

    return count
  }

  const handleTimeFilterChange = (range) => {
    setTimeFilter((prev) => (prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range]))
    setCurrentPage(1)
  }

  const handleAirlineFilterChange = (airline) => {
    setAirlineFilter((prev) => (prev.includes(airline) ? prev.filter((a) => a !== airline) : [...prev, airline]))
    setCurrentPage(1)
  }

  const toggleFilterSidebar = () => {
    setIsFilterOpen(!isFilterOpen)
  }

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const allAirlines = airlines.toJSON()
  const getAirlineName = (carrier) => {
    const airlineName = allAirlines.find((a) => a.iata === carrier)
    return airlineName?.name || carrier
  }

  const getAirlineLogo = (carrier) => {
    return `https://pics.avs.io/al_square/120/120/${carrier}.png`
  }

  const handlePriceRangeChange = (e, index) => {
    const newValue = Number.parseInt(e.target.value)
    const newRange = [...priceRange]
    newRange[index] = newValue
    if (index === 0 && newValue > newRange[1]) {
      newRange[1] = newValue
    } else if (index === 1 && newValue < newRange[0]) {
      newRange[0] = newValue
    }
    setPriceRange(newRange)
  }

  const resetFilters = () => {
    setFlightType("all")
    setTimeFilter([])
    setAirlineFilter([])
    setActiveTab("cheapest")
    setPriceRange([minPrice, maxPrice])
    setRefundableFilter("all")
    setCurrentPage(1)
  }

  const timeSlots = [
    {
      label: "Early Morning",
      sublabel: "12 AM - 6 AM",
      value: "midnight-6am",
      icon: Moon,
      color: "text-slate-600",
    },
    {
      label: "Morning",
      sublabel: "6 AM - 12 PM",
      value: "6am-noon",
      icon: Sunrise,
      color: "text-slate-600",
    },
    {
      label: "Afternoon",
      sublabel: "12 PM - 6 PM",
      value: "noon-6pm",
      icon: Sun,
      color: "text-slate-600",
    },
    {
      label: "Evening",
      sublabel: "6 PM - 12 AM",
      value: "6pm-midnight",
      icon: Sunset,
      color: "text-slate-600",
    },
  ]

  return (
    <>
      {/* Mobile Filter Toggle Button */}
      <button
        className="lg:hidden fixed bottom-6 right-6 bg-slate-900 text-white rounded-full p-4 shadow-lg z-50 hover:bg-slate-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
        onClick={toggleFilterSidebar}
        aria-label="Toggle filters"
      >
        <Filter className="h-5 w-5" />
      </button>

      {/* Overlay for mobile */}
      {isFilterOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={toggleFilterSidebar}
          aria-hidden="true"
        />
      )}

      {/* Filter Sidebar */}
      <div
        className={`bg-white border-r border-slate-200 transition-all duration-300 ${
          isFilterOpen ? "fixed inset-y-0 left-0 z-50 w-80 shadow-xl lg:relative lg:shadow-none" : "hidden lg:block"
        } lg:sticky lg:top-0 h-screen overflow-y-auto`}
      >
        <div className="p-2 transform scale-[0.95] origin-top mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Filter className="h-5 w-5 text-slate-700" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Filters</h3>
                <p className="text-sm text-slate-600">{getFilteredFlightCount()} flights found</p>
              </div>
            </div>
            {/* Close Button (Mobile Only) */}
            <button
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
              onClick={toggleFilterSidebar}
              aria-label="Close filters"
            >
              <X className="h-5 w-5 text-slate-600" />
            </button>
          </div>

          {/* Filter Stats */}
          {!loading && (
            <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Plane className="h-4 w-4 text-slate-600" />
                  <span className="text-sm font-medium text-slate-900">{getFilteredFlightCount()} flights</span>
                  {tripType === "multi-city" && !flights.flights && (
                    <span className="text-xs text-slate-500">
                      across {Object.keys(filteredFlights).filter((key) => key.startsWith("group")).length} segments
                    </span>
                  )}
                </div>
                <button
                  onClick={resetFilters}
                  className="text-xs text-slate-600 hover:text-slate-900 font-medium flex items-center space-x-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}

          {/* Sort By */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("sort")}
              className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-slate-600" />
                <span className="font-medium text-slate-900">Sort By</span>
              </div>
              {expandedSections.sort ? (
                <ChevronUp className="h-4 w-4 text-slate-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {expandedSections.sort && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  {
                    label: "Cheapest",
                    value: "cheapest",
                    icon: DollarSign,
                    description: "Best price",
                  },
                  {
                    label: "Fastest",
                    value: "fastest",
                    icon: Zap,
                    description: "Shortest time",
                  },
                ].map((sort) => (
                  <button
                    key={sort.value}
                    onClick={() => {
                      setActiveTab(sort.value)
                      setCurrentPage(1)
                    }}
                    className={`p-3 rounded-lg border transition-all duration-200 text-left ${
                      activeTab === sort.value
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <sort.icon className="h-4 w-4" />
                      <span className="font-medium text-sm">{sort.label}</span>
                    </div>
                    <p className={`text-xs ${activeTab === sort.value ? "text-slate-300" : "text-slate-500"}`}>
                      {sort.description}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Flight Type */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("flightType")}
              className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Plane className="h-4 w-4 text-slate-600" />
                <span className="font-medium text-slate-900">Flight Type</span>
              </div>
              {expandedSections.flightType ? (
                <ChevronUp className="h-4 w-4 text-slate-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {expandedSections.flightType && (
              <div className="mt-3 space-y-2">
                {[
                  { label: "All Flights", value: "all", description: "Direct & connecting" },
                  { label: "Nonstop", value: "direct", description: "Direct flights only" },
                  { label: "1+ Stops", value: "stops", description: "Connecting flights" },
                ].map((type) => (
                  <label
                    key={type.value}
                    className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                      flightType === type.value
                        ? "bg-slate-50 border-slate-300 text-slate-900"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="flightType"
                      value={type.value}
                      checked={flightType === type.value}
                      onChange={(e) => {
                        setFlightType(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="h-4 w-4 text-slate-900 focus:ring-slate-500 border-slate-300"
                    />
                    <div className="ml-3">
                      <div className="font-medium text-sm">{type.label}</div>
                      <div className="text-xs text-slate-500">{type.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Refundable */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("refundable")}
              className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-slate-600" />
                <span className="font-medium text-slate-900">Refundable</span>
              </div>
              {expandedSections.refundable ? (
                <ChevronUp className="h-4 w-4 text-slate-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {expandedSections.refundable && (
              <div className="mt-3 space-y-2">
                {[
                  { label: "All Flights", value: "all", description: "All ticket types", icon: Plane },
                  { label: "Refundable", value: "refundable", description: "Can be refunded", icon: CheckCircle },
                  {
                    label: "Non-Refundable",
                    value: "non-refundable",
                    description: "Cannot be refunded",
                    icon: XCircle,
                  },
                ].map((type) => (
                  <label
                    key={type.value}
                    className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                      refundableFilter === type.value
                        ? "bg-slate-50 border-slate-300 text-slate-900"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="refundableFilter"
                      value={type.value}
                      checked={refundableFilter === type.value}
                      onChange={(e) => {
                        setRefundableFilter(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="h-4 w-4 text-slate-900 focus:ring-slate-500 border-slate-300"
                    />
                    <div className="ml-3 flex items-center space-x-2">
                      <type.icon className="h-4 w-4 text-slate-600" />
                      <div>
                        <div className="font-medium text-sm">{type.label}</div>
                        <div className="text-xs text-slate-500">{type.description}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Price Range */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("price")}
              className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-slate-600" />
                <span className="font-medium text-slate-900">Price Range</span>
              </div>
              {expandedSections.price ? (
                <ChevronUp className="h-4 w-4 text-slate-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {expandedSections.price && (
              <div className="mt-3 p-4 bg-white rounded-lg border border-slate-200">
                <div className="flex justify-between mb-3">
                  <span className="text-sm font-medium text-slate-900">₹{priceRange[0].toLocaleString()}</span>
                  <span className="text-sm font-medium text-slate-900">₹{priceRange[1].toLocaleString()}</span>
                </div>

                <div className="relative mb-4">
                  <div className="h-2 bg-slate-200 rounded-full">
                    <div
                      className="absolute h-2 bg-slate-900 rounded-full"
                      style={{
                        left: `${((priceRange[0] - minPrice) / (maxPrice - minPrice || 1)) * 100}%`,
                        right: `${100 - ((priceRange[1] - minPrice) / (maxPrice - minPrice || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Minimum</label>
                    <input
                      type="number"
                      min={minPrice}
                      max={maxPrice}
                      value={priceRange[0]}
                      onChange={(e) => handlePriceRangeChange(e, 0)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Maximum</label>
                    <input
                      type="number"
                      min={minPrice}
                      max={maxPrice}
                      value={priceRange[1]}
                      onChange={(e) => handlePriceRangeChange(e, 1)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Departure Time */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("time")}
              className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-slate-600" />
                <span className="font-medium text-slate-900">Departure Time</span>
              </div>
              {expandedSections.time ? (
                <ChevronUp className="h-4 w-4 text-slate-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {expandedSections.time && (
              <div className="mt-3 space-y-2">
                {timeSlots.map((time) => (
                  <label
                    key={time.value}
                    className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                      timeFilter.includes(time.value)
                        ? "bg-slate-50 border-slate-300 text-slate-900"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={timeFilter.includes(time.value)}
                      onChange={() => handleTimeFilterChange(time.value)}
                      className="h-4 w-4 text-slate-900 rounded focus:ring-slate-500 border-slate-300"
                    />
                    <div className="ml-3 flex items-center space-x-3">
                      <time.icon className={`h-4 w-4 ${time.color}`} />
                      <div>
                        <div className="font-medium text-sm">{time.label}</div>
                        <div className="text-xs text-slate-500">{time.sublabel}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Airlines */}
          <div className="mb-6">
            <button
              onClick={() => toggleSection("airlines")}
              className="flex items-center justify-between w-full p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-slate-600" />
                <span className="font-medium text-slate-900">Airlines</span>
              </div>
              {expandedSections.airlines ? (
                <ChevronUp className="h-4 w-4 text-slate-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {expandedSections.airlines && (
              <div className="mt-3 max-h-64 overflow-y-auto">
                <div className="space-y-2">
                  {getUniqueAirlines().length > 0 ? (
                    getUniqueAirlines().map((airline) => (
                      <label
                        key={airline}
                        className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                          airlineFilter.includes(airline)
                            ? "bg-slate-50 border-slate-300 text-slate-900"
                            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={airlineFilter.includes(airline)}
                          onChange={() => handleAirlineFilterChange(airline)}
                          className="h-4 w-4 text-slate-900 rounded focus:ring-slate-500 border-slate-300"
                        />
                        <div className="ml-3 flex items-center space-x-3 flex-1">
                          <div className="h-8 w-12 bg-slate-50 rounded border border-slate-200 flex items-center justify-center overflow-hidden">
                            <img
                              src={getAirlineLogo(airline) || "/placeholder.svg"}
                              alt={airline}
                              className="h-6 w-10 object-contain"
                              onError={(e) => {
                                e.target.onerror = null
                                e.target.src = "/placeholder.svg?height=24&width=40&text=" + airline
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{getAirlineName(airline)}</div>
                            <div className="text-xs text-slate-500">{airline}</div>
                          </div>
                        </div>
                      </label>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <Building2 className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                      <p className="text-sm">No airlines available</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Reset Filters Button */}
          <button
            onClick={resetFilters}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 shadow-sm"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset All Filters</span>
          </button>
        </div>
      </div>
    </>
  )
}

export default FlightFilterSidebar
