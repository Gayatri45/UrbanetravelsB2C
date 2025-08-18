import { useState, useEffect } from 'react';
import axios from 'axios';

function Flights() {
  const [tripType, setTripType] = useState('one-way');
  const [flightType, setFlightType] = useState('all');
  const [searchParams, setSearchParams] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    adults: 1,
    children: 1,
    infants: 1,
    directOnly: false,
    connecting: true,
    bookingClass: 'Economy',
    multiCity: [{
        origin: '',
        destination: '',
        departureDate: '',
      }],
  });
  const [flights, setFlights] = useState([]);
  const [pricingData, setPricingData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('cheapest');
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [timeFilter, setTimeFilter] = useState([]);
  const [airlineFilter, setAirlineFilter] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const flightsPerPage = 5;
  

  // Initialize AOS
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/aos@2.3.1/dist/aos.js';
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      window.AOS.init({
        duration: 800,
        once: true,
        offset: 100,
      });
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSearchParams({
      ...searchParams,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  // Handle trip type change
  const handleTripTypeChange = (type) => {
    setTripType(type);
    if (type === 'one-way') {
      setSearchParams({
        ...searchParams,
        returnDate: '',
        multiCity: [],
        bookingClass: 'Economy',
      });
    } else if (type === 'round-trip') {
      setSearchParams({
        ...searchParams,
        multiCity: [],
        bookingClass: 'Economy',
      });
    } else if (type === 'multi-city') {
      setSearchParams({
        ...searchParams,
        returnDate: '',
        multiCity: [
          {
            origin: '',
            destination: '',
            departureDate: '',
          },
        ],
        bookingClass: 'Economy',
      });
    }
  };

  // Add multi-city leg
  const addMultiCity = () => {
    if (searchParams.multiCity.length >= 4) {
      alert('Maximum of 4 multi-city legs allowed!');
      return;
    }
    setSearchParams({
      ...searchParams,
      multiCity: [
        ...searchParams.multiCity,
        {
          origin: '',
          destination: '',
          departureDate: '',
        },
      ],
    });
  };

  // Remove multi-city leg
  const removeMultiCity = (index) => {
    if (searchParams.multiCity.length > 1) {
      setSearchParams({
        ...searchParams,
        multiCity: searchParams.multiCity.filter((_, i) => i !== index),
      });
    } else {
      alert('At least one multi-city leg is required!');
    }
  };

  // Handle multi-city input changes
  const handleMultiCityChange = (index, field, value) => {
    if (index >= 4 || index < 0) {
      console.error('Invalid index for multi-city leg!');
      return;
    }
    if (!['origin', 'destination', 'departureDate'].includes(field)) {
      console.error('Invalid field for multi-city leg!');
      return;
    }
    const updatedMultiCity = [...searchParams.multiCity];
    updatedMultiCity[index][field] = value;
    setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
  };

  // Handle flight search
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFlights([]);
    setPricingData({});
    setSelectedFlight(null);
    setCurrentPage(1);

    try {
      const payload = {
        ...searchParams,
        tripType,
        ...(tripType === 'multi-city' && { multiCity: searchParams.multiCity }),
      };

      console.log('Payload:', payload);

      const searchResponse = await axios.post(
        'http://localhost:1125/api/search-flights',
        payload,
      );

      console.log('Search Response:', searchResponse.data);

      const tripData = searchResponse.data.trip || [];
      const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`;

      console.log('Trip Data:', tripData);
      console.log('Trace ID:', traceId);

      const pricingPromises = tripData.map(async (trip) => {
        const pricingPayload = {
          flights: trip.legs.map((leg) => ({
            Key: leg.Key,
            Group: leg.Group || '0',
            Carrier: leg.Carrier,
            FlightNumber: leg.FlightNumber,
            Origin: leg.Origin,
            Destination: leg.Destination,
            DepartureTime: leg.DepartureTime,
            ArrivalTime: leg.ArrivalTime,
            FlightTime: leg.FlightTime || '0',
            Distance: leg.Distance || '0',
            ETicketability: leg.ETicketability || 'Yes',
            Equipment: leg.Equipment || 'UNK',
            ChangeOfPlane: leg.ChangeOfPlane || 'false',
            ParticipantLevel: leg.ParticipantLevel || 'Secure Sell',
            LinkAvailability: leg.LinkAvailability || 'true',
            PolledAvailabilityOption:
              leg.PolledAvailabilityOption || 'Polled avail used',
            OptionalServicesIndicator: leg.OptionalServicesIndicator || 'false',
            AvailabilitySource: leg.AvailabilitySource || 'S',
            AvailabilityDisplayType:
              leg.AvailabilityDisplayType || 'Fare Shop/Optimal Shop',
          })),
          adults: parseInt(searchParams.adults),
          children: parseInt(searchParams.children),
          infants: parseInt(searchParams.infants),
          traceId,
        };

        console.log('Pricing Payload for trip:', pricingPayload);

        try {
          const pricingResponse = await axios.post(
            'http://localhost:1125/api/price-flight',
            pricingPayload,
          );

          console.log('Pricing Response:', pricingResponse.data);

          return {
            tripKey: trip.legs[0].Key,
            pricing: pricingResponse.data.pricing,
          };
        } catch (err) {
          console.log(
            'Pricing Error:',
            err.response?.data?.error || 'Failed to fetch price',
          );
          return {
            tripKey: trip.legs[0].Key,
            pricing: null,
            error: err.response?.data?.error || 'Failed to fetch price',
          };
        }
      });

      const pricingResults = await Promise.all(pricingPromises);

      console.log('Pricing Results:', pricingResults);

      const pricingMap = pricingResults.reduce((acc, result) => {
        acc[result.tripKey] = result;
        return acc;
      }, {});

      setFlights(tripData);
      setPricingData(pricingMap);
    } catch (err) {
      console.log(
        'Search Error:',
        err.response?.data?.error || 'Failed to fetch flights',
      );
      setError(err.response?.data?.error || 'Failed to fetch flights');
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Calculate flight duration
  const calculateDuration = (departure, arrival) => {
    const start = new Date(departure);
    const end = new Date(arrival);
    const durationMs = end - start;
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Get unique airlines
  const getUniqueAirlines = () => {
    const airlines = new Set(flights.map((trip) => trip.legs[0].Carrier));
    return Array.from(airlines);
  };

  // Check if flight is in time range
  const isFlightInTimeRange = (departureTime, ranges) => {
    if (ranges.length === 0) return true;
    const hour = new Date(departureTime).getHours();
    return ranges.some((range) => {
      if (range === 'midnight-6am') return hour >= 0 && hour < 6;
      if (range === '6am-noon') return hour >= 6 && hour < 12;
      if (range === 'noon-6pm') return hour >= 12 && hour < 18;
      if (range === '6pm-midnight') return hour >= 18 && hour < 24;
      return false;
    });
  };

  // Sort and filter flights
  const sortedFlights = [...flights]
    .filter((trip) => {
      if (flightType === 'direct') return trip.type === 'direct';
      if (flightType === 'stops') return trip.type === 'connecting';
      return true;
    })
    .filter((trip) => {
      if (airlineFilter.length > 0) {
        return airlineFilter.includes(trip.legs[0].Carrier);
      }
      return true;
    })
    .filter((trip) => {
      return isFlightInTimeRange(trip.legs[0].DepartureTime, timeFilter);
    })
    .sort((a, b) => {
      if (activeTab === 'cheapest') {
        const priceA =
          pricingData[a.legs[0].Key]?.pricing?.[0]?.TotalPrice ||
          Number.MAX_SAFE_INTEGER;
        const priceB =
          pricingData[b.legs[0].Key]?.pricing?.[0]?.TotalPrice ||
          Number.MAX_SAFE_INTEGER;
        return parseFloat(priceA) - parseFloat(priceB);
      } else if (activeTab === 'fastest') {
        const durationA = calculateDuration(
          a.legs[0].DepartureTime,
          a.legs[a.legs.length - 1].ArrivalTime,
        );
        const durationB = calculateDuration(
          b.legs[0].DepartureTime,
          b.legs[b.legs.length - 1].ArrivalTime,
        );
        return durationA.localeCompare(durationB);
      }
      return 0;
    });

  // Pagination logic
  const totalPages = Math.ceil(sortedFlights.length / flightsPerPage);
  const paginatedFlights = sortedFlights.slice(
    (currentPage - 1) * flightsPerPage,
    currentPage * flightsPerPage,
  );

  console.log(paginatedFlights);
  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Get airline logo by carrier code
  const getAirlineLogo = (carrier) => {
    return `https://content.airhex.com/content/logos/airlines_${carrier}_150_50_r.png`;
  };

  // Handle flight selection
  const handleSelectFlight = (tripKey) => {
    setSelectedFlight(tripKey === selectedFlight ? null : tripKey);
  };

  // Handle time filter change
  const handleTimeFilterChange = (range) => {
    setTimeFilter((prev) =>
      prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range],
    );
    setCurrentPage(1);
  };

  // Handle airline filter change
  const handleAirlineFilterChange = (airline) => {
    setAirlineFilter((prev) =>
      prev.includes(airline)
        ? prev.filter((a) => a !== airline)
        : [...prev, airline],
    );
    setCurrentPage(1);
  };

  // Skeleton loading component
  const SkeletonFlightCard = () => (
    <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 animate-pulse">
      <div className="flex flex-col sm:flex-row items-start sm:items-center">
        <div className="mb-4 sm:mb-0 sm:mr-6 flex-shrink-0">
          <div className="h-10 w-20 bg-gray200 rounded"></div>
          <div className="h-4 w-16 bg-gray200 rounded mt-2 mx-auto"></div>
        </div>
        <div className="flex-grow sm:border-r border-gray200 sm:pr-6">
          <div className="flex items-center flex-col sm:flex-row">
            <div className="text-center mb-4 sm:mb-0">
              <div className="h-6 w-16 bg-gray200 rounded mb-2"></div>
              <div className="h-4 w-20 bg-gray200 rounded"></div>
            </div>
            <div className="mx-0 sm:mx-4 flex-grow max-w-xs">
              <div className="h-4 w-full bg-gray200 rounded"></div>
              <div className="flex justify-between mt-2">
                <div className="h-4 w-4 bg-gray200 rounded-full"></div>
                <div className="h-5 w-5 bg-gray200 rounded"></div>
                <div className="h-4 w-4 bg-gray200 rounded-full"></div>
              </div>
              <div className="h-3 w-16 bg-gray200 rounded mt-2 mx-auto"></div>
            </div>
            <div className="text-center">
              <div className="h-6 w-16 bg-gray200 rounded mb-2"></div>
              <div className="h-4 w-20 bg-gray200 rounded"></div>
            </div>
          </div>
          <div className="mt-3">
            <div className="h-4 w-32 bg-gray200 rounded"></div>
          </div>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-6 flex flex-col items-center sm:items-end">
          <div className="h-6 w-20 bg-gray200 rounded mb-2"></div>
          <div className="h-4 w-24 bg-gray200 rounded mb-4"></div>
          <div className="h-10 w-32 bg-gray200 rounded-lg"></div>
        </div>
      </div>
    </div>
  );

  return (
    <section className="flights min-h-screen bg-gray50">
      {/* Hero Section */}
      <div
        className="relative min-h-[600px] sm:min-h-[700px] pb-2 bg-cover bg-center justify-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1508739773434-c26b3d09e071?q=80&w=1170&auto=format&fit=crop')`,
        }}
        data-aos="fade-down"
      >
        <div className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"></div>
        <div className="relative text-center text-white px-4 sm:px-6 pt-16 sm:pt-24">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-4 tracking-tight drop-shadow-lg">
            Discover Your Next Adventure
            <p className="text-lg sm:text-xl md:text-2xl font-light max-w-2xl mx-auto drop-shadow-md">
              Book flights effortlessly and embark on unforgettable journeys.
            </p>
          </h1>
        </div>
        <div
          className="relative z-10 bg-white p-4 sm:p-8 rounded-xl shadow-2xl max-w-6xl w-full mx-auto mt-8 sm:mt-6 transform transition hover:shadow-3xl duration-300"
          data-aos="fade-up"
        >
          <h2 className="text-xl sm:text-2xl font-bold text-gray800 mb-4 text-center">
            Plan Your Perfect Trip
          </h2>
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="flex border-b border-gray200 mb-6">
              {['one-way', 'round-trip', 'multi-city'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTripTypeChange(type)}
                  className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 text-center text-sm sm:text-base font-semibold transition-all duration-300 ${
                    tripType === type
                      ? 'border-b-2 border-blue600 text-blue600'
                      : 'text-gray500 hover:text-blue600'
                  }`}
                >
                  {type
                    .split('-')
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ')}
                </button>
              ))}
            </div>

            {tripType === 'multi-city' ? (
              <div className="space-y-6">
                {searchParams.multiCity.map((city, index) => (
                  <div
                    key={index}
                    className="border border-gray200 rounded-lg p-4 relative"
                    data-aos="fade-up"
                    data-aos-delay={index * 100}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                          From
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg
                              className="h-5 w-5 text-gray400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                          </span>
                          <input
                            type="text"
                            value={city.origin}
                            onChange={(e) =>
                              handleMultiCityChange(
                                index,
                                'origin',
                                e.target.value,
                              )
                            }
                            placeholder="Airport code (e.g., DEL)"
                            className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                          To
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg
                              className="h-5 w-5 text-gray400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                          </span>
                          <input
                            type="text"
                            value={city.destination}
                            onChange={(e) =>
                              handleMultiCityChange(
                                index,
                                'destination',
                                e.target.value,
                              )
                            }
                            placeholder="Airport code (e.g., DXB)"
                            className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                          Departure Date
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg
                              className="h-5 w-5 text-gray400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </span>
                          <input
                            type="date"
                            value={city.departureDate}
                            onChange={(e) =>
                              handleMultiCityChange(
                                index,
                                'departureDate',
                                e.target.value,
                              )
                            }
                            className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    {searchParams.multiCity.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMultiCity(index)}
                        className="absolute top-2 right-2 text-red500 hover:text-red700 transition flex items-center text-sm sm:text-base"
                      >
                        <svg
                          className="h-5 w-5 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                        Remove
                      </button>
                    )}
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Adults
                    </label>
                    <input
                      type="number"
                      name="adults"
                      value={searchParams.adults}
                      onChange={handleInputChange}
                      min="1"
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Children
                    </label>
                    <input
                      type="number"
                      name="children"
                      value={searchParams.children}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Infants
                    </label>
                    <input
                      type="number"
                      name="infants"
                      value={searchParams.infants}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Booking Class
                    </label>
                    <select
                      name="bookingClass"
                      value={searchParams.bookingClass}
                      onChange={handleInputChange}
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                    >
                      {['Economy', 'Premium Economy', 'Business', 'First'].map(
                        (cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={addMultiCity}
                      className="w-full h-full bg-blue600 text-white py-2 sm:py-3 px-4 sm:px-6 rounded-lg font-semibold hover:bg-blue700 focus:ring-2 focus:ring-blue500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base disabled:bg-gray400 disabled:cursor-not-allowed"
                      disabled={searchParams.multiCity.length >= 4}
                    >
                      <svg
                        className="h-5 w-5 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                      Add City
                    </button>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full h-full bg-blue600 text-white py-2 sm:py-3 px-4 sm:px-6 rounded-lg font-semibold hover:bg-blue700 focus:ring-2 focus:ring-blue500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base"
                      disabled={loading}
                    >
                      {loading ? (
                        <svg
                          className="animate-spin-fast h-5 w-5 mr-2"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                      ) : (
                        <svg
                          className="h-5 w-5 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                          />
                        </svg>
                      )}
                      {loading ? 'Searching...' : 'Search '}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {/* First Row: From, To, Departure Date, Return Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      From
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg
                          className="h-5 w-5 text-gray400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      </span>
                      <input
                        type="text"
                        name="origin"
                        value={searchParams.origin}
                        onChange={handleInputChange}
                        placeholder="Airport code (e.g., DEL)"
                        className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      To
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg
                          className="h-5 w-5 text-gray400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      </span>
                      <input
                        type="text"
                        name="destination"
                        value={searchParams.destination}
                        onChange={handleInputChange}
                        placeholder="Airport code (e.g., DXB)"
                        className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Departure Date
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg
                          className="h-5 w-5 text-gray400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </span>
                      <input
                        type="date"
                        name="departureDate"
                        value={searchParams.departureDate}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      {tripType === 'one-way'
                        ? 'Return Date (Optional)'
                        : 'Return Date'}
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg
                          className="h-5 w-5 text-gray400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </span>
                      <input
                        type="date"
                        name="returnDate"
                        value={searchParams.returnDate}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-3 py-2 sm:py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                        disabled={tripType === 'one-way'}
                        required={tripType === 'round-trip'}
                      />
                    </div>
                  </div>
                </div>

                {/* Second Row: Adults, Children, Infants, Booking Class, Search Button */}
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Adults
                    </label>
                    <input
                      type="number"
                      name="adults"
                      value={searchParams.adults}
                      onChange={handleInputChange}
                      min="1"
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Children
                    </label>
                    <input
                      type="number"
                      name="children"
                      value={searchParams.children}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Infants
                    </label>
                    <input
                      type="number"
                      name="infants"
                      value={searchParams.infants}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-gray700 font-semibold mb-2 text-sm sm:text-base">
                      Booking Class
                    </label>
                    <select
                      name="bookingClass"
                      value={searchParams.bookingClass}
                      onChange={handleInputChange}
                      className="w-full p-2 sm:p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50 text-sm sm:text-base"
                    >
                      {['Economy', 'Premium Economy', 'Business', 'First'].map(
                        (cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-blue600 text-white py-2 sm:py-3 px-4 sm:px-6 rounded-lg font-semibold hover:bg-blue700 focus:ring-2 focus:ring-blue500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base"
                      disabled={loading}
                    >
                      {loading ? (
                        <svg
                          className="animate-spin-fast h-5 w-5 mr-2"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                      ) : (
                        <svg
                          className="h-5 w-5 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                          />
                        </svg>
                      )}
                      {loading ? 'Searching...' : 'Search'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Flight Results */}
      <div className="container mx-auto px-4 py-8">
        {error && (
          <div
            className="bg-red50 text-red700 p-4 rounded-lg mb-8 max-w-5xl mx-auto border border-red200 flex items-center"
            data-aos="fade-up"
          >
            <svg
              className="h-5 w-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {error}
          </div>
        )}

        {loading && (
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
            <div
              className="lg:w-1/4 bg-white rounded-xl shadow-md p-6 sticky top-6 animate-pulse"
              data-aos="fade-right"
            >
              <div className="h-6 w-32 bg-gray200 rounded mb-4"></div>
              <div className="space-y-4">
                <div className="h-4 w-24 bg-gray200 rounded"></div>
                <div className="h-10 w-full bg-gray200 rounded"></div>
                <div className="h-10 w-full bg-gray200 rounded"></div>
                <div className="h-4 w-24 bg-gray200 rounded"></div>
                <div className="h-10 w-full bg-gray200 rounded"></div>
                <div className="h-4 w-24 bg-gray200 rounded"></div>
                <div className="h-4 w-20 bg-gray200 rounded"></div>
                <div className="h-4 w-20 bg-gray200 rounded"></div>
              </div>
            </div>
            <div className="lg:w-3/4">
              <div className="h-6 w-32 bg-gray200 rounded mb-6"></div>
              <div className="space-y-6">
                {Array(3)
                  .fill()
                  .map((_, index) => (
                    <SkeletonFlightCard key={index} />
                  ))}
              </div>
            </div>
          </div>
        )}

        {flights.length === 0 && !loading && !error && (
          <div className="text-center py-12" data-aos="fade-up">
            <svg
              className="h-16 w-16 text-gray400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
            <p className="text-gray600 text-lg">
              Ready to soar? Search for flights above!
            </p>
          </div>
        )}

        {flights.length > 0 && (
          <div className="max-w-8xl mx-auto">
            {/* Mobile Filter Toggle */}
            <div className="lg:hidden mb-6" data-aos="fade-up">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="w-full bg-blue600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue700 transition flex items-center justify-center"
              >
                <svg
                  className="h-5 w-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
                  />
                </svg>
                {isFilterOpen ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
              {/* Filter Sidebar */}
              <div
                className={`lg:w-1/4 bg-white rounded-xl shadow-lg p-6 border border-gray100 transition-all duration-300 ${
                  isFilterOpen ? 'block' : 'hidden lg:block'
                } lg:sticky lg:top-6`}
                data-aos="fade-right"
              >
                <h3 className="text-xl font-semibold text-gray800 mb-6 flex items-center">
                  <svg
                    className="h-6 w-6 text-blue600 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
                    />
                  </svg>
                  Refine Your Search
                </h3>

                {/* Sort By */}
                <div className="mb-8">
                  <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
                    <svg
                      className="h-5 w-5 text-blue500 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                      />
                    </svg>
                    Sort By
                  </h4>
                  <div className="space-y-2">
                    {['cheapest', 'fastest'].map((sort) => (
                      <button
                        key={sort}
                        onClick={() => {
                          setActiveTab(sort);
                          setCurrentPage(1);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-300 flex items-center ${
                          activeTab === sort
                            ? 'bg-blue50 text-blue600 shadow-sm'
                            : 'text-gray600 hover:bg-gray50'
                        }`}
                      >
                        <svg
                          className="h-5 w-5 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d={
                              sort === 'cheapest'
                                ? 'M12 8c-1.657 0-3 1.343-3 3v2c0 1.657 1.343 3 3 3s3-1.343 3-3v-2c0-1.657-1.343-3-3-3zm0 0V6m0 10v2'
                                : 'M12 4v16m8-8H4'
                            }
                          />
                        </svg>
                        {sort.charAt(0).toUpperCase() + sort.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flight Type */}
                <div className="mb-8">
                  <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
                    <svg
                      className="h-5 w-5 text-blue500 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                    Flight Type
                  </h4>
                  <div className="space-y-2">
                    {[
                      { label: 'All Flights', value: 'all' },
                      { label: 'Direct Flights', value: 'direct' },
                      { label: 'Flights with Stops', value: 'stops' },
                    ].map((type) => (
                      <label
                        key={type.value}
                        className={`flex items-center px-4 py-3 rounded-lg transition-all duration-300 cursor-pointer ${
                          flightType === type.value
                            ? 'bg-blue50 text-blue600'
                            : 'text-gray600 hover:bg-gray50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="flightType"
                          value={type.value}
                          checked={flightType === type.value}
                          onChange={(e) => {
                            setFlightType(e.target.value);
                            setCurrentPage(1);
                          }}
                          className="h-4 w-4 text-blue600 focus:ring-blue500 mr-2"
                        />
                        <span className="text-sm font-medium">
                          {type.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Departure Time */}
                <div className="mb-8">
                  <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
                    <svg
                      className="h-5 w-5 text-blue500 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Departure Time
                  </h4>
                  <div className="space-y-2">
                    {[
                      { label: '12 AM - 6 AM', value: 'midnight-6am' },
                      { label: '6 AM - 12 PM', value: '6am-noon' },
                      { label: '12 PM - 6 PM', value: 'noon-6pm' },
                      { label: '6 PM - 12 AM', value: '6pm-midnight' },
                    ].map((time) => (
                      <label
                        key={time.value}
                        className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray50 transition-all duration-300"
                      >
                        <input
                          type="checkbox"
                          checked={timeFilter.includes(time.value)}
                          onChange={() => handleTimeFilterChange(time.value)}
                          className="h-4 w-4 text-blue600 rounded focus:ring-blue500"
                        />
                        <svg
                          className="h-5 w-5 text-gray500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span className="text-sm text-gray600">
                          {time.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Airlines */}
                <div>
                  <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
                    <svg
                      className="h-5 w-5 text-blue500 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                    Airlines
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                    {getUniqueAirlines().map((airline) => (
                      <label
                        key={airline}
                        className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray50 transition-all duration-300"
                      >
                        <input
                          type="checkbox"
                          checked={airlineFilter.includes(airline)}
                          onChange={() => handleAirlineFilterChange(airline)}
                          className="h-4 w-4 text-blue600 rounded focus:ring-blue500"
                        />
                        <img
                          src={getAirlineLogo(airline)}
                          alt={airline}
                          className="h-5 w-10 object-contain"
                        />
                        <span className="text-sm text-gray600">{airline}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Flight Results */}
              <div className="lg:w-3/4">
                {/* Heading for From and To */}
                {flights.length > 0 && (
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-gray800 mb-6"
                    data-aos="fade-up"
                  >
                    Flights from {searchParams.origin} to {searchParams.destination}
                  </h2>
                )}

                <div className="space-y-6">
                  {paginatedFlights.map((trip, index) => {
                    const tripKey = trip.legs[0].Key;
                    const pricingInfo = pricingData[tripKey];
                    const price = pricingInfo?.pricing?.[0]?.TotalPrice || null;
                    const pricingError = pricingInfo?.error || null;
                    const duration = calculateDuration(
                      trip.legs[0].DepartureTime,
                      trip.legs[trip.legs.length - 1].ArrivalTime,
                    );
                    const isSelected = selectedFlight === tripKey;

                    return (
                      <div
                        key={tripKey + index}
                        className={`bg-white rounded-2xl shadow-md overflow-hidden transform transition-all duration-300 ${
                          isSelected
                            ? 'ring-2 ring-blue500 shadow-lg'
                            : 'hover:shadow-lg hover:-translate-y-1'
                        }`}
                        onClick={() => handleSelectFlight(tripKey)}
                        data-aos="fade-up"
                        data-aos-delay={index * 100}
                      >
                        <div className="p-4 sm:p-6">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center">
                            <div className="mb-4 sm:mb-0 sm:mr-6 flex-shrink-0">
                              <img
                                src={getAirlineLogo(trip.legs[0].Carrier)} 
                                alt={trip.legs[0].Carrier}
                                className="h-10 sm:h-12 w-auto object-contain"
                              />
                              <p className="text-xs sm:text-sm text-gray600 mt-1 text-center">
                                {trip.legs[0].Carrier}
                              </p>
                            </div>
                            <div className="flex-grow sm:border-r border-gray200 sm:pr-6">
                              <div className="flex items-center flex-col sm:flex-row">
                                <div className="text-center mb-4 sm:mb-0">
                                  <p className="text-lg sm:text-xl font-bold text-gray800">
                                    {trip.legs[0].Origin}
                                  </p>
                                  <p className="text-xs sm:text-sm text-gray500">
                                    {new Date(
                                      trip.legs[0].DepartureTime,
                                    ).toLocaleString('en-US', {
                                      hour: 'numeric',
                                      minute: 'numeric',
                                      hour12: true,
                                    })}
                                  </p>
                                </div>
                                <div className="mx-0 sm:mx-4 flex-grow max-w-xs">
                                  <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                      <div className="h-px w-full bg-gray300"></div>
                                    </div>
                                    <div className="relative flex justify-center text-xs">
                                      <span className="px-2 bg-white text-gray500">
                                        {duration}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex justify-between mt-1">
                                    <svg
                                      className="h-4 w-4 text-gray400"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
                                      />
                                    </svg>
                                    <svg
                                      className="h-5 w-5 text-gray600 transform rotate-90"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                      />
                                    </svg>
                                    <svg
                                      className="h-4 w-4 text-gray400"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
                                      />
                                    </svg>
                                  </div>
                                  <p className="text-xs text-center text-gray500 mt-1">
                                    {trip.type === 'direct'
                                      ? 'Nonstop'
                                      : `${trip.legs.length - 1} stop${
                                          trip.legs.length > 2 ? 's' : ''
                                        }`}
                                  </p>
                                </div>
                                <div className="text-center">
                                  <p className="text-lg sm:text-xl font-bold text-gray800">
                                    {trip.legs[trip.legs.length - 1].Destination}
                                  </p>
                                  <p className="text-xs sm:text-sm text-gray500">
                                    {new Date(
                                      trip.legs[trip.legs.length - 1].ArrivalTime,
                                    ).toLocaleString('en-US', {
                                      hour: 'numeric',
                                      minute: 'numeric',
                                      hour12: true,
                                    })}
                                  </p>
                                </div>
                              </div>
                              <div className="mt-3">
                                <p className="text-xs sm:text-sm text-gray600">
                                  <span className="font-medium">
                                    {formatDate(trip.legs[0].DepartureTime)}
                                  </span>
                                </p>
                                {trip.legs.length > 1 && (
                                  <div className="mt-2 flex items-center">
                                    <svg
                                      className="h-4 w-4 text-yellow-500 mr-1"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                    <span className="text-xs text-gray600">
                                      {trip.legs.length > 1
                                        ? `Stops in ${trip.legs
                                            .slice(0, -1)
                                            .map((leg) => leg.Destination)
                                            .join(', ')}`
                                        : 'Direct flight'}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="mt-4 sm:mt-0 sm:ml-6 flex flex-col items-center sm:items-end">
                              <div className="text-right">
                                {price ? (
                                  <p className="text-xl sm:text-2xl font-bold text-gray800">
                                    {price}
                                  </p>
                                ) : pricingError ? (
                                  <p className="text-xs sm:text-sm text-red500">
                                    Price unavailable
                                  </p>
                                ) : (
                                  <div className="flex items-center">
                                    <svg
                                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray700"
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                    >
                                      <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                      ></circle>
                                      <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                      ></path>
                                    </svg>
                                    <span className="text-xs sm:text-sm text-gray600">
                                      Loading price...
                                    </span>
                                  </div>
                                )}
                                <p className="text-xs sm:text-sm text-gray500">
                                  per passenger
                                </p>
                              </div>
                              <button className="mt-4 bg-blue600 text-white px-4 sm:px-6 py-2 rounded-xl font-medium hover:bg-blue700 transition duration-300 transform hover:scale-105 text-sm sm:text-base">
                                Select Flight
                              </button>
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <div className="bg-gray50 border-t border-gray200 p-4 sm:p-6 transition-all duration-300">
                            <h3 className="text-lg font-semibold text-gray800 mb-4">
                              Flight Details
                            </h3>
                            {trip.legs.map((leg, legIndex) => (
                              <div key={leg.Key} className="mb-6 last:mb-0">
                                <div className="flex items-center mb-3">
                                  <div className="h-8 w-8 rounded-full bg-gray200 flex items-center justify-center mr-3">
                                    <span className="font-semibold text-gray700">
                                      {legIndex + 1}
                                    </span>
                                  </div>
                                  <div>
                                    <p className="font-medium text-gray800 text-sm sm:text-base">
                                      {leg.Origin} → {leg.Destination}
                                    </p>
                                    <p className="text-xs sm:text-sm text-gray600">
                                      {leg.Carrier} {leg.FlightNumber}
                                    </p>
                                  </div>
                                </div>
                                <div className="ml-11 pl-4 border-l-2 border-gray300">
                                  <div className="flex flex-col sm:flex-row mb-4">
                                    <div className="mr-0 sm:mr-12 mb-4 sm:mb-0">
                                      <p className="text-xs font-semibold text-gray700">
                                        Departure
                                      </p>
                                      <p className="text-base sm:text-lg font-bold text-gray800">
                                        {new Date(
                                          leg.DepartureTime,
                                        ).toLocaleString('en-US', {
                                          hour: 'numeric',
                                          minute: 'numeric',
                                          hour12: true,
                                        })}
                                      </p>
                                      <p className="text-xs sm:text-sm text-gray600">
                                        {formatDate(leg.DepartureTime)}
                                      </p>
                                      <p className="text-xs sm:text-sm text-gray600 mt-1">
                                        {leg.Origin}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-semibold text-gray700">
                                        Arrival
                                      </p>
                                      <p className="text-base sm:text-lg font-bold text-gray800">
                                        {new Date(
                                          leg.ArrivalTime,
                                        ).toLocaleString('en-US', {
                                          hour: 'numeric',
                                          minute: 'numeric',
                                          hour12: true,
                                        })}
                                      </p>
                                      <p className="text-xs sm:text-sm text-gray600">
                                        {formatDate(leg.ArrivalTime)}
                                      </p>
                                      <p className="text-xs sm:text-sm text-gray600 mt-1">
                                        {leg.Destination}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="bg-white rounded-lg border border-gray200 p-3 mb-4">
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                      <div>
                                        <p className="text-xs text-gray500">
                                          Duration
                                        </p>
                                        <p className="text-sm font-medium text-gray800">
                                          {calculateDuration(
                                            leg.DepartureTime,
                                            leg.ArrivalTime,
                                          )}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-gray500">
                                          Aircraft
                                        </p>
                                        <p className="text-sm font-medium text-gray800">
                                          {leg.Equipment || 'N/A'}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-gray500">
                                          Distance
                                        </p>
                                        <p className="text-sm font-medium text-gray800">
                                          {leg.Distance || 'N/A'}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-gray500">
                                          Class
                                        </p>
                                        <p className="text-sm font-medium text-gray800">
                                          Economy
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                            {price && (
                              <div className="mt-6 border-t border-gray200 pt-6">
                                <h3 className="text-lg font-semibold text-gray800 mb-4">
                                  Pricing Details
                                </h3>
                                <div className="bg-white rounded-lg border border-gray200 p-4">
                                  <div className="space-y-3">
                                    <div className="flex justify-between">
                                      <p className="text-gray600 text-sm">
                                        Base fare
                                      </p>
                                      <p className="font-medium text-gray800 text-sm">
                                        {(parseFloat(price) * 0.85).toFixed(2)}
                                      </p>
                                    </div>
                                    <div className="flex justify-between">
                                      <p className="text-gray600 text-sm">
                                        Taxes & fees
                                      </p>
                                      <p className="font-medium text-gray800 text-sm">
                                        {(parseFloat(price) * 0.15).toFixed(2)}
                                      </p>
                                    </div>
                                    <div className="border-t border-gray200 mt-3 pt-3 flex justify-between">
                                      <p className="font-semibold text-gray800">
                                        Total price
                                      </p>
                                      <p className="font-bold text-lg text-gray800">
                                        {price}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                <div className="mt-6 flex justify-end">
                                  <button className="bg-blue500 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg font-semibold hover:bg-blue600 transition duration-300 focus:ring-2 focus:ring-blue500 focus:outline-none text-sm sm:text-base">
                                    Book this flight
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div
                    className="mt-8 flex justify-center items-center space-x-2 gap-4"
                    data-aos="fade-up"
                  >
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-2 py-2 bg-gray200 text-gray600 rounded-full hover:bg-gray300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15 19l-7-7 7-7"
                        />
                      </svg>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`px-4 py-2 rounded-full ${
                            currentPage === page
                              ? 'bg-blue500 text-white'
                              : 'bg-gray200 text-gray600 hover:bg-gray300'
                          }`}
                        >
                          {page}
                        </button>
                      ),
                    )}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-2 py-2 bg-gray200 text-gray600 rounded-full hover:bg-gray300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Flights;


// import { useState } from 'react';
// import axios from 'axios';

// function Flights() {
//   const [tripType, setTripType] = useState('one-way');
//   const [flightType, setFlightType] = useState('all');
//   const [searchParams, setSearchParams] = useState({
//     origin: '',
//     destination: '',
//     departureDate: '',
//     returnDate: '',
//     adults: 1,
//     children: 0,
//     infants: 0,
//     directOnly: false,
//     connecting: true,
//     multiCity: [],
//   });
//   const [flights, setFlights] = useState([]);
//   const [pricingData, setPricingData] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null); // Added error state
//   const [activeTab, setActiveTab] = useState('cheapest');
//   const [selectedFlight, setSelectedFlight] = useState(null);
//   const [timeFilter, setTimeFilter] = useState([]);
//   const [airlineFilter, setAirlineFilter] = useState([]);

//   // Handle input changes for search form
//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setSearchParams({
//       ...searchParams,
//       [name]: type === 'checkbox' ? checked : value,
//     });
//   };

//   // Handle trip type change
//   const handleTripTypeChange = (type) => {
//     setTripType(type);
//     if (type === 'one-way') {
//       setSearchParams({ ...searchParams, returnDate: '', multiCity: [] });
//     } else if (type === 'multi-city') {
//       setSearchParams({
//         ...searchParams,
//         returnDate: '',
//         multiCity: [{ origin: '', destination: '', departureDate: '' }],
//       });
//     }
//   };

//   // Add a new city for multi-city search
//   const addMultiCity = () => {
//     setSearchParams({
//       ...searchParams,
//       multiCity: [
//         ...searchParams.multiCity,
//         { origin: '', destination: '', departureDate: '' },
//       ],
//     });
//   };

//   // Handle multi-city input changes
//   const handleMultiCityChange = (index, field, value) => {
//     const updatedMultiCity = [...searchParams.multiCity];
//     updatedMultiCity[index][field] = value;
//     setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
//   };

//   // Handle flight search
//   const handleSearch = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);
//     setFlights([]);
//     setPricingData({});
//     setSelectedFlight(null);

//     try {
//       console.log('Search params:', searchParams);

//       const payload = {
//         ...searchParams,
//         tripType,
//         ...(tripType === 'multi-city' && { multiCity: searchParams.multiCity }),
//       };

//       const searchResponse = await axios.post('http://localhost:1125/api/search-flights', payload);
//       console.log('Flight search response:', searchResponse.data);

//       const tripData = searchResponse.data.trip || [];
//       const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`;

//       const pricingPromises = tripData.map(async (trip) => {
//         const pricingPayload = {
//           flights: trip.legs.map((leg) => ({
//             Key: leg.Key,
//             Group: leg.Group || '0',
//             Carrier: leg.Carrier,
//             FlightNumber: leg.FlightNumber,
//             Origin: leg.Origin,
//             Destination: leg.Destination,
//             DepartureTime: leg.DepartureTime,
//             ArrivalTime: leg.ArrivalTime,
//             FlightTime: leg.FlightTime || '0',
//             Distance: leg.Distance || '0',
//             ETicketability: leg.ETicketability || 'Yes',
//             Equipment: leg.Equipment || 'UNK',
//             ChangeOfPlane: leg.ChangeOfPlane || 'false',
//             ParticipantLevel: leg.ParticipantLevel || 'Secure Sell',
//             LinkAvailability: leg.LinkAvailability || 'true',
//             PolledAvailabilityOption:
//               leg.PolledAvailabilityOption || 'Polled avail used',
//             OptionalServicesIndicator: leg.OptionalServicesIndicator || 'false',
//             AvailabilitySource: leg.AvailabilitySource || 'S',
//             AvailabilityDisplayType:
//               leg.AvailabilityDisplayType || 'Fare Shop/Optimal Shop',
//           })),
//           adults: parseInt(searchParams.adults),
//           children: parseInt(searchParams.children),
//           infants: parseInt(searchParams.infants),
//           traceId,
//         };

//         try {
//           const pricingResponse = await axios.post('http://localhost:1125/api/price-flight', pricingPayload,
//           );
//           return {
//             tripKey: trip.legs[0].Key,
//             pricing: pricingResponse.data.pricing,
//           };
//         } catch (err) {
//           console.error(`Pricing error for trip ${trip.legs[0].Key}:, err`);
//           return {
//             tripKey: trip.legs[0].Key,
//             pricing: null,
//             error: err.response?.data?.error || 'Failed to fetch price',
//           };
//         }
//       });

//       const pricingResults = await Promise.all(pricingPromises);
//       const pricingMap = pricingResults.reduce((acc, result) => {
//         acc[result.tripKey] = result;
//         return acc;
//       }, {});

//       setFlights(tripData);
//       setPricingData(pricingMap);
//     } catch (err) {
//       console.error('Search error:', err);
//       setError(err.response?.data?.error || 'Failed to fetch flights');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Format date for display
//   const formatDate = (dateString) => {
//     if (!dateString) return '';
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//       weekday: 'short',
//       day: 'numeric',
//       month: 'short',
//       year: 'numeric',
//     });
//   };

//   // Calculate flight duration
//   const calculateDuration = (departure, arrival) => {
//     const start = new Date(departure);
//     const end = new Date(arrival);
//     const durationMs = end - start;
//     const hours = Math.floor(durationMs / (1000 * 60 * 60));
//     const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
//     return `${hours}h ${minutes}m`;
//   };

//   // Get unique airlines from flights
//   const getUniqueAirlines = () => {
//     const airlines = new Set(flights.map((trip) => trip.legs[0].Carrier));
//     return Array.from(airlines);
//   };

//   // Check if flight is in selected time range
//   const isFlightInTimeRange = (departureTime, ranges) => {
//     if (ranges.length === 0) return true;
//     const hour = new Date(departureTime).getHours();
//     return ranges.some((range) => {
//       if (range === 'midnight-6am') return hour >= 0 && hour < 6;
//       if (range === '6am-noon') return hour >= 6 && hour < 12;
//       if (range === 'noon-6pm') return hour >= 12 && hour < 18;
//       if (range === '6pm-midnight') return hour >= 18 && hour < 24;
//       return false;
//     });
//   };

//   // Sort and filter flights
//   const sortedFlights = [...flights]
//     .filter((trip) => {
//       if (flightType === 'direct') return trip.type === 'direct';
//       if (flightType === 'stops') return trip.type === 'connecting';
//       return true;
//     })
//     .filter((trip) => {
//       if (airlineFilter.length > 0) {
//         return airlineFilter.includes(trip.legs[0].Carrier);
//       }
//       return true;
//     })
//     .filter((trip) => {
//       return isFlightInTimeRange(trip.legs[0].DepartureTime, timeFilter);
//     })
//     .sort((a, b) => {
//       if (activeTab === 'cheapest') {
//         const priceA =
//           pricingData[a.legs[0].Key]?.pricing?.[0]?.TotalPrice ||
//           Number.MAX_SAFE_INTEGER;
//         const priceB =
//           pricingData[b.legs[0].Key]?.pricing?.[0]?.TotalPrice ||
//           Number.MAX_SAFE_INTEGER;
//         return parseFloat(priceA) - parseFloat(priceB);
//       } else if (activeTab === 'fastest') {
//         const durationA = calculateDuration(
//           a.legs[0].DepartureTime,
//           a.legs[a.legs.length - 1].ArrivalTime,
//         );
//         const durationB = calculateDuration(
//           b.legs[0].DepartureTime,
//           b.legs[b.legs.length - 1].ArrivalTime,
//         );
//         return durationA.localeCompare(durationB);
//       }
//       return 0;
//     });

//   // Placeholder for airline logos
//   const getAirlineLogo = (carrier) => {
//     return '/api/placeholder/100/50';
//   };

//   // Handle flight selection
//   const handleSelectFlight = (tripKey) => {
//     setSelectedFlight(tripKey === selectedFlight ? null : tripKey);
//   };

//   // Handle time filter change
//   const handleTimeFilterChange = (range) => {
//     setTimeFilter((prev) =>
//       prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range],
//     );
//   };

//   // Handle airline filter change
//   const handleAirlineFilterChange = (airline) => {
//     setAirlineFilter((prev) =>
//       prev.includes(airline)
//         ? prev.filter((a) => a !== airline)
//         : [...prev, airline],
//     );
//   };

//   // Skeleton Loading Component
//   const SkeletonFlightCard = () => (
//     <div className="bg-white rounded-xl shadow-md p-6 animate-pulse">
//       <div className="flex flex-col lg:flex-row items-start lg:items-center">
//         <div className="mb-4 lg:mb-0 lg:mr-6 flex-shrink-0">
//           <div className="h-12 w-24 bg-gray200 rounded"></div>
//           <div className="h-4 w-16 bg-gray200 rounded mt-2 mx-auto"></div>
//         </div>
//         <div className="flex-grow lg:border-r border-gray200 lg:pr-6">
//           <div className="flex items-center">
//             <div className="text-center">
//               <div className="h-6 w-16 bg-gray200 rounded mb-2"></div>
//               <div className="h-4 w-20 bg-gray200 rounded"></div>
//             </div>
//             <div className="mx-4 flex-grow max-w-xs">
//               <div className="h-4 w-full bg-gray200 rounded"></div>
//               <div className="flex justify-between mt-2">
//                 <div className="h-4 w-4 bg-gray200 rounded-full"></div>
//                 <div className="h-5 w-5 bg-gray200 rounded"></div>
//                 <div className="h-4 w-4 bg-gray200 rounded-full"></div>
//               </div>
//               <div className="h-3 w-16 bg-gray200 rounded mt-2 mx-auto"></div>
//             </div>
//             <div className="text-center">
//               <div className="h-6 w-16 bg-gray200 rounded mb-2"></div>
//               <div className="h-4 w-20 bg-gray200 rounded"></div>
//             </div>
//           </div>
//           <div className="mt-3">
//             <div className="h-4 w-32 bg-gray200 rounded"></div>
//           </div>
//         </div>
//         <div className="mt-4 lg:mt-0 lg:ml-6 flex flex-col items-center lg:items-end">
//           <div className="h-6 w-20 bg-gray200 rounded mb-2"></div>
//           <div className="h-4 w-24 bg-gray200 rounded mb-4"></div>
//           <div className="h-10 w-32 bg-gray200 rounded-lg"></div>
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <section className="flights min-h-screen bg-gray100 font-sans">
//       {/* Hero Section */}
//       <div
//         className="relative h-[800px] bg-cover bg-center"
//         // style={{
//         //   backgroundImage: url('https://images.unsplash.com/photo-1508739773434-c26b3d09e071?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'),
//         // }}
//       >
//         <div className="absolute inset-0 backdrop-blur-sm bg-black bg-opacity-40"></div>
//         <div className="relative text-center text-white px-6 pt-24">
//           <h1 className="text-5xl md:text-7xl font-extrabold mb-4 tracking-tight drop-shadow-lg">
//             Discover Your Next Adventure
//           </h1>
//           <p className="text-lg md:text-lg font-light max-w-2xl mx-auto drop-shadow-md">
//             Book flights effortlessly and embark on unforgettable journeys with
//             us.
//           </p>
//         </div>
//         <div
//           className="relative z-10 bg-white p-8 rounded-2xl shadow-2xl max-w-6xl w-full mx-auto mt-12 transform transition 
//         hover:shadow-3xl duration-300"
//         >
//           <h2 className="text-2xl font-bold text-gray800 mb-4 text-center">
//             Plan Your Perfect Trip
//           </h2>
//           <form onSubmit={handleSearch} className="space-y-6">
//             <div className="flex border-b border-gray200 mb-6">
//               {['one-way', 'round-trip', 'multi-city'].map((type) => (
//                 <button
//                   key={type}
//                   onClick={() => handleTripTypeChange(type)}
//                   className={`flex-1 py-3 px-4 text-center font-semibold transition-all duration-300 ${
//                     tripType === type
//                       ? 'border-b-2 border-blue600 text-blue600'
//                       : 'text-gray500 hover:text-blue600'
//                   }`}
//                 >
//                   {type
//                     .split('-')
//                     .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//                     .join(' ')}
//                 </button>
//               ))}
//             </div>

//             {tripType === 'multi-city' ? (
//               <div className="space-y-4">
//                 {searchParams.multiCity.map((city, index) => (
//                   <div
//                     key={index}
//                     className="grid grid-cols-1 md:grid-cols-3 gap-6"
//                   >
//                     <div className="relative">
//                       <label className="block text-gray700 font-semibold mb-2">
//                         From
//                       </label>
//                       <div className="relative">
//                         <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                           <svg
//                             className="h-5 w-5 text-gray400"
//                             fill="none"
//                             stroke="currentColor"
//                             viewBox="0 0 24 24"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth="2"
//                               d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                             />
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth="2"
//                               d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                             />
//                           </svg>
//                         </span>
//                         <input
//                           type="text"
//                           value={city.origin}
//                           onChange={(e) =>
//                             handleMultiCityChange(
//                               index,
//                               'origin',
//                               e.target.value,
//                             )
//                           }
//                           placeholder="Airport code (e.g., DEL)"
//                           className="w-full pl-10 pr-3 py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 
//                           focus:ring-blue500 transition bg-gray50"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <div className="relative">
//                       <label className="block text-gray700 font-semibold mb-2">
//                         To
//                       </label>
//                       <div className="relative">
//                         <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                           <svg
//                             className="h-5 w-5 text-gray400"
//                             fill="none"
//                             stroke="currentColor"
//                             viewBox="0 0 24 24"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth="2"
//                               d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                             />
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth="2"
//                               d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                             />
//                           </svg>
//                         </span>
//                         <input
//                           type="text"
//                           value={city.destination}
//                           onChange={(e) =>
//                             handleMultiCityChange(
//                               index,
//                               'destination',
//                               e.target.value,
//                             )
//                           }
//                           placeholder="Airport code (e.g., DXB)"
//                           className="w-full pl-10 pr-3 py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 
//                           focus:ring-blue500 transition bg-gray50"
//                           required
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-gray700 font-semibold mb-2">
//                         Departure Date
//                       </label>
//                       <div className="relative">
//                         <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                           <svg
//                             className="h-5 w-5 text-gray400"
//                             fill="none"
//                             stroke="currentColor"
//                             viewBox="0 0 24 24"
//                           >
//                             <path
//                               strokeLinecap="round"
//                               strokeLinejoin="round"
//                               strokeWidth="2"
//                               d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                             />
//                           </svg>
//                         </span>
//                         <input
//                           type="date"
//                           value={city.departureDate}
//                           onChange={(e) =>
//                             handleMultiCityChange(
//                               index,
//                               'departureDate',
//                               e.target.value,
//                             )
//                           }
//                           className="w-full pl-10 pr-3 py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 
//                           focus:ring-blue500 transition bg-gray50"
//                           required
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//                 <button
//                   type="button"
//                   onClick={addMultiCity}
//                   className="text-blue600 font-semibold hover:text-blue800 transition flex items-center"
//                 >
//                   <svg
//                     className="h-5 w-5 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M12 4v16m8-8H4"
//                     />
//                   </svg>
//                   Add another city
//                 </button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//                 <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div className="relative">
//                     <label className="block text-gray700 font-semibold mb-2">
//                       From
//                     </label>
//                     <div className="relative">
//                       <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                         <svg
//                           className="h-5 w-5 text-gray400"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                           />
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                           />
//                         </svg>
//                       </span>
//                       <input
//                         type="text"
//                         name="origin"
//                         value={searchParams.origin}
//                         onChange={handleInputChange}
//                         placeholder="Airport code (e.g., DEL)"
//                         className="w-full pl-10 pr-3 py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50"
//                         required
//                       />
//                     </div>
//                   </div>
//                   <div className="relative">
//                     <label className="block text-gray700 font-semibold mb-2">
//                       To
//                     </label>
//                     <div className="relative">
//                       <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                         <svg
//                           className="h-5 w-5 text-gray400"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                           />
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                           />
//                         </svg>
//                       </span>
//                       <input
//                         type="text"
//                         name="destination"
//                         value={searchParams.destination}
//                         onChange={handleInputChange}
//                         placeholder="Airport code (e.g., DXB)"
//                         className="w-full pl-10 pr-3 py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50"
//                         required
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label className="block text-gray700 font-semibold mb-2">
//                       Departure Date
//                     </label>
//                     <div className="relative">
//                       <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                         <svg
//                           className="h-5 w-5 text-gray400"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                           />
//                         </svg>
//                       </span>
//                       <input
//                         type="date"
//                         name="departureDate"
//                         value={searchParams.departureDate}
//                         onChange={handleInputChange}
//                         className="w-full pl-10 pr-3 py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50"
//                         required
//                       />
//                     </div>
//                   </div>
//                   <div>
//                     <label className="block text-gray700 font-semibold mb-2">
//                       {tripType === 'one-way'
//                         ? 'Return Date (Optional)'
//                         : 'Return Date'}
//                     </label>
//                     <div className="relative">
//                       <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                         <svg
//                           className="h-5 w-5 text-gray400"
//                           fill="none"
//                           stroke="currentColor"
//                           viewBox="0 0 24 24"
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             strokeWidth="2"
//                             d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//                           />
//                         </svg>
//                       </span>
//                       <input
//                         type="date"
//                         name="returnDate"
//                         value={searchParams.returnDate}
//                         onChange={handleInputChange}
//                         className="w-full pl-10 pr-3 py-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50"
//                         disabled={tripType === 'one-way'}
//                         required={tripType === 'round-trip'}
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 <div className="col-span-1 md:col-span-2 lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
//                   <div>
//                     <label className="block text-gray700 font-semibold mb-2">
//                       Adults
//                     </label>
//                     <input
//                       type="number"
//                       name="adults"
//                       value={searchParams.adults}
//                       onChange={handleInputChange}
//                       min="1"
//                       className="w-full p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50"
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-gray700 font-semibold mb-2">
//                       Children
//                     </label>
//                     <input
//                       type="number"
//                       name="children"
//                       value={searchParams.children}
//                       onChange={handleInputChange}
//                       min="0"
//                       className="w-full p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-gray700 font-semibold mb-2">
//                       Infants
//                     </label>
//                     <input
//                       type="number"
//                       name="infants"
//                       value={searchParams.infants}
//                       onChange={handleInputChange}
//                       min="0"
//                       className="w-full p-3 border border-gray300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue500 transition bg-gray50"
//                     />
//                   </div>
//                 </div>

//                 <div className="col-span-1 lg:col-span-1 flex items-end">
//                   <button
//                     type="submit"
//                     className="w-full bg-blue600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue700 focus:ring-2 focus:ring-blue500 transition transform hover:scale-105 duration-300 flex items-center justify-center"
//                     disabled={loading}
//                   >
//                     {loading ? (
//                       <svg
//                         className="animate-spin h-5 w-5 mr-2"
//                         xmlns="http://www.w3.org/2000/svg"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                       >
//                         <circle
//                           className="opacity-25"
//                           cx="12"
//                           cy="12"
//                           r="10"
//                           stroke="currentColor"
//                           strokeWidth="4"
//                         ></circle>
//                         <path
//                           className="opacity-75"
//                           fill="currentColor"
//                           d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                         ></path>
//                       </svg>
//                     ) : (
//                       <svg
//                         className="h-5 w-5 mr-2"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth="2"
//                           d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                         />
//                       </svg>
//                     )}
//                     {loading ? 'Searching...' : 'Search Flights'}
//                   </button>
//                 </div>
//               </div>
//             )}
//           </form>
//         </div>
//       </div>

//       {/* Flight Results */}
//       <div className="container mx-auto px-4 py-8">
//         {error && (
//           <div className="bg-red50 text-red700 p-4 rounded-lg mb-8 max-w-6xl mx-auto border border-red200 flex items-center">
//             <svg
//               className="h-5 w-5 mr-2"
//               fill="none"
//               stroke="currentColor"
//               viewBox="0 0 24 24"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth="2"
//                 d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//               />
//             </svg>
//             {error}
//           </div>
//         )}

//         {loading && (
//           <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">
//             <div className="lg:w-1/4 bg-white rounded-xl shadow-md p-6 sticky top-6 animate-pulse">
//               <div className="h-6 w-32 bg-gray200 rounded mb-4"></div>
//               <div className="space-y-4">
//                 <div className="h-4 w-24 bg-gray200 rounded"></div>
//                 <div className="h-10 w-full bg-gray200 rounded"></div>
//                 <div className="h-10 w-full bg-gray200 rounded"></div>
//                 <div className="h-4 w-24 bg-gray200 rounded"></div>
//                 <div className="h-10 w-full bg-gray200 rounded"></div>
//                 <div className="h-4 w-24 bg-gray200 rounded"></div>
//                 <div className="h-4 w-20 bg-gray200 rounded"></div>
//                 <div className="h-4 w-20 bg-gray200 rounded"></div>
//               </div>
//             </div>
//             <div className="lg:w-3/4">
//               <div className="h-6 w-32 bg-gray200 rounded mb-6"></div>
//               <div className="space-y-6">
//                 {Array(3)
//                   .fill()
//                   .map((_, index) => (
//                     <SkeletonFlightCard key={index} />
//                   ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {flights.length === 0 && !loading && !error && (
//           <div className="text-center py-12">
//             <p className="text-gray600 text-lg">
//               Ready to soar? Search for flights above!
//             </p>
//           </div>
//         )}

//         {flights.length > 0 && (
//           <div className="max-w-full mx-auto flex flex-col lg:flex-row gap-6">
//             {/* Filter Sidebar */}
//             <div className="lg:w-1/4 bg-white rounded-xl shadow-lg p-6 sticky top-6 border border-gray100">
//               <h3 className="text-xl font-semibold text-gray800 mb-6 flex items-center">
//                 <svg
//                   className="h-6 w-6 text-blue600 mr-2"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth="2"
//                     d="M3 4a1 1 0 011-1h16a1 1 0 011 1m-17 4h18m-18 4h18m-18 4h18m-3 4H6"
//                   />
//                 </svg>
//                 Refine Your Search
//               </h3>

//               {/* Sort By */}
//               <div className="mb-8">
//                 <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
//                   <svg
//                     className="h-5 w-5 text-gray500 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
//                     />
//                   </svg>
//                   Sort By
//                 </h4>
//                 <div className="space-y-2">
//                   {['cheapest', 'fastest'].map((sort) => (
//                     <button
//                       key={sort}
//                       onClick={() => setActiveTab(sort)}
//                       className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-300 flex items-center ${
//                         activeTab === sort
//                           ? 'bg-blue50 text-blue600 shadow-sm'
//                           : 'text-gray600 hover:bg-gray50'
//                       }`}
//                     >
//                       <svg
//                         className="h-5 w-5 mr-2"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth="2"
//                           d={
//                             sort === 'cheapest'
//                               ? 'M12 8c-1.657 0-3 1.343-3 3v2c0 1.657 1.343 3 3 3s3-1.343 3-3v-2c0-1.657-1.343-3-3-3zm0 0V6m0 10v2'
//                               : 'M12 4v16m8-8H4'
//                           }
//                         />
//                       </svg>
//                       {sort.charAt(0).toUpperCase() + sort.slice(1)}
//                     </button>
//                   ))}
//                 </div>
//               </div>

//               {/* Flight Type */}
//               <div className="mb-8">
//                 <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
//                   <svg
//                     className="h-5 w-5 text-gray500 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
//                     />
//                   </svg>
//                   Flight Type
//                 </h4>
//                 <div className="space-y-2">
//                   {[
//                     { label: 'All Flights', value: 'all' },
//                     { label: 'Direct Flights', value: 'direct' },
//                     { label: 'Flights with Stops', value: 'stops' },
//                   ].map((type) => (
//                     <label
//                       key={type.value}
//                       className={`flex items-center px-4 py-3 rounded-lg transition-all duration-300 cursor-pointer ${
//                         flightType === type.value
//                           ? 'bg-blue50 text-blue600'
//                           : 'text-gray600 hover:bg-gray50'
//                       }`}
//                     >
//                       <input
//                         type="radio"
//                         name="flightType"
//                         value={type.value}
//                         checked={flightType === type.value}
//                         onChange={(e) => setFlightType(e.target.value)}
//                         className="h-4 w-4 text-blue600 focus:ring-blue500 mr-2"
//                       />
//                       <span className="text-sm font-medium">{type.label}</span>
//                     </label>
//                   ))}
//                 </div>
//               </div>

//               {/* Departure Time */}
//               <div className="mb-8">
//                 <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
//                   <svg
//                     className="h-5 w-5 text-gray500 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                     />
//                   </svg>
//                   Departure Time
//                 </h4>
//                 <div className="space-y-2">
//                   {[
//                     { label: '12 AM - 6 AM', value: 'midnight-6am' },
//                     { label: '6 AM - 12 PM', value: '6am-noon' },
//                     { label: '12 PM - 6 PM', value: 'noon-6pm' },
//                     { label: '6 PM - 12 AM', value: '6pm-midnight' },
//                   ].map((time) => (
//                     <label
//                       key={time.value}
//                       className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray50 transition-all duration-300"
//                     >
//                       <input
//                         type="checkbox"
//                         checked={timeFilter.includes(time.value)}
//                         onChange={() => handleTimeFilterChange(time.value)}
//                         className="h-4 w-4 text-blue600 rounded focus:ring-blue500"
//                       />
//                       <svg
//                         className="h-5 w-5 text-gray500"
//                         fill="none"
//                         stroke="currentColor"
//                         viewBox="0 0 24 24"
//                       >
//                         <path
//                           strokeLinecap="round"
//                           strokeLinejoin="round"
//                           strokeWidth="2"
//                           d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
//                         />
//                       </svg>
//                       <span className="text-sm text-gray600">{time.label}</span>
//                     </label>
//                   ))}
//                 </div>
//               </div>

//               {/* Airlines */}
//               <div>
//                 <h4 className="text-sm font-medium text-gray700 mb-3 flex items-center">
//                   <svg
//                     className="h-5 w-5 text-gray500 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
//                     />
//                   </svg>
//                   Airlines
//                 </h4>
//                 <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
//                   {getUniqueAirlines().map((airline) => (
//                     <label
//                       key={airline}
//                       className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray50 transition-all duration-300"
//                     >
//                       <input
//                         type="checkbox"
//                         checked={airlineFilter.includes(airline)}
//                         onChange={() => handleAirlineFilterChange(airline)}
//                         className="h-4 w-4 text-blue600 rounded focus:ring-blue500"
//                       />
//                       <img
//                         src={getAirlineLogo(airline)}
//                         alt={airline}
//                         className="h-5 w-10 object-contain"
//                       />
//                       <span className="text-sm text-gray600">{airline}</span>
//                     </label>
//                   ))}
//                 </div>
//               </div>
//             </div>

//             {/* Flight Results */}
//             <div className="lg:w-3/4">
//               <h2 className="text-2xl font-bold text-gray800 mb-6">
//                 {sortedFlights.length}{' '}
//                 {sortedFlights.length === 1 ? 'Flight' : 'Flights'} Found
//               </h2>
//               <div className="space-y-6">
//                 {sortedFlights.map((trip, index) => {
//                   const tripKey = trip.legs[0].Key;
//                   const pricingInfo = pricingData[tripKey];
//                   const price = pricingInfo?.pricing?.[0]?.TotalPrice || null;
//                   const pricingError = pricingInfo?.error || null;
//                   const duration = calculateDuration(
//                     trip.legs[0].DepartureTime,
//                     trip.legs[trip.legs.length - 1].ArrivalTime,
//                   );
//                   const isSelected = selectedFlight === tripKey;

//                   return (
//                     <div
//                       key={tripKey + index}
//                       className={`bg-white rounded-xl shadow-md overflow-hidden transform transition-all duration-300 ${
//                         isSelected
//                           ? 'ring-2 ring-blue600 shadow-lg'
//                           : 'hover:shadow-lg hover:-translate-y-1'
//                       }`}
//                       onClick={() => handleSelectFlight(tripKey)}
//                     >
//                       <div className="p-6">
//                         <div className="flex flex-col lg:flex-row items-start lg:items-center">
//                           <div className="mb-4 lg:mb-0 lg:mr-6 flex-shrink-0">
//                             <img
//                               src={getAirlineLogo(trip.legs[0].Carrier)}
//                               alt={trip.legs[0].Carrier}
//                               className="h-12 w-auto object-contain"
//                             />
//                             <p className="text-sm text-gray600 mt-1 text-center">
//                               {trip.legs[0].Carrier}
//                             </p>
//                           </div>
//                           <div className="flex-grow lg:border-r border-gray200 lg:pr-6">
//                             <div className="flex items-center">
//                               <div className="text-center">
//                                 <p className="text-xl font-bold text-gray800">
//                                   {trip.legs[0].Origin}
//                                 </p>
//                                 <p className="text-sm text-gray500">
//                                   {new Date(
//                                     trip.legs[0].DepartureTime,
//                                   ).toLocaleString('en-US', {
//                                     hour: 'numeric',
//                                     minute: 'numeric',
//                                     hour12: true,
//                                   })}
//                                 </p>
//                               </div>
//                               <div className="mx-4 flex-grow max-w-xs">
//                                 <div className="relative">
//                                   <div className="absolute inset-0 flex items-center">
//                                     <div className="h-px w-full bg-gray300"></div>
//                                   </div>
//                                   <div className="relative flex justify-center text-xs">
//                                     <span className="px-2 bg-white text-gray500">
//                                       {duration}
//                                     </span>
//                                   </div>
//                                 </div>
//                                 <div className="flex justify-between mt-1">
//                                   <svg
//                                     className="h-4 w-4 text-gray400"
//                                     fill="none"
//                                     stroke="currentColor"
//                                     viewBox="0 0 24 24"
//                                   >
//                                     <path
//                                       strokeLinecap="round"
//                                       strokeLinejoin="round"
//                                       strokeWidth="2"
//                                       d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
//                                     />
//                                   </svg>
//                                   <svg
//                                     className="h-5 w-5 text-gray600 transform rotate-90"
//                                     fill="none"
//                                     stroke="currentColor"
//                                     viewBox="0 0 24 24"
//                                   >
//                                     <path
//                                       strokeLinecap="round"
//                                       strokeLinejoin="round"
//                                       strokeWidth="2"
//                                       d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
//                                     />
//                                   </svg>
//                                   <svg
//                                     className="h-4 w-4 text-gray400"
//                                     fill="none"
//                                     stroke="currentColor"
//                                     viewBox="0 0 24 24"
//                                   >
//                                     <path
//                                       strokeLinecap="round"
//                                       strokeLinejoin="round"
//                                       strokeWidth="2"
//                                       d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
//                                     />
//                                   </svg>
//                                 </div>
//                                 <p className="text-xs text-center text-gray500 mt-1">
//                                   {trip.type === 'direct'
//                                     ? 'Nonstop'
//                                     : `${trip.legs.length - 1} stop${
//                                         trip.legs.length > 2 ? 's' : ''
//                                       }`}
//                                 </p>
//                               </div>
//                               <div className="text-center">
//                                 <p className="text-xl font-bold text-gray800">
//                                   {trip.legs[trip.legs.length - 1].Destination}
//                                 </p>
//                                 <p className="text-sm text-gray500">
//                                   {new Date(
//                                     trip.legs[trip.legs.length - 1].ArrivalTime,
//                                   ).toLocaleString('en-US', {
//                                     hour: 'numeric',
//                                     minute: 'numeric',
//                                     hour12: true,
//                                   })}
//                                 </p>
//                               </div>
//                             </div>
//                             <div className="mt-3">
//                               <p className="text-sm text-gray600">
//                                 <span className="font-medium">
//                                   {formatDate(trip.legs[0].DepartureTime)}
//                                 </span>
//                               </p>
//                               {trip.legs.length > 1 && (
//                                 <div className="mt-2 flex items-center">
//                                   <svg
//                                     className="h-4 w-4 text-yellow-500 mr-1"
//                                     fill="currentColor"
//                                     viewBox="0 0 20 20"
//                                   >
//                                     <path
//                                       fillRule="evenodd"
//                                       d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
//                                       clipRule="evenodd"
//                                     />
//                                   </svg>
//                                   <span className="text-xs text-gray600">
//                                     {trip.legs.length > 1
//                                       ? `Stops in ${trip.legs
//                                           .slice(0, -1)
//                                           .map((leg) => leg.Destination)
//                                           .join(', ')}`
//                                       : 'Direct flight'}
//                                   </span>
//                                 </div>
//                               )}
//                             </div>
//                           </div>
//                           <div className="mt-4 lg:mt-0 lg:ml-6 flex flex-col items-center lg:items-end">
//                             <div className="text-right">
//                               {price ? (
//                                 <p className="text-2xl font-bold text-gray800">
//                                   {price}
//                                 </p>
//                               ) : pricingError ? (
//                                 <p className="text-sm text-red500">
//                                   Price unavailable
//                                 </p>
//                               ) : (
//                                 <div className="flex items-center">
//                                   <svg
//                                     className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray700"
//                                     xmlns="http://www.w3.org/2000/svg"
//                                     fill="none"
//                                     viewBox="0 0 24 24"
//                                   >
//                                     <circle
//                                       className="opacity-25"
//                                       cx="12"
//                                       cy="12"
//                                       r="10"
//                                       stroke="currentColor"
//                                       strokeWidth="4"
//                                     ></circle>
//                                     <path
//                                       className="opacity-75"
//                                       fill="currentColor"
//                                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                                     ></path>
//                                   </svg>
//                                   <span className="text-sm text-gray600">
//                                     Loading price...
//                                   </span>
//                                 </div>
//                               )}
//                               <p className="text-sm text-gray500">
//                                 per passenger
//                               </p>
//                             </div>
//                             <button className="mt-4 bg-blue600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue700 transition duration-300 transform hover:scale-105">
//                               Select Flight
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                       {isSelected && (
//                         <div className="bg-gray50 border-t border-gray200 p-6 transition-all duration-300">
//                           <h3 className="text-lg font-semibold text-gray800 mb-4">
//                             Flight Details
//                           </h3>
//                           {trip.legs.map((leg, legIndex) => (
//                             <div key={leg.Key} className="mb-6 last:mb-0">
//                               <div className="flex items-center mb-3">
//                                 <div className="h-10 w-10 rounded-full bg-gray200 flex items-center justify-center mr-3">
//                                   <span className="font-semibold text-gray700">
//                                     {legIndex + 1}
//                                   </span>
//                                 </div>
//                                 <div>
//                                   <p className="font-medium text-gray800">
//                                     {leg.Origin} → {leg.Destination}
//                                   </p>
//                                   <p className="text-sm text-gray600">
//                                     {leg.Carrier} {leg.FlightNumber}
//                                   </p>
//                                 </div>
//                               </div>
//                               <div className="ml-13 pl-8 border-l-2 border-gray300">
//                                 <div className="flex mb-4">
//                                   <div className="mr-12">
//                                     <p className="text-sm font-semibold text-gray700">
//                                       Departure
//                                     </p>
//                                     <p className="text-lg font-bold text-gray800">
//                                       {new Date(
//                                         leg.DepartureTime,
//                                       ).toLocaleString('en-US', {
//                                         hour: 'numeric',
//                                         minute: 'numeric',
//                                         hour12: true,
//                                       })}
//                                     </p>
//                                     <p className="text-sm text-gray600">
//                                       {formatDate(leg.DepartureTime)}
//                                     </p>
//                                     <p className="text-sm text-gray600 mt-1">
//                                       {leg.Origin}
//                                     </p>
//                                   </div>
//                                   <div>
//                                     <p className="text-sm font-semibold text-gray700">
//                                       Arrival
//                                     </p>
//                                     <p className="text-lg font-bold text-gray800">
//                                       {new Date(leg.ArrivalTime).toLocaleString(
//                                         'en-US',
//                                         {
//                                           hour: 'numeric',
//                                           minute: 'numeric',
//                                           hour12: true,
//                                         },
//                                       )}
//                                     </p>
//                                     <p className="text-sm text-gray600">
//                                       {formatDate(leg.ArrivalTime)}
//                                     </p>
//                                     <p className="text-sm text-gray600 mt-1">
//                                       {leg.Destination}
//                                     </p>
//                                   </div>
//                                 </div>
//                                 <div className="bg-white rounded-lg border border-gray200 p-3 mb-4">
//                                   <div className="flex justify-between">
//                                     <div>
//                                       <p className="text-xs text-gray500">
//                                         Duration
//                                       </p>
//                                       <p className="text-sm font-medium text-gray800">
//                                         {calculateDuration(
//                                           leg.DepartureTime,
//                                           leg.ArrivalTime,
//                                         )}
//                                       </p>
//                                     </div>
//                                     <div>
//                                       <p className="text-xs text-gray500">
//                                         Aircraft
//                                       </p>
//                                       <p className="text-sm font-medium text-gray800">
//                                         {leg.Equipment || 'N/A'}
//                                       </p>
//                                     </div>
//                                     <div>
//                                       <p className="text-xs text-gray500">
//                                         Distance
//                                       </p>
//                                       <p className="text-sm font-medium text-gray800">
//                                         {leg.Distance || 'N/A'}
//                                       </p>
//                                     </div>
//                                     <div>
//                                       <p className="text-xs text-gray500">
//                                         Class
//                                       </p>
//                                       <p className="text-sm font-medium text-gray800">
//                                         Economy
//                                       </p>
//                                     </div>
//                                   </div>
//                                 </div>
//                               </div>
//                             </div>
//                           ))}
//                           {price && (
//                             <div className="mt-6 border-t border-gray200 pt-6">
//                               <h3 className="text-lg font-semibold text-gray800 mb-4">
//                                 Pricing Details
//                               </h3>
//                               <div className="bg-white rounded-lg border border-gray200 p-4">
//                                 <div className="space-y-3">
//                                   <div className="flex justify-between">
//                                     <p className="text-gray600">Base fare</p>
//                                     <p className="font-medium text-gray800">
//                                       {(parseFloat(price) * 0.85).toFixed(2)}
//                                     </p>
//                                   </div>
//                                   <div className="flex justify-between">
//                                     <p className="text-gray600">Taxes & fees</p>
//                                     <p className="font-medium text-gray800">
//                                       {(parseFloat(price) * 0.15).toFixed(2)}
//                                     </p>
//                                   </div>
//                                   <div className="border-t border-gray200 mt-3 pt-3 flex justify-between">
//                                     <p className="font-semibold text-gray800">
//                                       Total price
//                                     </p>
//                                     <p className="font-bold text-xl text-gray800">
//                                       {price}
//                                     </p>
//                                   </div>
//                                 </div>
//                               </div>
//                               <div className="mt-6 flex justify-end">
//                                 <button className="bg-blue600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue700 transition duration-300 focus:ring-2 focus:ring-blue500 focus:outline-none">
//                                   Book this flight
//                                 </button>
//                               </div>
//                             </div>
//                           )}
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </section>
//   );
// }

// export default Flights;
