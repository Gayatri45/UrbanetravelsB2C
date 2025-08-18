import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaEnvelope, FaPhone, FaCreditCard, FaCalendar, FaStar, FaMapMarkerAlt, FaSpinner, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import SearchBar from '../components/SearchBar';
import toast, { Toaster } from 'react-hot-toast';
import { User, User2Icon } from 'lucide-react';
import { API_URL } from '../../api/api';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import Navbar from '../../components/Navbar';
import PaymentModal from '../../components/PaymentModal';

const HotelsBooking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { hotel, selectedRooms, searchParams, priceDetails, taxesAndServices } = location.state || {};
  const taxes = taxesAndServices || 0.10;

  const agentInfo = JSON.parse(localStorage.getItem('agentInfo') || '{}');
  const authToken = localStorage.getItem('authToken');
  const agentUniqueKey = agentInfo.agentUniqueKey;
  const isAuthenticated = !!agentInfo?.id && !!authToken && !!agentUniqueKey;

  const { checkIn = '', checkOut = '', adults = 4, children = 0, ages = [], rooms = 2 } = searchParams || {};

  const [currentStep, setCurrentStep] = useState(1);
  const [guestDetails, setGuestDetails] = useState({
    name: '',
    surname: '',
    email: '',
    phone: '',
    adultNames: Array(adults).fill(''),
    childNames: Array(children).fill(''),
  });
  const [paymentOption, setPaymentOption] = useState('wallet');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [bookingPayload, setBookingPayload] = useState(null); // New state for booking payload

  useEffect(() => {
    const fetchWalletBalance = async () => {
      if (isAuthenticated && agentUniqueKey) {
        try {
          const response = await axios.get(`${API_URL}/api/agents/amount/${agentInfo.id}`, {
            headers: {
              Authorization: `Bearer ${authToken}`,
              'x-agent-unique-key': agentUniqueKey,
            },
          });
          setWalletBalance(response.data.agent.amount || 0);
        } catch (err) {
          console.error('Error fetching wallet balance:', err);
          toast.error('Failed to fetch wallet balance. Please try again.');
          setWalletBalance(0);
        }
      }
    };
    fetchWalletBalance();
  }, [isAuthenticated, agentUniqueKey, authToken, agentInfo.id]);

  useEffect(() => {
    if (!hotel || !selectedRooms || !searchParams || !priceDetails) {
      toast.error('Booking data is incomplete. Please select a hotel and rooms.');
      navigate(`/agents/hotels/hotels/${hotel?.code || ''}`, {
        state: { hotels: hotel ? [hotel] : [], searchParams },
      });
      return;
    }

    if (!agentUniqueKey) {
      console.error('agentUniqueKey not found in agentInfo, redirecting to login');
      toast.error('Session invalid. Please sign in again.');
      navigate('/', { state: { from: location } });
      return;
    }
  }, [hotel, selectedRooms, searchParams, priceDetails, navigate, agentUniqueKey]);

  if (!hotel || !selectedRooms || !searchParams || !priceDetails) {
    return null;
  }

  const handleGuestChange = (field, value, index = null) => {
    if (index !== null) {
      setGuestDetails((prev) => {
        const updatedArray = field === 'adultNames' ? [...prev.adultNames] : [...prev.childNames];
        updatedArray[index] = value;
        return { ...prev, [field]: updatedArray };
      });
    } else {
      setGuestDetails((prev) => ({ ...prev, [field]: value }));
    }
  };

  const validateStep2 = () => {
    if (!guestDetails.name || !guestDetails.surname || !guestDetails.email || !guestDetails.phone) {
      toast.error('Please fill in all required holder details.');
      return false;
    }
    if (!guestDetails.email.includes('@') || !guestDetails.email.includes('.')) {
      toast.error('Please enter a valid email address.');
      return false;
    }
    if (!guestDetails.phone.match(/^\+?\d{10,15}$/)) {
      toast.error('Please enter a valid phone number (10-15 digits).');
      return false;
    }
    if (guestDetails.adultNames.length !== adults || guestDetails.adultNames.some((name) => !name)) {
      toast.error(`Please provide exactly ${adults} adult names.`);
      return false;
    }
    if (guestDetails.childNames.length !== children || (children > 0 && guestDetails.childNames.some((name) => !name))) {
      toast.error(`Please provide exactly ${children} child names.`);
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 2) {
      if (validateStep2()) {
        setCurrentStep(3);
        toast.success('Guest details validated successfully!');
        setError(null);
        window.scrollTo(0, 0);
      }
    } else if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
      setError(null);
      window.scrollTo(0, 0);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError(null);
      window.scrollTo(0, 0);
    }
  };

  const handleCancel = () => {
    navigate(`/hotels/${hotel.code}`, {
      state: { hotels: [hotel], searchParams },
    });
  };

  const handleBookingConfirmation = async () => {
    if (!isAuthenticated) {
      console.error('Authentication failed: User not signed in');
      toast.error('Please sign in to confirm your booking.');
      navigate('/login', { state: { from: location } });
      return;
    }

    setError(null);

    const totalAdults = selectedRooms.reduce((sum, room) => sum + room.adults, 0);
    const totalChildren = selectedRooms.reduce((sum, room) => sum + (room.children || 0), 0);
    if (totalAdults !== adults || totalChildren !== children) {
      console.error('Room selection validation failed:', {
        expectedAdults: adults,
        actualAdults: totalAdults,
        expectedChildren: children,
        actualChildren: totalChildren,
      });
      toast.error(`Selected rooms must accommodate exactly ${adults} adults and ${children} children. Currently: ${totalAdults} adults, ${totalChildren} children.`);
      return;
    }

    const groupedByRateKey = selectedRooms.reduce((acc, room) => {
      if (!acc[room.rateKey]) {
        acc[room.rateKey] = [];
      }
      acc[room.rateKey].push(room);
      return acc;
    }, {});

    let adultNameIndex = 0;
    let childNameIndex = 0;

    const roomsPayload = Object.keys(groupedByRateKey).map((rateKey) => {
      const roomsWithRateKey = groupedByRateKey[rateKey];
      const paxes = [];
      let currentRoomId = 1;

      roomsWithRateKey.forEach((room) => {
        for (let i = 0; i < room.adults; i++) {
          if (adultNameIndex < guestDetails.adultNames.length) {
            paxes.push({
              roomId: currentRoomId,
              type: 'AD',
              name: guestDetails.adultNames[adultNameIndex],
              surname: guestDetails.surname,
            });
            adultNameIndex++;
          }
        }

        for (let i = 0; i < (room.children || 0); i++) {
          if (childNameIndex < guestDetails.childNames.length) {
            paxes.push({
              roomId: currentRoomId,
              type: 'CH',
              name: guestDetails.childNames[childNameIndex],
              surname: guestDetails.surname,
              age: ages[childNameIndex] || room.childAges?.[i] || 2,
            });
            childNameIndex++;
          }
        }

        currentRoomId++;
      });

      return {
        rateKey,
        paxes,
        originalPrice: roomsWithRateKey[0].originalNet,
        discount: roomsWithRateKey[0].rates?.offer?.amount || 0,
        rateType: roomsWithRateKey[0].rates?.rateType || 'BOOKABLE',
      };
    });

    const newBookingPayload = {
      holder: {
        name: guestDetails.name,
        surname: guestDetails.surname,
        email: guestDetails.email,
        phone: guestDetails.phone,
      },
      rooms: roomsPayload,
      clientReference: agentUniqueKey,
      paymentData: {
        contactData: {
          email: guestDetails.email,
          phoneNumber: guestDetails.phone,
        },
      },
      netAmount: roomsPayload.reduce((sum, room) => sum + parseFloat(room.originalPrice), 0),
      discountedAmount: roomsPayload.reduce((sum, room) => sum + (parseFloat(room.originalPrice) - parseFloat(room.discount)), 0),
      totalAmount: priceDetails.total,
      taxes: priceDetails.basePrice * taxes,
    };

    console.log('Booking Payload:', JSON.stringify(newBookingPayload, null, 2));

    if (paymentOption === 'wallet') {
      if (walletBalance < priceDetails.total) {
        toast.error('Insufficient wallet balance for this booking.');
        return;
      }
      setBookingPayload(newBookingPayload); // Store the payload in state
      setIsPaymentModalOpen(true);
    } else {
      console.error('Invalid payment option selected');
      toast.error('Invalid payment option. Please try again.');
      return;
    }
  };

  const handlePayNow = async () => {
    if (!bookingPayload) {
      toast.error('Booking data is missing. Please try again.');
      setIsPaymentModalOpen(false);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/book`,
        {
          ...bookingPayload,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
            'x-agent-unique-key': agentUniqueKey,
          },
        }
      );

      const data = response.data;
      console.log('Booking API Response (Wallet):', JSON.stringify(data, null, 2));

      if (!data.booking?.booking_id) {
        console.error('Booking creation failed: No reference in response', data);
        throw new Error(data.error?.message || 'Failed to confirm booking');
      }

      console.log('Booking Successful:', {
        reference: data.booking.booking_id,
        bookingId: data.booking.booking_id,
      });

      toast.success('Booking confirmed successfully!');
      navigate(`/agents/hotels/booking-confirmation/${data.booking.booking_id}`, {
        state: { ...data, hotel, searchParams, bookings: bookingPayload.rooms, priceDetails },
      });
    } catch (err) {
      console.error('Booking Error (Wallet):', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        headers: err.response?.headers,
      });
      toast.error(err.response?.data?.error || err.message);
      setError(err.response?.data?.error || err.message);
    } finally {
      setIsSubmitting(false);
      setIsPaymentModalOpen(false);
      setBookingPayload(null); // Reset payload after completion
    }
  };

  const hotelImages =
    hotel.content.images?.length > 0
      ? hotel.content.images.map((img) => `https://photos.hotelbeds.com/giata/original/${img.path}`)
      : ['https://via.placeholder.com/400x300?text=No+Hotel+Image'];

  const steps = [
    { number: 1, label: 'Your Selection' },
    { number: 2, label: 'Your Details' },
    { number: 3, label: 'Finish Booking' },
  ];

  return (
    <div className="min-h-screen bg-orange-50">
      <Navbar />
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <div
        className="relative w-full bg-cover bg-center bg-no-repeat flex items-center justify-center"
        style={{
          backgroundImage: 'url("https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2")',
          height: '200px',
        }}
      >
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">
            Confirm Your Booking
          </h1>
          <p className="text-white text-sm sm:text-base max-w-xl mx-auto opacity-90">
            Review your selection and complete your reservation in just a few simple steps
          </p>
        </div>
        <button
          onClick={handleCancel}
          className="flex items-center gap-2 text-white bg-blue-500 hover:bg-blue-600 rounded-md px-6 py-1 transition-colors absolute top-4 left-4 cursor-pointer"
        >
          <span>Back</span>
        </button>
      </div>

      <div className="w-full mx-auto sm:px-6 lg:px-8 mb-6 mt-6">
        <div className="bg-white rounded-lg shadow-sm p-3 sm:p-4 border border-orange-50 hover:shadow-md transition-shadow duration-300">
          <div
            role="progressbar"
            aria-valuemin="1"
            aria-valuemax="3"
            aria-valuenow={currentStep}
            aria-label="Step-by-step checkout progress tracker"
            className="flex flex-row items-center justify-between w-full gap-0"
          >
            {steps.map((step, index) => (
              <div key={step.number} className={`flex items-center ${index < steps.length - 1 ? 'flex-1' : 'flex-none'}`}>
                <div className="flex flex-col xs:flex-row items-center gap-1">
                  <div className="relative">
                    <span
                      className={`
                        flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full 
                        border transition-all duration-300
                        ${step.number === currentStep
                          ? 'border-orange-500 bg-orange-50 text-orange-500 scale-105'
                          : step.number < currentStep
                          ? 'border-green-500 bg-green-50 text-green-500'
                          : 'border-gray-300 bg-gray-50 text-gray-400'}
                      `}
                    >
                      {step.number < currentStep ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-3 h-3 sm:w-4 sm:h-4"
                        >
                          <path
                            fillRule="evenodd"
                            d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : step.number === currentStep ? (
                        <div className="relative">
                          {step.number === 1 && <FaCheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
                          {step.number === 2 && <FaUser className="w-3 h-3 sm:w-4 sm:h-4" />}
                          {step.number === 3 && <FaCreditCard className="w-3 h-3 sm:w-4 sm:h-4" />}
                        </div>
                      ) : (
                        <div className="relative text-gray-400">
                          {step.number === 1 && <FaCheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
                          {step.number === 2 && <FaUser className="w-3 h-3 sm:w-4 sm:h-4" />}
                          {step.number === 3 && <FaCreditCard className="w-3 h-3 sm:w-4 sm:h-4" />}
                        </div>
                      )}
                    </span>
                  </div>
                  <div className="text-center xs:text-left mt-1 xs:mt-0">
                    <p
                      className={`
                        text-xs sm:text-xs font-medium transition-colors duration-300
                        ${step.number === currentStep
                          ? 'text-orange-500'
                          : step.number < currentStep
                          ? 'text-green-500'
                          : 'text-gray-400'}
                      `}
                    >
                      <span className="hidden sm:inline mr-1">Step {step.number}:</span>
                      {step.label}
                    </p>
                    <p className="hidden sm:block text-[9px] text-gray-500 leading-tight">
                      {step.number === 1 && 'Review selection'}
                      {step.number === 2 && 'Guest info'}
                      {step.number === 3 && 'Complete booking'}
                    </p>
                  </div>
                </div>

                {index < steps.length - 1 && (
                  <div className="flex-1 mx-1 sm:mx-2 relative h-[2px] min-w-[15px] sm:min-w-[30px]">
                    <div className="absolute inset-0 bg-gray-200 rounded-full"></div>
                    <div
                      className={`
                        absolute inset-0 rounded-full transition-all duration-700 ease-in-out
                        ${step.number < currentStep ? 'bg-green-500 w-full' : ''}
                        ${step.number === currentStep ? 'bg-orange-500 w-1/2 animate-pulse' : ''}
                      `}
                    ></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 hidden lg:block">
                      {step.number < currentStep && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 text-green-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-full mx-auto mt-12 md:py-6 py-2 px-4 sm:px-6 lg:px-8">
        {error && (
          <motion.div
            className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <p>{error}</p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                >
                  <div className="bg-orange-500 py-4 px-6">
                    <h2 className="text-xl font-bold text-white flex items-center">
                      <FaCheckCircle className="mr-2" /> Your Selection
                    </h2>
                  </div>

                  <div className="p-6">
                    <div className="space-y-6">
                      <div className="bg-orange-50 rounded-lg p-4 mb-6">
                        <h4 className="text-sm font-medium text-gray-700 mb-3 uppercase tracking-wider">Price Details</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Base Price</span>
                            <span className="text-sm text-gray-800">₹{Math.round(priceDetails.basePrice).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Taxes</span>
                            <span className="text-sm text-gray-800">₹{Math.round(priceDetails.basePrice * taxes).toLocaleString()}</span>
                          </div>
                          {priceDetails.discount > 0 && (
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Discount</span>
                              <span className="text-sm text-green-600">
                                -₹{Math.round(priceDetails.discount).toLocaleString()}
                              </span>
                            </div>
                          )}
                          <div className="h-px bg-orange-200 my-1"></div>
                          <div className="flex justify-between items-center pt-2">
                            <span className="font-medium">Total Amount</span>
                            <span className="text-lg font-bold text-orange-600">
                              ₹{Math.round(priceDetails.basePrice + priceDetails.basePrice * taxes - priceDetails.discount).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-4 mt-6 flex-col sm:flex-row">
                        <button
                          onClick={handleCancel}
                          className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all flex items-center justify-center cursor-pointer"
                        >
                          <FaArrowLeft className="mr-2" /> Cancel
                        </button>
                        <button
                          onClick={handleNextStep}
                          className="flex-1 py-3 px-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-all flex items-center justify-center font-medium cursor-pointer"
                        >
                          Continue to Details{' '}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 ml-2"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                >
                  <div className="bg-orange-500 py-4 px-6">
                    <h2 className="text-xl font-bold text-white flex items-center">
                      <FaUser className="mr-2" /> Your Details
                    </h2>
                  </div>

                  {error && (
                    <motion.div
                      className="mx-6 mt-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="flex items-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 mr-2"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {error}
                      </p>
                    </motion.div>
                  )}

                  <div className="p-6 space-y-6">
                    <div className="bg-white rounded-xl p-5 border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center mb-4">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <FaUser className="text-orange-500 h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">Holder Details</h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                            First Name
                          </label>
                          <div className="relative">
                            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <input
                              type="text"
                              value={guestDetails.name}
                              onChange={(e) => handleGuestChange('name', e.target.value)}
                              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 text-sm transition-colors"
                              placeholder="Enter first name"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Last Name
                          </label>
                          <div className="relative">
                            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <input
                              type="text"
                              value={guestDetails.surname}
                              onChange={(e) => handleGuestChange('surname', e.target.value)}
                              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 text-sm transition-colors"
                              placeholder="Enter last name"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Email
                          </label>
                          <div className="relative">
                            <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <input
                              type="email"
                              value={guestDetails.email}
                              onChange={(e) => handleGuestChange('email', e.target.value)}
                              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 text-sm transition-colors"
                              placeholder="Enter email address"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Phone
                          </label>
                          <div className="relative">
                            <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <input
                              type="tel"
                              value={guestDetails.phone}
                              onChange={(e) => handleGuestChange('phone', e.target.value)}
                              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 text-sm transition-colors"
                              placeholder="Enter phone number"
                              maxLength={15}
                              required
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-5 border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center mb-4">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <User2Icon className="text-orange-500 h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">Guest Names</h3>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-3 border-b border-dashed border-gray-200 pb-4 mb-4">
                          <p className="text-sm text-gray-500 font-medium">Adult Names</p>
                          {guestDetails.adultNames.map((name, index) => (
                            <div
                              key={`adult-${index}`}
                              className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-gray-50 p-3 rounded-lg"
                            >
                              <div className="flex items-center text-sm font-medium text-gray-700 min-w-[110px]">
                                <span className="flex items-center justify-center w-6 h-6 bg-orange-100 rounded-full mr-2 text-orange-500 font-semibold">
                                  {index + 1}
                                </span>
                                Adult Name
                              </div>
                              <div className="relative w-full">
                                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <input
                                  type="text"
                                  value={name}
                                  onChange={(e) => handleGuestChange('adultNames', e.target.value, index)}
                                  className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 text-sm"
                                  placeholder={`Adult ${index + 1} full name`}
                                  required
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        {children > 0 && (
                          <div className="space-y-3">
                            <p className="text-sm text-gray-500 font-medium">Children</p>
                            {guestDetails.childNames.map((name, index) => (
                              <div
                                key={`child-${index}`}
                                className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-gray-50 p-3 rounded-lg"
                              >
                                <div className="flex items-center text-sm font-medium text-gray-700 min-w-[110px]">
                                  <span className="flex items-center justify-center w-6 h-6 bg-orange-100 rounded-full mr-2 text-orange-500 font-semibold">
                                    {index + 1}
                                  </span>
                                  Child Name
                                </div>
                                <div className="relative w-full">
                                  <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                  <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => handleGuestChange('childNames', e.target.value, index)}
                                    className="w-full pl-10 pr-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orange-200 focus:border-orange-500 text-sm"
                                    placeholder={`Child ${index + 1} full name`}
                                    required
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-orange-50 rounded-xl p-5 border border-orange-100 shadow-sm">
                      <div className="flex items-center mb-4">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <FaCheckCircle className="text-orange-500 h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">Booking Summary</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Hotel</p>
                          <p className="text-sm font-semibold text-gray-800">{hotel.name}</p>
                        </div>

                        <div className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Dates</p>
                          <p className="text-sm font-semibold text-gray-800">
                            {checkIn} to {checkOut}
                          </p>
                        </div>

                        <div className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Guests</p>
                          <p className="text-sm font-semibold text-gray-800">
                            {adults} {adults === 1 ? 'Adult' : 'Adults'},
                            {children > 0 ? ` ${children} ${children === 1 ? 'Child' : 'Children'}` : ' No Children'}
                          </p>
                        </div>

                        <div className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Rooms</p>
                          <p className="text-sm font-semibold text-gray-800">{selectedRooms.length} Room(s)</p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <p className="text-sm text-gray-700 font-medium">Room & Price Details:</p>
                        <div className="bg-white rounded-lg p-3 shadow-sm">
                          <div className="space-y-2">
                            {selectedRooms.map((room, index) => {
                              const basePrice = Number.parseFloat(room.originalNet);
                              const tax = basePrice * taxes;
                              const totalPrice = basePrice + tax;
                              return (
                                <div
                                  key={index}
                                  className="flex justify-between items-center border-b last:border-0 pb-2 last:pb-0"
                                >
                                  <span className="text-sm text-gray-700">
                                    Room {index + 1}: {room.roomName}
                                  </span>
                                  <span className="text-sm font-semibold text-orange-600">
                                    ₹{Math.round(totalPrice).toLocaleString()}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="mt-3 pt-3 border-t border-dashed border-orange-200 space-y-2">
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Base Price</span>
                              <span className="text-gray-800">
                                ₹{Math.round(priceDetails.basePrice).toLocaleString()}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-600">Taxes</span>
                              <span className="text-gray-800">
                                ₹{Math.round(priceDetails.basePrice * taxes).toLocaleString()}
                              </span>
                            </div>
                            {priceDetails.discount > 0 && (
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-600">Discount</span>
                                <span className="text-green-600">
                                  -₹{Math.round(priceDetails.discount).toLocaleString()}
                                </span>
                              </div>
                            )}
                            <div className="h-px bg-orange-100 my-1"></div>
                            <div className="flex justify-between items-center pt-1">
                              <span className="font-medium">Total</span>
                              <span className="text-lg font-bold text-orange-600">
                                ₹{Math.round(priceDetails.total).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4 mt-8 flex-col sm:flex-row">
                      <button
                        onClick={handlePrevStep}
                        className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all flex items-center justify-center cursor-pointer"
                      >
                        <FaArrowLeft className="mr-2" /> Back to Selection
                      </button>
                      <button
                        onClick={handleNextStep}
                        className="flex-1 py-3 px-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-all flex items-center justify-center font-medium cursor-pointer"
                      >
                        Continue to Payment
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                >
                  <div className="bg-orange-500 py-4 px-6">
                    <h2 className="text-xl font-bold text-white flex items-center">
                      <FaCheckCircle className="mr-2" /> Finish Booking
                    </h2>
                  </div>

                  {error && (
                    <motion.div
                      className="mx-6 mt-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="flex items-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 mr-2"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {error}
                      </p>
                    </motion.div>
                  )}

                  <div className="p-6 space-y-6">
                    <div className="bg-white rounded-xl p-5 border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center mb-4">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <FaCreditCard className="text-orange-500 h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">Payment Options</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <label className="flex items-center p-4 bg-white border border-gray-200 rounded-lg cursor-not-allowed opacity-50">
                          <input
                            type="radio"
                            value="pay-now"
                            checked={paymentOption === 'pay-now'}
                            onChange={() => setPaymentOption('pay-now')}
                            className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                            disabled
                          />
                          <div className="ml-3">
                            <span className="block text-sm font-medium text-gray-700">Pay Now</span>
                            <span className="block text-xs text-gray-500">Not available</span>
                          </div>
                        </label>

                        <label className="flex items-center p-4 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-orange-50 hover:border-orange-200 transition-colors">
                          <input
                            type="radio"
                            value="wallet"
                            checked={paymentOption === 'wallet'}
                            onChange={() => setPaymentOption('wallet')}
                            className="h-4 w-4 text-orange-500 focus:ring-orange-500"
                          />
                          <div className="ml-3">
                            <span className="block text-sm font-medium text-gray-700">Wallet</span>
                            <span className="block text-xs text-gray-500">
                              Pay using your wallet balance
                            </span>
                          </div>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="ml-auto h-5 w-5 text-orange-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                            />
                          </svg>
                        </label>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-5 border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center mb-4">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <FaUser className="text-orange-500 h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">Guest Information</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-3 bg-white rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Primary Guest</p>
                          <p className="text-sm font-semibold text-gray-800">
                            {guestDetails.name} {guestDetails.surname}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-3 bg-white rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Email</p>
                          <p className="text-sm font-semibold text-gray-800">{guestDetails.email}</p>
                        </div>

                        <div className="bg-gray-50 p-3 bg-white rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Phone</p>
                          <p className="text-sm font-semibold text-gray-800">{guestDetails.phone}</p>
                        </div>

                        <div className="bg-gray-50 p-3 bg-white rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">
                            Payment Method
                          </p>
                          <p className="text-sm font-semibold text-gray-800 flex items-center">
                            <svg
                              className="h-4 w-4 text-orange-500 mr-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                              />
                            </svg>
                            Wallet
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-orange-50 rounded-xl p-5 border border-orange-100 shadow-sm">
                      <div className="flex items-center mb-4">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <FaCheckCircle className="text-orange-500 h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700">Booking Summary</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                        <div className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Hotel</p>
                          <p className="text-sm font-semibold text-gray-800">{hotel.name}</p>
                        </div>

                        <div className="bg-white p-3 rounded-lg shadow-sm">
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Stay Period</p>
                          <div className="flex items-center justify-between text-sm">
                            <div className="text-left">
                              <span className="text-xs text-gray-500">Check-in</span>
                              <p className="font-semibold text-gray-800">{checkIn}</p>
                            </div>

                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 text-gray-400 mx-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M14 5l7 7m0 0l-5 5m5-5H3"
                              />
                            </svg>

                            <div className="text-right">
                              <span className="text-xs text-gray-500">Check-out</span>
                              <p className="font-semibold text-gray-800">{checkOut}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded-lg shadow-sm">
                        <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Guests</p>
                        <p className="text-sm font-semibold text-gray-800">
                          {adults} {adults === 1 ? 'Adult' : 'Adults'},
                          {children > 0 ? ` ${children} ${children === 1 ? 'Child' : 'Children'}` : ' No Children'}
                        </p>
                      </div>

                      <div className="bg-white p-3 rounded-lg shadow-sm">
                        <p className="text-xs uppercase tracking-wide text-gray-500 font-medium mb-1">Rooms</p>
                        <p className="text-sm font-semibold text-gray-800">{selectedRooms.length} Room(s)</p>
                      </div>

                      <div className="bg-white rounded-lg overflow-hidden shadow-sm">
                        <div className="p-4">
                          <h4 className="font-medium text-gray-700 mb-3">Room Details</h4>
                          <div className="space-y-3">
                            {selectedRooms.map((room, index) => {
                              const basePrice = Number.parseFloat(room.originalNet);
                              const tax = basePrice * taxes;
                              const totalPrice = basePrice + tax;
                              return (
                                <div
                                  key={index}
                                  className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-0 last:pb-0"
                                >
                                  <div className="flex items-start">
                                    <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-500 mr-3 flex-shrink-0 font-semibold text-sm">
                                      {index + 1}
                                    </div>
                                    <div>
                                      <p className="text-sm font-semibold text-gray-800">{room.roomName}</p>
                                      <p className="text-xs text-gray-500">
                                        {room.adults} {room.adults === 1 ? 'Adult' : 'Adults'}
                                        {room.children > 0
                                          ? `, ${room.children} ${room.children === 1 ? 'Child' : 'Children'}`
                                          : ''}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-sm font-semibold text-orange-600">
                                    ₹{Math.round(totalPrice).toLocaleString()}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="bg-gray-50 p-4 border-t border-gray-100">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-700">Total Price</span>
                            <span className="text-xl font-bold text-orange-600">
                              ₹{Math.round(priceDetails.total).toLocaleString()}
                            </span>
                          </div>
                          {priceDetails.discount > 0 && (
                            <div className="flex items-center justify-end mt-1">
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                                Discount Applied
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                      <div className="flex">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6 text-blue-500 mr-3 flex-shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-blue-800">Booking Information</p>
                          <p className="text-xs text-blue-700 mt-1">
                            'By clicking "Confirm Booking", you agree to the hotel's policies and terms of service'
                            {paymentOption === 'wallet'
                              ? 'Payment will be deducted from your wallet balance.'
                              : ''}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4 mt-8 mb-4 mx-4 flex-col justify-center sm:flex-row">
                      <button
                        onClick={handlePrevStep}
                        className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all flex items-center justify-between cursor-pointer"
                      >
                        <FaArrowLeft className="mr-2" /> Back to Details
                      </button>
                      <button
                        onClick={handleBookingConfirmation}
                        disabled={isSubmitting}
                        className="flex-1 py-3 px-4 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-all duration-300 flex items-center justify-center font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Confirm Booking
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5 ml-2"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl shadow-lg p-5 border border-orange-100 sticky top-2 transition-shadow hover:shadow-xl">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-gray-800">{hotel.name || 'Unnamed Hotel'}</h3>
                <div className="flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-md">
                  <span className="font-semibold text-orange-500">
                    {hotel.categoryCode?.match(/\d+/)?.[0] || 0}
                  </span>
                  <FaStar className="text-orange-400 h-3 w-3" />
                </div>
              </div>

              <div className="w-full h-[180px] relative mb-4 rounded-lg overflow-hidden group">
                <img
                  src={hotelImages[0]}
                  alt="Hotel image"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => (e.target.src = 'https://via.placeholder.com/400x300?text=No+Hotel+Image')}
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                  <p className="text-xs text-white flex items-center">
                    <FaMapMarkerAlt className="h-3 w-3 text-orange-300 mr-1" />
                    {hotel.content.address.content || 'No address'}, {hotel.destinationName || 'N/A'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 mb-4">
                {[...Array(parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0))].map((_, i) => (
                  <FaStar key={i} className="text-orange-400 h-4 w-4" />
                ))}
                <span className="text-xs text-gray-600 ml-1">({hotel.categoryName || 'N/A'})</span>
              </div>

              <div className="border-t border-b border-orange-100 py-3 my-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 flex items-center">
                    <FaCalendar className="h-3 w-3 text-orange-500 mr-2" />
                    Check-in
                  </p>
                  <p className="text-sm font-medium">{checkIn}</p>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 flex items-center">
                    <FaCalendar className="h-3 w-3 text-orange-500 mr-2" />
                    Check-out
                  </p>
                  <p className="text-sm font-medium">{checkOut}</p>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 flex items-center">
                    <FaUser className="h-3 w-3 text-orange-500 mr-2" />
                    Guests
                  </p>
                  <p className="text-sm font-medium">{adults} Adults, {children} Children</p>
                </div>
              </div>

              <div className="mt-4 flex flex-col">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Price</span>
                  <span className="text-xl font-bold text-gray-800">
                    ₹{Math.round(priceDetails.total).toLocaleString()}
                  </span>
                </div>
                {priceDetails.discount > 0 && (
                  <div className="mt-1 text-xs text-right text-green-600">Discount Applied</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        totalFee={priceDetails.total}
        walletBalance={walletBalance}
        onPay={handlePayNow}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default HotelsBooking;