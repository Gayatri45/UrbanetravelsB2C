"use client"

import { useState, useRef, useEffect } from "react"
import { addDays } from "../../utils/dateUtils";
import AirportAutocomplete from "../airport-autocomplete"
// import EnhancedDatePicker from "./EnhancedDatePicker";
import { EnhancedDatePicker } from "./EnhancedDatePicker"
import extractAirportCode from "../../utils/airport-utils";
import { searchFlights, airportsCodeByCity } from "../../api/api";
import { useNavigate } from "react-router-dom";
import { Users, ArrowRightLeft, Building, User, Baby, Plane } from "lucide-react";

function SearchBox({ searchParams, setSearchParams, loading, setLoading, onSearchUpdate, setError}) {
  // Calendar state
  const navigate = useNavigate();
  // const [error, setError] = useState(null)
  const [localParams, setLocalParams] = useState(searchParams);
  const [isInternationalTrip, setIsInternationalTrip] = useState(localParams?.isInternationalTrip)
  // const [loading, setLoading] = useState(false)
  const [tripType, setTripType] = useState((localParams?.tripType))
  const [traceId, setTraceId] = useState(localParams?.traceId)
  // const [flights, setFlights] = useState([]);  
  // console.log(searchParams, tripType)  setSearchParams, tripType, setTripType, handleSearch, 

  // console.log(localParams)
  // Initialize with current date
  const [dates, setDates] = useState({
      departureDate: new Date(),
      returnDate: addDays(new Date(), 7),
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
          
    const originCode = extractAirportCode(localParams.origin);
    const destinationCode = extractAirportCode(localParams.destination);
    const originAirport = localParams.originAirport || { code: originCode };
    const destinationAirport = localParams.destinationAirport || { code: destinationCode };
    const multiCityWithDetails = localParams.multiCity.map((segment) => ({
      ...segment,
      originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
      destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
      bookingClass: localParams.bookingClass || "Economy", // ✅ Add this line
    }));
     
    const updatedSearchParams = {
      ...localParams,
      origin: originCode,
      destination: destinationCode,
      originAirport,
      destinationAirport,
       ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
   };

    // console.log(multiCityWithDetails)
    // console.log(updatedSearchParams)
    // If any leg of multi-city is international, treat as international
    const isInternationalTrip = tripType === "multi-city" ? 
    multiCityWithDetails.some(seg => seg.originAirport?.country !== "IN" || seg.destinationAirport?.country !== "IN")
    : originAirport?.country !== "IN" || destinationAirport?.country !== "IN";

    setIsInternationalTrip(isInternationalTrip)     
         try {
           let searchResponses = {};
           let traceId = `TRACE_${Date.now()}`;
     
          //  if (tripType === "one-way") {
          //    if(!isInternationalTrip){
          //      const payload = {
          //        ...updatedSearchParams,
          //        tripType: "one-way",
          //        departureDate: localParams.departureDate,
          //        returnDate: null,
          //         isInternationalTrip: isInternationalTrip
          //      };
          //      console.log("One way Payload : ", payload)
          //      const response = await searchFlights(payload);
          //      console.log("One way response : ", response)
          //      searchResponses = {
          //          outbound: response.data.pricingOptions || [],
          //          outboundSolutions: response.data.updatedPricingSolutions || [],
          //      };
          //      traceId = response.data.traceId || traceId;
          //    }else{
          //      const payload = {
          //          ...updatedSearchParams,
          //          tripType: "one-way",
          //          departureDate: localParams.departureDate,
          //          returnDate: null,
          //           isInternationalTrip: isInternationalTrip

          //        };
          //        console.log("One way Payload : ", payload)
          //        const response = await searchFlights(payload);
          //        console.log("One way response : ", response)
          //        searchResponses =  response.data.updatedPricingSolutions || [],           
          //        traceId = response.data.traceId || traceId;
          //    }        
          //  }
          //  else if (tripType === "round-trip") {
          //    if (!isInternationalTrip) {
          //      // Domestic round-trip → two separate one-way calls
    
          //      const outboundPayload = {
          //        ...updatedSearchParams,
          //        tripType: "one-way",
          //        departureDate: localParams.departureDate,
          //        returnDate: null,
          //       isInternationalTrip: isInternationalTrip

          //      };
     
          //      console.log("Round trip domestic outbound payload : ", outboundPayload)
          //      const outboundResponse = await searchFlights(outboundPayload);
          //      console.log("Round trip domestic outbound response : ", outboundResponse)    
     
          //      const returnPayload = {
          //        ...updatedSearchParams,
          //        origin: updatedSearchParams.destination,
          //        destination: updatedSearchParams.origin,
          //        originAirport: updatedSearchParams.destinationAirport,
          //        destinationAirport: updatedSearchParams.originAirport,
          //        tripType: "one-way",
          //        departureDate: dates.returnDate,
          //        returnDate: null,
          //      };
          //      console.log("Round trip domestic return payload : ", returnPayload)
          //      const returnResponse = await searchFlights(returnPayload);
          //      console.log("Round trip domestic return response : ", returnResponse)
     
          //      searchResponses = {
          //        outbound: outboundResponse.data.pricingOptions || [],
          //        outboundSolutions: outboundResponse.data.updatedPricingSolutions || [],
          //        return: returnResponse.data.pricingOptions || [],
          //        returnSolutions: returnResponse.data.updatedPricingSolutions || [],
          //      };
          //    } else {
          //      // International round-trip → one call
          //      const payload = {
          //        ...updatedSearchParams,
          //        tripType: "round-trip",
          //        departureDate: localParams.departureDate,
          //        returnDate: localParams.returnDate,
          //       isInternationalTrip: isInternationalTrip
          //      };
     
          //      console.log("Round trip international payload : ", payload)
          //      const response = await searchFlights(payload);
          //      console.log("Round trip international response : ", response)
          //      searchResponses = response.data.updatedPricingSolutions || [];
          //      traceId = response.data.traceId || traceId;
          //    }
          //  }     
          //  else if (tripType === "multi-city") {
          //    if (isInternationalTrip) {
          //      // International multi-city → 1 call
          //      const payload = {
          //        ...updatedSearchParams,
          //        tripType: "multi-city",
          //        multiCity: multiCityWithDetails,
          //       isInternationalTrip: isInternationalTrip
          //      };
     
          //      console.log("Multicity international Payload : ", payload)
          //      const response = await searchFlights(payload);
          //      console.log("Multicity international response : ", response)
          //      searchResponses = response.data.updatedPricingSolutions || [];
          //      traceId = response.data.traceId || traceId;
          //    } else {
          //      // Domestic multi-city → multiple one-way calls
          //      const responses = await Promise.all(
          //        multiCityWithDetails.map(async (segment) => {
          //          const payload = {
          //            ...segment,
          //            tripType: "one-way",
          //            origin: extractAirportCode(segment.origin),
          //            destination: extractAirportCode(segment.destination),
          //            originAirport: segment.originAirport,
          //            destinationAirport: segment.destinationAirport,
          //            departureDate: segment.departureDate,
          //            returnDate: null,
          //           isInternationalTrip: isInternationalTrip
          //          };
          //          console.log("Multicity domestic payloads of segment", segment, "is", payload)
          //          const response = await searchFlights(payload);
          //          console.log("Multicity domestic response of segment", segment, "is", response)
     
          //          const solutions = response.data.pricingOptions
          //          const pricingSolutions = response.data.updatedPricingSolutions;
          //          return { solutions, pricingSolutions }
          //        })
          //      );
     
          //      console.log(responses)
          //      searchResponses = { multiCity: responses };
          //    }
          //  }
     

                if (tripType === "one-way") {
                  if(!isInternationalTrip){
                    try{
                    const payload = {
                      ...updatedSearchParams,
                      tripType: "one-way",
                      departureDate: dates.departureDate,
                      returnDate: null,
                      isInternationalTrip: isInternationalTrip
                    };
                    console.log("One way Payload : ", payload)
                    const response = await searchFlights(payload);
                    console.log("One way response : ", response)
                    searchResponses = {
                        // outbound: response.data.pricingOptions || [],
                        outboundSolutions: response?.status === 404 ? [] : response.data.updatedPricingSolutions || [],
                    };
                    traceId = response.data.traceId || traceId;
          
                     } catch (error) {
                        console.error("Error in one-way search:", error?.message || error);

                        if (error?.response?.status === 404) {
                          console.warn("404 Not Found (one-way)");
                          searchResponses = { outboundSolutions: [] };
                        } else {
                          searchResponses = { outboundSolutions: [] };
                        }
                      }
                  }else{
          
                    try{
                    const payload = {
                        ...updatedSearchParams,
                        tripType: "one-way",
                        departureDate: dates.departureDate,
                        returnDate: null,
                        isInternationalTrip: isInternationalTrip
                      };
                      console.log("One way Payload : ", payload)
                      const response = await searchFlights(payload);
                      console.log("One way response : ", response)
                      searchResponses = response?.status === 404 ? [] : response.data.updatedPricingSolutions || [],           
                      traceId = response.data.traceId || traceId;
                    } catch (error) {
                        console.error("Error in one-way search:", error?.message || error);
                        if (error?.response?.status === 404) {
                          console.warn("404 Not Found (one-way)");
                          searchResponses = [] ;
                        } else {
                          searchResponses = [] ;
                        }
                      } 
                  }        
                }
                else if (tripType === "round-trip") {
                  if (!isInternationalTrip) {
                    // Domestic round-trip → two separate one-way calls
                    try{
                    const outboundPayload = {
                      ...updatedSearchParams,
                      tripType: "one-way",
                      departureDate: dates.departureDate,
                      returnDate: null,
                      isInternationalTrip: isInternationalTrip
                    };
          
                    console.log("Round trip domestic outbound payload : ", outboundPayload)
                    const outboundResponse = await searchFlights(outboundPayload);
                    console.log("Round trip domestic outbound response : ", outboundResponse)
          
                    const returnPayload = {
                      ...updatedSearchParams,
                      origin: updatedSearchParams.destination,
                      destination: updatedSearchParams.origin,
                      originAirport: updatedSearchParams.destinationAirport,
                      destinationAirport: updatedSearchParams.originAirport,
                      tripType: "one-way",
                      departureDate: dates.returnDate,
                      returnDate: null,
                    };
                 
                    console.log("Round trip domestic return payload : ", returnPayload)
                    const returnResponse = await searchFlights(returnPayload);
                    console.log("Round trip domestic return response : ", returnResponse)
                      
                      searchResponses = { 
                        // outbound: outboundResponse.data.pricingOptions || [],
                        outboundSolutions: outboundResponse?.status === 404 ? [] :  outboundResponse.data.updatedPricingSolutions || [],
                        // return: returnResponse.data.pricingOptions || [],
                        returnSolutions: returnResponse?.status === 404 ? [] : returnResponse.data.updatedPricingSolutions || [],
                      };
                    
                     } catch (error) {
                        console.error("Error in round-trip (domestic):", error?.message || error);
                        searchResponses = {
                          outboundSolutions: [],
                          returnSolutions: []
                        };
                      }    
                  } else {
                    // International round-trip → one call
                    const payload = {
                      ...updatedSearchParams,
                      tripType: "round-trip",
                      departureDate: dates.departureDate,
                      returnDate: dates.returnDate,
                      isInternationalTrip: isInternationalTrip
                    };
                    try {           
                      console.log("Round trip international payload : ", payload)
                      const response = await searchFlights(payload);
                      console.log("Round trip international response : ", response)
                      searchResponses = response?.status === 404 ? [] : response.data.updatedPricingSolutions || [];
                      traceId = response.data.traceId || traceId;          
                    } catch (error) {
                      console.error("Error in round-trip (international):", error?.message || error);
                      searchResponses = {
                        outboundSolutions: []
                      };
                    }          
                  }
                }
                else if (tripType === "multi-city") {
                  if (isInternationalTrip) {
                    // International multi-city → 1 call
                    const payload = {
                      ...updatedSearchParams,
                      tripType: "multi-city",
                      multiCity: multiCityWithDetails,
                      isInternationalTrip: isInternationalTrip
                    };
          
                    console.log("Multicity international Payload : ", payload)
                        try {
                          const response = await searchFlights(payload);
                          console.log("Multicity domestic response of segment", segment, "is", response);
                          searchResponses = response?.status === 400 ? [] : response.data.updatedPricingSolutions || [];
                          traceId = response.data.traceId || traceId;
          
                        } catch (error) {
                          console.error("Error in multi-city (international):", error?.message || error);
                          searchResponses =  [] ;
                        }
                              
                  } else {
                    // Domestic multi-city → multiple one-way calls
                    const responses = await Promise.all(
                    multiCityWithDetails.map(async (segment) => {
                      const payload = {
                        ...segment,
                        tripType: "one-way",
                        origin: extractAirportCode(segment.origin),
                        destination: extractAirportCode(segment.destination),
                        originAirport: segment.originAirport,
                        destinationAirport: segment.destinationAirport,
                        departureDate: segment.departureDate,
                        returnDate: null,
                        isInternationalTrip: isInternationalTrip
                      };
          
                      console.log("Multicity domestic payloads of segment", segment, "is", payload);
          
                        try {
                          const response = await searchFlights(payload);
                          console.log("Multicity domestic response of segment", segment, "is", response);
          
                          const solutions = response?.status === 400 ? [] : response.data?.pricingOptions || [];
                          const pricingSolutions = response?.status === 400 ? [] : response.data?.updatedPricingSolutions || [];
          
                          return { solutions, pricingSolutions };
          
                        }  catch (error) {
                            console.error("Error for segment:", segment, error?.message || error);
                            return { solutions: [], pricingSolutions: [] };
                          }
                      })
                    );
                    console.log(responses)
                    searchResponses = { multiCity: responses };
                  }
                }

           setTraceId(traceId);
          //  setFlights(searchResponses);
           const searchData = {
             searchParams: {
               ...updatedSearchParams,
               departureDate: dates.departureDate,
               returnDate: tripType === "one-way" ? null : dates.returnDate,
               tripType,
               isInternationalTrip,
             },
             pricingData: searchResponses,
             traceId,
           };
           console.log(searchData)
          onSearchUpdate(searchData)
          //  navigate("/flightsfilteration", { state: { searchData } });
          sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));           
         } catch (err) {
           console.error("Search Error:", err || "Failed to fetch flights");
           setError(err.response?.data?.error || "Failed to fetch flights");
         } finally {
           setLoading(false);
           setError(null);
         }
  };

  const classOptions = {
    Economy: "Economy",
    PremiumEconomy: "PremiumEconomy",
    Business: "Business",
    First: "First",   
  };

  // Handle trip type change
  const handleTripTypeChange = (type) => {

    console.log(type)
    setTripType(type)
    if (type === "one-way") {
      setSearchParams({
        ...searchParams,
        returnDate: "",
        multiCity: [],
        bookingClass: "Economy",
      })
    } else if (type === "round-trip") {
      setSearchParams({
        ...searchParams,
        multiCity: [],
        bookingClass: "Economy",
      })
    } else if (type === "multi-city") {
      setSearchParams({
        ...searchParams,
        returnDate: "",
        multiCity: [
          {
            origin: "",
            destination: "",
            departureDate: "",
          },
        ],
        bookingClass: "Economy",
      })
    }
  }

  // Add multi-city leg
  const addMultiCity = () => {
    if (localParams.multiCity.length >= 6) {
      alert("Maximum of 6 multi-city legs allowed!")
      return
    }

    // Get the last multi-city entry
    const lastEntry = localParams.multiCity[localParams.multiCity.length - 1]
    // Create a new entry with the last destination as the new origin
    const newEntry = {
      origin: lastEntry?.destination || "",
      destination: "",
      originAirport: lastEntry?.destinationAirport || null,
      departureDate: "",
      destinationAirport: null,
    }

    setLocalParams({
      ...localParams,
      multiCity: [...localParams.multiCity, newEntry],
    })
  }

  // const addMultiCity = () => {
  //   if (searchParams.multiCity.length < 6) {
  //     const lastEntry = searchParams.multiCity[searchParams.multiCity.length - 1];
  //     const newEntry = {
  //       origin: lastEntry?.destination || "",
  //       destination: "",
  //       departureDate: null,
  //       originAirport: lastEntry?.destinationAirport || null,
  //       destinationAirport: null,
  //     };
  //     setSearchParams({
  //       ...searchParams,
  //       multiCity: [...searchParams.multiCity, newEntry],
  //     });
  //   }
  // };

  // Remove multi-city leg
  const removeMultiCity = (index) => {
    if (searchParams.multiCity.length > 1) {
      const updatedMultiCity = [...searchParams.multiCity]
      updatedMultiCity.splice(index, 1)

      // If we're removing a middle segment, update the next segment's origin
      if (index < updatedMultiCity.length) {
        // If there's a previous segment, use its destination as the next segment's origin
        if (index > 0) {
          updatedMultiCity[index].origin = updatedMultiCity[index - 1].destination
        }
      }

      setSearchParams({
        ...searchParams,
        multiCity: updatedMultiCity,
      })
    } else {
      alert("At least one multi-city leg is required!")
    }
  }
  // Handle multi-city input changes
  const handleMultiCityChange = (index, field, value) => {
    if (index >= 6 || index < 0) {
      console.error("Invalid index for multi-city leg!")
      return
    }
    if (!["origin", "destination", "departureDate"].includes(field)) {
      console.error("Invalid field for multi-city leg!")
      return
    }

    const updatedMultiCity = [...localParams.multiCity]
    updatedMultiCity[index][field] = value

    // If destination is changed and there's a next segment, update its origin
    if (field === "destination" && index < updatedMultiCity.length - 1) {
      updatedMultiCity[index + 1].origin = value
    }
    setLocalParams({ ...localParams, multiCity: updatedMultiCity })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setLocalParams({
      ...localParams,
      [name]: name === "adults" || name === "children" || name === "infants" ? Number.parseInt(value) : value,
    });
  };

  const handleSelectOrigin = (airport) => {
    if (airport.code === searchParams.destination) {
      setError("Origin and destination cannot be the same.");
      return;
    }
    setError(null);
    setLocalParams({
      ...localParams,
      origin: airport.code,
      originAirport: airport,
    });
  };

  const handleSelectDestination = (airport) => {
    if (airport.code === localParams.origin) {
      setError("Origin and destination cannot be the same.");
      return;
    }
    setError(null);
    setLocalParams({
      ...localParams,
      destination: airport.code,
      destinationAirport: airport,
    });
  };

  const handleDepartureDateChange = (date, event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      let newReturnDate = dates.returnDate;
      if (dates.returnDate && dates.returnDate < date) {
        newReturnDate = addDays(date, 1);
      }
      setDates({ ...dates, departureDate: date, returnDate: newReturnDate });
      setLocalParams((prevParams) => ({
        ...prevParams,
        departureDate: date,
        returnDate: newReturnDate,
      }));
  };
    
  const handleReturnDateChange = (date, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    console.log(date)
    setDates({ ...dates, returnDate: date });
    setLocalParams({ ...localParams, returnDate: date });
  };

  const handleMultiCityDateChange = (index, date, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const updatedMultiCity = [...localParams.multiCity];
    updatedMultiCity[index] = { ...updatedMultiCity[index], departureDate: date };
    setLocalParams({ ...localParams, multiCity: updatedMultiCity });
  };

  const handleMultiCitySelect = (index, field, airport) => {
    const updatedMultiCity = [...localParams.multiCity];
    const otherField = field === "origin" ? "destination" : "origin";
    if (airport.code === updatedMultiCity[index][otherField]) {
      setError(`Origin and destination cannot be the same for segment ${index + 1}.`);
      return;
    }
    setError(null);
    updatedMultiCity[index] = {
      ...updatedMultiCity[index],
      [field]: airport.code,
      [`${field}Airport`]: airport,
    };
    setLocalParams({ ...localParams, multiCity: updatedMultiCity });
  };

  return (
    <div
      className="relative z-10 bg-white pt-3 w-full  mx-auto transform transition rounded-lg duration-300"
      data-aos="fade-up"
    >
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex border-b border-gray-200 mb-3">
          {["one-way", "round-trip", "multi-city"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTripTypeChange(type)}
              className={`flex-1 py-2 px-2 sm:px-3 text-center text-xs sm:text-sm font-semibold transition-all duration-300 ${
                tripType === type ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-blue-600"
              }`}
            >
              {type
                .split("-")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")}
            </button>
          ))}
        </div>
        {tripType === "multi-city" ? (
          <div className="space-y-3">
            {localParams.multiCity.map((city, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-3 relative bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">From</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                        <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                     <AirportAutocomplete
                      name={`origin-${index}`}
                      value={city.origin}
                      onChange={(value) => handleMultiCityChange(index, "origin", value)}
                      onSelect={(airport) => handleMultiCitySelect(index, "origin", airport)}
                      // className="w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                     
                      className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                      
                      placeholder="Enter city or airport code"
                      required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">To</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                        <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                       <AirportAutocomplete
                          name={`destination-${index}`}
                          value={city.destination}
                          onChange={(value) => handleMultiCityChange(index, "destination", value)}
                          onSelect={(airport) => handleMultiCitySelect(index, "destination", airport)}
                          className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                                            
                          placeholder="Enter city or airport code" required />
                    </div>
                  </div>               
                  <div className="w-full"> 
                      <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Departure Date</label>
                        <div className="w-full">
                          <EnhancedDatePicker
                            selectedDate={city.departureDate}
                            onChange={(date, event) => handleMultiCityDateChange(index, date, event)}
                            minDate={
                              index > 0 && localParams.multiCity[index - 1].departureDate
                                ? localParams.multiCity[index - 1].departureDate
                                : new Date()
                            }
                            placeholderText="Select departure date"
                            className="w-full pl-12 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                          />
                      </div>
                  </div>
                </div>            
                  {localParams.multiCity.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMultiCity(index)}
                    className="absolute top-3 right-3 text-red-500 hover:text-red-700 transition flex items-center text-sm sm:text-base"
                  >
                    <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Remove
                  </button>
                )}
              </div>
            ))}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 items-end">
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Adults</label>              
                  <input
                    type="number"
                    name="adults"
                    value={localParams.adults}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                   
                    required
                  />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Children</label>
                  <input
                    type="number"
                    name="children"
                    value={localParams.children}
                    onChange={handleInputChange}
                    min="0" 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                  
                  />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Infants</label>
                 <input
                    type="number"
                    name="infants"
                    value={localParams.infants}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                  
                  />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Booking Class</label> 
                  <select
                    name="bookingClass"
                    value={localParams.bookingClass}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none" >
                    {Object.entries(classOptions).map(([label, value]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
              </div>
              <button
                type="button"
                onClick={addMultiCity}
                className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
                disabled={localParams.multiCity.length >= 6}
              >
                <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add City
              </button>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <svg
                    className="animate-spin h-4 w-4 mr-1"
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
                    className="h-4 w-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                )}
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
            <div className="lg:col-span-2 mr-9">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">From</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                <AirportAutocomplete
                    name="origin"
                    value={localParams.origin}
                    onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
                    onSelect={handleSelectOrigin}
                    className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                    placeholder="Enter city or airport code" required />        
              </div>
            </div>            
            <div
              className="lg:col-span-1 absolute ml-5 mt-2 left-1/5 top-3/4 transform -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block "
               >
              <button
                type="button"
                onClick={() => {
                  if (tripType === "multi-city") return; // Prevent swap for multi-city
                  if (localParams.origin === localParams.destination) {
                    setError("Origin and destination cannot be the same.");
                    return;
                  }
                  setError(null);
                  const newLocalParams = {
                    ...localParams,
                    origin: localParams.destination,
                    destination: localParams.origin,
                    originAirport: localParams.destinationAirport,
                    destinationAirport: localParams.originAirport,
                  };
                  setLocalParams(newLocalParams);
                  setSearchParams(newLocalParams); // Update parent state as well
                }}
                className="bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all duration-300 hover:bg-orange-50 border border-gray-200"
                disabled={tripType === "multi-city"}
              >
                <ArrowRightLeft className={`h-6 w-6 ${tripType === "multi-city" ? 'text-gray-300' : 'text-orange-500'}`} />
              </button>
            </div>
            <div className="lg:col-span-2 ml-1">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">To</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                <AirportAutocomplete
                    name="destination"
                    value={localParams.destination}
                    onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
                    onSelect={handleSelectDestination}
                    className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                    placeholder="Enter city or airport code" required />             
              </div>
            </div>
            <div className="lg:col-span-1">
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Departure Date</label>
                <div className="w-full">
                <EnhancedDatePicker
                    selectedDate={localParams.departureDate}
                    onChange={(date, event) => handleDepartureDateChange(date, event)}
                    placeholderText="Select departure date"
                    monthsShown={1}
                    className="w-full pl-12 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                  
                  />
                </div>                   
            </div>
            <div className="lg:col-span-1">
               <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Return Date</label>
                <div className="w-full">
                  <EnhancedDatePicker
                    selectedDate={localParams.returnDate}
                    onChange={(date, event) => handleReturnDateChange(date, event)}
                    minDate={localParams.departureDate ? localParams.departureDate : new Date()}
                    placeholderText={tripType === "one-way" ? "Optional return date" : "Select return date"}
                    disabled={tripType === "one-way"}
                    monthsShown={1}
                    className="w-full pl-12 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  />
                </div>
            </div>
            <div className="lg:col-span-1">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Travellers</label>
              <div className="flex space-x-1">
                {/* <input
                  type="number"
                  name="adults"
                  value={localParams.adults}
                  onChange={handleInputChange}
                  min="1"
                  placeholder="A"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  required
                /> */}
                 <input
                      type="number"
                      name="adults"
                      value={localParams.adults}
                      onChange={handleInputChange}
                      min="1"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                      
                      required
                    />
                {/* <input
                  type="number"
                  name="children"
                  value={localParams.children}
                  onChange={handleInputChange}
                  min="0"
                  placeholder="C"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                /> */}

                 <input
                      type="number"
                      name="children"
                      value={localParams.children}
                      onChange={handleInputChange}
                      min="0"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                />
                {/* <input
                  type="number"
                  name="infants"
                  value={localParams.infants}
                  onChange={handleInputChange}
                  min="0"
                  placeholder="I"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                /> */}

                 <input
                      type="number"
                      name="infants"
                      value={localParams.infants}
                      onChange={handleInputChange}
                      min="0"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"

                    />
              </div>
            </div>
            <div className="lg:col-span-1">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Class</label>
              {/* <select
                name="bookingClass"
                value={localParams.bookingClass}
                onChange={handleInputChanges}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234B5563'%3E%3Cpath d='M7 10l5 5 5-5H7z'/%3E%3C/svg%3E\")",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 0.5rem center",
                  backgroundSize: "1rem",
                }}
              >
                {Object.entries(classOptions).map(([label, value]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select> */}

               <select
                      name="bookingClass"
                      value={localParams.bookingClass}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm appearance-none"
                    >
                      {Object.entries(classOptions).map(([label, value]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
            </div>
            <div className="lg:col-span-1 flex items-end">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <svg
                    className="animate-spin h-4 w-4 mr-1"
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
                    className="h-4 w-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                )}
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}

export default SearchBox



// function SearchBox({ searchParams, setSearchParams, loading, setLoading, onSearchUpdate }) {
//   const navigate = useNavigate()
//   const [error, setError] = useState(null)
//   const [localParams, setLocalParams] = useState(searchParams)
//   const [isInternationalTrip, setIsInternationalTrip] = useState(localParams?.isInternationalTrip)
//   const [tripType, setTripType] = useState(localParams?.tripType)
//   const [traceId, setTraceId] = useState(localParams?.traceId)

//   const [dates, setDates] = useState({
//     departureDate: new Date(),
//     returnDate: addDays(new Date(), 7),
//   })

//   const handleSearch = async (e) => {
//     e.preventDefault()
//     setLoading(true)
//     setError(null)

//     const originCode = extractAirportCode(localParams.origin)
//     const destinationCode = extractAirportCode(localParams.destination)
//     const originAirport = localParams.originAirport || { code: originCode }
//     const destinationAirport = localParams.destinationAirport || { code: destinationCode }

//     const multiCityWithDetails = localParams.multiCity.map((segment) => ({
//       ...segment,
//       originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
//       destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
//       bookingClass: localParams.bookingClass || "Economy",
//     }))

//     const updatedSearchParams = {
//       ...localParams,
//       origin: originCode,
//       destination: destinationCode,
//       originAirport,
//       destinationAirport,
//       ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
//     }

//     console.log(multiCityWithDetails)
//     console.log(updatedSearchParams)

//     const isInternationalTrip =
//       tripType === "multi-city"
//         ? multiCityWithDetails.some(
//             (seg) => seg.originAirport?.country !== "IN" || seg.destinationAirport?.country !== "IN",
//           )
//         : originAirport?.country !== "IN" || destinationAirport?.country !== "IN"

//     setIsInternationalTrip(isInternationalTrip)

//     try {
//       let searchResponses = {}
//       let traceId = `TRACE_${Date.now()}`

//       if (tripType === "one-way") {
//         if (!isInternationalTrip) {
//           const payload = {
//             ...updatedSearchParams,
//             tripType: "one-way",
//             departureDate: localParams.departureDate,
//             returnDate: null,
//             isInternationalTrip: isInternationalTrip,
//           }
//           console.log("One way Payload : ", payload)
//           const response = await searchFlights(payload)
//           console.log("One way response : ", response)
//           searchResponses = {
//             outbound: response.data.pricingOptions || [],
//             outboundSolutions: response.data.updatedPricingSolutions || [],
//           }
//           traceId = response.data.traceId || traceId
//         } else {
//           const payload = {
//             ...updatedSearchParams,
//             tripType: "one-way",
//             departureDate: localParams.departureDate,
//             returnDate: null,
//             isInternationalTrip: isInternationalTrip,
//           }
//           console.log("One way Payload : ", payload)
//           const response = await searchFlights(payload)
//           console.log("One way response : ", response)
//           searchResponses = response.data.updatedPricingSolutions || []
//           traceId = response.data.traceId || traceId
//         }
//       } else if (tripType === "round-trip") {
//         if (!isInternationalTrip) {
//           const outboundPayload = {
//             ...updatedSearchParams,
//             tripType: "one-way",
//             departureDate: localParams.departureDate,
//             returnDate: null,
//             isInternationalTrip: isInternationalTrip,
//           }
//           console.log("Round trip domestic outbound payload : ", outboundPayload)
//           const outboundResponse = await searchFlights(outboundPayload)
//           console.log("Round trip domestic outbound response : ", outboundResponse)

//           const returnPayload = {
//             ...updatedSearchParams,
//             origin: updatedSearchParams.destination,
//             destination: updatedSearchParams.origin,
//             originAirport: updatedSearchParams.destinationAirport,
//             destinationAirport: updatedSearchParams.originAirport,
//             tripType: "one-way",
//             departureDate: dates.returnDate,
//             returnDate: null,
//           }
//           console.log("Round trip domestic return payload : ", returnPayload)
//           const returnResponse = await searchFlights(returnPayload)
//           console.log("Round trip domestic return response : ", returnResponse)

//           searchResponses = {
//             outbound: outboundResponse.data.pricingOptions || [],
//             outboundSolutions: outboundResponse.data.updatedPricingSolutions || [],
//             return: returnResponse.data.pricingOptions || [],
//             returnSolutions: returnResponse.data.updatedPricingSolutions || [],
//           }
//         } else {
//           const payload = {
//             ...updatedSearchParams,
//             tripType: "round-trip",
//             departureDate: localParams.departureDate,
//             returnDate: localParams.returnDate,
//             isInternationalTrip: isInternationalTrip,
//           }
//           console.log("Round trip international payload : ", payload)
//           const response = await searchFlights(payload)
//           console.log("Round trip international response : ", response)
//           searchResponses = response.data.updatedPricingSolutions || []
//           traceId = response.data.traceId || traceId
//         }
//       } else if (tripType === "multi-city") {
//         if (isInternationalTrip) {
//           const payload = {
//             ...updatedSearchParams,
//             tripType: "multi-city",
//             multiCity: multiCityWithDetails,
//             isInternationalTrip: isInternationalTrip,
//           }
//           console.log("Multicity international Payload : ", payload)
//           const response = await searchFlights(payload)
//           console.log("Multicity international response : ", response)
//           searchResponses = response.data.updatedPricingSolutions || []
//           traceId = response.data.traceId || traceId
//         } else {
//           const responses = await Promise.all(
//             multiCityWithDetails.map(async (segment) => {
//               const payload = {
//                 ...segment,
//                 tripType: "one-way",
//                 origin: extractAirportCode(segment.origin),
//                 destination: extractAirportCode(segment.destination),
//                 originAirport: segment.originAirport,
//                 destinationAirport: segment.destinationAirport,
//                 departureDate: segment.departureDate,
//                 returnDate: null,
//                 isInternationalTrip: isInternationalTrip,
//               }
//               console.log("Multicity domestic payloads of segment", segment, "is", payload)
//               const response = await searchFlights(payload)
//               console.log("Multicity domestic response of segment", segment, "is", response)
//               const solutions = response.data.pricingOptions
//               const pricingSolutions = response.data.updatedPricingSolutions
//               return { solutions, pricingSolutions }
//             }),
//           )
//           console.log(responses)
//           searchResponses = { multiCity: responses }
//         }
//       }

//       setTraceId(traceId)

//       const searchData = {
//         searchParams: {
//           ...updatedSearchParams,
//           departureDate: dates.departureDate,
//           returnDate: tripType === "one-way" ? null : dates.returnDate,
//           tripType,
//           isInternationalTrip,
//         },
//         pricingData: searchResponses,
//         traceId,
//       }
//       console.log(searchData)
//       onSearchUpdate(searchData)
//       sessionStorage.setItem("flightSearchData", JSON.stringify(searchData))
//     } catch (err) {
//       console.error("Search Error:", err || "Failed to fetch flights")
//       setError(err.response?.data?.error || "Failed to fetch flights")
//     } finally {
//       setLoading(false)
//     }
//   }

//   const classOptions = {
//     Economy: "Economy",
//     PremiumEconomy: "PremiumEconomy",
//     Business: "Business",
//     First: "First",
//   }

//   const handleTripTypeChange = (type) => {
//     console.log(type)
//     setTripType(type)
//     if (type === "one-way") {
//       setSearchParams({
//         ...searchParams,
//         returnDate: "",
//         multiCity: [],
//         bookingClass: "Economy",
//       })
//     } else if (type === "round-trip") {
//       setSearchParams({
//         ...searchParams,
//         multiCity: [],
//         bookingClass: "Economy",
//       })
//     } else if (type === "multi-city") {
//       setSearchParams({
//         ...searchParams,
//         returnDate: "",
//         multiCity: [
//           {
//             origin: "",
//             destination: "",
//             departureDate: "",
//           },
//         ],
//         bookingClass: "Economy",
//       })
//     }
//   }

//   const addMultiCity = () => {
//     if (localParams.multiCity.length >= 6) {
//       alert("Maximum of 6 multi-city legs allowed!")
//       return
//     }
//     const lastEntry = localParams.multiCity[localParams.multiCity.length - 1]
//     const newEntry = {
//       origin: lastEntry?.destination || "",
//       destination: "",
//       originAirport: lastEntry?.destinationAirport || null,
//       departureDate: "",
//       destinationAirport: null,
//     }
//     setLocalParams({
//       ...localParams,
//       multiCity: [...localParams.multiCity, newEntry],
//     })
//   }

//   const removeMultiCity = (index) => {
//     if (searchParams.multiCity.length > 1) {
//       const updatedMultiCity = [...searchParams.multiCity]
//       updatedMultiCity.splice(index, 1)
//       if (index < updatedMultiCity.length) {
//         if (index > 0) {
//           updatedMultiCity[index].origin = updatedMultiCity[index - 1].destination
//         }
//       }
//       setSearchParams({
//         ...searchParams,
//         multiCity: updatedMultiCity,
//       })
//     } else {
//       alert("At least one multi-city leg is required!")
//     }
//   }

//   const handleMultiCityChange = (index, field, value) => {
//     if (index >= 6 || index < 0) {
//       console.error("Invalid index for multi-city leg!")
//       return
//     }
//     if (!["origin", "destination", "departureDate"].includes(field)) {
//       console.error("Invalid field for multi-city leg!")
//       return
//     }
//     const updatedMultiCity = [...localParams.multiCity]
//     updatedMultiCity[index][field] = value
//     if (field === "destination" && index < updatedMultiCity.length - 1) {
//       updatedMultiCity[index + 1].origin = value
//     }
//     setLocalParams({ ...localParams, multiCity: updatedMultiCity })
//   }

//   const handleInputChange = (e) => {
//     const { name, value } = e.target
//     setLocalParams({
//       ...localParams,
//       [name]: name === "adults" || name === "children" || name === "infants" ? Number.parseInt(value) : value,
//     })
//   }

//   const handleSelectOrigin = (airport) => {
//     if (airport.code === searchParams.destination) {
//       setError("Origin and destination cannot be the same.")
//       return
//     }
//     setError(null)
//     setLocalParams({
//       ...localParams,
//       origin: airport.code,
//       originAirport: airport,
//     })
//   }

//   const handleSelectDestination = (airport) => {
//     if (airport.code === localParams.origin) {
//       setError("Origin and destination cannot be the same.")
//       return
//     }
//     setError(null)
//     setLocalParams({
//       ...localParams,
//       destination: airport.code,
//       destinationAirport: airport,
//     })
//   }

//   const handleDepartureDateChange = (date, event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     let newReturnDate = dates.returnDate
//     if (dates.returnDate && dates.returnDate < date) {
//       newReturnDate = addDays(date, 1)
//     }
//     setDates({ ...dates, departureDate: date, returnDate: newReturnDate })
//     setLocalParams((prevParams) => ({
//       ...prevParams,
//       departureDate: date,
//       returnDate: newReturnDate,
//     }))
//   }

//   const handleReturnDateChange = (date, event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     console.log(date)
//     setDates({ ...dates, returnDate: date })
//     setLocalParams({ ...localParams, returnDate: date })
//   }

//   const handleMultiCityDateChange = (index, date, event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     const updatedMultiCity = [...localParams.multiCity]
//     updatedMultiCity[index] = { ...updatedMultiCity[index], departureDate: date }
//     setLocalParams({ ...localParams, multiCity: updatedMultiCity })
//   }

//   const handleMultiCitySelect = (index, field, airport) => {
//     const updatedMultiCity = [...localParams.multiCity]
//     const otherField = field === "origin" ? "destination" : "origin"
//     if (airport.code === updatedMultiCity[index][otherField]) {
//       setError(`Origin and destination cannot be the same for segment ${index + 1}.`)
//       return
//     }
//     setError(null)
//     updatedMultiCity[index] = {
//       ...updatedMultiCity[index],
//       [field]: airport.code,
//       [`${field}Airport`]: airport,
//     }
//     setLocalParams({ ...localParams, multiCity: updatedMultiCity })
//   }

//   return (
//     <div
//       className="relative z-10 bg-white responsive-spacing shadow-md w-full mx-auto transform transition hover:shadow-md duration-300"
//       data-aos="fade-up"
//     >
//       <form onSubmit={handleSearch} className="space-y-2 sm:space-y-3">
//         <div className="flex border-b border-gray-200 mb-2 sm:mb-3">
//           {["one-way", "round-trip", "multi-city"].map((type) => (
//             <button
//               key={type}
//               type="button"
//               onClick={() => handleTripTypeChange(type)}
//               className={`flex-1 py-1.5 sm:py-2 px-2 sm:px-3 text-center responsive-text-sm font-semibold transition-all duration-300 ${
//                 tripType === type ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-blue-600"
//               }`}
//             >
//               {type
//                 .split("-")
//                 .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//                 .join(" ")}
//             </button>
//           ))}
//         </div>

//         {tripType === "multi-city" ? (
//           <div className="space-y-2 sm:space-y-3">
//             {localParams.multiCity.map((city, index) => (
//               <div
//                 key={index}
//                 className="border border-gray-200 rounded-lg responsive-spacing-sm relative bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
//                 data-aos="fade-up"
//                 data-aos-delay={index * 100}
//               >
//                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">From</label>
//                     <div className="relative">
//                       <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
//                         <svg
//                           className="h-3 w-3 sm:h-4 sm:w-4 text-blue-500"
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
//                       <AirportAutocomplete
//                         name={`origin-${index}`}
//                         value={city.origin}
//                         onChange={(value) => handleMultiCityChange(index, "origin", value)}
//                         onSelect={(airport) => handleMultiCitySelect(index, "origin", airport)}
//                         className="w-full pl-6 sm:pl-8 pr-2 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                         placeholder="Enter city or airport code"
//                         required
//                       />
//                     </div>
//                   </div>
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">To</label>
//                     <div className="relative">
//                       <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
//                         <svg
//                           className="h-3 w-3 sm:h-4 sm:w-4 text-blue-500"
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
//                       <AirportAutocomplete
//                         name={`destination-${index}`}
//                         value={city.destination}
//                         onChange={(value) => handleMultiCityChange(index, "destination", value)}
//                         onSelect={(airport) => handleMultiCitySelect(index, "destination", airport)}
//                         className="w-full pl-6 sm:pl-8 pr-2 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                         placeholder="Enter city or airport code"
//                         required
//                       />
//                     </div>
//                   </div>
//                   <div className="w-full">
//                     <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Departure Date</label>
//                     <div className="w-full">
//                       <EnhancedDatePicker
//                         selectedDate={city.departureDate}
//                         onChange={(date, event) => handleMultiCityDateChange(index, date, event)}
//                         minDate={
//                           index > 0 && localParams.multiCity[index - 1].departureDate
//                             ? localParams.multiCity[index - 1].departureDate
//                             : new Date()
//                         }
//                         placeholderText="Select departure date"
//                         className="w-full pl-8 sm:pl-12 pr-2 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                       />
//                     </div>
//                   </div>
//                 </div>
//                 {localParams.multiCity.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() => removeMultiCity(index)}
//                     className="absolute top-2 sm:top-3 right-2 sm:right-3 text-red-500 hover:text-red-700 transition flex items-center responsive-text-sm"
//                   >
//                     <svg className="h-4 w-4 sm:h-5 sm:w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                     </svg>
//                     Remove
//                   </button>
//                 )}
//               </div>
//             ))}
//             <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 items-end">
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Adults</label>
//                 <input
//                   type="number"
//                   name="adults"
//                   value={localParams.adults}
//                   onChange={handleInputChange}
//                   min="1"
//                   className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Children</label>
//                 <input
//                   type="number"
//                   name="children"
//                   value={localParams.children}
//                   onChange={handleInputChange}
//                   min="0"
//                   className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                 />
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Infants</label>
//                 <input
//                   type="number"
//                   name="infants"
//                   value={localParams.infants}
//                   onChange={handleInputChange}
//                   min="0"
//                   className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                 />
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Booking Class</label>
//                 <select
//                   name="bookingClass"
//                   value={localParams.bookingClass}
//                   onChange={handleInputChange}
//                   className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm appearance-none"
//                 >
//                   {Object.entries(classOptions).map(([label, value]) => (
//                     <option key={value} value={value}>
//                       {label}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <button
//                 type="button"
//                 onClick={addMultiCity}
//                 className="w-full bg-blue-600 text-white py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center responsive-text-sm disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
//                 disabled={localParams.multiCity.length >= 6}
//               >
//                 <svg className="h-3 w-3 sm:h-4 sm:w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
//                 </svg>
//                 Add City
//               </button>
//               <button
//                 type="submit"
//                 className="w-full bg-blue-600 text-white py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center responsive-text-sm shadow-md"
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <svg
//                     className="animate-spin h-3 w-3 sm:h-4 sm:w-4 mr-1"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                 ) : (
//                   <svg
//                     className="h-3 w-3 sm:h-4 sm:w-4 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                     />
//                   </svg>
//                 )}
//                 {loading ? "Searching..." : "Search"}
//               </button>
//             </div>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
//             <div className="lg:col-span-2">
//               <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">From</label>
//               <div className="relative">
//                 <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
//                   <svg
//                     className="h-3 w-3 sm:h-4 sm:w-4 text-blue-500"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                     />
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                     />
//                   </svg>
//                 </span>
//                 <AirportAutocomplete
//                   name="origin"
//                   value={localParams.origin}
//                   onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
//                   onSelect={handleSelectOrigin}
//                   className="w-full pl-6 sm:pl-8 pr-2 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 />
//               </div>
//             </div>
//             <div className="lg:col-span-2">
//               <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">To</label>
//               <div className="relative">
//                 <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
//                   <svg
//                     className="h-3 w-3 sm:h-4 sm:w-4 text-blue-500"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//                     />
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//                     />
//                   </svg>
//                 </span>
//                 <AirportAutocomplete
//                   name="destination"
//                   value={localParams.destination}
//                   onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
//                   onSelect={handleSelectDestination}
//                   className="w-full pl-6 sm:pl-8 pr-2 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 />
//               </div>
//             </div>
//             <div className="lg:col-span-1">
//               <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Departure Date</label>
//               <div className="w-full">
//                 <EnhancedDatePicker
//                   selectedDate={localParams.departureDate}
//                   onChange={(date, event) => handleDepartureDateChange(date, event)}
//                   placeholderText="Select departure date"
//                   monthsShown={1}
//                   className="w-full pl-8 sm:pl-12 pr-2 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                 />
//               </div>
//             </div>
//             <div className="lg:col-span-1">
//               <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Return Date</label>
//               <div className="w-full">
//                 <EnhancedDatePicker
//                   selectedDate={localParams.returnDate}
//                   onChange={(date, event) => handleReturnDateChange(date, event)}
//                   minDate={localParams.departureDate ? localParams.departureDate : new Date()}
//                   placeholderText={tripType === "one-way" ? "Optional return date" : "Select return date"}
//                   disabled={tripType === "one-way"}
//                   monthsShown={1}
//                   className="w-full pl-8 sm:pl-12 pr-2 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                 />
//               </div>
//             </div>
//             <div className="lg:col-span-1">
//               <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Travellers</label>
//               <div className="flex space-x-1">
//                 <input
//                   type="number"
//                   name="adults"
//                   value={localParams.adults}
//                   onChange={handleInputChange}
//                   min="1"
//                   className="w-1/3 p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                   required
//                 />
//                 <input
//                   type="number"
//                   name="children"
//                   value={localParams.children}
//                   onChange={handleInputChange}
//                   min="0"
//                   className="w-1/3 p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                 />
//                 <input
//                   type="number"
//                   name="infants"
//                   value={localParams.infants}
//                   onChange={handleInputChange}
//                   min="0"
//                   className="w-1/3 p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm"
//                 />
//               </div>
//             </div>
//             <div className="lg:col-span-1">
//               <label className="block text-gray-700 font-semibold mb-1 responsive-text-sm">Class</label>
//               <select
//                 name="bookingClass"
//                 value={localParams.bookingClass}
//                 onChange={handleInputChange}
//                 className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow responsive-text-sm appearance-none"
//               >
//                 {Object.entries(classOptions).map(([label, value]) => (
//                   <option key={value} value={value}>
//                     {label}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="lg:col-span-1 flex items-end">
//               <button
//                 type="submit"
//                 className="w-full bg-blue-600 text-white py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center responsive-text-sm shadow-md"
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <svg
//                     className="animate-spin h-3 w-3 sm:h-4 sm:w-4 mr-1"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                 ) : (
//                   <svg
//                     className="h-3 w-3 sm:h-4 sm:w-4 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                     />
//                   </svg>
//                 )}
//                 {loading ? "Searching..." : "Search"}
//               </button>
//             </div>
//           </div>
//         )}
//       </form>
//     </div>
//   )
// }

// export default SearchBox





















function SearchBoxsss({ searchParams, setSearchParams }) {
  // Calendar state

  console.log(searchParams)
  const [showCalendar, setShowCalendar] = useState(false)
  const [activeCalendarField, setActiveCalendarField] = useState(null)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const calendarRef = useRef(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [tripType, setTripType] = useState((searchParams?.tripType))
  const [traceId, setTraceId] = useState(searchParams?.traceId)

  // console.log(searchParams, tripType)  setSearchParams, tripType, setTripType, handleSearch, 
  const handleSearch = async (e) => {
         e.preventDefault();
         setLoading(true);
         setError(null);
     
         const originCode = extractAirportCode(searchParams.origin);
         const destinationCode = extractAirportCode(searchParams.destination);
         const originAirport = searchParams.originAirport || { code: originCode };
         const destinationAirport = searchParams.destinationAirport || { code: destinationCode };
         const multiCityWithDetails = searchParams.multiCity.map((segment) => ({
           ...segment,
           originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
           destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
           bookingClass: searchParams.bookingClass || "Economy", // ✅ Add this line
         }));
     
         const updatedSearchParams = {
           ...searchParams,
           origin: originCode,
           destination: destinationCode,
           originAirport,
           destinationAirport,
           ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
         };
     
         // If any leg of multi-city is international, treat as international
         const isInternationalTrip = tripType === "multi-city"
           ? multiCityWithDetails.some(seg =>
               seg.originAirport?.country !== "IN" || seg.destinationAirport?.country !== "IN"
             )
           : originAirport?.country !== "IN" || destinationAirport?.country !== "IN";
     
         try {
           let searchResponses = {};
           let traceId = `TRACE_${Date.now()}`;
     
           if (tripType === "one-way") {
             if(!isInternationalTrip){
               const payload = {
                 ...updatedSearchParams,
                 tripType: "one-way",
                 departureDate: dates.departureDate,
                 returnDate: null,
               };
               console.log("One way Payload : ", payload)
               const response = await searchFlights(payload);
               console.log("One way response : ", response)
               searchResponses = {
                   outbound: response.data.pricingOptions || [],
                   outboundSolutions: response.data.updatedPricingSolutions || [],
               };
               traceId = response.data.traceId || traceId;
             }else{
               const payload = {
                   ...updatedSearchParams,
                   tripType: "one-way",
                   departureDate: dates.departureDate,
                   returnDate: null,
                 };
                 console.log("One way Payload : ", payload)
                 const response = await searchFlights(payload);
                 console.log("One way response : ", response)
                 searchResponses =  response.data.updatedPricingSolutions || [],           
                 traceId = response.data.traceId || traceId;
             }        
           }
           else if (tripType === "round-trip") {
             if (!isInternationalTrip) {
               // Domestic round-trip → two separate one-way calls
     
               const outboundPayload = {
                 ...updatedSearchParams,
                 tripType: "one-way",
                 departureDate: dates.departureDate,
                 returnDate: null,
               };
     
               console.log("Round trip domestic outbound payload : ", outboundPayload)
               const outboundResponse = await searchFlights(outboundPayload);
               console.log("Round trip domestic outbound response : ", outboundResponse)
     
     
               const returnPayload = {
                 ...updatedSearchParams,
                 origin: updatedSearchParams.destination,
                 destination: updatedSearchParams.origin,
                 originAirport: updatedSearchParams.destinationAirport,
                 destinationAirport: updatedSearchParams.originAirport,
                 tripType: "one-way",
                 departureDate: dates.returnDate,
                 returnDate: null,
               };
               console.log("Round trip domestic return payload : ", returnPayload)
               const returnResponse = await searchFlights(returnPayload);
               console.log("Round trip domestic return response : ", returnResponse)
     
               searchResponses = {
                 outbound: outboundResponse.data.pricingOptions || [],
                 outboundSolutions: outboundResponse.data.updatedPricingSolutions || [],
                 return: returnResponse.data.pricingOptions || [],
                 returnSolutions: returnResponse.data.updatedPricingSolutions || [],
               };
             } else {
               // International round-trip → one call
               const payload = {
                 ...updatedSearchParams,
                 tripType: "round-trip",
                 departureDate: dates.departureDate,
                 returnDate: dates.returnDate,
               };
     
               console.log("Round trip international payload : ", payload)
               const response = await searchFlights(payload);
               console.log("Round trip international response : ", response)
               searchResponses = response.data.updatedPricingSolutions || [];
               traceId = response.data.traceId || traceId;
             }
           }
     
           else if (tripType === "multi-city") {
             if (isInternationalTrip) {
               // International multi-city → 1 call
               const payload = {
                 ...updatedSearchParams,
                 tripType: "multi-city",
                 multiCity: multiCityWithDetails,
               };
     
               console.log("Multicity international Payload : ", payload)
               const response = await searchFlights(payload);
               console.log("Multicity international response : ", response)
               searchResponses = response.data.updatedPricingSolutions || [];
               traceId = response.data.traceId || traceId;
             } else {
               // Domestic multi-city → multiple one-way calls
               const responses = await Promise.all(
                 multiCityWithDetails.map(async (segment) => {
                   const payload = {
                     ...segment,
                     tripType: "one-way",
                     origin: extractAirportCode(segment.origin),
                     destination: extractAirportCode(segment.destination),
                     originAirport: segment.originAirport,
                     destinationAirport: segment.destinationAirport,
                     departureDate: segment.departureDate,
                     returnDate: null,
                   };
                   console.log("Multicity domestic payloads of segment", segment, "is", payload)
                   const response = await searchFlights(payload);
                   console.log("Multicity domestic response of segment", segment, "is", response)
     
                   const solutions = response.data.pricingOptions
                   const pricingSolutions = response.data.updatedPricingSolutions;
                   return { solutions, pricingSolutions }
                 })
               );
     
               console.log(responses)
               searchResponses = { multiCity: responses };
             }
           }
     
           setTraceId(traceId);
           setFlights(searchResponses);
     
           const searchData = {
             searchParams: {
               ...updatedSearchParams,
               departureDate: dates.departureDate,
               returnDate: tripType === "one-way" ? null : dates.returnDate,
               tripType,
               isInternationalTrip,
             },
             pricingData: searchResponses,
             traceId,
           };
     
           console.log(searchData)
           navigate("/flightsfilteration", { state: { searchData } });
           sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));
         } catch (err) {
           console.error("Search Error:", err || "Failed to fetch flights");
           setError(err.response?.data?.error || "Failed to fetch flights");
         } finally {
           setLoading(false);
         }
  };

  const classOptions = {
    Economy: "Economy",
    PremiumEconomy: "PremiumEconomy",
    Business: "Business",
    First: "First",   
  };

  // Handle input changes
  // const handleInputChange = (e) => {
  //   const { name, value, type, checked } = e.target
  //   setSearchParams({
  //     ...searchParams,
  //     [name]: type === "checkbox" ? checked : value,
  //   })
  // }

  const handleInputChanges = (e) => {
    const { name, value } = e.target
    setSearchParams((prev) => ({
      ...prev,
      [name]: value,
    }))
  }
  // Handle trip type change
  const handleTripTypeChange = (type) => {

    console.log(type)
    setTripType(type)
    if (type === "one-way") {
      setSearchParams({
        ...searchParams,
        returnDate: "",
        multiCity: [],
        bookingClass: "Economy",
      })
    } else if (type === "round-trip") {
      setSearchParams({
        ...searchParams,
        multiCity: [],
        bookingClass: "Economy",
      })
    } else if (type === "multi-city") {
      setSearchParams({
        ...searchParams,
        returnDate: "",
        multiCity: [
          {
            origin: "",
            destination: "",
            departureDate: "",
          },
        ],
        bookingClass: "Economy",
      })
    }
  }

  // Add multi-city leg
  const addMultiCity = () => {
    if (searchParams.multiCity.length >= 6) {
      alert("Maximum of 6 multi-city legs allowed!")
      return
    }

    // Get the last multi-city entry
    const lastEntry = searchParams.multiCity[searchParams.multiCity.length - 1]

    // Create a new entry with the last destination as the new origin
    const newEntry = {
      origin: lastEntry?.destination || "",
      destination: "",
      departureDate: "",
    }

    setSearchParams({
      ...searchParams,
      multiCity: [...searchParams.multiCity, newEntry],
    })
  }

  // Remove multi-city leg
  const removeMultiCity = (index) => {
    if (searchParams.multiCity.length > 1) {
      const updatedMultiCity = [...searchParams.multiCity]
      updatedMultiCity.splice(index, 1)

      // If we're removing a middle segment, update the next segment's origin
      if (index < updatedMultiCity.length) {
        // If there's a previous segment, use its destination as the next segment's origin
        if (index > 0) {
          updatedMultiCity[index].origin = updatedMultiCity[index - 1].destination
        }
      }

      setSearchParams({
        ...searchParams,
        multiCity: updatedMultiCity,
      })
    } else {
      alert("At least one multi-city leg is required!")
    }
  }
  // Handle multi-city input changes
  const handleMultiCityChange = (index, field, value) => {
    if (index >= 6 || index < 0) {
      console.error("Invalid index for multi-city leg!")
      return
    }
    if (!["origin", "destination", "departureDate"].includes(field)) {
      console.error("Invalid field for multi-city leg!")
      return
    }

    const updatedMultiCity = [...searchParams.multiCity]
    updatedMultiCity[index][field] = value

    // If destination is changed and there's a next segment, update its origin
    if (field === "destination" && index < updatedMultiCity.length - 1) {
      updatedMultiCity[index + 1].origin = value
    }

    setSearchParams({ ...searchParams, multiCity: updatedMultiCity })
  }

  // Calendar functionality
  const openCalendar = (fieldName, multiCityIndex = null) => {
    setActiveCalendarField({ name: fieldName, multiCityIndex })
    setShowCalendar(true)
  }

  const closeCalendar = () => {
    setShowCalendar(false)
    setActiveCalendarField(null)
  }

  // Format date for display (DD/MM/YYYY)
  const formatDisplayDate = (dateString) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    const day = date.getDate().toString().padStart(2, "0")
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
  }

  // Format date to YYYY-MM-DD string using local date components
  const formatDateToString = (date) => {
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const day = date.getDate().toString().padStart(2, "0")
    return `${year}-${month}-${day}`
  }
  
  // Update date value with validation
  const handleDateSelect = (date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const selectedDateNormalized = new Date(date)
    selectedDateNormalized.setHours(0, 0, 0, 0)

    if (selectedDateNormalized < today) {
      alert("Cannot select past dates!")
      return
    }

    if (activeCalendarField?.name === "returnDate" && searchParams.departureDate) {
      const departureDate = new Date(searchParams.departureDate)
      departureDate.setHours(0, 0, 0, 0)
      if (selectedDateNormalized <= departureDate) {
        alert("Return date must be after departure date!")
        return
      }
    }

    if (activeCalendarField?.name === "departureDate" && searchParams.returnDate) {
      const returnDate = new Date(searchParams.returnDate)
      returnDate.setHours(0, 0, 0, 0)
      if (selectedDateNormalized >= returnDate) {
        setSearchParams({
          ...searchParams,
          returnDate: "",
          departureDate: formatDateToString(selectedDateNormalized),
        })
        setSelectedDate(selectedDateNormalized)
        closeCalendar()
        return
      }
    }

    if (activeCalendarField?.multiCityIndex !== null) {
      const multiCityIndex = activeCalendarField.multiCityIndex
      const prevLeg = multiCityIndex > 0 ? searchParams.multiCity[multiCityIndex - 1] : null

      if (prevLeg && prevLeg.departureDate) {
        const prevDepartureDate = new Date(prevLeg.departureDate)
        prevDepartureDate.setHours(0, 0, 0, 0)
        if (selectedDateNormalized <= prevDepartureDate) {
          alert("Each leg must depart after the previous leg!")
          return
        }
      }

      const nextLeg =
        multiCityIndex < searchParams.multiCity.length - 1 ? searchParams.multiCity[multiCityIndex + 1] : null
      if (nextLeg && nextLeg.departureDate) {
        const nextDepartureDate = new Date(nextLeg.departureDate)
        nextDepartureDate.setHours(0, 0, 0, 0)
        if (selectedDateNormalized >= nextDepartureDate) {
          alert("Departure date must be before next leg's departure date!")
          return
        }
      }
    }

    const formattedDate = formatDateToString(selectedDateNormalized)

    if (activeCalendarField) {
      if (activeCalendarField.multiCityIndex !== null) {
        handleMultiCityChange(activeCalendarField.multiCityIndex, activeCalendarField.name, formattedDate)
      } else {
        setSearchParams({
          ...searchParams,
          [activeCalendarField.name]: formattedDate,
        })
      }
    }

    setSelectedDate(selectedDateNormalized)
    closeCalendar()
  }

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
  }

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstDayOfMonth = new Date(year, month, 1).getDay()

    const prevMonthLastDay = new Date(year, month, 0).getDate()
    const prevMonthDays = []
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      prevMonthDays.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
      })
    }

    const currentMonthDays = []
    for (let i = 1; i <= daysInMonth; i++) {
      currentMonthDays.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      })
    }

    const days = [...prevMonthDays, ...currentMonthDays]

    const remainingDays = 42 - days.length
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      })
    }

    return days
  }

  const getMonthName = (date) => {
    return date.toLocaleString("default", { month: "long" })
  }

  const isDateSelected = (date) => {
    if (!selectedDate) return false
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    )
  }

  const isToday = (date) => {
    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  }

  const isDateDisabled = (date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const normalizedDate = new Date(date)
    normalizedDate.setHours(0, 0, 0, 0)

    if (normalizedDate < today) {
      return true
    }

    if (activeCalendarField?.name === "returnDate" && searchParams.departureDate) {
      const departureDate = new Date(searchParams.departureDate)
      departureDate.setHours(0, 0, 0, 0)
      if (normalizedDate <= departureDate) {
        return true
      }
    }

    if (activeCalendarField?.multiCityIndex !== null) {
      const multiCityIndex = activeCalendarField.multiCityIndex
      const prevLeg = multiCityIndex > 0 ? searchParams.multiCity[multiCityIndex - 1] : null
      if (prevLeg && prevLeg.departureDate) {
        const prevDepartureDate = new Date(prevLeg.departureDate)
        prevDepartureDate.setHours(0, 0, 0, 0)
        if (normalizedDate <= prevDepartureDate) {
          return true
        }
      }

      const nextLeg =
        multiCityIndex < searchParams.multiCity.length - 1 ? searchParams.multiCity[multiCityIndex + 1] : null
      if (nextLeg && nextLeg.departureDate) {
        const nextDepartureDate = new Date(nextLeg.departureDate)
        nextDepartureDate.setHours(0, 0, 0, 0)
        if (normalizedDate >= nextDepartureDate) {
          return true
        }
      }
    }

    return false
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        closeCalendar()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const CalendarIcon = () => (
    <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  )

  const DateInput = ({ name, value, onChange, label, disabled = false, required = false, multiCityIndex = null }) => {
    const dateValue = multiCityIndex !== null ? searchParams.multiCity[multiCityIndex][name] : searchParams[name]

    const displayDate = dateValue ? formatDisplayDate(dateValue) : ""

    const isActive =
      activeCalendarField && activeCalendarField.name === name && activeCalendarField.multiCityIndex === multiCityIndex

    return (
      <div className="relative">
        <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">{label}</label>
        <div
          className={`relative group cursor-pointer ${disabled ? "opacity-70 cursor-not-allowed" : ""}`}
          onClick={() => !disabled && openCalendar(name, multiCityIndex)}
        >
          <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none transition-colors group-hover:text-blue-600">
            <CalendarIcon />
          </span>
          <div
            className={`w-full pl-8 pr-2 py-2 border rounded-lg flex items-center min-h-10 transition-all duration-300 bg-white 
            ${isActive ? "ring-2 ring-blue-500 border-blue-500" : "border-gray-300 hover:border-blue-400"} 
            ${disabled ? "bg-gray-100 text-gray-400" : "shadow-sm hover:shadow"}`}
          >
            {displayDate || <span className="text-gray-400 text-xs sm:text-sm">Select date</span>}
          </div>
          <input type="hidden" name={name} value={dateValue || ""} onChange={onChange} required={required} />
        </div>

        {isActive && showCalendar && (
          <div
            ref={calendarRef}
            className="absolute z-50 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 w-72 transition-all duration-200 transform origin-top-left"
            style={{ animation: "fadeIn 0.2s ease-out" }}
          >
            <div className="p-3">
              <div className="flex items-center justify-between mb-3">
                <div className="text-base font-bold text-gray-800">
                  {getMonthName(currentMonth)} {currentMonth.getFullYear()}
                </div>
                <div className="flex space-x-1">
                  <button
                    type="button"
                    onClick={prevMonth}
                    className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={nextMonth}
                    className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-0.5 text-center">
                {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
                  <div key={index} className="text-xs font-semibold text-gray-500 py-1">
                    {day}
                  </div>
                ))}

                {getDaysInMonth(currentMonth).map((item, index) => {
                  const { date, isCurrentMonth } = item
                  const selected = isDateSelected(date)
                  const today = isToday(date)
                  const disabled = isDateDisabled(date)

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => !disabled && handleDateSelect(date)}
                      className={`
                        h-7 w-7 rounded-full flex items-center justify-center text-xs transition-colors
                        ${!isCurrentMonth ? "text-gray-400" : "text-gray-800"}
                        ${selected ? "bg-blue-600 text-white hover:bg-blue-700" : "hover:bg-gray-100"}
                        ${today && !selected ? "border border-blue-400" : ""}
                        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
                      `}
                      disabled={disabled}
                    >
                      {date.getDate()}
                    </button>
                  )
                })}
              </div>

              <div className="flex justify-between mt-3 pt-1 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => handleDateSelect(new Date())}
                  className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                  disabled={isDateDisabled(new Date())}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={closeCalendar}
                  className="text-xs text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams({
      ...searchParams,
      [name]: name === "adults" || name === "children" || name === "infants" ? Number.parseInt(value) : value,
    });
  };

  const handleSelectOrigin = (airport) => {
    if (airport.code === searchParams.destination) {
      setError("Origin and destination cannot be the same.");
      return;
    }
    setError(null);
    setSearchParams({
      ...searchParams,
      origin: airport.code,
      originAirport: airport,
    });
  };

  const handleSelectDestination = (airport) => {
    if (airport.code === searchParams.origin) {
      setError("Origin and destination cannot be the same.");
      return;
    }
    setError(null);
    setSearchParams({
      ...searchParams,
      destination: airport.code,
      destinationAirport: airport,
    });
  };

    // Initialize with current date
  const [dates, setDates] = useState({
      departureDate: new Date(),
      returnDate: addDays(new Date(), 7),
  });

    const handleDepartureDateChange = (date, event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      let newReturnDate = dates.returnDate;
      if (dates.returnDate && dates.returnDate < date) {
        newReturnDate = addDays(date, 1);
      }
      setDates({ ...dates, departureDate: date, returnDate: newReturnDate });
      setSearchParams((prevParams) => ({
        ...prevParams,
        departureDate: date,
        returnDate: newReturnDate,
      }));
    };
    
  const handleReturnDateChange = (date, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setDates({ ...dates, returnDate: date });
    setSearchParams({ ...searchParams, returnDate: date });
  };

  const handleMultiCityDateChange = (index, date, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const updatedMultiCity = [...searchParams.multiCity];
    updatedMultiCity[index] = { ...updatedMultiCity[index], departureDate: date };
    setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
  };

  return (
    <div
      className="relative z-10 bg-white p-3 shadow-md w-full mx-auto transform transition hover:shadow-md duration-300"
      data-aos="fade-up"
    >
      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex border-b border-gray-200 mb-3">
          {["one-way", "round-trip", "multi-city"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTripTypeChange(type)}
              className={`flex-1 py-2 px-2 sm:px-3 text-center text-xs sm:text-sm font-semibold transition-all duration-300 ${
                tripType === type ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-blue-600"
              }`}
            >
              {type
                .split("-")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")}
            </button>
          ))}
        </div>
        {tripType === "multi-city" ? (
          <div className="space-y-3">
            {searchParams.multiCity.map((city, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-3 relative bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">From</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                        <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                      {/* <input
                        type="text"
                        value={city.origin}
                        onChange={(e) => handleMultiCityChange(index, "origin", e.target.value)}
                        placeholder="e.g., DEL"
                        className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                        required
                      /> */}
                      {/* <AirportAutocomplete
                       name={`origin-${index}`}
                       value={city.origin}
                       onChange={(value) => handleMultiCityChange(index, "origin", value)}
                       onSelect={(airport) => handleMultiCityChange(index, "origin", airport.code)}
                       placeholder="Enter city or airport code"
                       className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                       required
                     />                      */}
                     <AirportAutocomplete
                      name={`origin-${index}`}
                      value={city.origin}
                      onChange={(value) => handleMultiCityChange(index, "origin", value)}
                      onSelect={(airport) => handleMultiCitySelect(index, "origin", airport)}
                      // className="w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                     
                      className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                      
                      placeholder="Enter city or airport code"
                      required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">To</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                        <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                      {/* <input
                        type="text"
                        value={city.destination}
                        onChange={(e) => handleMultiCityChange(index, "destination", e.target.value)}
                        placeholder="e.g., DXB"
                        className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                        required
                      /> */}
                      {/* <AirportAutocomplete
                       name={`destination-${index}`}
                       value={city.destination}
                       onChange={(value) => handleMultiCityChange(index, "destination", value)}
                       onSelect={(airport) => handleMultiCityChange(index, "destination", airport.code)}
                       placeholder="Enter city or airport code"
                       className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                       required
                     />                      */}

                       <AirportAutocomplete
                                           name={`destination-${index}`}
                                           value={city.destination}
                                           onChange={(value) => handleMultiCityChange(index, "destination", value)}
                                           onSelect={(airport) => handleMultiCitySelect(index, "destination", airport)}
                                          //  className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                      className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"                      
                        
                                          placeholder="Enter city or airport code"
                                           required
                                         />
                    </div>
                  </div>
                  {/* <DateInput
                    name="departureDate"
                    value={city.departureDate}
                    onChange={(e) => handleMultiCityChange(index, "departureDate", e.target.value)}
                    label="Departure"
                    required={true}
                    multiCityIndex={index}
                  /> */}

                    <div className="w-full"> 
                      <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Departure Date</label>
                      <EnhancedDatePicker
                        selectedDate={city.departureDate}
                        onChange={(date, event) => handleMultiCityDateChange(index, date, event)}
                        minDate={
                          index > 0 && searchParams.multiCity[index - 1].departureDate
                            ? searchParams.multiCity[index - 1].departureDate
                            : new Date()
                        }
                        placeholderText="Select departure date"
                        className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                      />
                    </div>
                </div>
                {/* {searchParams.multiCity.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMultiCity(index)}
                    className="absolute top-1 right-1 text-red-500 hover:text-red-700 transition flex items-center text-xs"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )} */}

                  {searchParams.multiCity.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMultiCity(index)}
                    className="absolute top-3 right-3 text-red-500 hover:text-red-700 transition flex items-center text-sm sm:text-base"
                  >
                    <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Remove
                  </button>
                )}
              </div>
            ))}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 items-end">
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Adults</label>
                {/* <input
                  type="number"
                  name="adults"
                  value={searchParams.adults}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  required
                /> */}
                  <input
                    type="number"
                    name="adults"
                    value={searchParams.adults}
                    onChange={handleInputChange}
                    min="1"
                    // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                   
                    required
                  />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Children</label>
                {/* <input
                  type="number"
                  name="children"
                  value={searchParams.children}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                /> */}

                  <input
                    type="number"
                    name="children"
                    value={searchParams.children}
                    onChange={handleInputChange}
                    min="0"
                    // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  
                  />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Infants</label>
                {/* <input
                  type="number"
                  name="infants"
                  value={searchParams.infants}
                  onChange={handleInputChange}
                  min="0"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                /> */}
                 <input
                    type="number"
                    name="infants"
                    value={searchParams.infants}
                    onChange={handleInputChange}
                    min="0"
                    // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  
                  />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Class</label>
                {/* <select
                  name="bookingClass"
                  value={searchParams.bookingClass}
                  onChange={handleInputChanges}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234B5563'%3E%3Cpath d='M7 10l5 5 5-5H7z'/%3E%3C/svg%3E\")",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 0.5rem center",
                    backgroundSize: "1rem",
                  }}
                >
                  {Object.entries(classOptions).map(([label, value]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select> */}

                  <select
                    name="bookingClass"
                    value={searchParams.bookingClass}
                    onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"

                    // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm appearance-none"
                  >
                    {Object.entries(classOptions).map(([label, value]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
              </div>
              <button
                type="button"
                onClick={addMultiCity}
                className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
                disabled={searchParams.multiCity.length >= 6}
              >
                <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Add City
              </button>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <svg
                    className="animate-spin h-4 w-4 mr-1"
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
                    className="h-4 w-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                )}
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
            <div className="lg:col-span-2">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">From</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                {/* <input
                  type="text"
                  name="origin"
                  value={searchParams.origin}
                  onChange={handleInputChange}
                  placeholder="e.g., DEL"
                  className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  required
                /> 
                
                 <AirportAutocomplete
                  name="origin"
                  value={searchParams.origin}
                  onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
                  onSelect={(airport) => {
                    setSearchParams({
                      ...searchParams,
                      origin: airport.code,
                    })
                  }}
                  className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                   placeholder="e.g., DEL"
                  required
                /> 
                */}
                  <AirportAutocomplete
                                  name="origin"
                                  value={searchParams.origin}
                                  onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
                                  onSelect={handleSelectOrigin}
                                  // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                            className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                                  
                                  placeholder="Enter city or airport code"
                                  required
                                />        
              </div>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">To</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                {/* <input
                  type="text"
                  name="destination"
                  value={searchParams.destination}
                  onChange={handleInputChange}
                  placeholder="e.g., DXB"
                  className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  required
                /> */}
                  {/* <AirportAutocomplete
                   name="destination"
                   value={searchParams.destination}
                   onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
                   onSelect={(airport) => {
                     setSearchParams({
                       ...searchParams,
                       destination: airport.code,
                     })
                   }}
                   className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                    placeholder="e.g., DXB"
                   required
                 />   */}

                  <AirportAutocomplete
                                name="destination"
                                value={searchParams.destination}
                                onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
                                onSelect={handleSelectDestination}
                                // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                   className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                                
                                placeholder="Enter city or airport code"
                                required
                              />             
              </div>
            </div>
            <div className="lg:col-span-1">
              {/* <DateInput
                name="departureDate"
                value={searchParams.departureDate}
                onChange={handleInputChange}
                label="Departure"
                required={true}
              />            */}
               <EnhancedDatePicker
                  selectedDate={dates.departureDate}
                  onChange={(date, event) => handleDepartureDateChange(date, event)}
                  placeholderText="Select departure date"
                  monthsShown={1}
                  // className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  
                />
            </div>
            <div className="lg:col-span-1">
              {/* <DateInput
                name="returnDate"
                value={searchParams.returnDate}
                onChange={handleInputChange}
                label="Return"
                disabled={tripType === "one-way"}
                required={tripType === "round-trip"}
              /> */}

                <EnhancedDatePicker
                  selectedDate={dates.returnDate}
                  onChange={(date, event) => handleReturnDateChange(date, event)}
                  minDate={dates.departureDate ? dates.departureDate : new Date()}
                  placeholderText={tripType === "one-way" ? "Optional return date" : "Select return date"}
                  disabled={tripType === "one-way"}
                  monthsShown={1}
                  // className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Travellers</label>
              <div className="flex space-x-1">
                {/* <input
                  type="number"
                  name="adults"
                  value={searchParams.adults}
                  onChange={handleInputChange}
                  min="1"
                  placeholder="A"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                  required
                /> */}
                 <input
                      type="number"
                      name="adults"
                      value={searchParams.adults}
                      onChange={handleInputChange}
                      min="1"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                      
                      required
                    />
                {/* <input
                  type="number"
                  name="children"
                  value={searchParams.children}
                  onChange={handleInputChange}
                  min="0"
                  placeholder="C"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                /> */}

                 <input
                      type="number"
                      name="children"
                      value={searchParams.children}
                      onChange={handleInputChange}
                      min="0"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                />
                {/* <input
                  type="number"
                  name="infants"
                  value={searchParams.infants}
                  onChange={handleInputChange}
                  min="0"
                  placeholder="I"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
                /> */}

                 <input
                      type="number"
                      name="infants"
                      value={searchParams.infants}
                      onChange={handleInputChange}
                      min="0"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"

                    />
              </div>
            </div>
            <div className="lg:col-span-1">
              <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Class</label>
              {/* <select
                name="bookingClass"
                value={searchParams.bookingClass}
                onChange={handleInputChanges}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234B5563'%3E%3Cpath d='M7 10l5 5 5-5H7z'/%3E%3C/svg%3E\")",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 0.5rem center",
                  backgroundSize: "1rem",
                }}
              >
                {Object.entries(classOptions).map(([label, value]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select> */}

               <select
                      name="bookingClass"
                      value={searchParams.bookingClass}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"
                      // className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm appearance-none"
                    >
                      {Object.entries(classOptions).map(([label, value]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
            </div>
            <div className="lg:col-span-1 flex items-end">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <svg
                    className="animate-spin h-4 w-4 mr-1"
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
                    className="h-4 w-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                )}
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}

// "use client"
// import { useState, useRef, useEffect } from "react"
// import AirportAutocomplete from "../airport-autocomplete"
// import { Users, ArrowRightLeft, Building, User, Baby, Plane, Calendar, Plus, X } from "lucide-react"
// import { addDays } from "../../utils/dateUtils"

// function SearchBox({ searchParams, setSearchParams, tripType, setTripType, handleSearch, loading }) {
//   // Calendar state
//   const [showCalendar, setShowCalendar] = useState(false)
//   const [activeCalendarField, setActiveCalendarField] = useState(null)
//   const [currentMonth, setCurrentMonth] = useState(new Date())
//   const [selectedDate, setSelectedDate] = useState(null)
//   const calendarRef = useRef(null)
//   const [error, setError] = useState(null)

//   // Initialize dates properly
//   const [dates, setDates] = useState({
//     departureDate: searchParams.departureDate ? new Date(searchParams.departureDate) : new Date(),
//     returnDate: searchParams.returnDate ? new Date(searchParams.returnDate) : addDays(new Date(), 7),
//   })

//   const classOptions = {
//     Economy: "Economy",
//     PremiumEconomy: "PremiumEconomy",
//     Business: "Business",
//     First: "First",
//     BasicEconomy: "BasicEconomy",
//     EconomyPlus: "EconomyPlus",
//     BusinessFirst: "BusinessFirst",
//     Deluxe: "Deluxe",
//     Sleeper: "Sleeper",
//     SuperEconomy: "SuperEconomy",
//     UpperClass: "UpperClass",
//     Elite: "Elite",
//     Executive: "Executive",
//     Club: "Club",
//   }

//   // Handle trip type change with proper state management
//   const handleTripTypeChange = (type) => {
//     setTripType(type)
//     setError(null)

//     if (type === "one-way") {
//       setDates({ ...dates, returnDate: null })
//       setSearchParams({
//         ...searchParams,
//         returnDate: null,
//         multiCity: [],
//       })
//     } else if (type === "round-trip") {
//       const newReturnDate = dates.returnDate || addDays(dates.departureDate || new Date(), 7)
//       setDates({ ...dates, returnDate: newReturnDate })
//       setSearchParams({
//         ...searchParams,
//         returnDate: newReturnDate,
//         multiCity: [],
//       })
//     } else if (type === "multi-city") {
//       setSearchParams({
//         ...searchParams,
//         returnDate: null,
//         multiCity:
//           searchParams.multiCity?.length > 0
//             ? searchParams.multiCity
//             : [
//                 {
//                   origin: "",
//                   destination: "",
//                   departureDate: new Date(),
//                   originAirport: null,
//                   destinationAirport: null,
//                 },
//               ],
//       })
//     }
//   }

//   // Handle input changes
//   const handleInputChange = (e) => {
//     const { name, value } = e.target
//     setSearchParams({
//       ...searchParams,
//       [name]: name === "adults" || name === "children" || name === "infants" ? Number.parseInt(value) : value,
//     })
//   }

//   // Handle origin selection
//   const handleSelectOrigin = (airport) => {
//     if (airport.code === searchParams.destination) {
//       setError("Origin and destination cannot be the same.")
//       return
//     }
//     setError(null)
//     setSearchParams({
//       ...searchParams,
//       origin: airport.code,
//       originAirport: airport,
//     })
//   }

//   // Handle destination selection
//   const handleSelectDestination = (airport) => {
//     if (airport.code === searchParams.origin) {
//       setError("Origin and destination cannot be the same.")
//       return
//     }
//     setError(null)
//     setSearchParams({
//       ...searchParams,
//       destination: airport.code,
//       destinationAirport: airport,
//     })
//   }

//   // Handle multi-city changes
//   const handleMultiCityChange = (index, field, value) => {
//     const updatedMultiCity = [...searchParams.multiCity]
//     updatedMultiCity[index] = { ...updatedMultiCity[index], [field]: value }
//     setSearchParams({ ...searchParams, multiCity: updatedMultiCity })
//   }

//   const handleMultiCitySelect = (index, field, airport) => {
//     const updatedMultiCity = [...searchParams.multiCity]
//     const otherField = field === "origin" ? "destination" : "origin"

//     if (airport.code === updatedMultiCity[index][otherField]) {
//       setError(`Origin and destination cannot be the same for segment ${index + 1}.`)
//       return
//     }

//     setError(null)
//     updatedMultiCity[index] = {
//       ...updatedMultiCity[index],
//       [field]: airport.code,
//       [`${field}Airport`]: airport,
//     }
//     setSearchParams({ ...searchParams, multiCity: updatedMultiCity })
//   }

//   // Date handling functions
//   const handleDepartureDateChange = (date, event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }

//     let newReturnDate = dates.returnDate
//     if (dates.returnDate && dates.returnDate < date) {
//       newReturnDate = addDays(date, 1)
//     }

//     setDates({ ...dates, departureDate: date, returnDate: newReturnDate })
//     setSearchParams((prevParams) => ({
//       ...prevParams,
//       departureDate: date,
//       returnDate: newReturnDate,
//     }))
//   }

//   const handleReturnDateChange = (date, event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     setDates({ ...dates, returnDate: date })
//     setSearchParams({ ...searchParams, returnDate: date })
//   }

//   const handleMultiCityDateChange = (index, date, event) => {
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }
//     const updatedMultiCity = [...searchParams.multiCity]
//     updatedMultiCity[index] = { ...updatedMultiCity[index], departureDate: date }
//     setSearchParams({ ...searchParams, multiCity: updatedMultiCity })
//   }

//   // Multi-city management
//   const addMultiCity = () => {
//     if (searchParams.multiCity.length < 6) {
//       const lastEntry = searchParams.multiCity[searchParams.multiCity.length - 1]
//       const newEntry = {
//         origin: lastEntry?.destination || "",
//         destination: "",
//         departureDate: null,
//         originAirport: lastEntry?.destinationAirport || null,
//         destinationAirport: null,
//       }
//       setSearchParams({
//         ...searchParams,
//         multiCity: [...searchParams.multiCity, newEntry],
//       })
//     }
//   }

//   const removeMultiCity = (index) => {
//     if (searchParams.multiCity.length > 1) {
//       const updatedMultiCity = [...searchParams.multiCity]
//       updatedMultiCity.splice(index, 1)

//       if (index < updatedMultiCity.length && index > 0) {
//         updatedMultiCity[index].origin = updatedMultiCity[index - 1].destination
//         updatedMultiCity[index].originAirport = updatedMultiCity[index - 1].destinationAirport
//       }
//       setSearchParams({ ...searchParams, multiCity: updatedMultiCity })
//     }
//   }

//   // Swap origin and destination
//   const swapLocations = () => {
//     if (searchParams.origin === searchParams.destination) {
//       setError("Origin and destination cannot be the same.")
//       return
//     }
//     setError(null)
//     setSearchParams({
//       ...searchParams,
//       origin: searchParams.destination,
//       destination: searchParams.origin,
//       originAirport: searchParams.destinationAirport,
//       destinationAirport: searchParams.originAirport,
//     })
//   }

//   // Calendar functionality
//   const openCalendar = (fieldName, multiCityIndex = null) => {
//     setActiveCalendarField({ name: fieldName, multiCityIndex })
//     setShowCalendar(true)
//   }

//   const closeCalendar = () => {
//     setShowCalendar(false)
//     setActiveCalendarField(null)
//   }

//   const formatDisplayDate = (dateString) => {
//     if (!dateString) return ""
//     const date = new Date(dateString)
//     return date.toLocaleDateString("en-US", {
//       weekday: "short",
//       month: "short",
//       day: "numeric",
//     })
//   }

//   const formatDateToString = (date) => {
//     const year = date.getFullYear()
//     const month = (date.getMonth() + 1).toString().padStart(2, "0")
//     const day = date.getDate().toString().padStart(2, "0")
//     return `${year}-${month}-${day}`
//   }

//   const handleDateSelect = (date) => {
//     const today = new Date()
//     today.setHours(0, 0, 0, 0)
//     const selectedDateNormalized = new Date(date)
//     selectedDateNormalized.setHours(0, 0, 0, 0)

//     if (selectedDateNormalized < today) {
//       setError("Cannot select past dates!")
//       return
//     }

//     if (activeCalendarField?.name === "returnDate" && searchParams.departureDate) {
//       const departureDate = new Date(searchParams.departureDate)
//       departureDate.setHours(0, 0, 0, 0)
//       if (selectedDateNormalized <= departureDate) {
//         setError("Return date must be after departure date!")
//         return
//       }
//     }

//     const formattedDate = formatDateToString(selectedDateNormalized)

//     if (activeCalendarField) {
//       if (activeCalendarField.multiCityIndex !== null) {
//         handleMultiCityDateChange(activeCalendarField.multiCityIndex, selectedDateNormalized)
//       } else if (activeCalendarField.name === "departureDate") {
//         handleDepartureDateChange(selectedDateNormalized)
//       } else if (activeCalendarField.name === "returnDate") {
//         handleReturnDateChange(selectedDateNormalized)
//       }
//     }

//     setSelectedDate(selectedDateNormalized)
//     closeCalendar()
//   }

//   // Calendar helper functions
//   const prevMonth = () => {
//     setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
//   }

//   const nextMonth = () => {
//     setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
//   }

//   const getDaysInMonth = (date) => {
//     const year = date.getFullYear()
//     const month = date.getMonth()
//     const daysInMonth = new Date(year, month + 1, 0).getDate()
//     const firstDayOfMonth = new Date(year, month, 1).getDay()
//     const prevMonthLastDay = new Date(year, month, 0).getDate()

//     const prevMonthDays = []
//     for (let i = firstDayOfMonth - 1; i >= 0; i--) {
//       prevMonthDays.push({
//         date: new Date(year, month - 1, prevMonthLastDay - i),
//         isCurrentMonth: false,
//       })
//     }

//     const currentMonthDays = []
//     for (let i = 1; i <= daysInMonth; i++) {
//       currentMonthDays.push({
//         date: new Date(year, month, i),
//         isCurrentMonth: true,
//       })
//     }

//     const days = [...prevMonthDays, ...currentMonthDays]
//     const remainingDays = 42 - days.length
//     for (let i = 1; i <= remainingDays; i++) {
//       days.push({
//         date: new Date(year, month + 1, i),
//         isCurrentMonth: false,
//       })
//     }

//     return days
//   }

//   const getMonthName = (date) => {
//     return date.toLocaleString("default", { month: "long" })
//   }

//   const isDateSelected = (date) => {
//     if (!selectedDate) return false
//     return (
//       date.getDate() === selectedDate.getDate() &&
//       date.getMonth() === selectedDate.getMonth() &&
//       date.getFullYear() === selectedDate.getFullYear()
//     )
//   }

//   const isToday = (date) => {
//     const today = new Date()
//     return (
//       date.getDate() === today.getDate() &&
//       date.getMonth() === today.getMonth() &&
//       date.getFullYear() === today.getFullYear()
//     )
//   }

//   const isDateDisabled = (date) => {
//     const today = new Date()
//     today.setHours(0, 0, 0, 0)
//     const normalizedDate = new Date(date)
//     normalizedDate.setHours(0, 0, 0, 0)

//     if (normalizedDate < today) {
//       return true
//     }

//     if (activeCalendarField?.name === "returnDate" && searchParams.departureDate) {
//       const departureDate = new Date(searchParams.departureDate)
//       departureDate.setHours(0, 0, 0, 0)
//       if (normalizedDate <= departureDate) {
//         return true
//       }
//     }

//     return false
//   }

//   // Click outside handler for calendar
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (calendarRef.current && !calendarRef.current.contains(event.target)) {
//         closeCalendar()
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside)
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside)
//     }
//   }, [])

//   // Update searchParams when dates change
//   useEffect(() => {
//     setSearchParams((prev) => ({
//       ...prev,
//       departureDate: dates.departureDate,
//       returnDate: dates.returnDate,
//     }))
//   }, [dates.departureDate, dates.returnDate])

//   // Date Input Component
//   const DateInput = ({ name, value, label, disabled = false, required = false, multiCityIndex = null }) => {
//     const dateValue =
//       multiCityIndex !== null
//         ? searchParams.multiCity[multiCityIndex]?.[name]
//         : name === "departureDate"
//           ? dates.departureDate
//           : dates.returnDate

//     const displayDate = dateValue ? formatDisplayDate(dateValue) : ""
//     const isActive =
//       activeCalendarField && activeCalendarField.name === name && activeCalendarField.multiCityIndex === multiCityIndex

//     return (
//       <div className="relative">
//         <label className="block text-gray-700 font-semibold mb-2 text-sm">{label}</label>
//         <div
//           className={`relative group cursor-pointer ${disabled ? "opacity-70 cursor-not-allowed" : ""}`}
//           onClick={() => !disabled && openCalendar(name, multiCityIndex)}
//         >
//           <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <Calendar className="h-4 w-4 text-orange-500" />
//           </span>
//           <div
//             className={`w-full pl-10 pr-3 py-3 border rounded-lg flex items-center min-h-12 transition-all duration-300 bg-white text-sm ${
//               isActive ? "ring-2 ring-orange-500 border-orange-500" : "border-gray-300 hover:border-orange-400"
//             } ${disabled ? "bg-gray-100 text-gray-400" : "shadow-sm hover:shadow"}`}
//           >
//             {displayDate || <span className="text-gray-400">Select date</span>}
//           </div>
//         </div>

//         {isActive && showCalendar && (
//           <div
//             ref={calendarRef}
//             className="absolute z-50 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 w-80 transition-all duration-200"
//           >
//             <div className="p-4">
//               <div className="flex items-center justify-between mb-4">
//                 <div className="text-lg font-bold text-gray-800">
//                   {getMonthName(currentMonth)} {currentMonth.getFullYear()}
//                 </div>
//                 <div className="flex space-x-1">
//                   <button
//                     type="button"
//                     onClick={prevMonth}
//                     className="p-2 rounded-full hover:bg-gray-100 transition-colors"
//                   >
//                     <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
//                     </svg>
//                   </button>
//                   <button
//                     type="button"
//                     onClick={nextMonth}
//                     className="p-2 rounded-full hover:bg-gray-100 transition-colors"
//                   >
//                     <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
//                     </svg>
//                   </button>
//                 </div>
//               </div>

//               <div className="grid grid-cols-7 gap-1 text-center mb-2">
//                 {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
//                   <div key={index} className="text-sm font-semibold text-gray-500 py-2">
//                     {day}
//                   </div>
//                 ))}
//               </div>

//               <div className="grid grid-cols-7 gap-1 text-center">
//                 {getDaysInMonth(currentMonth).map((item, index) => {
//                   const { date, isCurrentMonth } = item
//                   const selected = isDateSelected(date)
//                   const today = isToday(date)
//                   const disabled = isDateDisabled(date)

//                   return (
//                     <button
//                       key={index}
//                       type="button"
//                       onClick={() => !disabled && handleDateSelect(date)}
//                       className={`
//                         h-8 w-8 rounded-full flex items-center justify-center text-sm transition-colors
//                         ${!isCurrentMonth ? "text-gray-400" : "text-gray-800"}
//                         ${selected ? "bg-orange-500 text-white hover:bg-orange-600" : "hover:bg-gray-100"}
//                         ${today && !selected ? "border border-orange-400" : ""}
//                         ${disabled ? "opacity-50 cursor-not-allowed" : ""}
//                       `}
//                       disabled={disabled}
//                     >
//                       {date.getDate()}
//                     </button>
//                   )
//                 })}
//               </div>

//               <div className="flex justify-between mt-4 pt-3 border-t border-gray-200">
//                 <button
//                   type="button"
//                   onClick={() => handleDateSelect(new Date())}
//                   className="text-sm text-orange-600 hover:text-orange-800 transition-colors"
//                   disabled={isDateDisabled(new Date())}
//                 >
//                   Today
//                 </button>
//                 <button
//                   type="button"
//                   onClick={closeCalendar}
//                   className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     )
//   }

//   return (
//     <div className="bg-white p-4 sm:p-6 shadow-lg rounded-xl border border-gray-200 w-full mx-auto">
//       <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 text-center">Modify Your Search</h2>

//       {/* Trip Type Selector */}
//       <div className="flex border-b border-gray-200 mb-6">
//         {["one-way", "round-trip", "multi-city"].map((type) => (
//           <button
//             key={type}
//             type="button"
//             onClick={() => handleTripTypeChange(type)}
//             className={`flex-1 py-3 px-2 text-center text-sm font-semibold transition-all duration-300 ${
//               tripType === type ? "border-b-2 border-orange-500 text-orange-500" : "text-gray-500 hover:text-orange-500"
//             }`}
//           >
//             {type
//               .split("-")
//               .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//               .join(" ")}
//           </button>
//         ))}
//       </div>

//       {/* Error Display */}
//       {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm">{error}</div>}

//       <form onSubmit={handleSearch} className="space-y-6">
//         {tripType === "multi-city" ? (
//           /* Multi-City Layout */
//           <div className="space-y-4">
//             {searchParams.multiCity?.map((city, index) => (
//               <div key={index} className="border border-gray-200 rounded-xl p-4 relative bg-gray-50/50">
//                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm">From</label>
//                     <AirportAutocomplete
//                       name={`origin-${index}`}
//                       value={city.origin}
//                       onChange={(value) => handleMultiCityChange(index, "origin", value)}
//                       onSelect={(airport) => handleMultiCitySelect(index, "origin", airport)}
//                       className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                       placeholder="Enter city or airport code"
//                       required
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm">To</label>
//                     <AirportAutocomplete
//                       name={`destination-${index}`}
//                       value={city.destination}
//                       onChange={(value) => handleMultiCityChange(index, "destination", value)}
//                       onSelect={(airport) => handleMultiCitySelect(index, "destination", airport)}
//                       className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                       placeholder="Enter city or airport code"
//                       required
//                     />
//                   </div>

//                   <DateInput
//                     name="departureDate"
//                     value={city.departureDate}
//                     label="Departure Date"
//                     required={true}
//                     multiCityIndex={index}
//                   />
//                 </div>

//                 {searchParams.multiCity.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() => removeMultiCity(index)}
//                     className="absolute top-3 right-3 text-red-500 hover:text-red-700 transition flex items-center text-sm"
//                   >
//                     <X className="h-4 w-4" />
//                   </button>
//                 )}
//               </div>
//             ))}

//             {/* Multi-city controls and passengers */}
//             <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-end">
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm">Adults</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <User className="h-4 w-4 text-orange-500" />
//                   </span>
//                   <input
//                     type="number"
//                     name="adults"
//                     value={searchParams.adults}
//                     onChange={handleInputChange}
//                     min="1"
//                     className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                     required
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm">Children</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Users className="h-4 w-4 text-orange-500" />
//                   </span>
//                   <input
//                     type="number"
//                     name="children"
//                     value={searchParams.children}
//                     onChange={handleInputChange}
//                     min="0"
//                     className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm">Infants</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Baby className="h-4 w-4 text-orange-500" />
//                   </span>
//                   <input
//                     type="number"
//                     name="infants"
//                     value={searchParams.infants}
//                     onChange={handleInputChange}
//                     min="0"
//                     className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm">Class</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Building className="h-4 w-4 text-orange-500" />
//                   </span>
//                   <select
//                     name="bookingClass"
//                     value={searchParams.bookingClass}
//                     onChange={handleInputChange}
//                     className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm appearance-none"
//                   >
//                     {Object.entries(classOptions).map(([label, value]) => (
//                       <option key={value} value={value}>
//                         {label}
//                       </option>
//                     ))}
//                   </select>
//                   <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
//                     <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
//                       <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
//                     </svg>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex items-end">
//                 <button
//                   type="button"
//                   onClick={addMultiCity}
//                   className="w-full h-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
//                   disabled={searchParams.multiCity.length >= 6}
//                 >
//                   <Plus className="h-4 w-4 mr-1" />
//                   Add City
//                 </button>
//               </div>

//               <div className="flex items-end">
//                 <button
//                   type="submit"
//                   className="w-full h-full bg-orange-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-orange-600 focus:ring-2 focus:ring-orange-400 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm shadow-md"
//                   disabled={loading}
//                 >
//                   {loading ? (
//                     <svg
//                       className="animate-spin h-4 w-4 mr-2"
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                     >
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                       <path
//                         className="opacity-75"
//                         fill="currentColor"
//                         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                       />
//                     </svg>
//                   ) : (
//                     <Plane className="h-4 w-4 mr-2" />
//                   )}
//                   {loading ? "Searching..." : "Search Flights"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         ) : (
//           /* One-way and Round-trip Layout */
//           <div className="grid grid-cols-1 gap-6">
//             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
//               <div className="relative">
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm">From</label>
//                 <AirportAutocomplete
//                   name="origin"
//                   value={searchParams.origin}
//                   onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
//                   onSelect={handleSelectOrigin}
//                   className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 />
//               </div>

//               {/* Swap button */}
//               <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block">
//                 <button
//                   type="button"
//                   onClick={swapLocations}
//                   className="bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all duration-300 hover:bg-orange-50 border border-gray-200"
//                 >
//                   <ArrowRightLeft className="h-5 w-5 text-orange-500" />
//                 </button>
//               </div>

//               <div className="relative">
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm">To</label>
//                 <AirportAutocomplete
//                   name="destination"
//                   value={searchParams.destination}
//                   onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
//                   onSelect={handleSelectDestination}
//                   className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 />
//               </div>

//               {/* Mobile swap button */}
//               <div className="md:hidden flex justify-center my-2">
//                 <button
//                   type="button"
//                   onClick={swapLocations}
//                   className="bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all duration-300 hover:bg-orange-50 border border-gray-200"
//                 >
//                   <ArrowRightLeft className="h-5 w-5 text-orange-500" />
//                 </button>
//               </div>

//               <DateInput name="departureDate" value={dates.departureDate} label="Departure Date" required={true} />

//               <DateInput
//                 name="returnDate"
//                 value={dates.returnDate}
//                 label={tripType === "one-way" ? "Return Date (Optional)" : "Return Date"}
//                 disabled={tripType === "one-way"}
//                 required={tripType === "round-trip"}
//               />
//             </div>

//             <div className="grid grid-cols-1 md:flex md:items-end gap-4">
//               <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm">Adults</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <User className="h-4 w-4 text-orange-500" />
//                     </span>
//                     <input
//                       type="number"
//                       name="adults"
//                       value={searchParams.adults}
//                       onChange={handleInputChange}
//                       min="1"
//                       className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                       required
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm">Children</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <Users className="h-4 w-4 text-orange-500" />
//                     </span>
//                     <input
//                       type="number"
//                       name="children"
//                       value={searchParams.children}
//                       onChange={handleInputChange}
//                       min="0"
//                       className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm">Infants</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <Baby className="h-4 w-4 text-orange-500" />
//                     </span>
//                     <input
//                       type="number"
//                       name="infants"
//                       value={searchParams.infants}
//                       onChange={handleInputChange}
//                       min="0"
//                       className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm">Class</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <Building className="h-4 w-4 text-orange-500" />
//                     </span>
//                     <select
//                       name="bookingClass"
//                       value={searchParams.bookingClass}
//                       onChange={handleInputChange}
//                       className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm shadow-sm appearance-none"
//                     >
//                       {Object.entries(classOptions).map(([label, value]) => (
//                         <option key={value} value={value}>
//                           {label}
//                         </option>
//                       ))}
//                     </select>
//                     <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
//                       <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
//                         <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
//                       </svg>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="mt-2 md:mt-0">
//                 <button
//                   type="submit"
//                   className="w-full md:w-auto bg-orange-500 text-white py-3 px-8 rounded-lg font-semibold hover:bg-orange-600 focus:ring-2 focus:ring-orange-400 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm shadow-md"
//                   disabled={loading}
//                 >
//                   {loading ? (
//                     <svg
//                       className="animate-spin h-4 w-4 mr-2"
//                       xmlns="http://www.w3.org/2000/svg"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                     >
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                       <path
//                         className="opacity-75"
//                         fill="currentColor"
//                         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                       />
//                     </svg>
//                   ) : (
//                     <Plane className="h-4 w-4 mr-2" />
//                   )}
//                   {loading ? "Searching..." : "Search Flights"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </form>

//       {/* Features */}
//       <div className="mt-6 flex flex-wrap gap-3 justify-center">
//         <div className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full flex items-center">
//           <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5">
//             ✓
//           </span>
//           Free Cancellation
//         </div>
//         <div className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full flex items-center">
//           <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5">✓</span>
//           No Convenience Fee
//         </div>
//         <div className="text-sm bg-green-50 text-green-700 px-3 py-1 rounded-full flex items-center">
//           <span className="bg-green-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5">
//             ✓
//           </span>
//           Lowest Price Guarantee
//         </div>
//       </div>
//     </div>
//   )
// }

// export default SearchBox


// "use client";

// import { useState, useRef, useEffect } from "react";
// import AirportAutocomplete from "../airport-autocomplete";
// import { addDays } from "../../utils/dateUtils";

// function SearchBox({ searchParams, setSearchParams, tripType, setTripType, handleSearch, loading }) {
//   const [showCalendar, setShowCalendar] = useState(false);
//   const [activeCalendarField, setActiveCalendarField] = useState(null);
//   const [currentMonth, setCurrentMonth] = useState(new Date());
//   const [selectedDate, setSelectedDate] = useState(null);
//   const calendarRef = useRef(null);

//   const classOptions = {
//     Economy: "Economy",
//     PremiumEconomy: "PremiumEconomy",
//     Business: "Business",
//     First: "First",
//     BasicEconomy: "BasicEconomy",
//     EconomyPlus: "EconomyPlus",
//     BusinessFirst: "BusinessFirst",
//     Deluxe: "Deluxe",
//     Sleeper: "Sleeper",
//     SuperEconomy: "SuperEconomy",
//     UpperClass: "UpperClass",
//     Elite: "Elite",
//     Executive: "Executive",
//     Club: "Club",
//   };

//   Handle input changes
//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setSearchParams({
//       ...searchParams,
//       [name]: type === "checkbox" ? checked : type === "number" ? Number.parseInt(value) : value,
//     });
//   };

//   Handle trip type change
//   const handleTripTypeChange = (type) => {
//     setTripType(type);
//     const today = new Date();
//     const defaultReturnDate = addDays(today, 7);

//     if (type === "one-way") {
//       setSearchParams({
//         ...searchParams,
//         tripType: type,
//         returnDate: null,
//         multiCity: [],
//         departureDate: today,
//         bookingClass: "Economy",
//         adults: searchParams.adults || 1,
//         children: searchParams.children || 0,
//         infants: searchParams.infants || 0,
//       });
//     } else if (type === "round-trip") {
//       setSearchParams({
//         ...searchParams,
//         tripType: type,
//         multiCity: [],
//         departureDate: today,
//         returnDate: defaultReturnDate,
//         bookingClass: "Economy",
//         adults: searchParams.adults || 1,
//         children: searchParams.children || 0,
//         infants: searchParams.infants || 0,
//       });
//     } else if (type === "multi-city") {
//       setSearchParams({
//         ...searchParams,
//         tripType: type,
//         returnDate: null,
//         departureDate: null,
//         multiCity: [
//           {
//             origin: "",
//             destination: "",
//             departureDate: today,
//             originAirport: null,
//             destinationAirport: null,
//           },
//         ],
//         bookingClass: "Economy",
//         adults: searchParams.adults || 1,
//         children: searchParams.children || 0,
//         infants: searchParams.infants || 0,
//       });
//     }
//   };

//   Add multi-city leg
//   const addMultiCity = () => {
//     if (searchParams.multiCity.length >= 6) {
//       alert("Maximum of 6 multi-city legs allowed!");
//       return;
//     }

//     const lastEntry = searchParams.multiCity[searchParams.multiCity.length - 1];
//     const newEntry = {
//       origin: lastEntry?.destination || "",
//       destination: "",
//       departureDate: lastEntry?.departureDate ? addDays(new Date(lastEntry.departureDate), 1) : new Date(),
//       originAirport: lastEntry?.destinationAirport || null,
//       destinationAirport: null,
//     };

//     setSearchParams({
//       ...searchParams,
//       multiCity: [...searchParams.multiCity, newEntry],
//     });
//   };

//   Remove multi-city leg
//   const removeMultiCity = (index) => {
//     if (searchParams.multiCity.length > 1) {
//       const updatedMultiCity = [...searchParams.multiCity];
//       updatedMultiCity.splice(index, 1);
//       if (index < updatedMultiCity.length && index > 0) {
//         updatedMultiCity[index].origin = updatedMultiCity[index - 1].destination;
//         updatedMultiCity[index].originAirport = updatedMultiCity[index - 1].destinationAirport;
//       }
//       setSearchParams({
//         ...searchParams,
//         multiCity: updatedMultiCity,
//       });
//     } else {
//       alert("At least one multi-city leg is required!");
//     }
//   };

//   Handle multi-city input changes
//   const handleMultiCityChange = (index, field, value) => {
//     const updatedMultiCity = [...searchParams.multiCity];
//     updatedMultiCity[index] = { ...updatedMultiCity[index], [field]: value };
//     if (field === "destination" && index < updatedMultiCity.length - 1) {
//       updatedMultiCity[index + 1].origin = value;
//       updatedMultiCity[index + 1].originAirport = updatedMultiCity[index].destinationAirport;
//     }
//     setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
//   };

//   Handle airport selection
//   const handleSelectAirport = (index, field, airport) => {
//     const updatedMultiCity = [...searchParams.multiCity];
//     const otherField = field === "origin" ? "destination" : "origin";
//     if (airport.code === updatedMultiCity[index][otherField]) {
//       alert(`Origin and destination cannot be the same for segment ${index + 1}.`);
//       return;
//     }
//     updatedMultiCity[index] = {
//       ...updatedMultiCity[index],
//       [field]: airport.code,
//       [`${field}Airport`]: airport,
//     };
//     if (field === "destination" && index < updatedMultiCity.length - 1) {
//       updatedMultiCity[index + 1].origin = airport.code;
//       updatedMultiCity[index + 1].originAirport = airport;
//     }
//     setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
//   };

//   Calendar functionality
//   const openCalendar = (fieldName, multiCityIndex = null) => {
//     setActiveCalendarField({ name: fieldName, multiCityIndex });
//     setShowCalendar(true);
//   };

//   const closeCalendar = () => {
//     setShowCalendar(false);
//     setActiveCalendarField(null);
//   };

//   const formatDisplayDate = (dateString) => {
//     if (!dateString) return "";
//     const date = new Date(dateString);
//     const day = date.getDate().toString().padStart(2, "0");
//     const month = (date.getMonth() + 1).toString().padStart(2, "0");
//     const year = date.getFullYear();
//     return `${day}/${month}/${year}`;
//   };

//   const formatDateToString = (date) => {
//     const year = date.getFullYear();
//     const month = (date.getMonth() + 1).toString().padStart(2, "0");
//     const day = date.getDate().toString().padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   const handleDateSelect = (date) => {
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const selectedDateNormalized = new Date(date);
//     selectedDateNormalized.setHours(0, 0, 0, 0);

//     if (selectedDateNormalized < today) {
//       alert("Cannot select past dates!");
//       return;
//     }

//     if (activeCalendarField?.name === "returnDate" && searchParams.departureDate) {
//       const departureDate = new Date(searchParams.departureDate);
//       departureDate.setHours(0, 0, 0, 0);
//       if (selectedDateNormalized <= departureDate) {
//         alert("Return date must be after departure date!");
//         return;
//       }
//     }

//     if (activeCalendarField?.multiCityIndex !== null) {
//       const multiCityIndex = activeCalendarField.multiCityIndex;
//       const prevLeg = multiCityIndex > 0 ? searchParams.multiCity[multiCityIndex - 1] : null;
//       if (prevLeg && prevLeg.departureDate) {
//         const prevDepartureDate = new Date(prevLeg.departureDate);
//         prevDepartureDate.setHours(0, 0, 0, 0);
//         if (selectedDateNormalized <= prevDepartureDate) {
//           alert("Each leg must depart after the previous leg!");
//           return;
//         }
//       }

//       const nextLeg =
//         multiCityIndex < searchParams.multiCity.length - 1 ? searchParams.multiCity[multiCityIndex + 1] : null;
//       if (nextLeg && nextLeg.departureDate) {
//         const nextDepartureDate = new Date(nextLeg.departureDate);
//         nextDepartureDate.setHours(0, 0, 0, 0);
//         if (selectedDateNormalized >= nextDepartureDate) {
//           alert("Departure date must be before next leg's departure date!");
//           return;
//         }
//       }
//     }

//     const formattedDate = formatDateToString(selectedDateNormalized);

//     if (activeCalendarField) {
//       if (activeCalendarField.multiCityIndex !== null) {
//         handleMultiCityChange(activeCalendarField.multiCityIndex, activeCalendarField.name, formattedDate);
//       } else {
//         setSearchParams({
//           ...searchParams,
//           [activeCalendarField.name]: formattedDate,
//           ...(activeCalendarField.name === "departureDate" &&
//             searchParams.returnDate &&
//             new Date(searchParams.returnDate) <= selectedDateNormalized && {
//               returnDate: formatDateToString(addDays(selectedDateNormalized, 1)),
//             }),
//         });
//       }
//     }

//     setSelectedDate(selectedDateNormalized);
//     closeCalendar();
//   };

//   const prevMonth = () => {
//     setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
//   };

//   const nextMonth = () => {
//     setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
//   };

//   const getDaysInMonth = (date) => {
//     const year = date.getFullYear();
//     const month = date.getMonth();
//     const daysInMonth = new Date(year, month + 1, 0).getDate();
//     const firstDayOfMonth = new Date(year, month, 1).getDay();

//     const prevMonthLastDay = new Date(year, month, 0).getDate();
//     const prevMonthDays = [];
//     for (let i = firstDayOfMonth - 1; i >= 0; i--) {
//       prevMonthDays.push({
//         date: new Date(year, month - 1, prevMonthLastDay - i),
//         isCurrentMonth: false,
//       });
//     }

//     const currentMonthDays = [];
//     for (let i = 1; i <= daysInMonth; i++) {
//       currentMonthDays.push({
//         date: new Date(year, month, i),
//         isCurrentMonth: true,
//       });
//     }

//     const days = [...prevMonthDays, ...currentMonthDays];

//     const remainingDays = 42 - days.length;
//     for (let i = 1; i <= remainingDays; i++) {
//       days.push({
//         date: new Date(year, month + 1, i),
//         isCurrentMonth: false,
//       });
//     }

//     return days;
//   };

//   const getMonthName = (date) => {
//     return date.toLocaleString("default", { month: "long" });
//   };

//   const isDateSelected = (date) => {
//     if (!selectedDate) return false;
//     return (
//       date.getDate() === selectedDate.getDate() &&
//       date.getMonth() === selectedDate.getMonth() &&
//       date.getFullYear() === selectedDate.getFullYear()
//     );
//   };

//   const isToday = (date) => {
//     const today = new Date();
//     return (
//       date.getDate() === today.getDate() &&
//       date.getMonth() === today.getMonth() &&
//       date.getFullYear() === today.getFullYear()
//     );
//   };

//   const isDateDisabled = (date) => {
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const normalizedDate = new Date(date);
//     normalizedDate.setHours(0, 0, 0, 0);

//     if (normalizedDate < today) {
//       return true;
//     }

//     if (activeCalendarField?.name === "returnDate" && searchParams.departureDate) {
//       const departureDate = new Date(searchParams.departureDate);
//       departureDate.setHours(0, 0, 0, 0);
//       if (normalizedDate <= departureDate) {
//         return true;
//       }
//     }

//     if (activeCalendarField?.multiCityIndex !== null) {
//       const multiCityIndex = activeCalendarField.multiCityIndex;
//       const prevLeg = multiCityIndex > 0 ? searchParams.multiCity[multiCityIndex - 1] : null;
//       if (prevLeg && prevLeg.departureDate) {
//         const prevDepartureDate = new Date(prevLeg.departureDate);
//         prevDepartureDate.setHours(0, 0, 0, 0);
//         if (normalizedDate <= prevDepartureDate) {
//           return true;
//         }
//       }

//       const nextLeg =
//         multiCityIndex < searchParams.multiCity.length - 1 ? searchParams.multiCity[multiCityIndex + 1] : null;
//       if (nextLeg && nextLeg.departureDate) {
//         const nextDepartureDate = new Date(nextLeg.departureDate);
//         nextDepartureDate.setHours(0, 0, 0, 0);
//         if (normalizedDate >= nextDepartureDate) {
//           return true;
//         }
//       }
//     }

//     return false;
//   };

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (calendarRef.current && !calendarRef.current.contains(event.target)) {
//         closeCalendar();
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, []);

//   const CalendarIcon = () => (
//     <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//       <path
//         strokeLinecap="round"
//         strokeLinejoin="round"
//         strokeWidth="2"
//         d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//       />
//     </svg>
//   );

//   const DateInput = ({ name, value, onChange, label, disabled = false, required = false, multiCityIndex = null }) => {
//     const dateValue = multiCityIndex !== null ? searchParams.multiCity[multiCityIndex][name] : searchParams[name];
//     const displayDate = dateValue ? formatDisplayDate(dateValue) : "";
//     const isActive =
//       activeCalendarField && activeCalendarField.name === name && activeCalendarField.multiCityIndex === multiCityIndex;

//     return (
//       <div className="relative">
//         <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">{label}</label>
//         <div
//           className={`relative group cursor-pointer ${disabled ? "opacity-70 cursor-not-allowed" : ""}`}
//           onClick={() => !disabled && openCalendar(name, multiCityIndex)}
//         >
//           <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none transition-colors group-hover:text-blue-600">
//             <CalendarIcon />
//           </span>
//           <div
//             className={`w-full pl-8 pr-2 py-2 border rounded-lg flex items-center min-h-10 transition-all duration-300 bg-white 
//             ${isActive ? "ring-2 ring-blue-500 border-blue-500" : "border-gray-300 hover:border-blue-400"} 
//             ${disabled ? "bg-gray-100 text-gray-400" : "shadow-sm hover:shadow"}`}
//           >
//             {displayDate || <span className="text-gray-400 text-xs sm:text-sm">Select date</span>}
//           </div>
//           <input type="hidden" name={name} value={dateValue || ""} onChange={onChange} required={required} />
//         </div>

//         {isActive && showCalendar && (
//           <div
//             ref={calendarRef}
//             className="absolute z-50 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 w-72 transition-all duration-200 transform origin-top-left"
//             style={{ animation: "fadeIn 0.2s ease-out" }}
//           >
//             <div className="p-3">
//               <div className="flex items-center justify-between mb-3">
//                 <div className="text-base font-bold text-gray-800">
//                   {getMonthName(currentMonth)} {currentMonth.getFullYear()}
//                 </div>
//                 <div className="flex space-x-1">
//                   <button
//                     type="button"
//                     onClick={prevMonth}
//                     className="p-1 rounded-full hover:bg-gray-100 transition-colors"
//                   >
//                     <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
//                     </svg>
//                   </button>
//                   <button
//                     type="button"
//                     onClick={nextMonth}
//                     className="p-1 rounded-full hover:bg-gray-100 transition-colors"
//                   >
//                     <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
//                     </svg>
//                   </button>
//                 </div>
//               </div>

//               <div className="grid grid-cols-7 gap-0.5 text-center">
//                 {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
//                   <div key={index} className="text-xs font-semibold text-gray-500 py-1">
//                     {day}
//                   </div>
//                 ))}

//                 {getDaysInMonth(currentMonth).map((item, index) => {
//                   const { date, isCurrentMonth } = item;
//                   const selected = isDateSelected(date);
//                   const today = isToday(date);
//                   const disabled = isDateDisabled(date);

//                   return (
//                     <button
//                       key={index}
//                       type="button"
//                       onClick={() => !disabled && handleDateSelect(date)}
//                       className={`
//                         h-7 w-7 rounded-full flex items-center justify-center text-xs transition-colors
//                         ${!isCurrentMonth ? "text-gray-400" : "text-gray-800"}
//                         ${selected ? "bg-blue-600 text-white hover:bg-blue-700" : "hover:bg-gray-100"}
//                         ${today && !selected ? "border border-blue-400" : ""}
//                         ${disabled ? "opacity-50 cursor-not-allowed" : ""}
//                       `}
//                       disabled={disabled}
//                     >
//                       {date.getDate()}
//                     </button>
//                   );
//                 })}
//               </div>

//               <div className="flex justify-between mt-3 pt-1 border-t border-gray-200">
//                 <button
//                   type="button"
//                   onClick={() => handleDateSelect(new Date())}
//                   className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
//                   disabled={isDateDisabled(new Date())}
//                 >
//                   Today
//                 </button>
//                 <button
//                   type="button"
//                   onClick={closeCalendar}
//                   className="text-xs text-gray-600 hover:text-gray-800 transition-colors"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   };

//   return (
//     <div
//       className="relative z-10 bg-white p-3 shadow-md w-full mx-auto transform transition hover:shadow-md duration-300"
//       data-aos="fade-up"
//     >
//       <form onSubmit={handleSearch} className="space-y-3">
//         <div className="flex border-b border-gray-200 mb-3">
//           {["one-way", "round-trip", "multi-city"].map((type) => (
//             <button
//               key={type}
//               type="button"
//               onClick={() => handleTripTypeChange(type)}
//               className={`flex-1 py-2 px-2 sm:px-3 text-center text-xs sm:text-sm font-semibold transition-all duration-300 ${
//                 tripType === type ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-blue-600"
//               }`}
//             >
//               {type
//                 .split("-")
//                 .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//                 .join(" ")}
//             </button>
//           ))}
//         </div>
//         {tripType === "multi-city" ? (
//           <div className="space-y-3">
//             {searchParams.multiCity.map((city, index) => (
//               <div
//                 key={index}
//                 className="border border-gray-200 rounded-lg p-3 relative bg-white shadow-sm hover:shadow-md transition-shadow duration-300"
//                 data-aos="fade-up"
//                 data-aos-delay={index * 100}
//               >
//                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">From</label>
//                     <AirportAutocomplete
//                       name={`origin-${index}`}
//                       value={city.origin}
//                       onChange={(value) => handleMultiCityChange(index, "origin", value)}
//                       onSelect={(airport) => handleSelectAirport(index, "origin", airport)}
//                       placeholder="Enter city or airport code"
//                       className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">To</label>
//                     <AirportAutocomplete
//                       name={`destination-${index}`}
//                       value={city.destination}
//                       onChange={(value) => handleMultiCityChange(index, "destination", value)}
//                       onSelect={(airport) => handleSelectAirport(index, "destination", airport)}
//                       placeholder="Enter city or airport code"
//                       className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                       required
//                     />
//                   </div>
//                   <DateInput
//                     name="departureDate"
//                     value={city.departureDate}
//                     onChange={(e) => handleMultiCityChange(index, "departureDate", e.target.value)}
//                     label="Departure"
//                     required={true}
//                     multiCityIndex={index}
//                   />
//                 </div>
//                 {searchParams.multiCity.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() => removeMultiCity(index)}
//                     className="absolute top-1 right-1 text-red-500 hover:text-red-700 transition flex items-center text-xs"
//                   >
//                     <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                     </svg>
//                   </button>
//                 )}
//               </div>
//             ))}
//             <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 items-end">
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Adults</label>
//                 <input
//                   type="number"
//                   name="adults"
//                   value={searchParams.adults}
//                   onChange={handleInputChange}
//                   min="1"
//                   className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Children</label>
//                 <input
//                   type="number"
//                   name="children"
//                   value={searchParams.children}
//                   onChange={handleInputChange}
//                   min="0"
//                   className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                 />
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Infants</label>
//                 <input
//                   type="number"
//                   name="infants"
//                   value={searchParams.infants}
//                   onChange={handleInputChange}
//                   min="0"
//                   className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                 />
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Class</label>
//                 <select
//                   name="bookingClass"
//                   value={searchParams.bookingClass}
//                   onChange={handleInputChange}
//                   className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"
//                   style={{
//                     backgroundImage:
//                       "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234B5563'%3E%3Cpath d='M7 10l5 5 5-5H7z'/%3E%3C/svg%3E\")",
//                     backgroundRepeat: "no-repeat",
//                     backgroundPosition: "right 0.5rem center",
//                     backgroundSize: "1rem",
//                   }}
//                 >
//                   {Object.entries(classOptions).map(([label, value]) => (
//                     <option key={value} value={value}>
//                       {label}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <button
//                 type="button"
//                 onClick={addMultiCity}
//                 className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
//                 disabled={searchParams.multiCity.length >= 6}
//               >
//                 <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
//                 </svg>
//                 Add City
//               </button>
//               <button
//                 type="submit"
//                 className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm shadow-md"
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <svg
//                     className="animate-spin h-4 w-4 mr-1"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                 ) : (
//                   <svg
//                     className="h-4 w-4 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                     />
//                   </svg>
//                 )}
//                 {loading ? "Searching..." : "Search"}
//               </button>
//             </div>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-2">
//             <div className="lg:col-span-2">
//               <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">From</label>
//               <AirportAutocomplete
//                 name="origin"
//                 value={searchParams.origin}
//                 onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
//                 onSelect={(airport) =>
//                   setSearchParams({
//                     ...searchParams,
//                     origin: airport.code,
//                     originAirport: airport,
//                   })
//                 }
//                 className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                 placeholder="Enter city or airport code"
//                 required
//               />
//             </div>
//             <div className="lg:col-span-2">
//               <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">To</label>
//               <AirportAutocomplete
//                 name="destination"
//                 value={searchParams.destination}
//                 onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
//                 onSelect={(airport) =>
//                   setSearchParams({
//                     ...searchParams,
//                     destination: airport.code,
//                     destinationAirport: airport,
//                   })
//                 }
//                 className="w-full pl-8 pr-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                 placeholder="Enter city or airport code"
//                 required
//               />
//             </div>
//             <div className="lg:col-span-1">
//               <DateInput
//                 name="departureDate"
//                 value={searchParams.departureDate}
//                 onChange={handleInputChange}
//                 label="Departure"
//                 required={true}
//               />
//             </div>
//             <div className="lg:col-span-1">
//               <DateInput
//                 name="returnDate"
//                 value={searchParams.returnDate}
//                 onChange={handleInputChange}
//                 label="Return"
//                 disabled={tripType === "one-way"}
//                 required={tripType === "round-trip"}
//               />
//             </div>
//             <div className="lg:col-span-1">
//               <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Travellers</label>
//               <div className="flex space-x-1">
//                 <input
//                   type="number"
//                   name="adults"
//                   value={searchParams.adults}
//                   onChange={handleInputChange}
//                   min="1"
//                   placeholder="A"
//                   className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                   required
//                 />
//                 <input
//                   type="number"
//                   name="children"
//                   value={searchParams.children}
//                   onChange={handleInputChange}
//                   min="0"
//                   placeholder="C"
//                   className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                 />
//                 <input
//                   type="number"
//                   name="infants"
//                   value={searchParams.infants}
//                   onChange={handleInputChange}
//                   min="0"
//                   placeholder="I"
//                   className="w-1/3 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm"
//                 />
//               </div>
//             </div>
//             <div className="lg:col-span-1">
//               <label className="block text-gray-700 font-semibold mb-1 text-xs sm:text-sm">Class</label>
//               <select
//                 name="bookingClass"
//                 value={searchParams.bookingClass}
//                 onChange={handleInputChange}
//                 className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white shadow-sm hover:shadow text-xs sm:text-sm appearance-none"
//                 style={{
//                   backgroundImage:
//                     "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234B5563'%3E%3Cpath d='M7 10l5 5 5-5H7z'/%3E%3C/svg%3E\")",
//                   backgroundRepeat: "no-repeat",
//                   backgroundPosition: "right 0.5rem center",
//                   backgroundSize: "1rem",
//                 }}
//               >
//                 {Object.entries(classOptions).map(([label, value]) => (
//                   <option key={value} value={value}>
//                     {label}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             <div className="lg:col-span-1 flex items-end">
//               <button
//                 type="submit"
//                 className="w-full bg-blue-600 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-xs sm:text-sm shadow-md"
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <svg
//                     className="animate-spin h-4 w-4 mr-1"
//                     xmlns="http://www.w3.org/2000/svg"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                   >
//                     <circle
//                       className="opacity-25"
//                       cx="12"
//                       cy="12"
//                       r="10"
//                       stroke="currentColor"
//                       strokeWidth="4"
//                     ></circle>
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                     ></path>
//                   </svg>
//                 ) : (
//                   <svg
//                     className="h-4 w-4 mr-1"
//                     fill="none"
//                     stroke="currentColor"
//                     viewBox="0 0 24 24"
//                     xmlns="http://www.w3.org/2000/svg"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth="2"
//                       d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                     />
//                   </svg>
//                 )}
//                 {loading ? "Searching..." : "Search"}
//               </button>
//             </div>
//           </div>
//         )}
//       </form>
//     </div>
//   );
// }

// export default SearchBox;



