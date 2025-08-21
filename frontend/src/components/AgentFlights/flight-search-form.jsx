"use client";

import { useState, useEffect } from "react";
import { Users, ArrowRightLeft, Building, User, Baby, Plane } from "lucide-react";
// import EnhancedDatePickers from "./EnhancedDatePicker";
import { EnhancedDatePickers } from "./EnhancedDatePicker"
import { searchFlights, airportsCodeByCity } from "../../api/api";
import { addDays } from "../../utils/dateUtils";
import { useNavigate } from "react-router-dom";
import AirportAutocomplete from "../airport-autocomplete";
import extractAirportCode from "../../utils/airport-utils";
import LZString from "lz-string";

export default function FlightSearchForm() {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState("round-trip");
  const [loading, setLoading] = useState(false);
  const [traceId, setTraceId] = useState();
  const [error, setError] = useState(null);
  const [flights, setFlights] = useState([]);
  // const [isInternationalTrip, setIsInternationalTrip] = useState(false)

  // Initialize with current date
  const [dates, setDates] = useState({
    departureDate: new Date(),
    returnDate: addDays(new Date(), 7),
  });

  const classOptions = {
    Economy: "Economy",
    PremiumEconomy: "PremiumEconomy",
    Business: "Business",
    First: "First",
    // BasicEconomy: "BasicEconomy",
    // EconomyPlus: "EconomyPlus",
    // BusinessFirst: "BusinessFirst",
    // Deluxe: "Deluxe",
    // Sleeper: "Sleeper",
    // SuperEconomy: "SuperEconomy",
    // UpperClass: "UpperClass", // e.g., Virgin Atlantic
    // Elite: "Elite",
    // Executive: "Executive",
    // Club: "Club",
  };

  const [searchParams, setSearchParams] = useState({
    origin: "",
    destination: "",
    originAirport: null,
    destinationAirport: null,
    departureDate: dates.departureDate,
    returnDate: dates.returnDate,
    adults: 1,
    children: 0,
    infants: 0,
    directOnly: false,
    connecting: true,
    bookingClass: "Economy",
    multiCity: [
      // {
      //   origin: "",
      //   destination: "",
      //   departureDate: new Date(),
      //   originAirport: null,
      //   destinationAirport: null,
      // },
    ]
  });

  const handleTripTypeChange = (type) => {
    setTripType(type);
    if (type === "one-way") {
      setDates({ ...dates, returnDate: null });
      setSearchParams({ ...searchParams, returnDate: null });
    } else if (type === "round-trip" && !dates.returnDate) {
      const newReturnDate = addDays(dates.departureDate || new Date(), 7);
      setDates({ ...dates, returnDate: newReturnDate });
      setSearchParams({ ...searchParams, returnDate: newReturnDate });
    }
  };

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

  // const handleMultiCityChange = (index, field, value) => {
  //   const updatedMultiCity = [...searchParams.multiCity];
  //   updatedMultiCity[index] = { ...updatedMultiCity[index], [field]: value };
  //   setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
  // };

 const handleMultiCityChange = (index, field, value) => {
    const updatedSegments = [...searchParams.multiCity];

    // Update the current field for the current segment
    updatedSegments[index] = {
      ...updatedSegments[index],
      [field]: value,
    };

    // If the user updates 'destination' and this is not the last segment
    if (field === "destination" && index < updatedSegments.length - 1) {
      // Auto-fill next segment's origin with this destination
      if (!updatedSegments[index + 1].origin || updatedSegments[index + 1].origin !== value) {
        updatedSegments[index + 1].origin = value;
      }
    }
    // Update the state
    setSearchParams(prev => ({
      ...prev,
      multiCity: updatedSegments,
    }));
  };

  const handleMultiCitySelect = (index, field, airport) => {
    const updatedMultiCity = [...searchParams.multiCity];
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
    setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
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

  const addMultiCity = () => {
    if (searchParams.multiCity.length < 6) {
      const lastEntry = searchParams.multiCity[searchParams.multiCity.length - 1];
      const newEntry = {
        origin: lastEntry?.destination || "",
        destination: "",
        departureDate: null,
        originAirport: lastEntry?.destinationAirport || null,
        destinationAirport: null,
      };
      setSearchParams({
        ...searchParams,
        multiCity: [...searchParams.multiCity, newEntry],
      });
    }
  };

  const removeMultiCity = (index) => {
    if (searchParams.multiCity.length > 1) {
      const updatedMultiCity = [...searchParams.multiCity];
      updatedMultiCity.splice(index, 1);
      if (index < updatedMultiCity.length && index > 0) {
        updatedMultiCity[index].origin = updatedMultiCity[index - 1].destination;
        updatedMultiCity[index].originAirport = updatedMultiCity[index - 1].destinationAirport;
      }
      setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
    }
  };

  // const handleSearch = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setError(null);

  //   const originCode = extractAirportCode(searchParams.origin);
  //   const destinationCode = extractAirportCode(searchParams.destination);
  //   const originAirport = searchParams.originAirport || { code: originCode };
  //   const destinationAirport = searchParams.destinationAirport || { code: destinationCode };

  //   const multiCityWithDetails = searchParams.multiCity.map((segment) => ({
  //     ...segment,
  //     originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
  //     destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
  //   }));

  //   const updatedSearchParams = {
  //     ...searchParams,
  //     origin: originCode,
  //     destination: destinationCode,
  //     originAirport,
  //     destinationAirport,
  //     ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
  //   };

  //      // Determine if the flight is international
  //   const isInternationalTrip = originAirport?.country !== 'IN' || destinationAirport?.country !== 'IN';
  //   console.log(isInternationalTrip);

  //   try {
  //     const payload = {
  //       ...updatedSearchParams,
  //       tripType,
  //       departureDate: dates.departureDate,
  //       returnDate: tripType === "one-way" ? null : dates.returnDate,
  //       ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
  //     };

  //     console.log("Payload:", payload);
  //     const searchResponse = await searchFlights(payload);
  //     console.log("Search Response:", searchResponse.data);

  //     const pricingOptions = searchResponse.data.pricingOptions || [];
  //     const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`;
  //     setTraceId(traceId);
  //     setFlights(pricingOptions);

  //     const searchData = {
  //       searchParams: payload,
  //       pricingData: pricingOptions,
  //       traceId: traceId,
  //     };

  //     navigate(`/flightsfilteration`, { state: { searchData } });
  //     sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));
  //   } catch (err) {
  //     console.log("Search Error:", err.response?.data?.error || "Failed to fetch flights");
  //     setError(err.response?.data?.error || "Failed to fetch flights");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const handleSearch = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setError(null);

  //   const originCode = extractAirportCode(searchParams.origin);
  //   const destinationCode = extractAirportCode(searchParams.destination);
  //   const originAirport = searchParams.originAirport || { code: originCode };
  //   const destinationAirport = searchParams.destinationAirport || { code: destinationCode };

  //   const multiCityWithDetails = searchParams.multiCity.map((segment) => ({
  //     ...segment,
  //     originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
  //     destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
  //   }));

  //   const updatedSearchParams = {
  //     ...searchParams,
  //     origin: originCode,
  //     destination: destinationCode,
  //     originAirport,
  //     destinationAirport,
  //     ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
  //   };

  //   console.log(updatedSearchParams)

  //   const isInternationalTrip = originAirport?.country !== 'IN' || destinationAirport?.country !== 'IN';
  //   console.log("Is International Trip:", isInternationalTrip);

  //   try {
  //     let searchResponses = [];
  //     let traceId = `TRACE_${Date.now()}`;

  //     if (tripType === "round-trip" && !isInternationalTrip) {
  //       // Domestic round-trip: split into two one-way searches

  //       // 1st one-way (outbound)
  //       const outboundPayload = {
  //         ...updatedSearchParams,
  //         tripType: "one-way",
  //         departureDate: dates.departureDate,
  //         returnDate: null,
  //       };

  //       const outboundResponse = await searchFlights(outboundPayload);

  //       console.log("Outbound Response for the domestic ", outboundResponse)

  //       // 2nd one-way (inbound)
  //       const returnPayload = {
  //         ...updatedSearchParams,
  //         origin: updatedSearchParams.destination,
  //         destination: updatedSearchParams.origin,
  //         originAirport: updatedSearchParams.destinationAirport,
  //         destinationAirport: updatedSearchParams.originAirport,
  //         tripType: "one-way",
  //         departureDate: dates.returnDate,
  //         returnDate: null,
  //       };

  //       const returnResponse = await searchFlights(returnPayload);
  //       console.log("Return Response for the domestic ", returnResponse)

  //       searchResponses = {
  //         outbound: outboundResponse.data.pricingOptions || [],
  //         return: returnResponse.data.pricingOptions || [],
  //       };

  //     } else if(tripType === "round-trip" && isInternationalTrip) {
  //       // International or non-round-trip: standard flow
  //       const payload = {
  //         ...updatedSearchParams,
  //         tripType,
  //         departureDate: dates.departureDate,
  //         returnDate: tripType === "one-way" ? null : dates.returnDate,
  //         ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
  //       };

  //       console.log("Payload:", payload);

  //       const response = await searchFlights(payload);

  //       console.log("Response for the internations ",response)
  //       searchResponses =  response.data.updatedPricingSolutions,        
  //       traceId = response.data.traceId || traceId;
  //     }

  //     setTraceId(traceId);
  //     setFlights(searchResponses);

  //     const searchData = {
  //       searchParams: {
  //         ...updatedSearchParams,
  //         departureDate: dates.departureDate,
  //         returnDate: tripType === "one-way" ? null : dates.returnDate,
  //         tripType: tripType,
  //         isInternationalTrip: isInternationalTrip,
  //       },
  //       pricingData: searchResponses,
  //       traceId,
  //     };

  //     console.log(searchData)

  //     navigate(`/flightsfilteration`, { state: { searchData } });
  //     sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));

  //   } catch (err) {
  //     console.error("Search Error:", err|| "Failed to fetch flights");
  //     setError(err.response?.data?.error || "Failed to fetch flights");
  //   } finally { 
  //     setLoading(false);
  //   }
  // };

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
                    console.log(searchParams)
                    console.log(updatedSearchParams)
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
                          console.log("Multicity domestic response of segment is", response);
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

      console.log(searchData?.searchParams)
      const searchParamData = searchData?.searchParams
      console.log(searchParamData)
      const compressed = LZString.compress(JSON.stringify(searchData));
      sessionStorage.setItem("flightSearchData", compressed);
      sessionStorage.setItem("searchParams", JSON.stringify(searchParamData));      
      navigate("/flightsfilteration", { state: { searchData } });
      // sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));
    } catch (err) {
      console.error("Search Error:", err || "Failed to fetch flights");
      setError(err.response?.data?.error || "Failed to fetch flights");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tripType === "multi-city") {
      const updatedMultiCity = [...searchParams.multiCity];
      let hasUpdated = false;

      updatedMultiCity.forEach((city, index) => {
        if (!city.departureDate) {
          const prevDate = index > 0 ? updatedMultiCity[index - 1].departureDate : null;
          updatedMultiCity[index] = {
            ...city,
            departureDate: prevDate ? addDays(prevDate, 1) : new Date(),
          };
          hasUpdated = true;
        }
      });

      if (hasUpdated) {
        setSearchParams({ ...searchParams, multiCity: updatedMultiCity });
      }
    }
  }, [tripType]);

  useEffect(() => {
    setSearchParams((prev) => ({
      ...prev,
      departureDate: dates.departureDate,
      returnDate: dates.returnDate,
    }));
  }, [dates.departureDate, dates.returnDate]);

  return (
    <div className="p-6 sm:p-8 shadow-2xl bg-white rounded-2xl transform transition hover:shadow-3xl duration-300">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 text-center">Plan Your Perfect Trip</h2>

      <div className="flex border-b border-gray-200 mb-6">
        {["one-way", "round-trip", "multi-city"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => handleTripTypeChange(type)}
            className={`flex-1 py-3 sm:py-4 px-2 sm:px-4 text-center text-sm sm:text-base font-semibold transition-all duration-300 ${
              tripType === type ? "border-b-2 border-orange-500 text-orange-500" : "text-gray-500 hover:text-orange-500"
            }`}
          >
            {type
              .split("-")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch} className="space-y-6">
        {tripType === "multi-city" ? (
          <div className="space-y-4">
            {searchParams.multiCity.map((city, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-xl p-5 relative bg-gray-50/50"
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">From</label>
                    <AirportAutocomplete
                      name={`origin-${index}`}
                      value={city.origin}
                      onChange={(value) => handleMultiCityChange(index, "origin", value)}
                      onSelect={(airport) => handleMultiCitySelect(index, "origin", airport)}
                      className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                      placeholder="Enter city or airport code"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">To</label>
                    <AirportAutocomplete
                      name={`destination-${index}`}
                      value={city.destination}
                      onChange={(value) => handleMultiCityChange(index, "destination", value)}
                      onSelect={(airport) => handleMultiCitySelect(index, "destination", airport)}
                      className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                      placeholder="Enter city or airport code"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Departure Date</label>
                    <EnhancedDatePickers
                      selectedDate={city.departureDate}
                      onChange={(date, event) => handleMultiCityDateChange(index, date, event)}
                      minDate={
                        index > 0 && searchParams.multiCity[index - 1].departureDate
                          ? searchParams.multiCity[index - 1].departureDate
                          : new Date()
                      }
                      placeholderText="Select departure date"
                    />
                  </div>
                </div>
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
            <div className="grid grid-cols-1 sm:grid-cols-6 gap-5 items-end">
              <div>
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Adults</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-orange-500" />
                  </span>
                  <input
                    type="number"
                    name="adults"
                    value={searchParams.adults}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Children</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Users className="h-5 w-5 text-orange-500" />
                  </span>
                  <input
                    type="number"
                    name="children"
                    value={searchParams.children}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Infants</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Baby className="h-5 w-5 text-orange-500" />
                  </span>
                  <input
                    type="number"
                    name="infants"
                    value={searchParams.infants}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Booking Class</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Building className="h-5 w-5 text-orange-500" />
                  </span>
                  <select
                    name="bookingClass"
                    value={searchParams.bookingClass}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm appearance-none"
                  >
                    {Object.entries(classOptions).map(([label, value]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={addMultiCity}
                  className="w-full h-full bg-blue-600 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
                  disabled={searchParams.multiCity.length >= 6}
                >
                  <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  Add City
                </button>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full h-full md:w-auto bg-orange-500 text-white py-3 sm:py-3 px-4 sm:px-6 rounded-lg font-semibold hover:bg-orange-600 focus:ring-2 focus:ring-orange-400 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base shadow-md"
                  disabled={loading}
                >
                  {loading ? (
                    <svg
                      className="animate-spin h-5 w-5 mr-2"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                  ) : (
                    <Plane className="h-8 w-8 mr-2" />
                  )}
                  {loading ? "Searching..." : "Search Flights"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 relative">
              <div className="relative">
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">From</label>
                <AirportAutocomplete
                  name="origin"
                  value={searchParams.origin}
                  onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
                  onSelect={handleSelectOrigin}
                  className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  placeholder="Enter city or airport code"
                  required
                />
              </div>
              <div
                className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block"
                style={{ left: "25%" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (searchParams.origin === searchParams.destination) {
                      setError("Origin and destination cannot be the same.");
                      return;
                    }
                    setError(null);
                    setSearchParams({
                      ...searchParams,
                      origin: searchParams.destination,
                      destination: searchParams.origin,
                      originAirport: searchParams.destinationAirport,
                      destinationAirport: searchParams.originAirport,
                    });
                  }}
                  className="bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all duration-300 hover:bg-orange-50 border border-gray-200"
                >
                  <ArrowRightLeft className="h-6 w-6 text-orange-500" />
                </button>
              </div>
              <div className="relative">
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">To</label>
                <AirportAutocomplete
                  name="destination"
                  value={searchParams.destination}
                  onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
                  onSelect={handleSelectDestination}
                  className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                  placeholder="Enter city or airport code"
                  required
                />
              </div>
              <div className="md:hidden flex justify-center my-2">
                <button
                  type="button"
                  onClick={() => {
                    if (searchParams.origin === searchParams.destination) {
                      setError("Origin and destination cannot be the same.");
                      return;
                    }
                    setError(null);
                    setSearchParams({
                      ...searchParams,
                      origin: searchParams.destination,
                      destination: searchParams.origin,
                      originAirport: searchParams.destinationAirport,
                      destinationAirport: searchParams.originAirport,
                    });
                  }}
                  className="bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all duration-300 hover:bg-orange-50 border border-gray-200"
                >
                  <ArrowRightLeft className="h-6 w-6 text-orange-500" />
                </button>
              </div>
              <div className="relative">
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Departure Date</label>
                <EnhancedDatePickers
                  selectedDate={dates.departureDate}
                  onChange={(date, event) => handleDepartureDateChange(date, event)}
                  placeholderText="Select departure date"
                  monthsShown={1}
                  first={true}
                />
              </div>
              <div className="relative">
                <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">
                  {tripType === "one-way" ? "Return Date (Optional)" : "Return Date"}
                </label>
                <EnhancedDatePickers
                  selectedDate={dates.returnDate}
                  onChange={(date, event) => handleReturnDateChange(date, event)}
                  minDate={dates.departureDate ? dates.departureDate : new Date()}
                  placeholderText={tripType === "one-way" ? "Optional return date" : "Select return date"}
                  disabled={tripType === "one-way"}
                  monthsShown={1}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:flex md:items-end gap-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Adults</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-orange-500" />
                    </span>
                    <input
                      type="number"
                      name="adults"
                      value={searchParams.adults}
                      onChange={handleInputChange}
                      min="1"
                      className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Children</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Users className="h-5 w-5 text-orange-500" />
                    </span>
                    <input
                      type="number"
                      name="children"
                      value={searchParams.children}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Infants</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Baby className="h-5 w-5 text-orange-500" />
                    </span>
                    <input
                      type="number"
                      name="infants"
                      value={searchParams.infants}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Booking Class</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building className="h-5 w-5 text-orange-500" />
                    </span>
                    <select
                      name="bookingClass"
                      value={searchParams.bookingClass}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm appearance-none"
                    >
                      {Object.entries(classOptions).map(([label, value]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-2 md:mt-0">
                <button
                  type="submit"
                  className="w-full md:w-auto bg-orange-500 text-white py-3 sm:py-4 px-8 sm:px-12 rounded-lg font-semibold hover:bg-orange-600 focus:ring-2 focus:ring-orange-400 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base shadow-md"
                  disabled={loading}
                >
                  {loading ? (
                    <svg
                      className="animate-spin h-5 w-5 mr-2"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                  ) : (
                    <Plane className="h-5 w-5 mr-2" />
                  )}
                  {loading ? "Searching..." : "Search Flights"}
                </button>
              </div>
            </div>
          </div>
        )}
      </form>

      {error && <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg">{error}</div>}

      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <div className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full flex items-center">
          <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5">
            ✓
          </span>
          Free Cancellation
        </div>
        <div className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full flex items-center">
          <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5"></span>
          No Convenience Fee
        </div>
        <div className="text-sm bg-green-50 text-green-700 px-3 py-1 rounded-full flex items-center">
          <span className="bg-green-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5">
            ✓
          </span>
          Lowest Price Guarantee
        </div>
      </div>
    </div>
  );
}



// "use client"

// import { useState, useEffect } from "react"
// import { Users, ArrowRightLeft, Building, User, Baby, Plane } from "lucide-react"
// import EnhancedDatePicker from "./EnhancedDatePicker"
// import { searchFlights } from "../../api/api"
// import { addDays } from "../../utils/dateUtils"
// // import { useRouter } from "next/navigation"
// import { useNavigate } from "react-router-dom"
// import AirportAutocomplete from "../airport-autocomplete"
// import extractAirportCode from "../../utils/airport-utils"
// import { searchAirports } from "../../data/airports"
// import { debounce } from "lodash";

// export default function FlightSearchForm() {
//   // const router = useRouter()
//   const navigate = useNavigate()
//   const [tripType, setTripType] = useState("round-trip")
//   const [loading, setLoading] = useState(false)
//   const [traceId, setTraceId] = useState()
//   const [error, setError] = useState(null)
//   const [flights, setFlights] = useState([])

//   // Initialize with current date
//   const [dates, setDates] = useState({
//     departureDate: new Date(),
//     returnDate: addDays(new Date(), 7), // Default return date is 7 days after today
//   })

//   const classOptions = {
//     Economy: "Economy",
//     "Discounted Economy": "discountedEconomy",
//     "Premium Economy": "PremiumEconomy",
//     Business: "Business",
//     "Discounted Business": "discountedBusiness",
//     First: "first",
//     "Discounted First": "discountedFirst",
//   }

//   const [searchParams, setSearchParams] = useState({
//     origin: "",
//     destination: "",
//     originAirport: null, // Add to store full airport object
//     destinationAirport: null, // Add to store full airport object
//     departureDate: dates.departureDate,
//     returnDate: dates.returnDate,
//     adults: 1,
//     children: 0,
//     infants: 0,
//     directOnly: false,
//     connecting: true,
//     bookingClass: "Economy",
//     multiCity: [
//       {
//         origin: "",
//         destination: "",
//         departureDate: new Date(),
//         originAirport: null, // Add to store full airport object
//         destinationAirport: null, // Add to store full airport object
//       },
//     ],
//   });

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setSearchParams({
//       ...searchParams,
//       [name]: name === "adults" || name === "children" || name === "infants" ? Number.parseInt(value) : value,
//     });
//   };

//   // Update AirportAutocomplete onSelect handlers in the form
//   const handleSelectOrigin = (airport) => {
//     setSearchParams({
//       ...searchParams,
//       origin: airport.code,
//       originAirport: airport, // Store full airport object
//     });
//   };

//   const handleSelectDestination = (airport) => {
//     setSearchParams({
//       ...searchParams,
//       destination: airport.code,
//       destinationAirport: airport, // Store full airport object
//     });
//   };

//   const handleMultiCityChange = (index, field, value) => {
//     const updatedMultiCity = [...searchParams.multiCity];
//     updatedMultiCity[index] = {
//       ...updatedMultiCity[index],
//       [field]: value,
//     };
//     setSearchParams({
//       ...searchParams,
//       multiCity: updatedMultiCity,
//     });
//   };

//   const handleMultiCitySelect = (index, field, airport) => {
//     const updatedMultiCity = [...searchParams.multiCity];
//     updatedMultiCity[index] = {
//       ...updatedMultiCity[index],
//       [field]: airport.code,
//       [`${field}Airport`]: airport, // Store full airport object
//     };
//     setSearchParams({
//       ...searchParams,
//       multiCity: updatedMultiCity,
//     });
//   };

//   // const [searchParams, setSearchParams] = useState({
//   //   origin: "",
//   //   destination: "",
//   //   departureDate: dates.departureDate, // Initialize with the dates
//   //   returnDate: dates.returnDate, // Initialize with the dates
//   //   adults: 1,
//   //   children: 0,
//   //   infants: 0,
//   //   directOnly: false,
//   //   connecting: true,
//   //   bookingClass: "Economy",
//   //   multiCity: [
//   //     {
//   //       origin: "",
//   //       destination: "",
//   //       departureDate: new Date(),
//   //     },
//   //   ],
//   // })

//   const handleTripTypeChange = (type) => {
//     setTripType(type)
//     // Reset return date if switching to one-way
//     if (type === "one-way") {
//       setDates({
//         ...dates,
//         returnDate: null,
//       })
//       setSearchParams({
//         ...searchParams,
//         returnDate: null,
//       })
//     } else if (type === "round-trip" && !dates.returnDate) {
//       // Set default return date if departure is already selected
//       const newReturnDate = addDays(dates.departureDate || new Date(), 7)
//       setDates({
//         ...dates,
//         returnDate: newReturnDate,
//       })
//       setSearchParams({
//         ...searchParams,
//         returnDate: newReturnDate,
//       })
//     }
//   }

//   // const handleInputChange = (e) => {
//   //   const { name, value } = e.target
//   //   setSearchParams({
//   //     ...searchParams,
//   //     [name]: name === "adults" || name === "children" || name === "infants" ? Number.parseInt(value) : value,
//   //   })
//   // }

//   const handleInputChanges = (e) => {
//     const { name, value } = e.target
//     setSearchParams((prev) => ({
//       ...prev,
//       [name]: value,
//     }))
//   }

//   const handleDepartureDateChange = (date, event) => {
//     // Prevent form submission
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }

//     let newReturnDate = dates.returnDate

//     // If return date exists but is before the new departure date, update it
//     if (dates.returnDate && dates.returnDate < date) {
//       newReturnDate = addDays(date, 1)
//     }

//     // Update dates state without triggering search
//     setDates({
//       ...dates,
//       departureDate: date,
//       returnDate: newReturnDate,
//     })

//     // Update searchParams with the new dates, but don't trigger search
//     setSearchParams((prevParams) => ({
//       ...prevParams,
//       departureDate: date,
//       returnDate: newReturnDate,
//     }))
//   }

//   const handleReturnDateChange = (date, event) => {
//     // Prevent form submission
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }

//     setDates({
//       ...dates,
//       returnDate: date,
//     })

//     // Update searchParams with the new return date
//     setSearchParams({
//       ...searchParams,
//       returnDate: date,
//     })
//   }

//   // const handleMultiCityChange = (index, field, value) => {
//   //   const updatedMultiCity = [...searchParams.multiCity]
//   //   updatedMultiCity[index] = {
//   //     ...updatedMultiCity[index],
//   //     [field]: value,
//   //   }
//   //   setSearchParams({
//   //     ...searchParams,
//   //     multiCity: updatedMultiCity,
//   //   })
//   // }


//   const fetchAirports = debounce(async (query) => {
//     if (query.length < 2) {
//       setResults([]);
//       setIsOpen(false);
//       setError("");
//       return;
//     }
//     try {
//       setLoading(true);
//       setError("");
//       const data = await airportsCodeByCity(query);
//       const airports = data.airports || [];
//       setResults(
//         airports.map((airport) => ({
//           code: airport.code,
//           name: airport.name,
//           city: airport.city || airport.name,
//           country: airport.country,
//         }))
//       );
//       setIsOpen(airports.length > 0);
//       setHighlightedIndex(-1);
//     } catch (err) {
//       setResults([]);
//       setError("Error fetching airports");
//       setIsOpen(false);
//     } finally {
//       setLoading(false);
//     }
//   }, 300);

//   useEffect(() => {
//     fetchAirports(query);
//     return () => fetchAirports.cancel();
//   }, [query]);

//   const handleMultiCityDateChange = (index, date, event) => {
//     // Prevent form submission
//     if (event) {
//       event.preventDefault()
//       event.stopPropagation()
//     }

//     const updatedMultiCity = [...searchParams.multiCity]
//     updatedMultiCity[index] = {
//       ...updatedMultiCity[index],
//       departureDate: date,
//     }
//     setSearchParams({
//       ...searchParams,
//       multiCity: updatedMultiCity,
//     })
//   }

//   const addMultiCity = () => {
//     if (searchParams.multiCity.length < 6) {
//       // Get the last multi-city entry
//       const lastEntry = searchParams.multiCity[searchParams.multiCity.length - 1]

//       // Create a new entry with the last destination as the new origin
//       const newEntry = {
//         origin: lastEntry?.destination || "",
//         destination: "",
//         departureDate: null,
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

//       // If we're removing a middle segment, update the next segment's origin
//       if (index < updatedMultiCity.length) {
//         // If there's a previous segment, use its destination as the next segment's origin
//         if (index > 0) {
//           updatedMultiCity[index].origin = updatedMultiCity[index - 1].destination
//         }
//       }

//       setSearchParams({
//         ...searchParams,
//         multiCity: updatedMultiCity,
//       })
//     }
//   }

//   // const handleSearch = async (e) => {
//   //   e.preventDefault()
//   //   setLoading(true)
//   //   setError(null)

//   //   // Ensure we're using airport codes for origin and destination
//   //   const originCode = extractAirportCode(searchParams.origin)
//   //   const destinationCode = extractAirportCode(searchParams.destination)

//   //   // Update search params with extracted codes
//   //   const updatedSearchParams = {
//   //     ...searchParams,
//   //     origin: originCode,
//   //     destination: destinationCode,
//   //   }

//   //   try {
//   //     const payload = {
//   //       ...updatedSearchParams,
//   //       tripType,
//   //       departureDate: dates.departureDate,
//   //       returnDate: tripType === "one-way" ? null : dates.returnDate,
//   //       ...(tripType === "multi-city" && { multiCity: searchParams.multiCity }),
//   //     }

//   //     console.log("Payload:", payload)

//   //     const searchResponse = await searchFlights(payload)

//   //     console.log("Search Response:", searchResponse.data)

//   //     const tripData = searchResponse.data.trip || []
//   //     const pricingOptions = searchResponse.data.pricingOptions || []
//   //     const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`
//   //     setTraceId(traceId)

//   //     console.log("Pricing Data:", pricingOptions)
//   //     console.log("Trace ID:", traceId)
//   //     setFlights(pricingOptions)

//   //     // Navigate to the filteration page with search data
//   //     const searchData = {
//   //       searchParams: payload,
//   //       pricingData: pricingOptions,
//   //       traceId: traceId,
//   //     }

//   //     // Use router to navigate with state
//   //     // router.push(`/flightsfilteration`)

//   //     // navigate(`/flightsfilteration`);
//   //     navigate(`/flightsfilteration`, { state: { searchData } })
//   //     // Store data in sessionStorage for the filteration page to access
//   //     sessionStorage.setItem("flightSearchData", JSON.stringify(searchData))
//   //   } catch (err) {
//   //     console.log("Search Error:", err.response?.data?.error || "Failed to fetch flights")
//   //     setError(err.response?.data?.error || "Failed to fetch flights")
//   //   } finally {
//   //     setLoading(false)
//   //   }
//   // }

//   // const handleSearch = async (e) => {
//   //   e.preventDefault()
//   //   setLoading(true)
//   //   setError(null)

//   //   // Ensure we're using airport codes for origin and destination
//   //   const originCode = extractAirportCode(searchParams.origin)
//   //   const destinationCode = extractAirportCode(searchParams.destination)

//   //   // Get full airport details from airports data
//   //   const originAirport = searchAirports(originCode).find(airport => airport.code === originCode) || { code: originCode }
//   //   const destinationAirport = searchAirports(destinationCode).find(airport => airport.code === destinationCode) || { code: destinationCode }

//   //   // For multi-city, get airport details for each segment
//   //   const multiCityWithDetails = searchParams.multiCity.map(segment => ({
//   //     ...segment,
//   //     originAirport: searchAirports(segment.origin).find(airport => airport.code === extractAirportCode(segment.origin)) || { code: extractAirportCode(segment.origin) },
//   //     destinationAirport: searchAirports(segment.destination).find(airport => airport.code === extractAirportCode(segment.destination)) || { code: extractAirportCode(segment.destination) }
//   //   }))

//   //   // Update search params with extracted codes and full airport details
//   //   const updatedSearchParams = {
//   //     ...searchParams,
//   //     origin: originCode,
//   //     destination: destinationCode,
//   //     originAirport,
//   //     destinationAirport,
//   //     ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
//   //   }

//   //   try {
//   //     const payload = {
//   //       ...updatedSearchParams,
//   //       tripType,
//   //       departureDate: dates.departureDate,
//   //       returnDate: tripType === "one-way" ? null : dates.returnDate,
//   //       ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
//   //     }

//   //     console.log("Payload:", payload)

//   //     const searchResponse = await searchFlights(payload)

//   //     console.log("Search Response:", searchResponse.data)

//   //     const tripData = searchResponse.data.trip || []
//   //     const pricingOptions = searchResponse.data.pricingOptions || []
//   //     const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`
//   //     setTraceId(traceId)

//   //     console.log("Pricing Data:", pricingOptions)
//   //     console.log("Trace ID:", traceId)
//   //     setFlights(pricingOptions)

//   //     // Navigate to the filteration page with search data including airport details
//   //     const searchData = {
//   //       searchParams: payload,
//   //       pricingData: pricingOptions,
//   //       traceId: traceId,
//   //     }

//   //     navigate(`/flightsfilteration`, { state: { searchData } })
//   //     sessionStorage.setItem("flightSearchData", JSON.stringify(searchData))
//   //   } catch (err) {
//   //     console.log("Search Error:", err.response?.data?.error || "Failed to fetch flights")
//   //     setError(err.response?.data?.error || "Failed to fetch flights")
//   //   } finally {
//   //     setLoading(false)
//   //   }
//   // }

//   const handleSearch = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     // Use the airport codes directly from searchParams (already set by AirportAutocomplete)
//     const originCode = extractAirportCode(searchParams.origin);
//     const destinationCode = extractAirportCode(searchParams.destination);

//     // Since AirportAutocomplete passes the full airport object via onSelect, use searchParams directly
//     const originAirport = searchParams.originAirport || { code: originCode };
//     const destinationAirport = searchParams.destinationAirport || { code: destinationCode };

//     // For multi-city, use the airport details from searchParams.multiCity
//     const multiCityWithDetails = searchParams.multiCity.map((segment) => ({
//       ...segment,
//       originAirport: segment.originAirport || { code: extractAirportCode(segment.origin) },
//       destinationAirport: segment.destinationAirport || { code: extractAirportCode(segment.destination) },
//     }));

//     // Update search params with extracted codes and airport details
//     const updatedSearchParams = {
//       ...searchParams,
//       origin: originCode,
//       destination: destinationCode,
//       originAirport,
//       destinationAirport,
//       ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
//     };

//     try {
//       const payload = {
//         ...updatedSearchParams,
//         tripType,
//         departureDate: dates.departureDate,
//         returnDate: tripType === "one-way" ? null : dates.returnDate,
//         ...(tripType === "multi-city" && { multiCity: multiCityWithDetails }),
//       };

//       console.log("Payload:", payload);

//       const searchResponse = await searchFlights(payload);

//       console.log("Search Response:", searchResponse.data);

//       const pricingOptions = searchResponse.data.pricingOptions || [];
//       const traceId = searchResponse.data.traceId || `TRACE_${Date.now()}`;
//       setTraceId(traceId);

//       console.log("Pricing Data:", pricingOptions);
//       console.log("Trace ID:", traceId);
//       setFlights(pricingOptions);

//       // Navigate to the filtration page with search data
//       const searchData = {
//         searchParams: payload,
//         pricingData: pricingOptions,
//         traceId: traceId,
//       };

//       navigate(`/flightsfilteration`, { state: { searchData } });
//       sessionStorage.setItem("flightSearchData", JSON.stringify(searchData));
//     } catch (err) {
//       console.log("Search Error:", err.response?.data?.error || "Failed to fetch flights");
//       setError(err.response?.data?.error || "Failed to fetch flights");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Initialize multi-city dates if they're null
//   useEffect(() => {
//     if (tripType === "multi-city") {
//       const updatedMultiCity = [...searchParams.multiCity]
//       let hasUpdated = false

//       updatedMultiCity.forEach((city, index) => {
//         if (!city.departureDate) {
//           const prevDate = index > 0 ? updatedMultiCity[index - 1].departureDate : null
//           updatedMultiCity[index] = {
//             ...city,
//             departureDate: prevDate ? addDays(prevDate, 1) : new Date(),
//           }
//           hasUpdated = true
//         }
//       })

//       if (hasUpdated) {
//         setSearchParams({
//           ...searchParams,
//           multiCity: updatedMultiCity,
//         })
//       }
//     }
//   }, [tripType])

//   // Sync dates with searchParams whenever dates change
//   useEffect(() => {
//     // Sync dates with searchParams without triggering search
//     setSearchParams((prev) => ({
//       ...prev,
//       departureDate: dates.departureDate,
//       returnDate: dates.returnDate,
//     }))
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [dates.departureDate, dates.returnDate])

//   return (
//     <div className="p-6 sm:p-8 shadow-2xl bg-white rounded-2xl transform transition hover:shadow-3xl duration-300">
//       <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 text-center">Plan Your Perfect Trip</h2>

//       {/* Trip Type Tabs */}
//       <div className="flex border-b border-gray-200 mb-6">
//         {["one-way", "round-trip", "multi-city"].map((type) => (
//           <button
//             key={type}
//             type="button"
//             onClick={() => handleTripTypeChange(type)}
//             className={`flex-1 py-3 sm:py-4 px-2 sm:px-4 text-center text-sm sm:text-base font-semibold transition-all duration-300 ${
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

//       <form onSubmit={handleSearch} className="space-y-6">
//         {tripType === "multi-city" ? (
//           <div className="space-y-4">
//             {/* {searchParams.multiCity.map((city, index) => (
//               <div
//                 key={index}
//                 className="border border-gray-200 rounded-xl p-5 relative bg-gray-50/50"
//                 data-aos="fade-up"
//                 data-aos-delay={index * 100}
//               >
//                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">From</label>
//                     <AirportAutocomplete
//                       name={`origin-${index}`}
//                       value={city.origin}
//                       onChange={(value) => handleMultiCityChange(index, "origin", value)}
//                       onSelect={(airport) => handleMultiCityChange(index, "origin", airport.code)}
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                       placeholder="Enter city or airport code"
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">To</label>
//                     <AirportAutocomplete
//                       name={`destination-${index}`}
//                       value={city.destination}
//                       onChange={(value) => handleMultiCityChange(index, "destination", value)}
//                       onSelect={(airport) => handleMultiCityChange(index, "destination", airport.code)}
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                       placeholder="Enter city or airport code"
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">
//                       Departure Date
//                     </label>
//                     <EnhancedDatePicker
//                       selectedDate={city.departureDate}
//                       onChange={(date, event) => handleMultiCityDateChange(index, date, event)}
//                       minDate={
//                         index > 0 && searchParams.multiCity[index - 1].departureDate
//                           ? searchParams.multiCity[index - 1].departureDate
//                           : new Date()
//                       }
//                       placeholderText="Select departure date"
//                     />
//                   </div>
//                 </div>
//                 {searchParams.multiCity.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() => removeMultiCity(index)}
//                     className="absolute top-3 right-3 text-red-500 hover:text-red-700 transition flex items-center text-sm sm:text-base"
//                   >
//                     <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                     </svg>
//                     Remove
//                   </button>
//                 )}
//               </div>
//             ))} */}
//             {searchParams.multiCity.map((city, index) => (
//               <div
//                 key={index}
//                 className="border border-gray-200 rounded-xl p-5 relative bg-gray-50/50"
//                 data-aos="fade-up"
//                 data-aos-delay={index * 100}
//               >
//                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">From</label>
//                     <AirportAutocomplete
//                       name={`origin-${index}`}
//                       value={city.origin}
//                       onChange={(value) => handleMultiCityChange(index, "origin", value)}
//                       onSelect={(airport) => handleMultiCitySelect(index, "origin", airport)}
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                       placeholder="Enter city or airport code"
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">To</label>
//                     <AirportAutocomplete
//                       name={`destination-${index}`}
//                       value={city.destination}
//                       onChange={(value) => handleMultiCityChange(index, "destination", value)}
//                       onSelect={(airport) => handleMultiCitySelect(index, "destination", airport)}
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                       placeholder="Enter city or airport code"
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Departure Date</label>
//                     <EnhancedDatePicker
//                       selectedDate={city.departureDate}
//                       onChange={(date, event) => handleMultiCityDateChange(index, date, event)}
//                       minDate={
//                         index > 0 && searchParams.multiCity[index - 1].departureDate
//                           ? searchParams.multiCity[index - 1].departureDate
//                           : new Date()
//                       }
//                       placeholderText="Select departure date"
//                     />
//                   </div>
//                 </div>
//                 {searchParams.multiCity.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() => removeMultiCity(index)}
//                     className="absolute top-3 right-3 text-red-500 hover:text-red-700 transition flex items-center text-sm sm:text-base"
//                   >
//                     <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
//                     </svg>
//                     Remove
//                   </button>
//                 )}
//               </div>
//             ))}
//             <div className="grid grid-cols-1 sm:grid-cols-6 gap-5 items-end">
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Adults</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <User className="h-5 w-5 text-orange-500" />
//                   </span>
//                   <input
//                     type="number"
//                     name="adults"
//                     value={searchParams.adults}
//                     onChange={handleInputChange}
//                     min="1"
//                     className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                     required
//                   />
//                 </div>
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Children</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Users className="h-5 w-5 text-orange-500" />
//                   </span>
//                   <input
//                     type="number"
//                     name="children"
//                     value={searchParams.children}
//                     onChange={handleInputChange}
//                     min="0"
//                     className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Infants</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Baby className="h-5 w-5 text-orange-500" />
//                   </span>
//                   <input
//                     type="number"
//                     name="infants"
//                     value={searchParams.infants}
//                     onChange={handleInputChange}
//                     min="0"
//                     className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Booking Class</label>
//                 <div className="relative">
//                   <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Building className="h-5 w-5 text-orange-500" />
//                   </span>
//                   <select
//                     name="bookingClass"
//                     value={searchParams.bookingClass}
//                     onChange={handleInputChange}
//                     className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm appearance-none"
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
//                   className="w-full h-full bg-blue-600 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
//                   disabled={searchParams.multiCity.length >= 6}
//                 >
//                   <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
//                   </svg>
//                   Add City
//                 </button>
//               </div>
//               <div className="flex items-end">
//                 <button
//                   type="submit"
//                   className="w-full h-full md:w-auto bg-orange-500 text-white py-3 sm:py-3 px-4 sm:px-6 rounded-lg font-semibold hover:bg-orange-600 focus:ring-2 focus:ring-orange-400 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base shadow-md"
//                   disabled={loading}
//                 >
//                   {loading ? (
//                     <svg
//                       className="animate-spin h-5 w-5 mr-2"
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
//                     <Plane className="h-8 w-8 mr-2" />
//                   )}
//                   {loading ? "Searching..." : "Search Flights"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 gap-6">
//             {/* All four inputs in one row with swap icon */}
//             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 relative">
//               {/* From field */}
//               <div className="relative">
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">From</label>
//                 {/* <AirportAutocomplete
//                   name="origin"
//                   value={searchParams.origin}
//                   onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
//                   onSelect={(airport) => {
//                     setSearchParams({
//                       ...searchParams,
//                       origin: airport.code,
//                     })
//                   }}
//                   className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 /> */}
//                  <AirportAutocomplete
//                   name="origin"
//                   value={searchParams.origin}
//                   onChange={(value) => handleInputChange({ target: { name: "origin", value } })}
//                   onSelect={handleSelectOrigin} // Use new handler
//                   className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 />            
//               </div>

//               {/* Swap Icon - Positioned between From and To */}
//               <div
//                 className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block"
//                 style={{ left: "25%" }}
//               >
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setSearchParams({
//                       ...searchParams,
//                       origin: searchParams.destination,
//                       destination: searchParams.origin,
//                     })
//                   }}
//                   className="bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all duration-300 hover:bg-orange-50 border border-gray-200"
//                 >
//                   <ArrowRightLeft className="h-6 w-6 text-orange-500" />
//                 </button>
//               </div>

//               {/* To field */}
//               <div className="relative">
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">To</label>
//                 {/* <AirportAutocomplete
//                   name="destination"
//                   value={searchParams.destination}
//                   onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
//                   onSelect={(airport) => {
//                     setSearchParams({
//                       ...searchParams,
//                       destination: airport.code,
//                     })
//                   }}
//                   className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 /> */}
//                 <AirportAutocomplete
//                   name="destination"
//                   value={searchParams.destination}
//                   onChange={(value) => handleInputChange({ target: { name: "destination", value } })}
//                   onSelect={handleSelectDestination} // Use new handler
//                   className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                   placeholder="Enter city or airport code"
//                   required
//                 />
//               </div>

//               {/* Mobile Swap Button */}
//               <div className="md:hidden flex justify-center my-2">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setSearchParams({
//                       ...searchParams,
//                       origin: searchParams.destination,
//                       destination: searchParams.origin,
//                     })
//                   }}
//                   className="bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-all duration-300 hover:bg-orange-50 border border-gray-200"
//                 >
//                   <ArrowRightLeft className="h-6 w-6 text-orange-500" />
//                 </button>
//               </div>

//               {/* Departure Date with enhanced calendar UI */}
//               <div className="relative">
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Departure Date</label>
//                 <EnhancedDatePicker
//                   selectedDate={dates.departureDate}
//                   onChange={(date, event) => handleDepartureDateChange(date, event)}
//                   placeholderText="Select departure date"
//                   monthsShown={1}
//                 />
//               </div>

//               {/* Return Date with enhanced calendar UI */}
//               <div className="relative">
//                 <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">
//                   {tripType === "one-way" ? "Return Date (Optional)" : "Return Date"}
//                 </label>
//                 <EnhancedDatePicker
//                   selectedDate={dates.returnDate}
//                   onChange={(date, event) => handleReturnDateChange(date, event)}
//                   minDate={dates.departureDate ? dates.departureDate : new Date()}
//                   placeholderText={tripType === "one-way" ? "Optional return date" : "Select return date"}
//                   disabled={tripType === "one-way"}
//                   monthsShown={1}
//                 />
//               </div>
//             </div>

//             {/* Passengers and Class + Search Button in one row */}
//             <div className="grid grid-cols-1 md:flex md:items-end gap-4">
//               {/* Passengers and Class */}
//               <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1">
//                 {/* Adults */}
//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Adults</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <User className="h-5 w-5 text-orange-500" />
//                     </span>
//                     <input
//                       type="number"
//                       name="adults"
//                       value={searchParams.adults}
//                       onChange={handleInputChange}
//                       min="1"
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                       required
//                     />
//                   </div>
//                 </div>

//                 {/* Children */}
//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Children</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <Users className="h-5 w-5 text-orange-500" />
//                     </span>
//                     <input
//                       type="number"
//                       name="children"
//                       value={searchParams.children}
//                       onChange={handleInputChange}
//                       min="0"
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                     />
//                   </div>
//                 </div>

//                 {/* Infants */}
//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Infants</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <Baby className="h-5 w-5 text-orange-500" />
//                     </span>
//                     <input
//                       type="number"
//                       name="infants"
//                       value={searchParams.infants}
//                       onChange={handleInputChange}
//                       min="0"
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm"
//                     />
//                   </div>
//                 </div>

//                 {/* Booking Class */}
//                 <div>
//                   <label className="block text-gray-700 font-semibold mb-2 text-sm sm:text-base">Booking Class</label>
//                   <div className="relative">
//                     <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                       <Building className="h-5 w-5 text-orange-500" />
//                     </span>
//                     <select
//                       name="bookingClass"
//                       value={searchParams.bookingClass} // this will be like 'economy', 'business', etc.
//                       onChange={handleInputChanges}
//                       className="w-full pl-10 pr-3 py-3 sm:py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition bg-white text-sm sm:text-base shadow-sm appearance-none"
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

//               {/* Search Button */}
//               <div className="mt-2 md:mt-0">
//                 <button
//                   type="submit"
//                   className="w-full md:w-auto bg-orange-500 text-white py-3 sm:py-4 px-8 sm:px-12 rounded-lg font-semibold hover:bg-orange-600 focus:ring-2 focus:ring-orange-400 transition transform hover:scale-105 duration-300 flex items-center justify-center text-sm sm:text-base shadow-md"
//                   disabled={loading}
//                 >
//                   {loading ? (
//                     <svg
//                       className="animate-spin h-5 w-5 mr-2"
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
//                     <Plane className="h-5 w-5 mr-2" />
//                   )}
//                   {loading ? "Searching..." : "Search Flights"}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </form>

//       {error && <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg">{error}</div>}

//       <div className="mt-6 flex flex-wrap gap-3 justify-center">
//         <div className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full flex items-center">
//           <span className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5">
//             ✓
//           </span>
//           Free Cancellation
//         </div>
//         <div className="text-sm bg-blue-50 text-blue-700 px-3 py-1 rounded-full flex items-center">
//           <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center mr-1.5"></span>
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
