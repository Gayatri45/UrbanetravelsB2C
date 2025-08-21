"use client"

import React, { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { CheckCircle, XCircle, ArrowRight, AlertTriangle, Info, Clock, Calendar, DollarSign, FormInputIcon, Camera, Banknote, Plane, Home, ShieldCheck, Mail, Briefcase, Sparkles, Star, Zap, Globe, Users, Award } from 'lucide-react'
import { motion } from "framer-motion"
import { FaPassport } from "react-icons/fa"
import axios from "axios"
import toast from "react-hot-toast"
import { API_URL } from "../../api/api"


const Instruction = ({ onNext, handleBackStep, countryName: propCountryName }) => {
  const [agreed, setAgreed] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [countryName, setCountryName] = useState(propCountryName || "")
  const [error, setError] = useState(null)
  const { country } = useParams()
  const navigate = useNavigate()

  // Fetch country name based on country code
  useEffect(() => {
    const fetchCountryName = async () => {
      if (!country) {
        setError("No country specified in URL.")
        setIsLoading(false)
        toast.error("No country specified. Redirecting to visa selection.")
        setTimeout(() => navigate("/visa"), 2000)
        return
      }

      if (propCountryName) {
        setCountryName(propCountryName)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setError(null)
      try {
        const response = await axios.get(`${API_URL}/api/visa/countries`)
        const countries = response.data.filter((c) => c.status === "ACTIVE")
        console.log("Countries API response:", response.data)
        const foundCountry = countries.find((c) => c.code && c.code.toLowerCase() === country.toLowerCase())
        if (!foundCountry) {
          throw new Error(`Country with code ${country} not found`)
        }
        setCountryName(foundCountry.name)
      } catch (err) {
        console.error("Error fetching country name:", err)
        setError(err.message || "Failed to load country details.")
        toast.error("Failed to load country details.")
      } finally {
        setIsLoading(false)
      }
    }
    fetchCountryName()
  }, [country, navigate, propCountryName])

  const handleProceed = () => {
    if (agreed) {
      onNext({}) // Pass empty object to proceed to ApplyVisa
    } else {
      toast.error("Please agree to the terms before proceeding.")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 flex justify-center items-center">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-4 border-orange-200"></div>
            <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-t-4 border-orange-500 absolute top-0 left-0"></div>
          </div>
          <p className="text-orange-700 font-semibold mt-4 text-sm sm:text-base">Loading country details...</p>
        </div>
      </div>
    )
  }

  if (error || !countryName) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 flex justify-center items-center p-4">
        <div className="text-center max-w-md">
          <AlertTriangle className="h-12 w-12 sm:h-16 sm:w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">{error || "No country details available"}</p>
          <button
            onClick={() => navigate("/visa")}
            className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-300 text-sm sm:text-base"
          >
            Back to Visa Options
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100">
      {/* Modern Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-48 h-48 sm:w-72 sm:h-72 bg-orange-200/30 rounded-full blur-3xl"></div>
          <div className="absolute top-40 right-20 w-64 h-64 sm:w-96 sm:h-96 bg-orange-300/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-1/3 w-56 h-56 sm:w-80 sm:h-80 bg-orange-400/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          {/* Back Button */}
          <button
            onClick={handleBackStep}
            className="mb-8 text-orange-600 hover:text-orange-500 flex items-center gap-2 transition-all duration-300 text-sm font-medium bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-orange-200 hover:border-orange-300"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Visa Selection
          </button>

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
              <Info className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 mr-2" />
              <span className="text-orange-700 font-medium text-xs sm:text-sm">Visa Application Guide</span>
            </motion.div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 sm:mb-8 tracking-tight">
              Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-600">
                {countryName}
              </span>
              <br />
              Visa Journey Starts Here
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Everything you need to know for a successful visa application.
              <br />
              <span className="text-orange-600 font-medium">Let's make your travel dreams come true.</span>
            </p>

            {/* Trust Indicators */}
            <div className="flex flex-wrap gap-4 sm:gap-8 justify-center">
              {[
                { icon: Award, text: "98% Success Rate", desc: "Highest in industry" },
                { icon: Users, text: "500K+ Travelers", desc: "Trust our service" },
                { icon: Globe, text: "150+ Countries", desc: "Worldwide coverage" },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-2 sm:py-4 bg-white/60 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-white/20"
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
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-20">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 p-6 sm:p-8">
          {/* Summary Cards */}
          <div className="mb-8 sm:mb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-orange-200 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center gap-3 text-orange-700 mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-orange-200">
                    <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <span className="font-bold text-base sm:text-lg">Processing Time</span>
                </div>
                <p className="text-gray-800 font-medium text-sm sm:text-base">Standard: 15-30 days</p>
                <p className="text-gray-800 font-medium text-sm sm:text-base">Super Priority: 2-5 days</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-orange-200 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center gap-3 text-orange-700 mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-orange-200">
                    <DollarSign className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <span className="font-bold text-base sm:text-lg">Application Fees</span>
                </div>
                <p className="text-gray-800 font-medium text-sm sm:text-base">Varies by visa type and validity</p>
                <p className="text-gray-600 text-xs sm:text-sm mt-1">Transparent pricing with no hidden costs</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-orange-200 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center gap-3 text-orange-700 mb-3 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-orange-200">
                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <span className="font-bold text-base sm:text-lg">Visa Validity</span>
                </div>
                <p className="text-gray-800 font-medium text-sm sm:text-base">Depends on selected visa type</p>
                <p className="text-gray-600 text-xs sm:text-sm mt-1">Multiple validity options available</p>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-r from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0">
                  <Info className="text-blue-600 w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-800 mb-2 text-base sm:text-lg">Important Notice</h3>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    Ensure all documents are prepared before starting your application for {countryName}. Incomplete
                    submissions may lead to delays or rejection. Standard Visitor visas allow tourism, business, or
                    short-term study for up to 6 months.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Allowed vs Not Allowed */}
          <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-green-200 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 sm:p-3 rounded-full">
                    <CheckCircle className="text-white w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">Allowed Activities</h3>
                    <p className="text-green-100 text-sm sm:text-base">What you can do with this visa</p>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-6">
                <ul className="space-y-3 sm:space-y-4">
                  {[
                    "Tourism and sightseeing",
                    "Visiting family or friends",
                    "Volunteering (up to 30 days)",
                    `Transit through ${countryName}`,
                    "Business meetings or conferences",
                    "Short-term study (up to 6 months)",
                    "Participating in school exchanges",
                    "Permitted paid engagements",
                    "Medical treatment (with approval)",
                  ].map((item, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.05 }}
                      className="flex items-start gap-3 p-2 sm:p-3 rounded-lg hover:bg-green-50 transition-colors duration-200"
                    >
                      <CheckCircle className="text-green-500 w-4 h-4 sm:w-5 sm:h-5 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 font-medium text-sm sm:text-base">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-red-200 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-red-500 to-red-600 p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 sm:p-3 rounded-full">
                    <XCircle className="text-white w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">Not Allowed</h3>
                    <p className="text-red-100 text-sm sm:text-base">Activities prohibited with this visa</p>
                  </div>
                </div>
              </div>
              <div className="p-4 sm:p-6">
                <ul className="space-y-3 sm:space-y-4">
                  {[
                    `Employment with a ${countryName} company`,
                    "Accessing public funds or benefits",
                    "Long-term residency",
                    "Marriage or civil partnership registration",
                  ].map((item, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.9 + index * 0.05 }}
                      className="flex items-start gap-3 p-2 sm:p-3 rounded-lg hover:bg-red-50 transition-colors duration-200"
                    >
                      <XCircle className="text-red-500 w-4 h-4 sm:w-5 sm:h-5 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 font-medium text-sm sm:text-base">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>

          {/* Requirements Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="mb-8 sm:mb-12"
          >
            <div className="flex items-center gap-3 mb-6 sm:mb-8">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="text-orange-500 w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">Required Documents</h3>
                <p className="text-gray-600 text-sm sm:text-base">Prepare these documents for your application</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {[
                { text: "Valid passport (minimum 6 months validity)", icon: <FaPassport className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Completed application form", icon: <FormInputIcon className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Recent passport-sized photographs", icon: <Camera className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Proof of financial means (bank statements)", icon: <Banknote className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Travel itinerary or flight bookings", icon: <Plane className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Accommodation details (hotel bookings)", icon: <Home className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Travel insurance (min. $30,000 coverage)", icon: <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Invitation letter (if visiting family/friends)", icon: <Mail className="w-4 h-4 sm:w-5 sm:h-5" /> },
                { text: "Proof of employment or studies", icon: <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" /> },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 + index * 0.05 }}
                  whileHover={{ scale: 1.03, y: -2 }}
                  className="bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-200 rounded-xl p-3 sm:p-4 transition-all duration-300 hover:shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-orange-200 text-orange-600 p-2 sm:p-3 rounded-full flex-shrink-0">{item.icon}</div>
                    <span className="text-gray-700 font-medium text-xs sm:text-sm leading-tight">{item.text}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Agreement Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5 }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 pt-6 sm:pt-8 border-t-2 border-orange-200"
          >
            <div className="flex items-start gap-3 sm:gap-4 flex-1">
              <input
                type="checkbox"
                id="terms"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 h-5 w-5 sm:h-6 sm:w-6 text-orange-500 focus:ring-orange-500 rounded border-2 border-gray-300"
              />
              <label htmlFor="terms" className="text-gray-700 font-medium leading-relaxed text-sm sm:text-base">
                I have read and understood the visa requirements for {countryName} and agree to provide accurate and
                complete information in my application.
              </label>
            </div>

            <motion.button
              whileHover={{ scale: agreed ? 1.05 : 1 }}
              whileTap={{ scale: agreed ? 0.95 : 1 }}
              onClick={handleProceed}
              disabled={!agreed}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold transition-all duration-300 text-sm sm:text-base ${
                agreed
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl cursor-pointer"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Proceed to Visa Selection</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 text-center">
        <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl shadow-lg border border-white/20 p-4 sm:p-6">
          <p className="text-gray-600 font-medium text-sm sm:text-base">
            Need help? Contact our support team at{" "}
            <a href="mailto:support@urbanetravels.com" className="text-orange-600 hover:text-orange-700 font-semibold">
              support@urbanetravels.com
            </a>{" "}
            or call{" "}
            <a href="tel:+18001234567" className="text-orange-600 hover:text-orange-700 font-semibold">
              +1 (800) 123-4567
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Instruction
