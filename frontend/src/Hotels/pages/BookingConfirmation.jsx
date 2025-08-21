import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { FaBed, FaCheckCircle, FaHotel, FaPhone, FaUser, FaUsers, FaCalendar, FaMapMarkerAlt, FaStar, FaArrowLeft, FaPrint, FaEnvelope, FaCreditCard, FaHome } from 'react-icons/fa';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { API_URL } from '../../api/api';

// Utility to format dates
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const BookingConfirmation = () => {
  const { state } = useLocation();
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [bookingDetails, setBookingDetails] = useState(null);
  const [error, setError] = useState(null);
  const [reconfirmation, setReconfirmation] = useState(null);

  // CountdownTimer component
  const CountdownTimer = ({ seconds, onComplete, delayStart = 0 }) => {
    const [timeLeft, setTimeLeft] = useState(seconds);
    const [showTimer, setShowTimer] = useState(false);

    useEffect(() => {
      const initialDelay = setTimeout(() => {
        setShowTimer(true);
      }, delayStart * 1000);
      return () => clearTimeout(initialDelay);
    }, [delayStart]);

    useEffect(() => {
      if (!showTimer) return;
      if (timeLeft <= 0) {
        onComplete();
        return;
      }
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }, [timeLeft, onComplete, showTimer]);

    if (!showTimer) return null;

    const progress = (timeLeft / seconds) * 100;
    const circumference = 2 * Math.PI * 18;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <div className="flex items-center bg-orange-100 text-orange-800 px-4 py-2 rounded-full">
        <span>Redirecting to homepage in </span>
        <div className="relative h-8 w-8 ml-2">
          <svg className="w-full h-full" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="18" fill="none" stroke="#FED7AA" strokeWidth="4" />
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="#F97316"
              strokeWidth="4"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 20 20)"
              style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
            />
            <text x="20" y="24" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#7C2D12">
              {timeLeft}
            </text>
          </svg>
        </div>
      </div>
    );
  };

  // Trigger reconfirmation check
  const triggerReconfirmationCheck = async (bookingId) => {
    try {
      console.log('Triggering reconconfirmation check for:', { bookingId });
      const response = await axios.post(
        `${API_URL}/api/hotels/reconfirmation-check`,
        { booking_ids: [bookingId] },
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        }
      );
      console.log('Reconfirmation Check Response:', response.data);
      toast.success(response.data.message);

      // Fetch reconfirmation details
      const reconfirmationResponse = await axios.get(
        `${API_URL}/api/hotels/reconfirmation/${bookingId}`,
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        }
      );
      console.log('Reconfirmation Response:', reconfirmationResponse.data);
      setReconfirmation(reconfirmationResponse.data.reconfirmation);
    } catch (err) {
      console.error('Error triggering reconfirmation check:', {
        bookingId,
        error: err.response?.data || err.message,
        status: err.response?.status,
      });
      toast.error(err.response?.data?.error || 'Failed to trigger reconfirmation check');
    }
  };

  // Fetch booking details
  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        console.log('Fetching booking details for:', { bookingId, hasState: !!state?.booking });
        let bookingData = state?.booking;
        if (!bookingData || !bookingData.reference) {
          console.log('No booking data in state, fetching from API:', `${API_URL}/api/hotels/bookings/${bookingId}`);
          const response = await axios.get(`${API_URL}/api/hotels/bookings/${bookingId}`, {
            params: { language: 'ENG' },
            headers: { 'Content-Type': 'application/json' },
            withCredentials: true,
          });
          console.log('Booking API Response:', JSON.stringify(response.data, null, 2));
          bookingData = response.data?.booking || response.data?.bookings?.bookings?.[0];
          if (!bookingData) {
            throw new Error('No booking data available');
          }
        }

        const rooms = bookingData.hotel?.rooms || [];
        const paxes = rooms.flatMap((room) => room.paxes || []) || [];
        setBookingDetails({
          reference: bookingData.reference || 'N/A',
          clientReference: bookingData.clientReference || 'N/A',
          creationDate: bookingData.creationDate || 'N/A',
          status: bookingData.status || 'N/A',
          totalNet: bookingData.totalNet || 0,
          currency: bookingData.currency || 'INR',
          paymentOption: bookingData.paymentData ? 'pay-now' : 'pay-at-hotel',
          holder: {
            name: bookingData.holder?.name || 'N/A',
            surname: bookingData.holder?.surname || 'N/A',
            email: bookingData.holder?.email || state?.guestDetails?.email || 'N/A',
            phone: bookingData.holder?.phone || state?.guestDetails?.phone || 'N/A',
          },
          hotel: {
            code: bookingData.hotel?.code || 'N/A',
            name: bookingData.hotel?.name || 'Loading...',
            address: bookingData.hotel?.address || 'N/A',
            city: bookingData.hotel?.destinationName || bookingData.hotel?.city || 'N/A',
            countryCode: bookingData.hotel?.countryCode || 'N/A',
            postalCode: bookingData.hotel?.postalCode || 'N/A',
            coordinates: bookingData.hotel?.coordinates || { latitude: 'N/A', longitude: 'N/A' },
            checkIn: bookingData.hotel?.checkIn || 'N/A',
            checkOut: bookingData.hotel?.checkOut || 'N/A',
            categoryName: bookingData.hotel?.categoryName || 'N/A',
            amount: bookingData.consolidatedBooking?.amount || bookingData.amount || 0,
          },
          rooms: rooms.map((room, index) => ({
            name: room.name || 'Unnamed Room',
            code: room.code || 'N/A',
            boardName: room.rates?.[0]?.boardName || 'N/A',
            boardCode: room.rates?.[0]?.boardCode || 'N/A',
            adults: room.rates?.[0]?.adults || 1,
            children: room.rates?.[0]?.children || 0,
            childrenAges: room.rates?.[0]?.childrenAges
              ? room.rates[0].childrenAges.split(',').map(Number)
              : [],
            net: room.rates?.[0]?.net || 0,
            sellingRate: room.rates?.[0]?.sellingRate || 0,
            cancellationPolicies: room.rates?.[0]?.cancellationPolicies || [],
            taxes: room.rates?.[0]?.taxes?.taxes || [],
            promotions: room.rates?.[0]?.promotions || [],
            rateBreakDown: room.rates?.[0]?.rateBreakDown || null,
            paxes: room.paxes || [],
          })),
          paxes,
        });

        if (bookingData.hotel?.code && (!bookingData.hotel.name || !bookingData.hotel.address)) {
          console.log('Fetching hotel content for:', bookingData.hotel.code);
          const contentResponse = await axios.get(
            `${API_URL}/api/hotels/hotel-content?code=${bookingData.hotel.code}`,
            {
              headers: { 'Content-Type': 'application/json' },
              withCredentials: true,
            }
          );
          console.log('Hotel Content Response:', JSON.stringify(contentResponse.data, null, 2));
          const hotelContent = contentResponse.data.hotels?.[0] || {};
          setBookingDetails((prev) => ({
            ...prev,
            hotel: {
              ...prev.hotel,
              name: hotelContent.name?.content || prev.hotel.name,
              address: hotelContent.address?.content || prev.hotel.address,
              city: hotelContent.city?.content || prev.hotel.city,
              countryCode: hotelContent.countryCode || prev.hotel.countryCode,
              postalCode: hotelContent.postalCode || prev.hotel.postalCode,
              coordinates: hotelContent.coordinates || prev.hotel.coordinates,
              amount: hotelContent.amount || prev.hotel.amount,
            },
          }));
        }

        await triggerReconfirmationCheck(bookingId);
      } catch (err) {
        const errorCode = err.response?.data?.error?.code;
        let errorMessage;
        if (errorCode === 'BOOKING_NOT_FOUND' || err.response?.status === 404) {
          errorMessage = `Booking ID ${bookingId} not found. Please check the ID and try again.`;
        } else if (errorCode === 'INVALID_BOOKING_ID') {
          errorMessage = 'Invalid booking ID provided.';
        } else {
          errorMessage =
            err.response?.data?.error?.message ||
            err.message ||
            'Failed to load booking details. Please try again.';
        }
        setError(errorMessage);
        console.error('Error fetching booking details:', {
          bookingId,
          error: err.response?.data || err.message,
          status: err.response?.status,
          headers: err.response?.headers,
          stack: err.stack,
        });
      }
    };

    if (bookingId) {
      fetchBookingDetails();
    } else {
      setError('Invalid booking ID.');
    }
  }, [state, bookingId]);

  // Generate PDF by calling backend
  const generatePDF = async () => {
    try {
      if (!bookingDetails) {
        toast.error('No booking details available.');
        return;
      }

      console.log('Generating PDF for booking:', bookingDetails.reference);
      const response = await axios.post(
        `${API_URL}/api/hotels/generate-pdf`,
        { ...bookingDetails },
        {
          responseType: 'blob',
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Booking_Confirmation_${bookingDetails.reference || 'unknown'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('PDF downloaded successfully!');
    } catch (err) {
      console.error('Error generating PDF:', {
        bookingId,
        error: err.response?.data || err.message,
        status: err.response?.status,
        headers: err.response?.headers,
      });
      toast.error('Failed to generate PDF. Please try again.');
    }
  };

  // Handle loading state
  if (!bookingDetails && !error) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-orange-500"></div>
          <p className="text-orange-800 font-medium animate-pulse">Loading booking details...</p>
        </div>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full border border-red-100">
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full bg-red-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-center text-gray-900 mb-2">Booking Error</h2>
          <p className="text-red-600 text-sm text-center mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 px-6 bg-orange-500 text-white rounded-lg shadow-md hover:bg-orange-600 transition-all duration-200 font-medium"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 pb-8">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      {/* Hero banner */}
      <div
        className="relative w-full bg-cover bg-center bg-no-repeat flex items-center justify-center mb-6 overflow-hidden shadow-md"
        style={{
          backgroundImage: 'url("https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2")',
          height: '200px',
        }}
      >
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">
            Booking Confirmed
          </h1>
          <p className="text-white text-sm sm:text-base max-w-xl mx-auto opacity-90">
            Your reservation at {bookingDetails.hotel.name} is confirmed
          </p>
          <div className="flex justify-center mt-3">
            <span className="bg-green-500 text-white text-sm px-3 py-1 rounded-full flex items-center">
              <FaCheckCircle className="mr-1" /> {bookingDetails.status}
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-10 lg:px-24 mx-auto">
        {/* Booking Reference Card */}
        <div className="w-full bg-white rounded-md shadow-sm border border-orange-100 p-4 mb-6 print:shadow-none">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                <FaCheckCircle className="text-orange-500 h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Booking Reference</p>
                <p className="text-xl font-bold text-gray-800">{bookingDetails.reference}</p>
              </div>
            </div>

            <div className="flex justify-center mt-3 fixed top-10 left-10">
              <CountdownTimer seconds={5} delayStart={15} onComplete={() => navigate('/')} />
            </div>

            <div className="flex flex-wrap gap-2">
              {bookingDetails && (
                <button
                  onClick={generatePDF}
                  className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  <FaPrint className="mr-2" /> Print
                </button>
              )}
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                <FaHome className="mr-2" /> Home
              </button>
            </div>
          </div>
        </div>

        {/* Reconfirmation Section */}
        {reconfirmation && (
          <div className="w-full bg-white rounded-md shadow-sm border border-orange-100 p-4 mb-6 print:shadow-none">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FaCheckCircle className="mr-2 text-orange-500" /> Reconfirmation Details
            </h3>
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-medium text-gray-700">Reconfirmation Number:</span> {reconfirmation.reconfirmation_number || 'N/A'}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-medium text-gray-700">Supplier Reconfirmation Number:</span>{' '}
                {reconfirmation.supplier_reconfirmation_number || 'N/A'}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium text-gray-700">Received At:</span>{' '}
                {reconfirmation.received_at ? formatDate(reconfirmation.received_at) : 'N/A'}
              </p>
            </div>
          </div>
        )}

        {/* Main Content - Combined Card */}
        <div>
          <div className="lg:col-span-2">
            <div className="bg-white rounded-md shadow-sm border border-orange-100 print:shadow-none">
              <div className="bg-orange-500 p-4 rounded-t-md">
                <h2 className="text-xl font-bold text-white">Booking Details</h2>
              </div>

              <div className="p-5 space-y-6">
                {/* Guest Information Section */}
                <div className="border-b border-orange-100 pb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaUser className="mr-2 text-orange-500" /> Guest Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-orange-50 p-4 border-l-4 border-orange-400">
                      <div className="flex items-start">
                        <FaUser className="text-orange-500 mt-1 mr-3 h-5 w-5" />
                        <div>
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium">Primary Guest</p>
                          <p className="text-sm font-semibold text-gray-800">
                            {`${bookingDetails.holder.name} ${bookingDetails.holder.surname}`}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-orange-50 p-4 border-l-4 border-orange-400">
                      <div className="flex items-start">
                        <FaCalendar className="text-orange-500 mt-1 mr-3 h-5 w-5" />
                        <div>
                          <p className="text-xs uppercase tracking-wide text-gray-500 font-medium">Stay Period</p>
                          <p className="text-sm font-semibold text-gray-800">
                            {formatDate(bookingDetails.hotel.checkIn)} to {formatDate(bookingDetails.hotel.checkOut)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <FaEnvelope className="text-orange-500 mr-2 h-4 w-4" />
                        Contact Information
                      </h4>
                      <div className="bg-orange-50 rounded-lg p-3">
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium text-gray-700">Email:</span> {bookingDetails.holder.email}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium text-gray-700">Phone:</span> {bookingDetails.holder.phone}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <FaCreditCard className="text-orange-500 mr-2 h-4 w-4" />
                        Payment Details
                      </h4>
                      <div className="bg-orange-50 rounded-lg p-3">
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium text-gray-700">Payment Method:</span>{' '}
                          {bookingDetails.paymentOption === 'pay-now' ? 'Credit/Debit Card' : 'Pay at Hotel'}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium text-gray-700">Status:</span>{' '}
                          <span className={bookingDetails.paymentOption === 'pay-now' ? 'text-green-600' : 'text-yellow-600'}>
                            {bookingDetails.paymentOption === 'pay-now' ? 'Paid' : 'Pending'}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Guest List Section */}
                <div className="border-b border-orange-100 pb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaUsers className="mr-2 text-orange-500" /> Guest List
                  </h3>
                  {bookingDetails.paxes.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-orange-200">
                        <thead className="bg-orange-50">
                          <tr>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-orange-800 uppercase tracking-wider">
                              Type
                            </th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-orange-800 uppercase tracking-wider">
                              Name
                            </th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-orange-800 uppercase tracking-wider">
                              Age
                            </th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-orange-800 uppercase tracking-wider">
                              Room
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-orange-100">
                          {bookingDetails.paxes.map((pax, index) => (
                            <tr key={index} className="hover:bg-orange-50 transition-colors">
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs ${
                                    pax.type === 'AD' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                                  }`}
                                >
                                  {pax.type === 'AD' ? 'Adult' : pax.type === 'CH' ? 'Child' : 'Infant'}
                                </span>
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-800">{pax.name}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">{pax.age || '-'}</td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-600">
                                <div className="flex items-center">
                                  <div className="flex items-center justify-center w-5 h-5 bg-orange-100 rounded-full mr-1 text-orange-500 font-semibold text-xs">
                                    {pax.roomId}
                                  </div>
                                  <span className="text-xs text-gray-500">
                                    {bookingDetails.rooms[pax.roomId - 1]?.name.substring(0, 20) || 'Room ' + pax.roomId}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-4 rounded-lg text-center">
                      <p className="text-sm text-gray-600">No guest details available.</p>
                    </div>
                  )}
                </div>

                {/* Hotel Information Section */}
                <div className="pb-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaHotel className="mr-2 text-orange-500" /> Hotel Information
                  </h3>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="md:w-1/2 space-y-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <FaMapMarkerAlt className="text-orange-500 mr-2 h-4 w-4" />
                        Hotel Address
                      </h4>
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-800 font-medium mb-1">{bookingDetails.hotel.name}</p>
                        <p className="text-sm text-gray-600">
                          {bookingDetails.hotel.address}, {bookingDetails.hotel.city}, {bookingDetails.hotel.postalCode}{' '}
                          {bookingDetails.hotel.countryCode}
                        </p>
                      </div>
                    </div>
                    <div className="md:w-1/2 space-y-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                        <FaCalendar className="text-orange-500 mr-2 h-4 w-4" />
                        Check-in & Check-out Information
                      </h4>
                      <div className="bg-orange-50 p-5 rounded-lg">
                        <div className="flex gap-4 mb-2">
                          <div>
                            <p className="text-xs text-gray-500">Check-in Date</p>
                            <p className="text-sm font-medium text-gray-800">
                              {formatDate(bookingDetails.hotel.checkIn)}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-gray-800">-</p>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Check-out Date</p>
                            <p className="text-sm font-medium text-gray-800">
                              {formatDate(bookingDetails.hotel.checkOut)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Room Details Section */}
                <div className="border-b border-orange-100 pb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <FaBed className="mr-2 text-orange-500" /> Room Details
                  </h3>
                  <div className="space-y-4">
                    {bookingDetails.rooms.map((room, index) => (
                      <div
                        key={`${room.code}-${index}`}
                        className="border border-gray-200 rounded-lg bg-white p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-800 flex items-center">
                            <div className="flex items-center justify-center w-6 h-6 bg-orange-100 rounded-full mr-2 text-orange-500 font-semibold text-sm">
                              {index + 1}
                            </div>
                            {room.name}
                          </h4>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg mb-3">
                          <div className="flex flex-wrap gap-x-4 gap-y-2">
                            <div className="flex items-center text-sm text-gray-600">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-orange-500 mr-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z"
                                />
                              </svg>
                              <span>{room.boardName}</span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-orange-500 mr-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                              </svg>
                              <span>
                                {room.adults || 0} Adult{room.adults !== 1 ? 's' : ''}{room.children > 0 ? `, ${room.children} Child${room.children !== 1 ? 'ren' : ''}` : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                        {room.cancellationPolicies?.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-dashed border-gray-200">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Cancellation Policy</h4>
                            <div className="space-y-1">
                              {room.cancellationPolicies.map((policy, i) => (
                                <p key={i} className="text-xs text-gray-600 flex items-start">
                                  <span className="inline-block w-2 h-2 rounded-full bg-orange-500 mt-1 mr-2"></span>
                                  {bookingDetails.currency === 'INR' ? '₹' : bookingDetails.currency || ''} {parseFloat(bookingDetails.hotel.amount || 0).toLocaleString()} if cancelled after {formatDate(policy.from)}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Price Summary */}
                  <div className="bg-orange-50 rounded-lg p-4 mt-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3 uppercase tracking-wider">Price Details</h4>
                    <div className="space-y-3">
                      <div className="h-px bg-orange-200 my-1"></div>
                      <div className="flex justify-between items-center pt-2">
                        <span className="font-medium">Total Amount</span>
                        <span className="text-lg font-bold text-orange-600">
                          {bookingDetails.currency === 'INR' ? '₹' : bookingDetails.currency || ''} {parseFloat(bookingDetails.hotel.amount || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;