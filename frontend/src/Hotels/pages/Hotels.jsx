import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStar, FaMapMarkerAlt, FaUtensils, FaFilter, FaTimes, FaChevronLeft, FaChevronRight, FaSortAmountDown, FaSortAmountUp, FaImages, FaHome } from 'react-icons/fa';
import SearchBar from '../components/SearchBar';
import toast from 'react-hot-toast';
import { Landmark, Train } from 'lucide-react';
import Navbar from '../../components/Navbar';

const Hotels = () => {
  const taxesAndServices = 0.10;
  const location = useLocation();
  const navigate = useNavigate();
  const savedParams = JSON.parse(localStorage.getItem('searchParams') || '{}');
  const searchParams = location.state?.searchParams || savedParams;
  const initialHotels = useMemo(() => location.state?.hotels || [], [location.state?.hotels]);
  const initialIsLoading = location.state?.isLoading || false;
  const searchTimestamp = location.state?.searchTimestamp || 0;

  const [filteredHotels, setFilteredHotels] = useState(initialHotels);
  const [hotels, setHotels] = useState(initialHotels);
  const [isLoading, setIsLoading] = useState(initialIsLoading);
  const [error, setError] = useState(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState(null);
  const [filters, setFilters] = useState({
    starRating: [],
    guestRating: [],
    categoryCodes: [],
    priceRange: [0, 100000],
    boardCodes: [],
    roomTypes: [],
    roomFacilities: [],
  });
  const [lastSearchTimestamp, setLastSearchTimestamp] = useState(searchTimestamp);
  // State for the carousel modal
  const [isCarouselOpen, setIsCarouselOpen] = useState(false);
  const [selectedHotelImages, setSelectedHotelImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [viewedImages, setViewedImages] = useState(new Set());
  const [isNavigating, setIsNavigating] = useState(false);

  // Dynamic filter options derived from hotel data
  const [filterOptions, setFilterOptions] = useState({
    starRatings: [],
    guestRatings: ['Excellent', 'Good'],
    categoryCodes: [],
    priceRange: [0, 100000],
    boardCodes: [],
    roomTypes: [],
    roomFacilities: [],
  });

  useEffect(() => {
    if (searchTimestamp !== lastSearchTimestamp) {
      setIsLoading(true);
      setHotels(initialHotels);
      setFilteredHotels(initialHotels);
      setFilters({
        starRating: [],
        guestRating: [],
        categoryCodes: [],
        priceRange: [0, 100000],
        boardCodes: [],
        roomTypes: [],
        roomFacilities: [],
      });
      setSortOrder(null);
      setLastSearchTimestamp(searchTimestamp);
      setError(null);

      // Rely on SearchBar to set isLoading to false via navigation state
      if (!initialIsLoading) {
        setIsLoading(false);
      }
    }
  }, [searchTimestamp, lastSearchTimestamp, initialHotels, initialIsLoading]);

  // Validate search parameters and set error if invalid
  useEffect(() => {
    if (!searchParams?.latitude || !searchParams?.longitude || !searchParams?.checkIn || !searchParams?.checkOut) {
      setError('Invalid search parameters. Please try again.');
      setIsLoading(false);
      return;
    }
    if (initialHotels.length === 0 && !isLoading && searchTimestamp === lastSearchTimestamp) {
      setError('No hotels found for the specified criteria. Try adjusting your search parameters.');
      toast.error('No hotels found. Try different parameters.');
      setIsLoading(false);
    }
  }, [searchParams, initialHotels, isLoading, searchTimestamp, lastSearchTimestamp]);

  // Derive filter options after hotels are set
  useEffect(() => {
    const deriveFilterOptions = () => {
      const starRatings = [...new Set(hotels.map((hotel) => parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0)))].sort((a, b) => b - a);
      const categoryCodes = [...new Set(hotels.map((hotel) => hotel.categoryCode || ''))].sort();
      const minPrice = Math.min(...hotels.map((hotel) => parseFloat(hotel.minRate || 0))) || 0;
      const maxPrice = Math.max(...hotels.map((hotel) => parseFloat(hotel.maxRate || 100000))) || 100000;
      const boardCodes = [
        ...new Set(
          hotels.flatMap((hotel) => hotel.content?.boards?.map((board) => board.code) || [])
        ),
      ].sort();
      const roomTypes = [...new Set(hotels.flatMap((hotel) => hotel.rooms?.map((room) => room.name) || []))].sort();
      const roomFacilities = [
        ...new Set(
          hotels.flatMap((hotel) => hotel.content?.facilities?.map((f) => f.facilityName) || [])
        ),
      ].sort();

      setFilterOptions({
        starRatings,
        guestRatings: ['Excellent', 'Good'],
        categoryCodes,
        priceRange: [Math.floor(minPrice), Math.ceil(maxPrice)],
        boardCodes,
        roomTypes,
        roomFacilities,
      });

      setFilters((prev) => ({
        ...prev,
        priceRange: [Math.floor(minPrice), Math.ceil(maxPrice)],
      }));
    };

    if (hotels.length > 0) {
      deriveFilterOptions();
    }
  }, [hotels]);

  // Apply filters and sorting to hotels
  useEffect(() => {
    let filtered = [...hotels];

    if (filters.starRating.length > 0) {
      filtered = filtered.filter((hotel) => {
        const rating = parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0);
        return filters.starRating.includes(rating);
      });
    }

    if (filters.guestRating.length > 0) {
      filtered = filtered.filter((hotel) => {
        const rating = parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0);
        return (
          (filters.guestRating.includes('Excellent') && rating >= 4) ||
          (filters.guestRating.includes('Good') && rating < 4)
        );
      });
    }

    if (filters.categoryCodes.length > 0) {
      filtered = filtered.filter((hotel) => filters.categoryCodes.includes(hotel.categoryCode));
    }

    if (filters.priceRange[0] !== filterOptions.priceRange[0] || filters.priceRange[1] !== filterOptions.priceRange[1]) {
      filtered = filtered.filter((hotel) => {
        const price = parseFloat(hotel.minRate || 0);
        return price >= filters.priceRange[0] && price <= filters.priceRange[1];
      });
    }

    if (filters.boardCodes.length > 0) {
      filtered = filtered.filter((hotel) => {
        const boardCodes = hotel.content?.boards?.map((board) => board.code) || [];
        return boardCodes.some((code) => filters.boardCodes.includes(code));
      });
    }

    if (filters.roomTypes.length > 0) {
      filtered = filtered.filter((hotel) => {
        const roomTypes = hotel.rooms?.map((room) => room.name) || [];
        return roomTypes.some((type) => filters.roomTypes.includes(type));
      });
    }

    if (filters.roomFacilities.length > 0) {
      filtered = filtered.filter((hotel) => {
        const facilityNames = hotel.content?.facilities?.map((f) => f.facilityName) || [];
        return filters.roomFacilities.every((facility) => facilityNames.includes(facility));
      });
    }

    if (sortOrder === 'lowToHigh') {
      filtered.sort((a, b) => parseFloat(a.minRate || 0) - parseFloat(b.minRate || 0));
    } else if (sortOrder === 'highToLow') {
      filtered.sort((a, b) => parseFloat(b.minRate || 0) - parseFloat(a.minRate || 0));
    }

    setFilteredHotels(filtered);
  }, [filters, hotels, filterOptions, sortOrder]);

  const handleFilterChange = (type, value) => {
    setFilters((prev) => ({
      ...prev,
      [type]: value,
    }));
  };

  const handleSortChange = (order) => {
    setSortOrder(order);
  };

  const handleHotelClick = (hotel) => {
    navigate(`/agents/hotels/hotels/${hotel.code}`, { state: { hotels, searchParams, taxesAndServices } });
  };

  const openCarousel = (images, initialIndex = 0) => {
    setSelectedHotelImages(images.map(img => `http://photos.hotelbeds.com/giata/original/${img.path}`));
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
      setViewedImages((prevSet) => {
        const newSet = new Set(prevSet);
        newSet.add(newIndex);
        return newSet;
      });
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
      return newIndex;
    });

    setTimeout(() => setIsNavigating(false), 300);
  }, [isNavigating, selectedHotelImages.length]);

  const getPrevIndex = () => (currentImageIndex === 0 ? selectedHotelImages.length - 1 : currentImageIndex - 1);
  const getNextIndex = () => (currentImageIndex === selectedHotelImages.length - 1 ? 0 : currentImageIndex + 1);

  const FilterSection = ({ title, children, icon, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
      <div className="border border-gray-100 rounded-lg overflow-hidden mb-2">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-2.5 bg-white hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="text-xs font-medium text-gray-700">{title}</h3>
          </div>
          <svg
            className={`h-3 w-3 text-gray-500 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? 'max-h-96' : 'max-h-0'
          }`}
        >
          <div className="p-2 bg-white">{children}</div>
        </div>
      </div>
    );
  };

  // Skeleton Loader Component
  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden h-[380px] w-full flex flex-col">
      <div className="animate-pulse h-full flex flex-col">
        <div className="relative h-48 bg-orange-100 flex-shrink-0">
          <div className="absolute top-3 left-3 bg-white bg-opacity-75 rounded-full h-5 w-16 flex items-center px-2">
            <div className="flex space-x-0.5">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-full bg-orange-200"></div>
              ))}
            </div>
          </div>
          <div className="absolute bottom-3 right-3 h-6 w-6 rounded-full bg-white bg-opacity-75"></div>
          <div className="absolute left-0 right-0 bottom-0 h-8 bg-gradient-to-t from-black to-transparent">
            <div className="flex items-center px-3 py-1">
              <div className="w-3 h-3 rounded-full bg-orange-200 mr-1.5"></div>
              <div className="h-3 bg-gray-100 rounded w-24"></div>
            </div>
          </div>
        </div>
        <div className="p-4 space-y-3 flex-1 flex flex-col">
          <div className="h-5 bg-orange-100 rounded w-4/5"></div>
          <div className="flex">
            <div className="h-4 w-16 bg-green-100 rounded-full"></div>
          </div>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <div className="h-4 bg-gray-100 rounded-full w-16"></div>
            <div className="h-4 bg-gray-100 rounded-full w-12"></div>
            <div className="h-4 bg-gray-100 rounded-full w-14"></div>
          </div>
          <div className="flex items-center mt-2">
            <div className="w-2.5 h-2.5 rounded-full bg-orange-200 mr-1.5"></div>
            <div className="h-3 bg-orange-100 rounded w-24"></div>
          </div>
          <div className="pt-3 mt-auto border-t border-gray-100 flex items-center justify-between">
            <div>
              <div className="h-5 bg-orange-100 rounded w-16 mb-1"></div>
              <div className="h-3 bg-gray-100 rounded w-10"></div>
            </div>
            <div className="h-8 w-20 bg-orange-100 rounded-lg mb-4"></div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-orange-50 text-gray-800">
      <Navbar/>
      <SearchBar
  backgroundImage = 'https://images.pexels.com/photos/60217/pexels-photo-60217.jpeg'
        height="300px"
        title="Book Your Stay"
        subtitle="Adjust your search to continue booking."
        showText={true}
      />
      <main className="max-w-full mx-auto mt-16 md:mt-2 py-6 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-fit flex-col gap-4 lg:gap-6">
          {/* Mobile Filter Toggle and Sort Options */}
          <div className="md:hidden flex flex-wrap gap-2 mb-3">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-1 bg-orange-500 text-white px-3 py-1.5 rounded-md hover:bg-orange-600 transition-colors text-sm"
            >
              <FaFilter className="h-3 w-3" />
              <span>{isFilterOpen ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
            <button
              onClick={() => handleSortChange('lowToHigh')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors text-sm ${
                sortOrder === 'lowToHigh' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-700'
              } hover:bg-orange-600 hover:text-white`}
            >
              <FaSortAmountUp className="h-3 w-3" />
              <span>Low to High</span>
            </button>
            <button
              onClick={() => handleSortChange('highToLow')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors text-sm ${
                sortOrder === 'highToLow' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-700'
              } hover:bg-orange-600 hover:text-white`}
            >
              <FaSortAmountDown className="h-3 w-3" />
              <span>High to Low</span>
            </button>
          </div>

          {/* Filter Toggle Button */}
          <div className="justify-start mb-4 hidden md:flex">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-2 bg-white border border-orange-200 text-orange-600 px-4 py-2 rounded-full shadow-sm cursor-pointer transition-colors"
            >
              <FaFilter className="h-3.5 w-3.5" />
              <span className="font-medium">{isFilterOpen ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
          </div>

          {/* Filter Horizontal Navbar */}
          <AnimatePresence>
            {isFilterOpen && (
              <motion.div
                className="w-full bg-white rounded-xl shadow-md border border-orange-50 z-20 mb-6"
                initial={{ x: -2000 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ x: -2000 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-between bg-white px-4 py-3 rounded-t-xl border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-orange-500 text-white px-2.5 py-1.5 rounded">
                      <FaFilter className="h-3 w-3" />
                      <span className="text-xs font-medium">Filters</span>
                    </div>
                    <button
                      onClick={() =>
                        setFilters({
                          starRating: [],
                          guestRating: [],
                          categoryCodes: [],
                          priceRange: filterOptions.priceRange,
                          boardCodes: [],
                          roomTypes: [],
                          roomFacilities: [],
                        })
                      }
                      className="text-xs border border-orange-200 text-orange-600 px-2 py-1 rounded hover:bg-orange-50 transition-colors"
                    >
                      Reset All
                    </button>
                  </div>
                  <div className="hidden md:flex items-center gap-2">
                    <button
                      onClick={() => handleSortChange('lowToHigh')}
                      className={`flex items-center gap-1 px-2 py-1 rounded-l-md text-xs border border-r-0 ${
                        sortOrder === 'lowToHigh' ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <FaSortAmountUp className="h-2.5 w-2.5" />
                      <span>Price: Low to High</span>
                    </button>
                    <button
                      onClick={() => handleSortChange('highToLow')}
                      className={`flex items-center gap-1 px-2 py-1 rounded-r-md text-xs border ${
                        sortOrder === 'highToLow' ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <FaSortAmountDown className="h-2.5 w-2.5" />
                      <span>Price: High to Low</span>
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap sm:flex-nowrap gap-4">
                    {/* Star Rating Filter */}
                    <div className="w-full sm:w-auto">
                      <div className="font-medium text-xs flex items-center mb-2 text-gray-700">
                        <FaStar className="h-3 w-3 text-yellow-400 mr-1.5" />
                        <span>Star Rating</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {filterOptions.starRatings.map((star) => (
                          <button
                            key={star}
                            onClick={() => {
                              const newStars = filters.starRating.includes(star)
                                ? filters.starRating.filter((s) => s !== star)
                                : [...filters.starRating, star];
                              handleFilterChange('starRating', newStars);
                            }}
                            className={`px-2.5 py-1 text-xs rounded-full flex items-center transition-colors ${
                              filters.starRating.includes(star)
                                ? 'bg-orange-500 text-white'
                                : 'bg-orange-50 text-gray-700'
                            }`}
                          >
                            <span className="mr-1">{star}</span>
                            <div className="flex">
                              {[...Array(star)].map((_, i) => (
                                <FaStar key={i} className={`h-2.5 w-2.5 ${filters.starRating.includes(star) ? 'text-white' : 'text-yellow-400'}`} />
                              ))}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Guest Rating Filter */}
                    {filterOptions.guestRatings.length > 0 && (
                      <div className="w-full sm:w-auto">
                        <div className="font-medium text-xs flex items-center mb-2 text-gray-700">
                          <span className="text-green-500 text-xs font-bold mr-1.5">★</span>
                          <span>Guest Rating</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {filterOptions.guestRatings.map((rating) => (
                            <button
                              key={rating}
                              onClick={() => {
                                const newRatings = filters.guestRating.includes(rating)
                                  ? filters.guestRating.filter((r) => r !== rating)
                                  : [...filters.guestRating, rating];
                                handleFilterChange('guestRating', newRatings);
                              }}
                              className={`px-2.5 py-1 text-xs rounded-full flex items-center transition-colors ${
                                filters.guestRating.includes(rating)
                                  ? 'bg-orange-500 text-white'
                                  : 'bg-orange-50 text-gray-700'
                              }`}
                            >
                              <span>{rating}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Price Range Filter */}
                    <div className="w-full sm:w-auto sm:flex-1 sm:max-w-xs">
                      <div className="font-medium text-xs flex items-center mb-2 text-gray-700">
                        <span className="text-green-600 font-semibold text-xs mr-1.5">₹</span>
                        <span>Price Range</span>
                      </div>
                      <div className="px-2 pt-1 pb-1">
                        <div className="relative w-full h-1 bg-orange-100 rounded-lg mb-5">
                          <div
                            className="absolute h-1 bg-orange-500 rounded-lg"
                            style={{
                              left: `${((filters.priceRange[0] - filterOptions.priceRange[0]) / (filterOptions.priceRange[1] - filterOptions.priceRange[0])) * 100}%`,
                              width: `${((filters.priceRange[1] - filters.priceRange[0]) / (filterOptions.priceRange[1] - filterOptions.priceRange[0])) * 100}%`,
                            }}
                          ></div>
                          <input
                            type="range"
                            min={filterOptions.priceRange[0]}
                            max={filterOptions.priceRange[1]}
                            step="100"
                            value={filters.priceRange[0]}
                            onChange={(e) =>
                              handleFilterChange('priceRange', [
                                parseInt(e.target.value),
                                Math.max(parseInt(e.target.value), filters.priceRange[1]),
                              ])
                            }
                            className="absolute w-full h-1 opacity-0 cursor-pointer"
                          />
                          <input
                            type="range"
                            min={filterOptions.priceRange[0]}
                            max={filterOptions.priceRange[1]}
                            step="100"
                            value={filters.priceRange[1]}
                            onChange={(e) =>
                              handleFilterChange('priceRange', [
                                Math.min(filters.priceRange[0], parseInt(e.target.value)),
                                parseInt(e.target.value),
                              ])
                            }
                            className="absolute w-full h-1 opacity-0 cursor-pointer"
                          />
                          <div
                            className="absolute w-4 h-4 bg-white border-2 border-orange-500 rounded-full -top-1.5 shadow-sm"
                            style={{
                              left: `calc(${((filters.priceRange[0] - filterOptions.priceRange[0]) / (filterOptions.priceRange[1] - filterOptions.priceRange[0])) * 100}% - 8px)`,
                            }}
                          ></div>
                          <div
                            className="absolute w-4 h-4 bg-white border-2 border-orange-500 rounded-full -top-1.5 shadow-sm"
                            style={{
                              left: `calc(${((filters.priceRange[1] - filterOptions.priceRange[0]) / (filterOptions.priceRange[1] - filterOptions.priceRange[0])) * 100}% - 8px)`,
                            }}
                          ></div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="px-2 py-1 bg-orange-50 rounded text-xs text-gray-700">
                            ₹{filters.priceRange[0].toLocaleString()}
                          </div>
                          <div className="px-2 py-1 bg-orange-50 rounded text-xs text-gray-700">
                            ₹{filters.priceRange[1].toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Room Type Filter */}
                    {filterOptions.roomTypes.length > 0 && (
                      <div className="w-full sm:w-auto">
                        <div className="font-medium text-xs flex items-center mb-2 text-gray-700">
                          <span className="text-orange-500 text-xs mr-1.5">🛏️</span>
                          <span>Room Types</span>
                          {filters.roomTypes.length > 0 && (
                            <span className="ml-1.5 bg-orange-100 text-orange-600 text-[10px] px-1.5 py-0.5 rounded-full">
                              {filters.roomTypes.length}
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <button
                            className="flex items-center gap-1 px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50"
                            onClick={(e) => {
                              e.currentTarget.nextElementSibling.classList.toggle('hidden');
                            }}
                          >
                            <span>{filters.roomTypes.length > 0 ? `${filters.roomTypes.length} selected` : 'Select room types'}</span>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                          </button>
                          <div className="absolute left-0 top-full mt-1 z-30 hidden w-56 bg-white rounded shadow-lg border border-gray-200 p-2">
                            <div className="mb-2">
                              <div className="relative">
                                <input
                                  type="text"
                                  placeholder="Search room types..."
                                  className="w-full text-xs py-1.5 pl-6 pr-2 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
                                />
                                <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                  </svg>
                                </span>
                              </div>
                            </div>
                            <div className="max-h-36 overflow-y-auto custom-scrollbar">
                              {filterOptions.roomTypes.map((type) => (
                                <label
                                  key={type}
                                  className={`flex items-center gap-2 px-2 py-1 rounded text-xs cursor-pointer ${
                                    filters.roomTypes.includes(type) ? 'bg-orange-50' : 'hover:bg-gray-50'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={filters.roomTypes.includes(type)}
                                    onChange={() => {
                                      const newTypes = filters.roomTypes.includes(type)
                                        ? filters.roomTypes.filter((t) => t !== type)
                                        : [...filters.roomTypes, type];
                                      handleFilterChange('roomTypes', newTypes);
                                    }}
                                    className="h-3 w-3 text-orange-500 border-orange-300 rounded focus:ring-0"
                                  />
                                  <span className={`line-clamp-1 ${filters.roomTypes.includes(type) ? 'text-orange-700 font-medium' : 'text-gray-600'}`}>
                                    {type}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Board Type Filter */}
                    {filterOptions.boardCodes.length > 0 && (
                      <div className="w-full sm:w-auto">
                        <div className="font-medium text-xs flex items-center mb-2 text-gray-700">
                          <FaUtensils className="h-3 w-3 text-orange-500 mr-1.5" />
                          <span>Board Types</span>
                          {filters.boardCodes.length > 0 && (
                            <span className="ml-1.5 bg-orange-100 text-orange-600 text-[10px] px-1.5 py-0.5 rounded-full">
                              {filters.boardCodes.length}
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <button
                            className="flex items-center gap-1 px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50"
                            onClick={(e) => {
                              e.currentTarget.nextElementSibling.classList.toggle('hidden');
                            }}
                          >
                            <span>{filters.boardCodes.length > 0 ? `${filters.boardCodes.length} selected` : 'Select options'}</span>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                          </button>
                          <div className="absolute left-0 top-full mt-1 z-30 hidden w-48 bg-white rounded shadow-lg border border-gray-200 p-2">
                            <div className="max-h-32 overflow-y-auto custom-scrollbar">
                              {filterOptions.boardCodes.map((board) => (
                                <label
                                  key={board}
                                  className={`flex items-center gap-2 px-2 py-1 rounded text-xs cursor-pointer ${
                                    filters.boardCodes.includes(board) ? 'bg-orange-50' : 'hover:bg-gray-50'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={filters.boardCodes.includes(board)}
                                    onChange={() => {
                                      const newBoards = filters.boardCodes.includes(board)
                                        ? filters.boardCodes.filter((b) => b !== board)
                                        : [...filters.boardCodes, board];
                                      handleFilterChange('boardCodes', newBoards);
                                    }}
                                    className="h-3 w-3 text-orange-500 border-orange-300 rounded focus:ring-0"
                                  />
                                  <span className={filters.boardCodes.includes(board) ? 'text-orange-700 font-medium' : 'text-gray-600'}>
                                    {board}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Room Facilities Filter */}
                    {filterOptions.roomFacilities.length > 0 && (
                      <div className="w-full sm:w-auto">
                        <div className="font-medium text-xs flex items-center mb-2 text-gray-700">
                          <span className="text-orange-500 text-xs mr-1.5">⚙️</span>
                          <span>Facilities</span>
                          {filters.roomFacilities.length > 0 && (
                            <span className="ml-1.5 bg-amber-500 text-amber-600 text-[10px] px-1.5 py-0.5 rounded-full">
                              {filters.roomFacilities.length}
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <button
                            className="flex items-center gap-1 px-2.5 py-1 text-xs border border-gray-200 rounded bg-white hover:bg-gray-50"
                            onClick={(e) => {
                              e.currentTarget.nextElementSibling.classList.toggle('hidden');
                            }}
                          >
                            <span>{filters.roomFacilities.length > 0 ? `${filters.roomFacilities.length} selected` : 'Select facilities'}</span>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                          </button>
                          <div className="absolute left-0 top-full mt-1 z-30 hidden w-48 bg-white rounded shadow-lg border border-gray-200 p-2">
                            <div className="max-h-32 overflow-y-auto custom-scrollbar">
                              {filterOptions.roomFacilities.map((facility) => (
                                <label
                                  key={facility}
                                  className={`flex items-center gap-2 px-2 py-1 rounded text-xs cursor-pointer ${
                                    filters.roomFacilities.includes(facility) ? 'bg-orange-50' : 'hover:bg-gray-50'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={filters.roomFacilities.includes(facility)}
                                    onChange={() => {
                                      const newFacilities = filters.roomFacilities.includes(facility)
                                        ? filters.roomFacilities.filter((f) => f !== facility)
                                        : [...filters.roomFacilities, facility];
                                      handleFilterChange('roomFacilities', newFacilities);
                                    }}
                                    className="h-3 w-3 text-orange-500 border-orange-300 rounded focus:ring-0"
                                  />
                                  <span className={`line-clamp-1 ${filters.roomFacilities.includes(facility) ? 'text-orange-700 font-medium' : 'text-gray-600'}`}>
                                    {facility}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Active filters */}
                {(filters.starRating.length > 0 || filters.guestRating.length > 0 || filters.boardCodes.length > 0 ||
                  filters.roomTypes.length > 0 || filters.roomFacilities.length > 0 ||
                  filters.priceRange[0] !== filterOptions.priceRange[0] ||
                  filters.priceRange[1] !== filterOptions.priceRange[1]) && (
                  <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-gray-50 border-t border-gray-100 rounded-b-xl">
                    <span className="text-xs text-gray-500">Active filters:</span>
                    {filters.starRating.length > 0 && (
                      <div className="flex items-center gap-1 bg-white rounded-full px-2 py-0.5 text-xs border border-gray-200">
                        <FaStar className="h-2.5 w-2.5 text-yellow-400" />
                        <span className="text-gray-700">{filters.starRating.join(', ')} Stars</span>
                        <button
                          onClick={() => handleFilterChange('starRating', [])}
                          className="ml-1 text-gray-400 hover:text-red-500"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                    {filters.guestRating.length > 0 && (
                      <div className="flex items-center gap-1 bg-white rounded-full px-2 py-0.5 text-xs border border-gray-200">
                        <span className="text-green-500 text-xs font-bold">★</span>
                        <span className="text-gray-700">{filters.guestRating.join(', ')}</span>
                        <button
                          onClick={() => handleFilterChange('guestRating', [])}
                          className="ml-1 text-gray-400 hover:text-red-500"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                    {(filters.priceRange[0] !== filterOptions.priceRange[0] || filters.priceRange[1] !== filterOptions.priceRange[1]) && (
                      <div className="flex items-center gap-1 bg-white rounded-full px-2 py-0.5 text-xs border border-gray-200">
                        <span className="text-green-600 font-semibold text-xs">₹</span>
                        <span className="text-gray-700">₹{filters.priceRange[0].toLocaleString()} - ₹{filters.priceRange[1].toLocaleString()}</span>
                        <button
                          onClick={() => handleFilterChange('priceRange', filterOptions.priceRange)}
                          className="ml-1 text-gray-400 hover:text-red-500"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                    {filters.roomTypes.length > 0 && (
                      <div className="flex items-center gap-1 bg-white rounded-full px-2 py-0.5 text-xs border border-gray-200">
                        <span className="text-orange-500 text-xs">🛏️</span>
                        <span className="text-gray-700">{filters.roomTypes.length} room types</span>
                        <button
                          onClick={() => handleFilterChange('roomTypes', [])}
                          className="ml-1 text-gray-400 hover:text-red-500"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                    {filters.boardCodes.length > 0 && (
                      <div className="flex items-center gap-1 bg-white rounded-full px-2 py-0.5 text-xs border border-gray-200">
                        <FaUtensils className="h-2.5 w-2.5 text-orange-500" />
                        <span className="text-gray-700">{filters.boardCodes.length} board types</span>
                        <button
                          onClick={() => handleFilterChange('boardCodes', [])}
                          className="ml-1 text-gray-400 hover:text-red-500"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                    {filters.roomFacilities.length > 0 && (
                      <div className="flex items-center gap-1 bg-white rounded-full px-0.5 py-2">
                        <span className="text-orange-500 text-xs">⚙️</span>
                        <span className="text-gray-700 text-xs">{filters.roomFacilities.length} facilities</span>
                        <button
                          onClick={() => handleFilterChange('roomFacilities', [])}
                          className="ml-1 text-gray-400 hover:text-red-500"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hotel Cards */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-5">
            {error && <p className="text-center text-red-500 text-base font-medium col-span-full">{error}</p>}
            {isLoading ? (
              [...Array(8)].map((_, i) => <SkeletonCard key={i} />)
            ) : filteredHotels.length === 0 && !error ? (
              <p className="text-center text-gray-600 text-base font-medium col-span-full">No hotels found.</p>
            ) : (
              filteredHotels.map((hotel, index) => (
                <motion.div
                  key={hotel.code}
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
                    {hotel.content?.images && hotel.content.images.length > 1 && (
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
                          {hotel.zoneName || 'Unknown location'} | {hotel.destinationName}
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
                    {hotel.chain?.description?.content && (
                      <p className="text-xs text-orange-600 font-medium mb-1">{hotel.chain.description.content}</p>
                    )}
                    <div className="flex items-center mb-2">
                      <p className="text-sm text-gray-600 font-medium line-clamp-1">
                        {hotel.content?.address?.content || 'Unknown location'}
                      </p>
                    </div>
                    {hotel.content?.description?.content && (
                      <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                        {hotel.content.description.content}
                      </p>
                    )}
                    {hotel.content?.boards?.length > 0 && (
                      <div className="flex items-center mb-2">
                        <FaUtensils className="h-3.5 w-3.5 text-orange-500 mr-2" />
                        <span className="text-sm text-gray-600 line-clamp-1">
                          {[...new Set(hotel.content.boards.map((board) => board.description?.content))].slice(0, 2).join(', ')}
                          {[...new Set(hotel.content.boards.map((board) => board.description?.content))].length > 2 && '...'}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {hotel.content?.facilities?.slice(0, 3).map((facility, index) => (
                        <span
                          key={`${facility.facilityCode}-${facility.facilityGroupCode}-${index}`}
                          className="text-xs bg-cyan-50 text-cyan-600 rounded-full px-2.5 py-1 border border-cyan-200"
                        >
                          {facility.indYesOrNo
                            ? facility.number !== undefined
                              ? ` ${facility.facilityName} : ${facility.number}`
                              : facility.facilityName
                            : facility.facilityName}
                        </span>
                      ))}
                      {hotel.content?.facilities?.length > 3 && (
                        <span className="text-xs bg-cyan-50 text-cyan-600 rounded-full px-2.5 py-1 border border-cyan-200tw">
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
                          <span className="text-xs bg-orange-50 text-orange-600 rounded-full px-2.5 py-1 border border-orange-100">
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
              ))
            )}
          </div>
        </div>
      </main>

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
                      setViewedImages((prevSet) => {
                        const newSet = new Set(prevSet);
                        newSet.add(index);
                        return newSet;
                      });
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
      {/* <button
        className="absolute top-4 left-4 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 transition-colors z-[1000] cursor-pointer hover:scale-105"
        onClick={() => navigate('/')}
      >
        <FaHome className="h-5 w-5 text-orange-500" />
      </button> */}
    </div>
  );
};

export default Hotels;