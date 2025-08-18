import { useState } from "react";
import { FaCalendarAlt, FaUser, FaBed, FaSearch, FaSpinner, FaPlus, FaMinus } from "react-icons/fa";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import toast from "react-hot-toast";

const AvailabilitySearchBar = ({ hotelCode, onSearch }) => {
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [ages, setAges] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const formatDate = (date) => {
    if (!date) return "";
    return date.toISOString().split("T")[0]; // Format as YYYY-MM-DD
  };

  const handleIncrement = (setter, value, max) => {
    if (value < max) {
      setter(value + 1);
      if (setter === setChildren && value + 1 > ages.length) {
        setAges([...ages, 2]); // Default age 2 for new child
      }
    }
  };

  const handleDecrement = (setter, value, min) => {
    if (value > min) {
      setter(value - 1);
      if (setter === setChildren && value - 1 < ages.length) {
        setAges(ages.slice(0, value - 1)); // Remove last age
      }
    }
  };

  const handleAgeChange = (index, value) => {
    const newAges = [...ages];
    const parsedValue = parseInt(value);
    if (!isNaN(parsedValue) && parsedValue >= 0 && parsedValue <= 17) {
      newAges[index] = parsedValue;
      setAges(newAges);
    } else if (value === "") {
      newAges[index] = "";
      setAges(newAges);
    }
  };

  const handleSearch = async () => {
    if (!checkIn || !checkOut) {
      toast.error("Please select check-in and check-out dates.");
      return;
    }
    if (checkIn >= checkOut) {
      toast.error("Check-out date must be after check-in date.");
      return;
    }
    if (adults < 1) {
      toast.error("At least one adult is required.");
      return;
    }
    if (rooms < 1) {
      toast.error("At least one room is required.");
      return;
    }
    if (children > 0) {
      if (ages.length !== children || ages.some(age => age === "" || isNaN(age))) {
        toast.error(`Please specify a valid age (0-17) for each child (${children} children selected).`);
        return;
      }
    }

    const payload = {
      stay: {
        checkIn: formatDate(checkIn),
        checkOut: formatDate(checkOut),
      },
      occupancies: [
        {
          rooms,
          adults,
          children,
        },
      ],
      hotels: {
        hotel: [Number.parseInt(hotelCode)],
      },
      ages: children > 0 ? ages.map(Number) : [],
    };

    console.log("Search payload:", JSON.stringify(payload, null, 2));

    setIsLoading(true);
    try {
      await onSearch(payload, hotelCode);
      toast.success("Availability updated successfully!");
    } catch (error) {
      console.error("Search error:", error);
      toast.error(error.message || "Failed to fetch availability. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 flex flex-col md:flex-row items-start gap-4 w-full mx-auto border border-gray-200">
      {/* Check-in Date */}
      <div className="flex-1 w-full">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Check-in
        </label>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <DatePicker
            selected={checkIn}
            onChange={setCheckIn}
            minDate={new Date()}
            dateFormat="MMM dd, yyyy"
            className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholderText="Select check-in"
          />
        </div>
      </div>

      {/* Check-out Date */}
      <div className="flex-1 w-full">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Check-out
        </label>
        <div className="relative">
          <FaCalendarAlt className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <DatePicker
            selected={checkOut}
            onChange={setCheckOut}
            minDate={checkIn ? new Date(checkIn.getTime() + 86400000) : new Date()}
            dateFormat="MMM dd, yyyy"
            className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholderText="Select check-out"
          />
        </div>
      </div>

      {/* Guests */}
      <div className="flex-1 w-full">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Guests
        </label>
        <div className="relative flex items-center border border-gray-300 rounded-lg p-2 bg-white">
          <FaUser className="h-4 w-4 text-gray-400 mr-2" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Adults</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDecrement(setAdults, adults, 1)}
                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                  disabled={adults <= 1}
                >
                  <FaMinus className="h-3 w-3 text-gray-600" />
                </button>
                <span className="w-8 text-center text-sm">{adults}</span>
                <button
                  onClick={() => handleIncrement(setAdults, adults, 10)}
                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                  disabled={adults >= 10}
                >
                  <FaPlus className="h-3 w-3 text-gray-600" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-700">Children</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDecrement(setChildren, children, 0)}
                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                  disabled={children <= 0}
                >
                  <FaMinus className="h-3 w-3 text-gray-600" />
                </button>
                <span className="w-8 text-center text-sm">{children}</span>
                <button
                  onClick={() => handleIncrement(setChildren, children, 5)}
                  className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                  disabled={children >= 5}
                >
                  <FaPlus className="h-3 w-3 text-gray-600" />
                </button>
              </div>
            </div>
            {children > 0 && (
              <div className="mt-3">
                <p className="text-xs text-gray-600 mb-1">Child Ages (0-17)</p>
                <div className="flex flex-wrap gap-2">
                  {[...Array(children)].map((_, i) => (
                    <input
                      key={i}
                      type="number"
                      min="0"
                      max="17"
                      value={ages[i] !== undefined ? ages[i] : ""}
                      onChange={(e) => handleAgeChange(i, e.target.value)}
                      placeholder={`Child ${i + 1} age`}
                      className="w-20 p-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rooms */}
      <div className="flex-1 w-full">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Rooms
        </label>
        <div className="relative flex items-center border border-gray-300 rounded-lg p-2 bg-white">
          <FaBed className="h-4 w-4 text-gray-400 mr-2" />
          <div className="flex-1 flex items-center justify-between">
            <span className="text-sm text-gray-700">Rooms</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDecrement(setRooms, rooms, 1)}
                className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                disabled={rooms <= 1}
              >
                <FaMinus className="h-3 w-3 text-gray-600" />
              </button>
              <span className="w-8 text-center text-sm">{rooms}</span>
              <button
                onClick={() => handleIncrement(setRooms, rooms, 5)}
                className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                disabled={rooms >= 5}
              >
                <FaPlus className="h-3 w-3 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search Button */}
      <div className="w-full md:w-auto mt-4 md:mt-0">
        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="w-full md:w-auto px-6 py-2.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <FaSpinner className="animate-spin h-4 w-4" />
              Searching...
            </>
          ) : (
            <>
              <FaSearch className="h-4 w-4" />
              Check Availability
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AvailabilitySearchBar;