import { useEffect, useState } from "react"
import axios from "axios"
import { Search, X, Globe, CheckCircle, ArrowRight, ChevronRight, MapPin, UserCheck, Sparkles, Shield, Zap } from 'lucide-react'
import { Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { Toaster, toast } from "react-hot-toast"
import { API_URL } from "../../api/api"

export default function Visa() {
  const [countries, setCountries] = useState([])
  const [visaTypes, setVisaTypes] = useState([])
  const [selectedCountry, setSelectedCountry] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [suggestions, setSuggestions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const [countriesRes, visaTypesRes] = await Promise.all([
          axios.get(`${API_URL}/visa/countries`),
          axios.get(`${API_URL}/visa/visa-types`),
        ])
        console.log(countriesRes.data)
        console.log(visaTypesRes.data)
        setCountries(countriesRes.data.filter((c) => c.status === "ACTIVE"))
        setVisaTypes(visaTypesRes.data)
        setIsLoading(false)
      } catch (error) {
        console.error("Error fetching visa data:", error)
        toast.error(error.response?.data?.error || "Failed to fetch visa data")
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleSearch = (e) => {
    const value = e.target.value
    setSelectedCountry(value)
    setShowSuggestions(true)

    if (value) {
      const filteredSuggestions = countries
        .filter((country) => country.name.toLowerCase().includes(value.toLowerCase()))
        .slice(0, 6)
      setSuggestions(filteredSuggestions)
    } else {
      setSuggestions([])
    }
  }

  const handleSearchClick = () => {
    setSearchQuery(selectedCountry)
    setSuggestions([])
    setShowSuggestions(false)
  }

  const resetFilters = () => {
    setSelectedCountry("")
    setSearchQuery("")
    setSuggestions([])
    setShowSuggestions(false)
  }

  const filteredCountries = countries.filter((country) => {
    const matchesSearch =
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      visaTypes.some(
        (vt) => vt.countryId === country.id && vt.typeOfVisa.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    return matchesSearch
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#111827",
            border: "1px solid #F97316",
            borderRadius: "16px",
            boxShadow: "0 25px 50px rgba(249, 115, 22, 0.15)",
            padding: "16px 20px",
          },
          success: { iconTheme: { primary: "#F97316", secondary: "white" } },
          error: { iconTheme: { primary: "#F97316", secondary: "white" } },
        }}
      />

      {/* Modern Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 sm:w-72 sm:h-72 bg-orange-200/30 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-20 w-48 h-48 sm:w-96 sm:h-96 bg-orange-300/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-1/3 w-40 h-40 sm:w-80 sm:h-80 bg-orange-400/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 py-8 sm:py-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12 sm:mb-16"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 rounded-full bg-orange-100 border border-orange-200 mb-6 sm:mb-8"
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 mr-2" />
              <span className="text-orange-700 font-medium text-xs sm:text-sm">Trusted by 500,000+ travelers</span>
            </motion.div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 sm:mb-8 tracking-tight leading-tight">
              Get Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">Visa</span>
              <br />
              on Time with Urbane
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed px-4">
              Fast, reliable visa processing for your worldwide adventures.
              <br className="hidden sm:block" />
              <span className="text-orange-600 font-medium">Join millions who trust us with their journeys.</span>
            </p>
          </motion.div>

          {/* Enhanced Search Section */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="max-w-6xl mx-auto mb-12 sm:mb-16"
          >
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border border-white/20 p-4 sm:p-8">
              <div className="relative">
                <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative flex-1">
                    <div className="absolute left-4 sm:left-6 top-1/2 transform -translate-y-1/2 z-10">
                      <Search className="text-orange-500 w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <input
                      type="text"
                      value={selectedCountry}
                      onChange={handleSearch}
                      onFocus={() => setShowSuggestions(true)}
                      placeholder="Search for a destination..."
                      className="w-full pl-12 sm:pl-16 pr-4 sm:pr-32 py-4 sm:py-6 text-base sm:text-lg font-medium bg-gray-50/80 border-2 border-gray-100 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/20 focus:border-orange-400 focus:bg-white transition-all duration-300"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSearchClick}
                    className="sm:absolute sm:right-3 sm:top-1/2 sm:transform sm:-translate-y-1/2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 sm:px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Search
                  </motion.button>
                </div>

                {/* Enhanced Suggestions */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute z-20 w-full bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-gray-100 mt-4 overflow-hidden"
                    >
                      {suggestions.map((suggestion, index) => (
                        <motion.button
                          key={suggestion.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => {
                            setSelectedCountry(suggestion.name)
                            setSuggestions([])
                            setShowSuggestions(false)
                          }}
                          className="w-full px-4 sm:px-6 py-3 sm:py-4 hover:bg-orange-50 text-left transition-colors duration-200 border-b border-gray-50 last:border-b-0 group"
                        >
                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-lg sm:rounded-xl flex items-center justify-center group-hover:bg-orange-200 transition-colors duration-200">
                              <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{suggestion.name}</h3>
                              <p className="text-xs sm:text-sm text-gray-500">Explore visa options</p>
                            </div>
                            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:text-orange-500 transition-colors duration-200" />
                          </div>
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {searchQuery && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 sm:mt-6 p-3 sm:p-4 bg-orange-50 rounded-lg sm:rounded-xl gap-2">
                  <span className="text-orange-700 font-medium text-sm sm:text-base">
                    Showing results for "{searchQuery}"
                  </span>
                  <button
                    onClick={resetFilters}
                    className="text-orange-600 hover:text-orange-700 font-medium text-sm flex items-center gap-1 self-start sm:self-auto"
                  >
                    <X className="w-3 h-3 sm:w-4 sm:h-4" />
                    Clear
                  </button>
                </div>
              )}
            </div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-wrap gap-4 sm:gap-8 justify-center mb-12 sm:mb-20 px-4"
          >
            {[
              { icon: Shield, text: "Bank-level Security", desc: "Your data is protected" },
              { icon: Zap, text: "Lightning Fast", desc: "Get results in minutes" },
              { icon: CheckCircle, text: "98% Success Rate", desc: "Highest in the industry" },
              { icon: UserCheck, text: "24/7 Expert Support", desc: "Always here to help" },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-4 bg-white/60 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-white/20"
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg sm:rounded-xl flex items-center justify-center">
                  <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 text-xs sm:text-sm">{item.text}</div>
                  <div className="text-xs text-gray-600 hidden sm:block">{item.desc}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Countries Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mb-8 sm:mb-12"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                {isLoading ? "Loading destinations..." : `${filteredCountries.length} destinations available`}
              </h2>
              <p className="text-gray-600">Choose your next adventure</p>
            </div>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-lg animate-pulse">
                <div className="w-full h-48 sm:h-56 bg-gray-200 rounded-xl sm:rounded-2xl mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : filteredCountries.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12 sm:py-20">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 sm:w-10 sm:h-10 text-orange-500" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">No destinations found</h3>
            <p className="text-gray-600 mb-6 sm:mb-8 max-w-md mx-auto px-4">
              We couldn't find any destinations matching your search. Try adjusting your filters.
            </p>
            <button
              onClick={resetFilters}
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold hover:shadow-xl transition-all duration-300"
            >
              Clear filters
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredCountries.map((country, index) => (
              <VisaCard
                key={country.id}
                country={country}
                visaTypes={visaTypes.filter((vt) => vt.countryId === country.id)}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const VisaCard = ({ country, visaTypes, index }) => {
  const isValidCountryCode = country.code && typeof country.code === "string"

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index, duration: 0.6 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="group bg-white rounded-2xl sm:rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 overflow-hidden"
    >
      <div className="relative h-56 sm:h-64 overflow-hidden">
        <motion.img
          initial={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.6 }}
          src={country.image || `https://source.unsplash.com/800x600/?${country.name},landmark`}
          alt={country.name}
          onError={(e) => {
            e.target.src = `https://source.unsplash.com/800x600/?${country.name},travel`
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

        {/* Status Badge */}
        <div className="absolute top-3 sm:top-4 right-3 sm:right-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-bold px-2 sm:px-3 py-1 sm:py-2 rounded-full shadow-lg">
          {Math.floor(Math.random() * 50) + 10}K+ Visas on Time
        </div>

        {/* Country Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          <div className="flex items-center gap-2 text-white mb-2">
            <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-orange-300" />
            <span className="font-bold text-lg sm:text-xl">{country.name}</span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs sm:text-sm font-medium text-green-600">Available Now</span>
          </div>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 sm:px-3 py-1 rounded-full">
            {country.code || "N/A"}
          </span>
        </div>

        <div className="mb-6">
          <h4 className="font-semibold text-gray-800 mb-3 text-sm sm:text-base">Visa Types Available</h4>
          {visaTypes.length === 0 ? (
            <p className="text-xs sm:text-sm text-gray-500 italic bg-gray-50 p-3 rounded-xl">
              No visa types available
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {visaTypes.slice(0, 2).map((visaType) => (
                <span
                  key={visaType.id}
                  className="bg-orange-100 text-orange-700 text-xs font-medium px-2 sm:px-3 py-1 sm:py-2 rounded-full border border-orange-200"
                >
                  {visaType.typeOfVisa}
                </span>
              ))}
              {visaTypes.length > 5 && (
                <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 sm:px-3 py-1 sm:py-2 rounded-full">
                  +{visaTypes.length - 2} more
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3 sm:space-y-4">
          {/* <Link
            to={`/visa/${encodeURIComponent(country.code || "unknown")}`}
            className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 hover:bg-gray-100 rounded-xl sm:rounded-2xl transition-all duration-300 group"
          >
            <span className="font-medium text-gray-700 text-sm sm:text-base">View Details</span>
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:text-orange-500 group-hover:translate-x-1 transition-all duration-300" />
          </Link> */}

          <Link
            to={isValidCountryCode ? `/agents/visa/apply/${encodeURIComponent(country.code)}` : "#"}
            onClick={() => !isValidCountryCode && toast.error(`Invalid country code for ${country.name}`)}
            className={`w-full flex items-center justify-center gap-2 sm:gap-3 py-3 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl font-bold transition-all duration-300 text-sm sm:text-base ${
              isValidCountryCode
                ? "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105"
                : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            {isValidCountryCode ? "Apply Now" : "Coming Soon"}
          </Link>
        </div>
      </div>
    </motion.div>
  )
}