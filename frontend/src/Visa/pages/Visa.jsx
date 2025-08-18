import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, X, Globe, CheckCircle, ArrowRight, ChevronRight, MapPin, Clock, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';

const API_URL = 'http://localhost:2512/api/api';

export default function Visa() {
  const [countries, setCountries] = useState([]);
  const [visaTypes, setVisaTypes] = useState([]);
  const [visaFees, setVisaFees] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [placeholderText, setPlaceholderText] = useState('');
  const [currentCountryIndex, setCurrentCountryIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const sampleCountries = ['Canada', 'Australia', 'Japan', 'Germany', 'France'];
  const typingSpeed = 120;
  const deletingSpeed = 60;
  const pauseDuration = 1500;

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [countriesRes, visaTypesRes, visaFeesRes] = await Promise.all([
          axios.get(`http://localhost:2512/api/countries`),
          axios.get(`http://localhost:2512/api/visa-types`),
          axios.get(`http://localhost:2512/api/visa-fees`),
        ]);
        console.log('Countries API response:', countriesRes.data);
        console.log('VisaTypes API response:', visaTypesRes.data);
        console.log('VisaFees API response:', visaFeesRes.data);
        setCountries(countriesRes.data.filter((c) => c.status === 'ACTIVE'));
        setVisaTypes(visaTypesRes.data.filter((vt) => vt.status === 'ACTIVE'));
        setVisaFees(visaFeesRes.data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching visa data:', error);
        toast.error(error.response?.data?.error || 'Failed to fetch visa data');
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const currentCountry = sampleCountries[currentCountryIndex];
    const type = () => {
      if (!isDeleting && charIndex < currentCountry.length) {
        setPlaceholderText(currentCountry.slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      } else if (isDeleting && charIndex > 0) {
        setPlaceholderText(currentCountry.slice(0, charIndex - 1));
        setCharIndex(charIndex - 1);
      } else if (!isDeleting && charIndex === currentCountry.length) {
        setTimeout(() => setIsDeleting(true), pauseDuration);
      } else if (isDeleting && charIndex === 0) {
        setIsDeleting(false);
        setCurrentCountryIndex((currentCountryIndex + 1) % sampleCountries.length);
      }
    };
    const timer = setTimeout(type, isDeleting ? deletingSpeed : typingSpeed);
    return () => clearTimeout(timer);
  }, [charIndex, isDeleting, currentCountryIndex]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSelectedCountry(value);

    if (value === '') {
      setSearchQuery('');
    }

    if (value) {
      const filteredSuggestions = countries
        .filter((country) => country.name.toLowerCase().includes(value.toLowerCase()))
        .map((country) => country.name);
      setSuggestions(filteredSuggestions);
    } else {
      setSuggestions([]);
    }
  };

  const handleSearchClick = () => {
    setSearchQuery(selectedCountry);
    setSuggestions([]);
  };

  const resetFilters = () => {
    setSelectedCountry('');
    setSearchQuery('');
    setSuggestions([]);
  };

  const filteredCountries = countries.filter(
    (country) =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      visaTypes.some(
        (vt) =>
          vt.countryId === country.id &&
          vt.typeOfVisa.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-orange-50"
    >
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#111827",
            border: "1px solid #F97316",
          },
          success: { iconTheme: { primary: "#F97316", secondary: "white" } },
          error: { iconTheme: { primary: "#F97316", secondary: "white" } },
        }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative w-full h-[80vh] lg:h-[70vh] bg-cover bg-center flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.65)), url("https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="relative z-10 text-center max-w-6xl px-4 sm:px-6"
        >
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight"
          >
            Your <span className="text-orange-400">Global Journey</span> Starts Here
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-lg sm:text-xl text-orange-100 mb-6 sm:mb-8 max-w-2xl mx-auto"
          >
            Seamless visa solutions for your worldwide adventures.
            <span className="hidden sm:inline"> Fast, reliable, and stress-free applications.</span>
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="bg-white rounded-xl shadow-2xl p-2 sm:p-3 max-w-3xl mx-auto"
          >
            <div className="relative flex flex-col sm:flex-row items-center gap-2">
              <div className="relative w-full">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Search className="text-orange-500" size={22} />
                </div>
                <input
                  type="text"
                  value={selectedCountry}
                  onChange={handleSearch}
                  placeholder={selectedCountry ? '' : `Where to? ${placeholderText}...`}
                  className="w-full pl-12 pr-4 py-3 sm:py-4 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-300 text-base sm:text-lg border border-orange-100"
                />
                {suggestions.length > 0 && (
                  <motion.ul
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute z-20 w-full bg-white rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto border border-orange-100"
                  >
                    {suggestions.map((suggestion, index) => (
                      <motion.li
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => {
                          setSelectedCountry(suggestion);
                          setSuggestions([]);
                        }}
                        className="px-4 py-3 hover:bg-orange-50 cursor-pointer text-gray-800 flex items-center gap-2"
                      >
                        <Globe size={18} className="text-orange-500" />
                        {suggestion}
                      </motion.li>
                    ))}
                  </motion.ul>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSearchClick}
                className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300"
              >
                Search <Search size={18} />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-12 bg-white rounded-xl -mt-8 sm:-mt-10 relative z-10 shadow-xl"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="flex justify-between items-center mb-4"
        >
          <p className="text-gray-600">
            {isLoading ? 'Loading...' : `Explore visa options`}
          </p>
          {searchQuery && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetFilters}
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-md cursor-pointer text-sm"
            >
              <X size={16} />
              Clear search
            </motion.button>
          )}
        </motion.div>
        {isLoading ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="flex justify-center items-center py-20"
          >
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
          </motion.div>
        ) : filteredCountries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            className="text-center py-16"
          >
            <div className="inline-flex justify-center items-center w-16 h-16 bg-orange-100 rounded-full mb-4">
              <Search size={32} className="text-orange-500" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">No visa options found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search criteria</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetFilters}
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-md cursor-pointer"
            >
              <X size={16} />
              Clear search
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {filteredCountries.map((country, index) => (
              <VisaCard
                key={country.id}
                country={country}
                visaTypes={visaTypes.filter((vt) => vt.countryId === country.id)}
                visaFees={visaFees.filter((vf) => visaTypes.some((vt) => vt.id === vf.visaTypeId && vt.countryId === country.id))}
                index={index}
              />
            ))}
          </motion.div>
        )}
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="bg-orange-50 py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Why Choose Our Service</h2>
            <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
            <p className="text-gray-600 max-w-2xl mx-auto text-lg">
              We make your visa application process smooth and hassle-free
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            <motion.div
              whileHover={{ y: -8, scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white p-6 rounded-xl shadow-lg cursor-pointer transition-all duration-300 border border-orange-100 hover:border-orange-200 hover:shadow-xl"
            >
              <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-5 mx-auto">
                <Clock className="text-orange-600" size={28} />
              </div>
              <h3 className="text-lg font-bold text-center mb-3 text-gray-800">Fast Processing</h3>
              <p className="text-gray-600 text-sm text-center">
                Get your visa approved in record time with our expedited processing services.
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -8, scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white p-6 rounded-xl shadow-lg cursor-pointer transition-all duration-300 border border-orange-100 hover:border-orange-200 hover:shadow-xl"
            >
              <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-5 mx-auto">
                <CheckCircle className="text-orange-600" size={28} />
              </div>
              <h3 className="text-lg font-bold text-center mb-3 text-gray-800">High Success Rate</h3>
              <p className="text-gray-600 text-sm text-center">
                With our expert guidance, enjoy a high success rate for your visa applications.
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -8, scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white p-6 rounded-xl shadow-lg cursor-pointer transition-all duration-300 border border-orange-100 hover:border-orange-200 hover:shadow-xl"
            >
              <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-5 mx-auto">
                <Globe className="text-orange-600" size={28} />
              </div>
              <h3 className="text-lg font-bold text-center mb-3 text-gray-800">Global Coverage</h3>
              <p className="text-gray-600 text-sm text-center">
                We provide visa services for over 100 countries worldwide.
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -8, scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white p-6 rounded-xl shadow-lg cursor-pointer transition-all duration-300 border border-orange-100 hover:border-orange-200 hover:shadow-xl"
            >
              <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-5 mx-auto">
                <UserCheck className="text-orange-600" size={28} />
              </div>
              <h3 className="text-lg font-bold text-center mb-3 text-gray-800">Expert Support</h3>
              <p className="text-gray-600 text-sm text-center">
                Dedicated visa specialists available 24/7 to assist you.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const VisaCard = ({ country, visaTypes, visaFees, index }) => {
  console.log("VisaCard country:", country);
  console.log("VisaCard visaTypes:", visaTypes);
  console.log("VisaCard visaFees:", visaFees);
  const isValidCountryCode = country.code && typeof country.code === 'string';

  // Calculate processing time based on visa fees
  const getProcessingTime = () => {
    if (visaFees.length === 0) return "5-7 days"; // Default fallback
    const hasSuperPriority = visaFees.some((vf) => vf.superPriorityFee > 0);
    return hasSuperPriority ? "2-7 days" : "5-10 days";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index, duration: 0.6 }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-orange-100 overflow-hidden group"
    >
      <div className="relative h-48 overflow-hidden">
        <motion.img
          initial={{ scale: 1 }}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.5 }}
          src={country.image || `https://source.unsplash.com/300x200/?${country.name}`}
          alt={country.name}
          onError={(e) => {
            e.target.src = `https://source.unsplash.com/300x200/?${country.name}`;
          }}
          className="w-full h-full object-cover"
        />
        <motion.div
          whileHover={{ scale: 1.1 }}
          className="absolute top-4 right-4 bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full"
        >
          {country.status}
        </motion.div>
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 to-transparent p-4">
          <div className="flex items-center gap-1 text-white">
            <MapPin size={16} />
            <span className="text-sm font-medium">{country.name}</span>
          </div>
        </div>
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-bold text-gray-900">{country.name}</h3>
          <span className="text-sm text-gray-500">Code: {country.code || 'N/A'}</span>
        </div>
        <p className="text-gray-600 mb-4 text-sm">
          Explore visa options for travel, study, or work in {country.name}.
        </p>
        <div className="mb-5">
          <h4 className="text-md font-semibold text-gray-700 mb-2">Visa Types</h4>
          {visaTypes.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No visa types available</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {visaTypes.map((visaType) => {
                const feesForVisaType = visaFees.filter((vf) => vf.visaTypeId === visaType.id);
                const validities = feesForVisaType.map((vf) => vf.validity).join(', ');
                return (
                  <motion.span
                    key={visaType.id}
                    whileHover={{ scale: 1.05 }}
                    className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full"
                  >
                    {visaType.typeOfVisa} {validities ? `(${validities})` : ''}
                  </motion.span>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center text-sm text-gray-500">
            <Clock size={14} className="mr-1" />
            Processing: {getProcessingTime()}
          </div>
          <Link
            to={`/visa/${encodeURIComponent(country.code || 'unknown')}`}
            className="flex items-center text-orange-600 hover:text-orange-700 font-medium text-sm"
          >
            Explore <ChevronRight size={16} />
          </Link>
        </div>
        <motion.div
          whileHover={{ scale: isValidCountryCode ? 1.02 : 1 }}
          whileTap={{ scale: isValidCountryCode ? 0.98 : 1 }}
        >
          <Link
            to={isValidCountryCode ? `/agents/visa/apply/${encodeURIComponent(country.code)}` : '#'}
            className={`mt-4 w-full flex items-center justify-center gap-2 ${
              isValidCountryCode
                ? 'bg-orange-500 hover:bg-orange-600 text-white'
                : 'bg-gray-300 text-gray-600 cursor-not-allowed'
            } font-medium py-2.5 px-4 rounded-lg transition-all duration-300`}
            onClick={() => !isValidCountryCode && toast.error(`Invalid country code for ${country.name}`)}
          >
            Apply Now <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};