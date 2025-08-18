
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
} from "lucide-react"

function FlightFilterSidebarCombinedone({ flights, loading, onSelectFlight, isOpen, tripType }) {
  const [flightType, setFlightType] = useState("all")
  const [timeFilter, setTimeFilter] = useState([])
  const [airlineFilter, setAirlineFilter] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isFilterOpen, setIsFilterOpen] = useState(isOpen)
  const [activeTab, setActiveTab] = useState("cheapest")
  const [filteredFlights, setFilteredFlights] = useState([])
  const [priceRange, setPriceRange] = useState([0, 100000])
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(100000)

  // console.log(flights)
  const [expandedSections, setExpandedSections] = useState({
    sort: true,
    flightType: true,
    price: true,
    time: true,
    airlines: true,
  })

  // Sync isFilterOpen with isOpen prop
  useEffect(() => {
    setIsFilterOpen(isOpen)
  }, [isOpen])

  // Calculate min and max prices from flights data
  useEffect(() => {
    if (flights && Array.isArray(flights.flight) && flights.flight.length > 0) {
      const prices = flights.flight
        .map((flight) => stripCurrency(flight.TotalPrice))
        .filter((price) => !isNaN(price) && price !== Number.MAX_SAFE_INTEGER)

      if (prices.length > 0) {
        const min = Math.floor(Math.min(...prices))
        const max = Math.ceil(Math.max(...prices))
        setMinPrice(min)
        setMaxPrice(max)
        setPriceRange([min, max])
      }
    }
  }, [flights])

  // Apply filters and sorting when dependencies change
  useEffect(() => {
    const filteredAndSortedFlights = applySortingAndFilters()
    setFilteredFlights(filteredAndSortedFlights)
    if (onSelectFlight) {
      onSelectFlight(filteredAndSortedFlights)
    }
  }, [flightType, timeFilter, airlineFilter, activeTab, priceRange, flights, onSelectFlight])

  // Strip currency symbols for price parsing
  const stripCurrency = (priceString) => {
    if (!priceString) return 0
    const price = typeof priceString === "string" ? priceString : String(priceString)
    return Number.parseFloat(price.replace(/[^\d.]/g, ""))
  }

  // Check if flight is in time range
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

  const getTotalFlightTime = (flight) => {
    const segments = extractFlightSegments(flight)
    let totalMinutes = 0
    segments.forEach((segmentGroup) => {
      segmentGroup.forEach((segment) => {
        if (segment?.segmentDetails?.DepartureTime && segment?.segmentDetails?.ArrivalTime) {
          const departure = new Date(segment?.segmentDetails?.DepartureTime)
          const arrival = new Date(segment?.segmentDetails?.ArrivalTime)
          const durationMs = arrival - departure
          totalMinutes += Math.floor(durationMs / (1000 * 60))
        }
      })
    })
    return totalMinutes
  }

  // Extract flight segments
  const extractFlightSegments = (flight) => {
    if (!flight || !flight["air:AirPricingInfo"]) return []
    const airPricingInfo = Array.isArray(flight["air:AirPricingInfo"])
      ? flight["air:AirPricingInfo"]
      : [flight["air:AirPricingInfo"]]
    const flightOptions = Array.isArray(airPricingInfo[0]?.["air:FlightOptionsList"]?.["air:FlightOption"])
      ? airPricingInfo[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]
      : [airPricingInfo[0]?.["air:FlightOptionsList"]?.["air:FlightOption"]]

    const segments = []
    flightOptions.forEach((option) => {
      const options = Array.isArray(option?.["air:Option"]) ? option?.["air:Option"] : [option?.["air:Option"]]
      options.forEach((opt) => {
        const bookingInfos = Array.isArray(opt?.["air:BookingInfo"])
          ? opt?.["air:BookingInfo"]
          : [opt?.["air:BookingInfo"]]
        segments.push(bookingInfos)
      })
    })
    return segments
  }

  // Apply filters and sorting
  const applySortingAndFilters = () => {
    if (!flights || !Array.isArray(flights.flight)) return []
    return [...flights.flight]
      .filter((flight) => {
        const segments = extractFlightSegments(flight)
        if (flightType === "direct") {
          return segments.some((seg) => seg.length === 1) // Check if any segment is direct
        }
        if (flightType === "stops") {
          return segments.some((seg) => seg.length > 1) // Check if any segment has stops
        }
        return true // Include all for "all"
      })
      .filter((flight) => {
        const segments = extractFlightSegments(flight)
        if (airlineFilter.length === 0) return true
        return segments.some((segmentGroup) =>
          segmentGroup.some((seg) => airlineFilter.includes(seg?.segmentDetails?.Carrier)),
        )
      })
      .filter((flight) => {
        const segments = extractFlightSegments(flight)
        if (timeFilter.length === 0) return true
        return segments.some((segmentGroup) =>
          segmentGroup.some((seg) => isFlightInTimeRange(seg?.segmentDetails?.DepartureTime, timeFilter)),
        )
      })
      .filter((flight) => {
        const price = stripCurrency(flight.TotalPrice)
        return price >= priceRange[0] && price <= priceRange[1]
      })
      .sort((a, b) => {
        if (activeTab === "cheapest") {
          const priceA = stripCurrency(a.TotalPrice)
          const priceB = stripCurrency(b.TotalPrice)
          return priceA - priceB
        } else if (activeTab === "fastest") {
          const totalMinutesA = getTotalFlightTime(a)
          const totalMinutesB = getTotalFlightTime(b)
          return totalMinutesA - totalMinutesB
        }
        return 0
      })
  }

  // Get unique airlines
  const getUniqueAirlines = () => {
    if (!flights || !Array.isArray(flights.flight)) return []
    const airlinesSet = new Set()
    flights.flight.forEach((flight) => {
      const segments = extractFlightSegments(flight)
      segments.forEach((segment) => {
        segment.forEach((seg) => {
          if (seg?.segmentDetails?.Carrier) {
            airlinesSet.add(seg?.segmentDetails?.Carrier)
          }
        })
      })
    })
    return Array.from(airlinesSet)
  }

  // Count filtered flights
  const getFilteredFlightCount = () => {
    return filteredFlights.length
  }

  // Handle time filter change
  const handleTimeFilterChange = (range) => {
    setTimeFilter((prev) => (prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range]))
    setCurrentPage(1)
  }

  // Handle airline filter change
  const handleAirlineFilterChange = (airline) => {
    setAirlineFilter((prev) => (prev.includes(airline) ? prev.filter((a) => a !== airline) : [...prev, airline]))
    setCurrentPage(1)
  }

  // Toggle filter sidebar on mobile
  const toggleFilterSidebar = () => {
    setIsFilterOpen(!isFilterOpen)
  }

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const allAirlines = airlines.toJSON()
  const getAirlineName = (carrier) => allAirlines.find((a) => a.iata === carrier)?.name || carrier
  const getAirlineLogo = (carrier) => `https://pics.avs.io/al_square/120/120/${carrier}.png`

  // Handle price range change
  const handlePriceRangeChange = (e, index) => {
    const newValue = Number.parseInt(e.target.value) || 0
    const newRange = [...priceRange]
    newRange[index] = newValue
    if (index === 0 && newValue > newRange[1]) {
      newRange[1] = newValue
    } else if (index === 1 && newValue < newRange[0]) {
      newRange[0] = newValue
    }
    setPriceRange(newRange)
  }

  // Reset all filters
  const resetFilters = () => {
    setFlightType("all")
    setTimeFilter([])
    setAirlineFilter([])
    setActiveTab("cheapest")
    setPriceRange([minPrice, maxPrice])
    setCurrentPage(1)
  }

  const timeSlots = [
    {
      label: "Early Morning",
      sublabel: "12 AM - 6 AM",
      value: "midnight-6am",
      icon: Moon,
      color: "text-indigo-600",
    },
    {
      label: "Morning",
      sublabel: "6 AM - 12 PM",
      value: "6am-noon",
      icon: Sunrise,
      color: "text-orange-500",
    },
    {
      label: "Afternoon",
      sublabel: "12 PM - 6 PM",
      value: "noon-6pm",
      icon: Sun,
      color: "text-yellow-500",
    },
    {
      label: "Evening",
      sublabel: "6 PM - 12 AM",
      value: "6pm-midnight",
      icon: Sunset,
      color: "text-purple-600",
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
          className={`bg-white border-r border-slate-200 transition-all duration-300 overflow-x-auto w-full${
            isFilterOpen ? "fixed inset-y-0 left-0 z-50 w-80 shadow-xl lg:relative lg:shadow-none overflow-y-auto " : "hidden lg:block"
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
              <div className="mt-3 max-h-112 overflow-y-auto overflow-x-auto w-full">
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
                          <div className="h-8 w-12 bg-slate-50 rounded border border-slate-200 flex items-center justify-center ">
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

export default FlightFilterSidebarCombinedone