import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, ArrowRight, AlertTriangle, Info, Clock, Calendar, DollarSign, FormInputIcon, Camera, Banknote, Plane, Home, ShieldCheck, Mail, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';
import { FaPassport } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:2512';

const Instruction = ({ onNext, handleBackStep, countryName: propCountryName }) => {
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [countryName, setCountryName] = useState(propCountryName || '');
  const [error, setError] = useState(null);
  const { country } = useParams();
  const navigate = useNavigate();

  // Fetch country name based on country code
  useEffect(() => {
    const fetchCountryName = async () => {
      if (!country) {
        setError('No country specified in URL.');
        setIsLoading(false);
        toast.error('No country specified. Redirecting to visa selection.');
        setTimeout(() => navigate('/visa'), 2000);
        return;
      }

      if (propCountryName) {
        setCountryName(propCountryName);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const response = await axios.get(`http://localhost:2512/api/countries`);
        const countries = response.data.filter((c) => c.status === 'ACTIVE');
        console.log('Countries API response:', response.data);
        const foundCountry = countries.find((c) => c.code && c.code.toLowerCase() === country.toLowerCase());
        if (!foundCountry) {
          throw new Error(`Country with code ${country} not found`);
        }
        setCountryName(foundCountry.name);
      } catch (err) {
        console.error('Error fetching country name:', err);
        setError(err.message || 'Failed to load country details.');
        toast.error('Failed to load country details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchCountryName();
  }, [country, navigate, propCountryName]);

  const handleProceed = () => {
    if (agreed) {
      onNext({}); // Pass empty object to proceed to ApplyVisa
    } else {
      toast.error('Please agree to the terms before proceeding.');
    }
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center items-center min-h-screen bg-orange-50"
      >
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500 mb-4"></div>
          <p className="text-orange-700 font-medium">Loading country details...</p>
        </div>
      </motion.div>
    );
  }

  if (error || !countryName) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center items-center min-h-screen bg-orange-50"
      >
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-orange-700 font-medium">{error || 'No country details available'}</p>
          <button
            onClick={() => navigate('/visa')}
            className="mt-4 inline-flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
          >
            Back to Visa Options
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-orange-50"
    >
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative w-full h-[50vh] min-h-[400px] bg-cover bg-center flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url("https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <button
          onClick={handleBackStep}
          className="absolute top-4 left-4 text-orange-600 hover:text-orange-500 flex items-center gap-2 transition-all duration-300 text-sm font-medium z-20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Visa Selection
        </button>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="relative z-10 text-center max-w-6xl px-4 sm:px-6 lg:px-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="inline-flex items-center px-4 py-2 rounded-full bg-orange-500/20 mb-4"
          >
            <Info className="w-5 h-5 text-orange-300 mr-2" />
            <span className="text-orange-100 text-sm font-medium">Visa Application Guide</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight"
          >
            Visa Instructions for <span className="text-orange-400">{countryName}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-lg text-orange-100 max-w-2xl mx-auto"
          >
            Review the requirements and prepare for your visa application
          </motion.p>
        </motion.div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 bg-gray-50 rounded-xl -mt-12 sm:-mt-16 relative z-10 shadow-2xl"
      >
        {/* Summary Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mb-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-orange-50 p-6 rounded-xl border border-orange-100 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 text-orange-700 mb-3">
                <div className="p-2 rounded-lg bg-orange-100">
                  <Clock className="w-5 h-5" />
                </div>
                <span className="font-semibold">Processing Time</span>
              </div>
              <p className="text-gray-800 text-sm">Standard: 15-30 days | Super Priority: 2-5 days</p>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-orange-50 p-6 rounded-xl border border-orange-100 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 text-orange-700 mb-3">
                <div className="p-2 rounded-lg bg-orange-100">
                  <DollarSign className="w-5 h-5" />
                </div>
                <span className="font-semibold">Application Fees</span>
              </div>
              <p className="text-gray-800 text-sm">Varies by visa type and validity</p>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-orange-50 p-6 rounded-xl border border-orange-100 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 text-orange-700 mb-3">
                <div className="p-2 rounded-lg bg-orange-100">
                  <Calendar className="w-5 h-5" />
                </div>
                <span className="font-semibold">Visa Validity</span>
              </div>
              <p className="text-sm text-gray-800">Depends on selected visa type</p>
            </motion.div>
          </div>
          
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-8">
            <div className="flex items-start gap-3">
              <Info className="text-blue-500 w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-blue-800 mb-1">Important Notice</h3>
                <p className="text-gray-700 text-sm">
                  Ensure all documents are prepared before starting your application for {countryName}. Incomplete submissions may lead to delays or rejection. Standard Visitor visas allow tourism, business, or short-term study for up to 6 months.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Allowed vs Not Allowed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="grid lg:grid-cols-2 gap-8 mb-12"
        >
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-green-100 overflow-hidden"
          >
            <div className="bg-emerald-50 p-6 border-b border-green-100">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <CheckCircle className="text-green-600 w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Allowed Activities</h3>
              </div>
            </div>
            <div className="p-6">
              <ul className="space-y-4">
                {[
                  "Tourism and sightseeing",
                  "Visiting family or friends",
                  "Volunteering (up to 30 days)",
                  `Transit through ${countryName}`,
                  "Business meetings or conferences",
                  "Short-term study (up to 6 months)",
                  "Participating in school exchanges",
                  "Permitted paid engagements",
                  "Medical treatment (with approval)"
                ].map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="text-green-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-red-100 overflow-hidden"
          >
            <div className="bg-red-50 p-6 border-b border-red-100">
              <div className="flex items-center gap-3">
                <div className="bg-red-100 p-2 rounded-lg">
                  <XCircle className="text-red-600 w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Not Allowed</h3>
              </div>
            </div>
            <div className="p-6">
              <ul className="space-y-4">
                {[
                  `Employment with a ${countryName} company`,
                  "Accessing public funds or benefits",
                  "Long-term residency",
                  "Marriage or civil partnership registration"
                ].map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <XCircle className="text-red-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>

        {/* Requirements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mb-12"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <AlertTriangle className="text-orange-500 w-6 h-6" />
            <span>Required Documents</span>
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { text: "Valid passport (minimum 6 months validity)", icon: <FaPassport className="w-4 h-4"/> },
              { text: "Completed application form", icon: <FormInputIcon className="w-4 h-4"/> },
              { text: "Recent passport-sized photographs", icon: <Camera className="w-4 h-4"/> },
              { text: "Proof of financial means (bank statements)", icon: <Banknote className="w-4 h-4"/> },
              { text: "Travel itinerary or flight bookings", icon: <Plane className="w-4 h-4"/> },
              { text: "Accommodation details (hotel bookings)", icon: <Home className="w-4 h-4"/> },
              { text: "Travel insurance (min. $30,000 coverage)", icon: <ShieldCheck className="w-4 h-4"/> },
              { text: "Invitation letter (if visiting family/friends)", icon: <Mail className="w-4 h-4"/> },
              { text: "Proof of employment or studies", icon: <Briefcase className="w-4 h-4"/> }
            ].map((item, index) => (
              <motion.div 
                key={index}
                whileHover={{ scale: 1.02 }}
                className="bg-orange-50 border border-orange-200 rounded-lg p-4 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-orange-100 text-orange-600 p-2 rounded-full">
                    {item.icon}
                  </div>
                  <span className="text-gray-700 text-sm">{item.text}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Agreement Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mt-12 pt-8 border-t border-gray-200"
        >
          <div className="flex items-start gap-3 flex-1">
            <input
              type="checkbox"
              id="terms"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 h-5 w-5 text-orange-500 focus:ring-orange-500 rounded border-gray-300"
            />
            <label htmlFor="terms" className="text-gray-700 text-sm sm:text-base">
              I have read and understood the visa requirements for {countryName} and agree to provide accurate and complete information in my application.
            </label>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleProceed}
            disabled={!agreed}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold transition-all duration-300 ${
              agreed
                ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg cursor-pointer'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            <span>Proceed to Visa Selection</span>
            <ArrowRight size={18} className="mt-0.5" />
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Footer Note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center"
      >
        <p className="text-gray-500 text-sm">
          Need help? Contact our support team at support@urbanetravels.com or call +1 (800) 123-4567
        </p>
      </motion.div>
    </motion.div>
  );
};

export default Instruction;