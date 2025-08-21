import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import SearchBar from '../components/SearchBar';
import { FaStar, FaMapMarkerAlt, FaUtensils, FaHotel, FaExclamationTriangle, FaImages, FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';
import cities from '../data/cities';
import { Calendar, ChevronDown, ChevronRight, CreditCard, Landmark, Mail, PhoneCall, Search, Star, Train } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_URL } from '../../api/api';
import Navbar from '../../components/Navbar';

const Home = () => {
  const taxesAndServices = 0.10;
  const [hotels, setHotels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFaq, setActiveFaq] = useState(null);
  const [isCarouselOpen, setIsCarouselOpen] = useState(false);
  const [selectedHotelImages, setSelectedHotelImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [viewedImages, setViewedImages] = useState(new Set());
  const [isNavigating, setIsNavigating] = useState(false);
  const navigate = useNavigate();

  

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setIsLoading(true);
        const defaultCity = cities.find((c) => c.name === 'New York') || cities[0] || { name: 'NewYork', latitude: 40.7128, longitude: -74.0060, radius: 20, unit: 'km' };
        const checkInDate = new Date(); // Today's date
        const checkOutDate = new Date(checkInDate);
        checkOutDate.setDate(checkInDate.getDate() + 2); // Two days later

        const requestBody = {
          stay: {
            checkIn: checkInDate.toISOString().split('T')[0],
            checkOut: checkOutDate.toISOString().split('T')[0],
          },
          occupancies: [{
            rooms: 1,
            adults: 2,
            children: 0,
            paxes: [],
          }],
          geolocation: {
            latitude: defaultCity.latitude,
            longitude: defaultCity.longitude,
            radius: 20,
            unit: 'km',
          },
        };

        const response = await fetch(`${API_URL}/api/hotels/hotel-availability`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch hotels: ${errorText || response.statusText}`);
        }

        const data = await response.json();
        if (data.hotels?.hotels && Array.isArray(data.hotels.hotels) && data.hotels.hotels.length > 0) {
          setHotels(data.hotels.hotels.slice(0, 3));
        } else {
          throw new Error('No hotels found for the specified criteria');
        }
      } catch (err) {
        setError(err.message);
        toast.error(err.message);
        console.error('Error fetching hotels:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHotels();
  }, []);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleHotelClick = (hotel) => {
    navigate(`/hotels/${hotel.code || '/'}` , {
      state: {
        hotel,
        searchParams: {},
        hotels,
      },
    });
  };

  // Carousel Functions
  const openCarousel = (images, initialIndex = 0) => {
    setSelectedHotelImages(images.map(img => `https://photos.hotelbeds.com/giata/original/${img.path}`));
    setCurrentImageIndex(initialIndex);
    setViewedImages(new Set([initialIndex]));
    setIsCarouselOpen(true);
  };

  const closeCarousel = (e) => {
    e.stopPropagation();
    setIsCarouselOpen(false);
    setSelectedHotelImages([]);
    setCurrentImageIndex(0);
    setViewedImages(new Set());
    setIsNavigating(false);
  };

  const prevImage = useCallback((e) => {
    e.stopPropagation();
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentImageIndex((prev) => {
      const newIndex = prev === 0 ? selectedHotelImages.length - 1 : prev - 1;
      setViewedImages((prevSet) => new Set(prevSet).add(newIndex));
      return newIndex;
    });
    setTimeout(() => setIsNavigating(false), 300);
  }, [isNavigating, selectedHotelImages.length]);

 const nextImage = useCallback((e) => {
    e.stopPropagation();
    if (isNavigating) return;

    setIsNavigating(true);
    setCurrentImageIndex((prev) => {
      const newIndex = prev === selectedHotelImages.length - 1 ? 0 : prev + 1;
      setViewedImages((prevSet) => {
        const newSet = new Set(prevSet);
        newSet.add(newIndex);
        return newSet;
      });
      console.log('Navigating to next image:', newIndex);
      return newIndex;
    });

    setTimeout(() => setIsNavigating(false), 300);
  }, [isNavigating, selectedHotelImages.length]);

  const getPrevIndex = () => (currentImageIndex === 0 ? selectedHotelImages.length - 1 : currentImageIndex - 1);
  const getNextIndex = () => (currentImageIndex === selectedHotelImages.length - 1 ? 0 : currentImageIndex + 1);

  const faqs = [
    {
      question: 'What are the advantages of online hotel booking?',
      answer: 'Book hotels from home with ease, compare ratings and amenities, and enjoy discounts and cashback offers.',
    },
    {
      question: 'Where can we find safe hotels?',
      answer: 'Our platform offers hotels with daily room disinfection, trained staff, and safe practices in cities like Delhi.',
    },
    {
      question: 'Is online hotel booking safe and reliable?',
      answer: 'Yes, our platform is trusted with filters for ratings, plus a money-back guarantee for select properties.',
    },
    {
      question: 'Is the "Pay at hotel" option safe?',
      answer: "Yes, it's safe and allows free cancellation if the hotel doesn't meet your expectations. Check terms before booking.",
    },
  ];

  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      id: 1,
      title: "Search for Hotels",
      description: "Enter your travel destination, check-in and check-out dates, and the number of guests to find the perfect hotel.",
      icon: <Search className="w-6 h-6" />,
    },
    {
      id: 2,
      title: "Check Rates & Reviews",
      description: "Compare hotel rates, read verified guest reviews, and check availability for your dates.",
      icon: <Star className="w-6 h-6" />,
    },
    {
      id: 3,
      title: "Book Your Stay",
      description: "Select your room, add any extras, and confirm your booking with secure payment options.",
      icon: <CreditCard className="w-6 h-6" />,
    },
  ];

  return (
    <div className="min-h-screen bg-orange-50 text-gray-600 relative">
      <Navbar/>
      <style>
        {`
          .animate-shimmer {
            animation: shimmer 1.5s infinite;
            background: linear-gradient(to right, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%);
            background-size: 200% 100%;
          }
          @keyframes shimmer {
            0% {
              background-position: 200% 0;
            }
            100% {
              background-position: -200% 0;
            }
          }
          .custom-shadow {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          }
          .hover-scale {
            transition: transform 0.3s ease;
          }
          .hover-scale:hover {
            transform: scale(1.02);
          }
        `}
      </style>

      {/* SearchBar */}
      <div className="">
        <SearchBar />
      </div>

      {/* Featured Hotels Section */}
      <section className="py-20 bg-gradient-to-b from-orange-50 md:py-12">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-800 mb-2">
              Featured <span className='text-orange-500'>Hotels</span>
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-orange-400 to-orange-500 mx-auto rounded-full"></div>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-4">
              Discover handpicked accommodations for your perfect stay
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl shadow-sm overflow-hidden h-[420px] w-full flex flex-col custom-shadow"
                >
                  <div className="animate-pulse h-full flex flex-col">
                    <div className="relative h-56 bg-orange-100 flex-shrink-0">
                      <div className="absolute top-4 left-4 bg-white bg-opacity-80 rounded-full h-6 w-20 flex items-center px-3">
                        <div className="flex space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="w-3 h-3 rounded-full bg-orange-200"></div>
                          ))}
                        </div>
                      </div>
                      <div className="absolute bottom-4 right-4 h-8 w-8 rounded-full bg-white bg-opacity-80"></div>
                      <div className="absolute left-0 right-0 bottom-0 h-10 bg-gradient-to-t from-black to-transparent">
                        <div className="flex items-center px-4 py-2">
                          <div className="w-4 h-4 rounded-full bg-orange-200 mr-2"></div>
                          <div className="h-4 bg-gray-100 rounded w-28"></div>
                        </div>
                      </div>
                    </div>
                    <div className="p-5 space-y-4 flex-1 flex flex-col">
                      <div className="h-6 bg-orange-100 rounded w-4/5"></div>
                      <div className="h-4 bg-green-100 rounded-full w-20"></div>
                      <div className="flex flex-wrap gap-2">
                        <div className="h-4 bg-gray-100 rounded-full w-16"></div>
                        <div className="h-4 bg-gray-100 rounded-full w-12"></div>
                      </div>
                      <div className="pt-4 mt-auto border-t border-gray-100 flex items-center justify-between">
                        <div>
                          <div className="h-6 bg-orange-100 rounded w-20 mb-2"></div>
                          <div className="h-4 bg-gray-100 rounded w-16"></div>
                        </div>
                        <div className="h-10 w-24 bg-orange-100 rounded-lg"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-10">
              <div className="inline-flex items-center justify-center bg-orange-100 rounded-full p-3 mb-3">
                <FaExclamationTriangle className="h-8 w-8 text-orange-500" />
              </div>
              <p className="text-lg text-orange-700">Error loading hotels: {error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : hotels.length === 0 ? (
            <div className="text-center py-10">
              <div className="inline-flex items-center justify-center bg-orange-100 rounded-full p-3 mb-3">
                <FaHotel className="h-8 w-8 text-orange-500" />
              </div>
              <p className="text-lg text-gray-600">No hotels available at the moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotels.map((hotel, index) => (
                <motion.div
                  key={hotel.code || index}
                  className="bg-white rounded-2xl overflow-hidden flex flex-col custom-shadow hover-scale cursor-pointer"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  onClick={() => handleHotelClick(hotel)}
                >
                  {/* Image Section */}
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={
                        hotel.content?.images?.[0]?.path
                          ? `https://photos.hotelbeds.com/giata/original/${hotel.content.images[0].path}`
                          : 'https://placehold.co/400x300?text=No+Image'
                      }
                      alt={`${hotel.name || 'Hotel'}`}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/400x300?text=No+Image';
                      }}
                    />
                    {hotel.content.images && hotel.content.images.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openCarousel(hotel.content.images || []);
                        }}
                        className="absolute bottom-4 right-4 bg-white bg-opacity-90 rounded-full p-2 shadow-sm hover:bg-opacity-100 transition-all z-10"
                      >
                        <FaImages className="h-4 w-4 text-orange-500" />
                      </button>
                    )}
                    <div className="absolute top-4 left-4 bg-white bg-opacity-90 rounded-full px-3 py-1 flex items-center shadow-sm">
                      {parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0) > 0 ? (
                        <div className="flex items-center">
                          <div className="flex">
                            {[...Array(parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0))].map((_, i) => (
                              <FaStar key={i} className="h-3.5 w-3.5 text-yellow-400" />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-600 font-medium">Unrated</span>
                      )}
                    </div>
                    <div className="absolute left-0 bottom-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                      <div className="flex items-center space-x-2">
                        <FaMapMarkerAlt className="h-3.5 w-3.5 text-orange-400 flex-shrink-0" />
                        <p className="text-sm text-white font-medium line-clamp-1">
                          {hotel.content?.zone?.description.content || 'Unknown location'} | {hotel.content?.destination?.name?.content}
                        </p>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0) >= 4
                              ? 'bg-green-500 text-white'
                              : 'bg-blue-500 text-white'
                          }`}
                        >
                          {parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0) >= 4 ? 'Excellent' : 'Good'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-5 flex-1 flex flex-col bg-white">
                    <h3 className="font-bold text-lg text-gray-800 line-clamp-1 mb-1">{hotel.name || 'Unnamed Hotel'}</h3>
                    <div className="flex items-center mb-2">
                      <p className="text-sm text-gray-600 font-medium line-clamp-1">
                        {hotel.content.address?.content || 'Unknown location'}
                      </p>
                    </div>
                    {hotel.content?.boards?.length > 0 && (
                      <div className="flex items-center mb-2">
                        <FaUtensils className="h-3.5 w-3.5 text-orange-500 mr-2" />
                        <span className="text-sm text-gray-600 line-clamp-1">
                          {[...new Set(hotel.content.boards.map((board) => board.description.content))].slice(0, 2).join(',')}
                          {[...new Set(hotel.content.boards.map((board) => board.description.content))].length > 2 && '...'}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {hotel.content?.facilities?.slice(0, 3).map((facility, index) => (
                        <span
                          key={`${facility.facilityCode}-${facility.facilityGroupCode}-${index}`}
                          className="text-xs bg-cyan-50 text-cyan-600 rounded-full px-2.5 py-1 border border-cyan-100"
                        >
                          {facility.indYesOrNo
                            ? facility.number !== undefined
                              ? ` ${facility.facilityName} : ${facility.number}`
                              : facility.facilityName
                            : facility.facilityName}
                        </span>
                      ))}
                      {hotel.content?.facilities?.length > 3 && (
                        <span className="text-xs bg-cyan-50 text-cyan-600 rounded-full px-2.5 py-1 border border-cyan-100">
                          +{hotel.content.facilities.length - 3}
                        </span>
                      )}
                    </div>

                    {hotel.content?.terminals?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3 items-center">
                        <p className="text-sm font-semibold text-gray-700 mr-2">Terminal:</p>
                        {hotel.content.terminals.slice(0, 2).map((terminal, index) => (
                          <span
                            key={`${terminal.terminalCode}-${index}`}
                            className="flex items-center text-xs bg-indigo-50 text-indigo-600 rounded-full px-2.5 py-1 border border-indigo-100"
                          >
                            <Train className="h-3.5 w-3.5 text-indigo-500 mr-1.5" />
                            {terminal.name.content} ({terminal.distance} km)
                          </span>
                        ))}
                        {hotel.content.terminals.length > 2 && (
                          <span className="text-xs bg-indigo-50 text-indigo-600 rounded-full px-2.5 py-1 border border-indigo-100">
                            +{hotel.content.terminals.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                    
                    {hotel.content?.interestPoints?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3 items-center">
                        <p className="text-sm font-semibold text-gray-700 mr-2">Near:</p>
                        {hotel.content.interestPoints.slice(0, 1).map((poi, index) => (
                          <span
                            key={`${poi.facilityCode}-${poi.facilityGroupCode}-${index}`}
                            className="flex items-center text-xs bg-teal-50 text-teal-600 rounded-full px-2.5 py-1 border border-teal-100"
                          >
                            <Landmark className="h-3.5 w-3.5 text-teal-500 mr-1.5" />
                            {poi.poiName} ({(parseFloat(poi.distance) / 1000).toFixed(1)} km)
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
                      <div>
                        {hotel.rooms?.[0]?.rates?.[0] ? (
                          <>
                            <div className="flex items-baseline gap-2 mb-1">
                              {hotel.rooms[0].rates[0].offers?.[0]?.amount && (
                                <span className="text-sm text-gray-500 line-through">
                                  ₹{Math.round(
                                    parseFloat(hotel.rooms[0].rates[0].net) +
                                    Math.abs(parseFloat(hotel.rooms[0].rates[0].offers[0].amount))
                                  ).toLocaleString()}
                                </span>
                              )}
                              <span className="text-xl font-bold text-gray-800">
                                ₹{Math.round(parseFloat(hotel.rooms[0].rates[0].net)).toLocaleString()}
                              </span>
                              {hotel.rooms[0].rates[0].offers?.[0]?.name && (
                                <span className="text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full">
                                  {hotel.rooms[0].rates[0].offers[0].name}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">
                              +₹{Math.round(parseFloat(hotel.rooms[0].rates[0].net) * taxesAndServices).toLocaleString()} taxes and charges
                            </p>
                          </>
                        ) : (
                          <span className="text-lg font-bold text-gray-800">N/A</span>
                        )}
                      </div>
                      <button
                        className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-full px-4 py-2 transition-colors flex items-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleHotelClick(hotel);
                        }}
                      >
                        Book Now
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Image Carousel Modal */}
      <AnimatePresence>
        {isCarouselOpen && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center backdrop-blur-xl z-[2000]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCarousel}
          >
            <motion.div
              className="relative w-11/12 max-w-full rounded-lg p-2 sm:p-4"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={closeCarousel}
                className="absolute top-3 right-3 text-red-500 hover:text-gray-300 transition-colors z-10 bg-white bg-opacity-80 rounded-full p-1"
              >
                <FaTimes className="h-4 w-4" />
              </button>
              <div className="flex items-center justify-center space-x-2 sm:space-x-4">
                {selectedHotelImages.length > 1 && (
                  <motion.div
                    className="w-1/5 sm:w-1/6 h-[25vh] sm:h-[40vh] opacity-60"
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 0.6 }}
                    exit={{ x: -30, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <img
                      src={selectedHotelImages[getPrevIndex()] || 'https://placehold.co/400x300?text=No+Image'}
                      alt={`Hotel image ${getPrevIndex() + 1}`}
                      className="w-full h-full object-cover rounded-lg"
                      style={{ filter: 'blur(2px)' }}
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/400x300?text=No+Image';
                      }}
                    />
                  </motion.div>
                )}
                <motion.div
                  className="w-3/5 sm:w-2/3 h-[35vh] sm:h-[50vh]"
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <img
                    src={selectedHotelImages[currentImageIndex] || 'https://placehold.co/800x600?text=No+Image'}
                    alt={`Hotel image ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src = 'https://placehold.co/800x600?text=No+Image';
                    }}
                  />
                  <button
                    onClick={prevImage}
                    disabled={isNavigating}
                    className={`absolute left-2 top-1/2 transform -translate-y-1/2 bg-white text-gray-800 p-2 rounded-full hover:bg-gray-200 transition-colors shadow-sm ${
                      isNavigating ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <FaChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={nextImage}
                    disabled={isNavigating}
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-white text-gray-800 p-2 rounded-full hover:bg-gray-200 transition-colors shadow-sm ${
                      isNavigating ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <FaChevronRight className="h-4 w-4" />
                  </button>
                </motion.div>
                {selectedHotelImages.length > 1 && (
                  <motion.div
                    className="w-1/5 sm:w-1/6 h-[25vh] sm:h-[40vh] opacity-60"
                    initial={{ x: 30, opacity: 0 }}
                    animate={{ x: 0, opacity: 0.6 }}
                    exit={{ x: 30, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <img
                      src={selectedHotelImages[getNextIndex()] || 'https://placehold.co/400x300?text=No+Image'}
                      alt={`Hotel image ${getNextIndex() + 1}`}
                      className="w-full h-full object-cover rounded-lg"
                      style={{ filter: 'blur(2px)' }}
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/400x300?text=No+Image';
                      }}
                    />
                  </motion.div>
                )}
              </div>
              <div className="flex justify-center mt-3 space-x-1.5">
                {selectedHotelImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isNavigating) return;
                      setIsNavigating(true);
                      setCurrentImageIndex(index);
                      setViewedImages((prevSet) => new Set(prevSet).add(index));
                      setTimeout(() => setIsNavigating(false), 300);
                    }}
                    className={`rounded-full transition-all ${
                      index === currentImageIndex
                        ? 'w-3 h-3 bg-orange-500'
                        : viewedImages.has(index)
                        ? 'w-2.5 h-2.5 bg-gray-400'
                        : 'w-2.5 h-2.5 bg-white opacity-50'
                    } ${isNavigating ? 'cursor-not-allowed' : ''}`}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* How It Works Section */}
      <section className="py-16 bg-orange-50" id="process">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-orange-500 font-bold text-4xl mb-2">Our Process</p>
            <h2 className="text-3xl font-bold text-slate-800">Here's how it works</h2>
          </div>

          <div className="relative mt-16">
            {/* Process Cards Container */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-28 relative z-10">
              {/* Card 1 */}
              <motion.div
                className="bg-white rounded-2xl p-12 shadow-lg relative w-[400px] h-[400px] flex flex-col items-center justify-start text-center border border-gray-200 hover:border-orange-500 transition-all duration-300"
                style={{
                  boxShadow: "0 0 0 8px rgba(255, 255, 255, 0.25), 12px 16px 16px 0 rgba(0, 0, 0, 0.1)",
                }}
                initial={{ rotate: -5 }}
                whileHover={{ rotate: 0, transition: { duration: 0.3 } }}
              >
                <div className="bg-orange-500 border-2 border-orange-500 rounded-full w-16 h-16 flex items-center justify-center text-3xl font-bold text-white mb-8">
                  1
                </div>
                <h3 className="text-4xl font-semibold text-slate-800 mb-4">Search for Hotels</h3>
                <p className="text-gray-600 text-lg mb-6">Enter your travel destination, check-in and check-out dates, and the number of guests to find the perfect hotel. Use filters to narrow down options by budget, star rating, and amenities.</p>
              </motion.div>

              {/* Card 2 */}
              <motion.div
                className="bg-white rounded-2xl p-12 shadow-lg relative w-[400px] h-[400px] flex flex-col items-center justify-start text-center border border-gray-200 hover:border-orange-500 transition-all duration-300"
                style={{
                  boxShadow: "0 0 0 8px rgba(255, 255, 255, 0.25), 12px 16px 16px 0 rgba(0, 0, 0, 0.1)",
                }}
                initial={{ rotate: 9 }}
                whileHover={{ rotate: 0, transition: { duration: 0.3 } }}
              >
                <div className="bg-orange-500 border-2 border-orange-500 rounded-full w-16 h-16 flex items-center justify-center text-3xl font-bold text-white mb-8">
                  2
                </div>
                <h3 className="text-4xl font-semibold text-slate-800 mb-4">Check Rates & Reviews</h3>
                <p className="text-gray-600 text-lg mb-6">Compare hotel rates, read verified guest reviews, and check availability for your dates. Look for special offers, discounts, and deals to get the best value for your stay.</p>
              </motion.div>

              {/* Card 3 */}
              <motion.div
                className="bg-white rounded-2xl p-12 shadow-lg relative w-[400px] h-[400px] flex flex-col items-center justify-start text-center border border-orange-200 hover:border-orange-500 transition-all duration-300"
                style={{
                  boxShadow: "0 0 0 8px rgba(255, 255, 255, 0.25), 12px 16px 16px 0 rgba(0, 0, 0, 0.1)",
                }}
                initial={{ rotate: -3 }}
                whileHover={{ rotate: 0, transition: { duration: 0.3 } }}
              >
                <div className="bg-orange-500 border-2 border-orange-500 rounded-full w-16 h-16 flex items-center justify-center text-3xl font-bold text-white mb-8">
                  3
                </div>
                <h3 className="text-4xl font-semibold text-slate-800 mb-4">Book Your Stay</h3>
                <p className="text-gray-600 text-lg mb-6">Select your room, add any extras like breakfast or airport transfers, and confirm your booking with secure payment options. Receive instant confirmation via email and get ready for your trip!</p>
              </motion.div>
            </div>

            {/* SVG Connecting Lines */}
            <div className="absolute inset-0 w-full h-full pointer-events-none">
              {/* Line from Card 1 to Card 2 */}
              <motion.svg
                className="absolute z-50 md:block hidden"
                style={{ top: "50px", left: "16.66%", width: "33.33%" }}
                height="100"
                viewBox="0 0 300 100"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.path
                  d="M -20,50 Q 150,-20 250,50"
                  stroke="#f97316"
                  strokeWidth="3"
                  fill="transparent"
                  strokeLinecap="round"
                  variants={{
                    hidden: { pathLength: 0, opacity: 0 },
                    visible: {
                      pathLength: 1,
                      opacity: 1,
                      transition: { duration: 1.5, ease: "easeInOut" },
                    },
                  }}
                />
                <motion.circle
                  cx="-20"
                  cy="50"
                  r="8"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="3"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: { opacity: 1, transition: { delay: 1.3 } },
                  }}
                />
                <motion.circle
                  cx="250"
                  cy="50"
                  r="8"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="3"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: { opacity: 1, transition: { delay: 1.3 } },
                  }}
                />
              </motion.svg>

              {/* Line from Card 2 to Card 3 */}
              <motion.svg
                className="absolute z-50 hidden md:block"
                style={{ top: "50px", left: "50%", width: "33.33%" }}
                height="100"
                viewBox="0 0 300 100"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.path
                  d="M 90,50 Q 150,120 300,20"
                  stroke="#f97316"
                  strokeWidth="3"
                  fill="transparent"
                  strokeLinecap="round"
                  variants={{
                    hidden: { pathLength: 0, opacity: 0 },
                    visible: {
                      pathLength: 1,
                      opacity: 1,
                      transition: { duration: 1.5, ease: "easeInOut" },
                    },
                  }}
                />
                <motion.circle
                  cx="90"
                  cy="50"
                  r="8"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="3"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: { opacity: 1, transition: { delay: 1.3 } },
                  }}
                />
                <motion.circle
                  cx="300"
                  cy="20"
                  r="8"
                  fill="#f97316"
                  stroke="#f97316"
                  strokeWidth="3"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: { opacity: 1, transition: { delay: 1.3 } },
                  }}
                />
              </motion.svg>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-gradient-to-b from-orange-50 to-white">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative mb-16 text-center">
            <span className="inline-block px-4 py-2 rounded-full bg-orange-100 text-orange-600 font-medium text-sm mb-4">
              Got Questions?
            </span>
            <h2 className="text-4xl font-bold text-slate-800 mb-4">
              Frequently Asked <span className="text-orange-500">Questions</span>
            </h2>
            <div className="w-24 h-1 bg-orange-400 mx-auto rounded-full"></div>
            <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
              Find answers to common questions about our hotel booking process
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:sticky lg:top-8 self-start order-2 lg:order-1">
              <motion.div
                className="bg-white rounded-2xl overflow-hidden shadow-md border border-orange-100"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.3 }}
              >
                <div className="bg-gradient-to-r from-orange-400 to-orange-500 p-6 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 rounded-full bg-white opacity-20"></div>
                  <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-24 h-24 rounded-full bg-white opacity-10%"></div>
                  <div className="relative flex items-center justify-center mb-4">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                      <img
                        src="https://urbanetravels.com/assets/logo-B5NpkEZW.png"
                        alt="Urbane Travels Logo"
                        className="w-12 h-12 object-contain"
                      />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-center mb-2">
                    Need More Help?
                  </h3>
                  <p className="text-sm text-center text-white/80">
                    Contact our travel experts
                  </p>
                </div>
                <div className="p-6 space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-gray-700">
                      <Calendar className="w-5 h-5 text-orange-500" />
                      <span className="text-sm">Schedule a consultation</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700">
                      <PhoneCall className="w-5 h-5 text-orange-500" />
                      <span className="text-sm">Get personalized advice</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700">
                      <Mail className="w-5 h-5 text-orange-500" />
                      <span className="text-sm">Receive a custom itinerary</span>
                    </div>
                  </div>
                  <div className="text-center pt-4 border-t border-gray-100">
                    <p className="text-sm text-gray-500">
                      For any query, email us at{' '}
                      <a
                        href="mailto:urbane@hotelbooking.com"
                        className="text-orange-500 hover:underline font-medium"
                      >
                        urbane@hotelbooking.com
                      </a>
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="lg:col-span-2 order-1 lg:order-2">
              <motion.div 
                className="bg-white rounded-2xl shadow-md border border-orange-100"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {faqs.map((faq, index) => (
                  <motion.div
                    key={index}
                    className={`border-b border-gray-100 last:border-0 ${
                      activeFaq === index ? "bg-gray-50" : ""
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <button
                      onClick={() => toggleFaq(index)}
                      className="w-full flex justify-between items-center text-left px-8 py-3 cursor-pointer"
                    >
                      <h3 className={`text-lg font-semibold ${
                        activeFaq === index ? "text-orange-600" : "text-gray-800 hover:text-orange-500"
                      }`}>
                        {faq.question}
                      </h3>
                      <div className={`flex-shrink-0 ml-4 w-8 h-8 rounded-md flex items-center justify-center ${
                        activeFaq === index ? "bg-orange-500 text-white" : "bg-orange-100 text-orange-600"
                      }`}>
                        <motion.div
                          animate={{ rotate: activeFaq === index ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ChevronDown className="w-5 h-5" />
                        </motion.div>
                      </div>
                    </button>
                    <AnimatePresence>
                      {activeFaq === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="px-8 pb-6 text-gray-600 border-t border-gray-100">
                            <p className="text-sm">{faq.answer}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;