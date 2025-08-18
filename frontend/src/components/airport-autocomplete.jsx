"use client";

import React, { useState, useEffect, useRef } from "react";
import { airportsCodeByCity, airportsCityCodeByCity } from "../api/api";
import { MapPin } from "lucide-react";
import { debounce } from "lodash";

export default function AirportAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder,
  name,
  required = false,
  className = "",
}) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const [isSelected, setIsSelected] = useState(false);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  const fetchAirports = debounce(async (query) => {
    if (query.length < 2) {
      setResults([]);
      setIsOpen(false);
      setError("");
      return;
    }
    try {
      setLoading(true);
      setError("");
      const data = await airportsCityCodeByCity(query);
      const airports = data.cityAirports || [];
      setResults(
        airports.map((airport) => ({
          code: airport.code,
          name: airport.airportName,
          city: airport.cityName,
          country: airport.country || airport.countryCode,
        }))
      );
      setIsOpen(airports.length > 0);
      setHighlightedIndex(-1);
    } catch (err) {
      setResults([]);
      setError("Error fetching airports");
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  }, 300);

  // useEffect(() => {
  //   fetchAirports(query);
  //   return () => fetchAirports.cancel();
  // }, [query]);

  const handleKeyDown = (e) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prevIndex) => (prevIndex < results.length - 1 ? prevIndex + 1 : prevIndex));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : 0));
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      handleSelectAirport(results[highlightedIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  // const handleInputChange = (e) => {
  //   const newValue = e.target.value;
  //   setQuery(newValue);
  //   onChange(newValue);
  // };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    // console.log(newValue)
    setQuery(newValue);
    setIsSelected(false); // user typing again
    onChange(newValue);
  };

  // const handleSelectAirport = (airport) => {
  //   const displayValue = `${airport.code} - ${airport.name}, ${airport.city}`;
  //   setQuery(displayValue);
  //   onChange(displayValue);
  //   onSelect(airport);
  //   setIsOpen(false);
  //   inputRef.current?.blur();
  // };

  // const handleSelectAirport = (airport) => {
  //   const displayValue = airport.name; // Only show airport name
  //   setQuery(displayValue);
  //   onChange(displayValue);
  //   onSelect(airport);
  //   setIsSelected(true);
  //   setIsOpen(false);
  //   inputRef.current?.blur();
  // };

  const handleSelectAirport = (airport) => {
    const shortName = airport.name?.split(" ")[0]; // e.g., "Indira" from "Indira Gandhi Intl Airport"
    const displayValue = `${airport.city? airport.city : " "} (${airport.code}) - ${airport.name}`;   
    setQuery(displayValue);
    onChange(displayValue);
    onSelect(airport);
    setIsSelected(true);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        resultsRef.current &&
        !resultsRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isSelected) {
      fetchAirports(query);
    }
    return () => fetchAirports.cancel();
  }, [query, isSelected]);

  return (
    <div className="relative">
      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <MapPin className="h-5 w-5 text-orange-500" />
      </span>
      <input
        ref={inputRef}
        type="text"
        name={name}
        value={query}
        onChange={handleInputChange}
        onFocus={() => query.length >= 2 && setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`${className}`}
        required={required}
        autoComplete="off"
      />
      {loading && (
        <div className="absolute z-50 mt-1 w-full bg-white shadow-lg rounded-md py-1 text-sm text-gray-500">
          Loading...
        </div>
      )}
      {error && (
        <div className="absolute z-50 mt-1 w-full bg-white shadow-lg rounded-md py-1 text-sm text-red-500">
          {error}
        </div>
      )}
      {isOpen && results.length > 0 && (
        <div
          ref={resultsRef}
          className="absolute z-50 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base overflow-auto focus:outline-none sm:text-sm border border-gray-200"
        >
          {results.map((airport, index) => (
            <div
              key={airport.code}
              onClick={() => handleSelectAirport(airport)}
              className={`cursor-pointer select-none relative py-2 pl-3 pr-9 ${
                index === highlightedIndex ? "bg-orange-100" : "hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center">
                <span className="font-medium text-gray-900 mr-2">{airport.code}</span>
                <span className="text-gray-700 truncate">{airport.name}</span>
              </div>
              <p className="text-gray-500 text-sm truncate">
                {airport.city} {airport.country}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}







// "use client"

// import React, { useState, useEffect, useRef } from "react"
// import { searchAirports } from "../data/airports"
// import { MapPin } from "lucide-react"

// export default function AirportAutocomplete({
//   value,
//   onChange,
//   onSelect,
//   placeholder,
//   name,
//   required = false,
//   className = "", // Accept dynamic className
// }) {
//   const [query, setQuery] = useState(value)
//   const [results, setResults] = useState([])
//   const [isOpen, setIsOpen] = useState(false)
//   const [highlightedIndex, setHighlightedIndex] = useState(-1)
//   const inputRef = useRef(null)
//   const resultsRef = useRef(null)

//   useEffect(() => {
//     setQuery(value)
//   }, [value])

//   useEffect(() => {
//     if (query.length >= 2) {
//       const filteredResults = searchAirports(query)
//       setResults(filteredResults)
//       setIsOpen(filteredResults.length > 0)
//       setHighlightedIndex(-1)
//     } else {
//       setResults([])
//       setIsOpen(false)
//     }
//   }, [query])

//   const handleKeyDown = (e) => {
//     if (results.length === 0) return

//     if (e.key === "ArrowDown") {
//       e.preventDefault()
//       setHighlightedIndex((prevIndex) =>
//         prevIndex < results.length - 1 ? prevIndex + 1 : prevIndex
//       )
//     } else if (e.key === "ArrowUp") {
//       e.preventDefault()
//       setHighlightedIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : 0))
//     } else if (e.key === "Enter" && highlightedIndex >= 0) {
//       e.preventDefault()
//       handleSelectAirport(results[highlightedIndex])
//     } else if (e.key === "Escape") {
//       setIsOpen(false)
//     }
//   }

//   const handleInputChange = (e) => {
//     const newValue = e.target.value
//     setQuery(newValue)
//     onChange(newValue)
//   }

//   const handleSelectAirport = (airport) => {
//     const displayValue = `${airport.code} - ${airport.name}, ${airport.city}`
//     setQuery(displayValue)
//     onChange(displayValue)
//     onSelect(airport)
//     setIsOpen(false)
//     inputRef.current?.blur()
//   }

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (
//         resultsRef.current &&
//         !resultsRef.current.contains(event.target) &&
//         inputRef.current &&
//         !inputRef.current.contains(event.target)
//       ) {
//         setIsOpen(false)
//       }
//     }

//     document.addEventListener("mousedown", handleClickOutside)
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside)
//     }
//   }, [])

//   return (
//     <div className="relative">
//       <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//         <MapPin className="h-5 w-5 text-orange-500" />
//       </span>   
//       <input
//         ref={inputRef}
//         type="text"
//         name={name}
//         value={query}
//         onChange={handleInputChange}
//         onFocus={() => query.length >= 2 && setIsOpen(true)}
//         onKeyDown={handleKeyDown}
//         placeholder={placeholder}
//         className={`${className}`}
//         required={required}
//         autoComplete="off"
//         />

//       {isOpen && results.length > 0 && (
//         <div
//           ref={resultsRef}
//           className="absolute z-50 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base overflow-auto focus:outline-none sm:text-sm border border-gray-200"
//         >
//           {results.map((airport, index) => (
//             <div
//               key={airport.code}
//               onClick={() => handleSelectAirport(airport)}
//               className={`cursor-pointer select-none relative py-2 pl-3 pr-9 ${
//                 index === highlightedIndex ? "bg-orange-100" : "hover:bg-gray-50"
//               }`}
//             >
//               <div className="flex items-center">
//                 <span className="font-medium text-gray-900 mr-2">{airport.code}</span>
//                 <span className="text-gray-700 truncate">{airport.name}</span>
//               </div>
//               <p className="text-gray-500 text-sm truncate">
//                 {airport.city}, {airport.country}
//               </p>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   )
// }
