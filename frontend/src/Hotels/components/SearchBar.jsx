import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMapMarkerAlt, FaSpinner, FaCalendarAlt, FaUser, FaChild, FaBed } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import cities from '../data/cities';
import toast from 'react-hot-toast';
import { API_URL } from '../../api/api';

const SearchBar = ({
  backgroundImage = 'https://images.pexels.com/photos/60217/pexels-photo-60217.jpeg',
  height = '500px',
  title = 'Find Your Perfect Stay',
  subtitle = 'Search and book hotels worldwide with ease.',
  showText = true,
}) => {
  const [searchParams, setSearchParams] = useState(() => {
    const saved = localStorage.getItem('searchParams');
    return saved
      ? JSON.parse(saved)
      : {
          locationName: '',
          checkIn: '',
          checkOut: '',
          adults: 4,
          children: 0,
          ages: [],
          rooms: 2,
          latitude: null,
          longitude: null,
        };
  });
  const [showGuestDropdown, setShowGuestDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [filteredCities, setFilteredCities] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const [checkInDate, setCheckInDate] = useState(
    searchParams.checkIn ? new Date(searchParams.checkIn) : null
  );
  const [checkOutDate, setCheckOutDate] = useState(
    searchParams.checkOut ? new Date(searchParams.checkOut) : null
  );

  useEffect(() => {
    localStorage.setItem('searchParams', JSON.stringify(searchParams));
  }, [searchParams]);

  const handleGuestChange = (type, increment) => {
    setSearchParams((prev) => {
      const newGuests = {
        ...prev,
        [type]: Math.max(type === 'rooms' ? 1 : 0, prev[type] + (increment ? 1 : -1)),
      };
      if (type === 'children') {
        const newChildren = newGuests.children;
        newGuests.ages = newChildren < prev.ages.length
          ? prev.ages.slice(0, newChildren)
          : [...prev.ages, ...(new Array(newChildren - prev.ages.length).fill(2))];
      }
      return newGuests;
    });
  };

  const handleAgeChange = (index, value) => {
    setSearchParams((prev) => ({
      ...prev,
      ages: prev.ages.map((age, i) => (i === index ? parseInt(value) || 2 : age)),
    }));
  };

  const handleCityChange = (e) => {
    const cityName = e.target.value;
    setSearchParams((prev) => ({
      ...prev,
      locationName: cityName,
      latitude: null,
      longitude: null,
    }));

    if (cityName.trim() === '') {
      setFilteredCities([]);
      setShowCityDropdown(false);
    } else {
      const filtered = cities.filter((city) =>
        city.name.toLowerCase().includes(cityName.toLowerCase())
      );
      setFilteredCities(filtered);
      setShowCityDropdown(true);
    }
  };

  const handleCitySelect = (city) => {
    setSearchParams((prev) => ({
      ...prev,
      locationName: city.name,
      latitude: city.latitude,
      longitude: city.longitude,
    }));
    setShowCityDropdown(false);
    setFilteredCities([]);
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (
      !searchParams.locationName ||
      !searchParams.checkIn ||
      !searchParams.checkOut ||
      !searchParams.latitude ||
      !searchParams.longitude
    ) {
      setError('Please select a city and fill in all required fields.');
      toast.error('Please select a city and fill in all required fields.');
      return;
    }

    setError(null);
    setIsLoading(true);
    toast.loading('Searching for hotels...');
    const newSearchTimestamp = Date.now();

    try {
      const response = await fetch(`${API_URL}/api/hotels/hotel-availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stay: { checkIn: searchParams.checkIn, checkOut: searchParams.checkOut },
          occupancies: [{
            rooms: searchParams.rooms,
            adults: searchParams.adults,
            children: searchParams.children,
            paxes: searchParams.children > 0 ? searchParams.ages.map(age => ({ type: 'CH', age })) : [],
          }],
          geolocation: {
            latitude: searchParams.latitude,
            longitude: searchParams.longitude,
            radius: 20,
            unit: 'km',
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch hotels');
      }

      const data = await response.json();
      const hotelsData = Array.isArray(data.hotels?.hotels) ? data.hotels.hotels : [];

      toast.dismiss();
      toast.success('Hotels found!');

      navigate('/agents/hotels/hotels', {
        state: {
          searchParams,
          hotels: hotelsData,
          isLoading: false,
          searchTimestamp: newSearchTimestamp,
        },
      });
    } catch (err) {
      toast.dismiss();
      toast.error(err.message || 'Error fetching hotels');
      setError(err.message || 'Error fetching hotels');
      console.error('Error fetching hotels:', err);

      navigate('/agents/hotels/hotels', {
        state: {
          searchParams,
          hotels: [],
          isLoading: false,
          searchTimestamp: newSearchTimestamp,
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckInChange = (date) => {
    setCheckInDate(date);
    if (date) {
      const formattedDate = date.toISOString().split('T')[0];
      setSearchParams((prev) => ({ ...prev, checkIn: formattedDate }));

      if (checkOutDate && checkOutDate < date) {
        setCheckOutDate(null);
        setSearchParams((prev) => ({ ...prev, checkOut: '' }));
      }
    } else {
      setSearchParams((prev) => ({ ...prev, checkIn: '' }));
    }
  };

  const handleCheckOutChange = (date) => {
    setCheckOutDate(date);
    if (date) {
      const formattedDate = date.toISOString().split('T')[0];
      setSearchParams((prev) => ({ ...prev, checkOut: formattedDate }));
    } else {
      setSearchParams((prev) => ({ ...prev, checkOut: '' }));
    }
  };

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .react-datepicker {
        font-family: 'Inter', sans-serif;
        border-radius: 0.75rem;
        border: none;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
        padding: 0.5rem;
        font-size: 1rem;
        width: auto;
      }
      .react-datepicker__header {
        background-color: white;
        border-bottom: none;
        padding: 1rem 0.5rem 0.5rem;
        text-align: center;
      }
      .react-datepicker__current-month {
        color: #1f2937;
        font-weight: 600;
        font-size: 1.1rem;
        margin-bottom: 0.75rem;
      }
      .react-datepicker__navigation {
        top: 1rem;
        padding: 0.5rem;
      }
      .react-datepicker__navigation-icon::before {
        border-color: #f97316;
        border-width: 2px 2px 0 0;
        height: 9px;
        width: 9px;
      }
      .react-datepicker__navigation:hover *::before {
        border-color: #ea580c;
      }
      .react-datepicker__day-names {
        margin-top: 0.5rem;
        display: flex;
        justify-content: space-around;
      }
      .react-datepicker__day-name {
        color: #6b7280;
        font-weight: 500;
        font-size: 0.85rem;
        margin: 0.4rem;
        width: 2rem;
      }
      .react-datepicker__month {
        margin: 0.5rem 0;
      }
      .react-datepicker__week {
        display: flex;
        justify-content: space-around;
      }
      .react-datepicker__day {
        margin: 0.4rem;
        width: 2rem;
        height: 2rem;
        line-height: 2rem;
        border-radius: 9999px;
        color: #4b5563;
        font-weight: 400;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .react-datepicker__day--disabled {
        color: #d1d5db;
        cursor: default;
      }
      .react-datepicker__day--disabled:hover {
        background-color: transparent;
        color: #d1d5db;
      }
      .react-datepicker__day--selected {
        background-color: #f97316;
        color: white;
        font-weight: 500;
      }
      .react-datepicker__day--in-selecting-range,
      .react-datepicker__day--in-range {
        background-color: #fdba74;
        color: white;
      }
      .react-datepicker__day--today {
        font-weight: 700;
        color: #f97316;
      }
      .react-datepicker__day:hover {
        background-color: #fff7ed;
        color: #f97316;
      }
      .react-datepicker__day--selected:hover {
        background-color: #ea580c;
        color: white;
      }
      .react-datepicker__day--keyboard-selected {
        background-color: #ffedd5;
        color: #f97316;
      }
      .react-datepicker__day--outside-month {
        color: #d1d5db;
      }
      .react-datepicker__triangle {
        display: none;
      }
      .date-picker-custom-input {
        width: 100%;
        margin-top: 0.25rem;
        padding: 0.375rem 1rem 0.375rem 2.5rem;
        border-radius: 0.5rem;
        border: 1px solid #e5e7eb;
        line-height: 1.5;
        font-size: 0.875rem;
        position: relative;
        background: white;
        cursor: pointer;
        transition: border-color 0.15s ease-in-out;
        height: 38px;
        box-sizing: border-box;
      }
      .date-picker-custom-input:focus,
      .date-picker-custom-input:hover {
        outline: none;
        border-color: #f97316;
        box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.1);
      }
      .date-picker-icon {
        position: absolute;
        left: 0.75rem;
        top: 50%;
        transform: translateY(-50%);
        color: #f97316;
        pointer-events: none;
        z-index: 1;
      }
      @media (min-width: 640px) {
        .date-picker-custom-input {
          padding: 0.5rem 1rem 0.5rem 2.5rem;
          font-size: 1rem;
          height: 42px;
        }
        .react-datepicker__day-name, 
        .react-datepicker__day {
          width: 2.25rem;
          height: 2.25rem;
          line-height: 2.25rem;
          margin: 0.5rem;
        }
        .react-datepicker {
          font-size: 1.1rem;
        }
        .react-datepicker__input-container input:focus {
          outline: none;
          border-color: #f97316 !important;
          box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.1);
        }
        input:focus {
          outline: none !important;
          border-color: #f97316 !important;
          box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.1) !important;
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const today = new Date();
  const minCheckOutDate = checkInDate
    ? new Date(new Date(checkInDate).setDate(checkInDate.getDate() + 1))
    : today;

  return (
    <section
      className="relative bg-cover bg-center flex items-center justify-center bg-opacity-50 backdrop-blur-md text-center"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${backgroundImage}')`,
        minHeight: height,
        zIndex: 0,
      }}
    >
      <div className="absolute inset-0 bg-opacity-50"></div>
      <div className="relative z-10 w-full mx-auto mt-5 px-4 sm:px-6 lg:px-8">
        {showText && (
          <>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 drop-shadow-lg">
              {title}
            </h1>
            <p className="text-lg sm:text-xl text-white mb-8 drop-shadow-lg">
              {subtitle}
            </p>
          </>
        )}
        <div className="bg-white rounded-lg shadow-xl -mb-12 sm:-mb-16 p-1 sm:p-6">
          <form onSubmit={handleSearch}>
            <div className="bg-opacity-80 backdrop-blur-md rounded-lg p-2 sm:p-4 space-y-3 sm:space-y-0 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 items-end">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700">Destination</label>
                <div className="relative">
                  <FaMapMarkerAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-400 h-4 w-4" />
                  <input
                    type="text"
                    value={searchParams.locationName}
                    onChange={handleCityChange}
                    onFocus={() => setShowCityDropdown(true)}
                    className="w-full mt-1 pl-10 pr-3 py-2 rounded-lg border border-gray-200 focus:ring-orange-500 focus:border-orange-500 text-sm"
                    placeholder="City (e.g., Delhi)"
                    required
                  />
                  <AnimatePresence>
                    {showCityDropdown && filteredCities.length > 0 && (
                      <motion.div
                        className="absolute z-20 mt-1 w-full bg-white rounded-lg shadow-xl max-h-60 overflow-y-auto"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        {filteredCities.map((city) => (
                          <div
                            key={city.name}
                            onClick={() => handleCitySelect(city)}
                            className="px-4 py-2 text-sm text-gray-700 hover:bg-orange-100 cursor-pointer"
                          >
                            {city.name}
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-gray-700">Check-in</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-400 h-4 w-4" />
                  <DatePicker
                    selected={checkInDate}
                    onChange={handleCheckInChange}
                    minDate={today}
                    placeholderText="Select date"
                    dateFormat="yyyy-MM-dd"
                    className="w-full mt-1 pl-10 pr-3 py-2 rounded-lg border border-gray-200 focus:ring-orange-500 focus:border-orange-500 text-sm cursor-pointer"
                    wrapperClassName="w-full"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-gray-700">Check-out</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-400 h-4 w-4" />
                  <DatePicker
                    selected={checkOutDate}
                    onChange={handleCheckOutChange}
                    minDate={minCheckOutDate}
                    placeholderText="Select date"
                    dateFormat="yyyy-MM-dd"
                    className="w-full mt-1 pl-10 pr-3 py-2 rounded-lg border border-gray-200 focus:ring-orange-500 focus:border-orange-500 text-sm cursor-pointer"
                    required
                    disabled={!checkInDate}
                    wrapperClassName="w-full"
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-gray-700">Guests</label>
                <button
                  type="button"
                  onClick={() => setShowGuestDropdown(!showGuestDropdown)}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-200 text-left text-gray-600 focus:ring-orange-500 focus:border-orange-500 text-sm flex items-center justify-between"
                >
                  <span className="truncate flex gap-1 items-center">
                    <FaUser className="text-orange-400" /> Adult: {searchParams.adults}, <FaChild className="text-orange-400" /> Children: {searchParams.children}
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-4 w-4 transition-transform duration-200 ${showGuestDropdown ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <AnimatePresence>
                  {showGuestDropdown && (
                    <motion.div
                      className="absolute z-50 mt-2 w-56 bg-white rounded-lg shadow-xl p-4 border border-gray-100 max-h-[70vh] overflow-y-auto"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <label className="font-medium text-gray-800 text-sm">Adults</label>
                          </div>
                          <div className="flex items-center">
                            <button
                              type="button"
                              onClick={() => handleGuestChange('adults', false)}
                              className="w-7 h-7 flex items-center justify-center rounded-full border border-gray-300 text-gray-500 hover:bg-orange-50 hover:border-orange-300 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:border-gray-300"
                              disabled={searchParams.adults <= 1}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-3 w-3"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                              </svg>
                            </button>
                            <span className="w-8 text-center font-medium text-gray-900 text-sm">{searchParams.adults}</span>
                            <button
                              type="button"
                              onClick={() => handleGuestChange('adults', true)}
                              className="w-7 h-7 flex items-center justify-center rounded-full border border-gray-300 text-gray-500 hover:bg-orange-50 hover:border-orange-300 transition-colors"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-3 w-3"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <div>
                            <label className="font-medium text-gray-800 text-sm">Children</label>
                          </div>
                          <div className="flex items-center">
                            <button
                              type="button"
                              onClick={() => handleGuestChange('children', false)}
                              className="w-7 h-7 flex items-center justify-center rounded-full border border-gray-300 text-gray-500 hover:bg-orange-50 hover:border-orange-300 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:border-gray-300"
                              disabled={searchParams.children <= 0}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-3 w-3"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                              </svg>
                            </button>
                            <span className="w-8 text-center font-medium text-gray-900 text-sm">{searchParams.children}</span>
                            <button
                              type="button"
                              onClick={() => handleGuestChange('children', true)}
                              className="w-7 h-7 flex items-center justify-center rounded-full border border-gray-300 text-gray-500 hover:bg-orange-50 hover:border-orange-300 transition-colors"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-3 w-3"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {searchParams.children > 0 && (
                          <div className="pt-2 pb-1 border-t border-gray-100">
                            <label className="block font-medium text-gray-800 text-sm mb-2">Children's Ages</label>
                            <div className="grid grid-cols-2 gap-2">
                              {searchParams.ages.map((age, index) => (
                                <div key={index} className="flex flex-col">
                                  <label className="text-xs text-gray-500 mb-1">Child {index + 1}</label>
                                  <select
                                    value={age}
                                    onChange={(e) => handleAgeChange(index, e.target.value)}
                                    className="form-select w-full py-1 px-2 rounded-md border border-gray-200 focus:ring-orange-500 focus:border-orange-500 text-xs"
                                  >
                                    {[...Array(12)].map((_, i) => (
                                      <option key={i} value={i + 1}>
                                        {i + 1} year{i !== 0 ? 's' : ''}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => setShowGuestDropdown(false)}
                          className="w-full mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium text-xs sm:text-sm"
                        >
                          Apply
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative">
                <label className="block text-sm font-medium text-gray-700">Rooms</label>
                <div className="flex mt-1 rounded-lg border border-gray-200 items-center">
                  <button
                    type="button"
                    onClick={() => handleGuestChange('rooms', false)}
                    className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-orange-50 disabled:opacity-40"
                    disabled={searchParams.rooms <= 1}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                    </svg>
                  </button>
                  <div className="flex-1 text-center flex items-center justify-center">
                    <FaBed className="text-orange-400 mr-1 text-sm" /> Room:
                    <span className="font-medium text-gray-900 text-sm">{searchParams.rooms}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGuestChange('rooms', true)}
                    className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-orange-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 focus:ring-4 focus:ring-orange-300 text-sm flex items-center justify-center disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="animate-spin mr-2" />
                      Searching...
                    </>
                  ) : (
                    'Search'
                  )}
                </button>
              </div>
            </div>
          </form>
          {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
        </div>
      </div>
    </section>
  );
};

export default SearchBar;