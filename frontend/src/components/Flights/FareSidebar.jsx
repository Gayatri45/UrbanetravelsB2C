"use client"
import { useState, useEffect, useRef } from "react"
import PropTypes from "prop-types"
import { X, Check, Luggage, BadgeCheck, Briefcase, XCircle, Route, BaggageClaim, Utensils, Armchair, Wifi, Star, Plane, User, ChevronLeft, ChevronRight, StarIcon, Clock, MapPin, Heart} from 'lucide-react'

// Custom icon for no baggage
const NoBaggageIcon = () => (
  <div className="relative w-4 h-4">
    <Luggage className="absolute w-4 h-4 text-red-500" />
    <div className="absolute w-[120%] h-[2px] bg-red-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for no changeable ticket
const NoChangeableTicketIcon = () => (
  <div className="relative w-4 h-4">
    <XCircle className="absolute w-4 h-4 text-red-500" />
    <div className="absolute w-[120%] h-[2px] bg-red-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for no refundable ticket
const NoRefundableTicketIcon = () => (
  <div className="relative w-4 h-4">
    <XCircle className="absolute w-4 h-4 text-red-500" />
    <div className="absolute w-[120%] h-[2px] bg-red-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for no pre-reserved seat
const NoPreReservedSeatIcon = () => (
  <div className="relative w-4 h-4">
    <Armchair className="absolute w-4 h-4 text-red-500" />
    <div className="absolute w-[120%] h-[2px] bg-red-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for no meal services
const NoMealServicesIcon = () => (
  <div className="relative w-4 h-4">
    <Utensils className="absolute w-4 h-4 text-amber-500" />
    <div className="absolute w-[120%] h-[2px] bg-amber-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for no WiFi
const NoWifiIcon = () => (
  <div className="relative w-4 h-4">
    <Wifi className="absolute w-4 h-4 text-slate-500" />
    <div className="absolute w-[120%] h-[2px] bg-slate-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for no show fee
const NoShowFeeIcon = () => (
  <div className="relative w-4 h-4">
    <XCircle className="absolute w-4 h-4 text-red-500" />
    <div className="absolute w-[120%] h-[2px] bg-red-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for no upgrade
const NoUpgradeIcon = () => (
  <div className="relative w-4 h-4">
    <Star className="absolute w-4 h-4 text-slate-500" />
    <div className="absolute w-[120%] h-[2px] bg-slate-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for No Lounge Access
const NoLoungeIcon = () => (
  <div className="relative w-4 h-4">
    <Armchair className="absolute w-4 h-4 text-slate-500" />
    <div className="absolute w-[120%] h-[2px] bg-slate-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

// Custom icon for No Priority Access
const NoPriorityIcon = () => (
  <div className="relative w-4 h-4">
    <StarIcon className="absolute w-4 h-4 text-slate-500" />
    <div className="absolute w-[120%] h-[2px] bg-slate-500 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

function FareSidebar({ 
  isOpen, 
  onClose, 
  segmentDetails, 
  pricingSolution, 
  onSelectFare, 
  reservationFlight, 
  isMultiCity, 
  isInternational, 
  tripType, 
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedFares, setSelectedFares] = useState({});
  const [expandedFareId, setExpandedFareId] = useState(null);
  const [fares, setFares] = useState([]);
  const [flightSegments, setFlightSegments] = useState([]);
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    if (pricingSolution && Array.isArray(pricingSolution) && pricingSolution.length > 0) {
      processFlightData();
    }
  }, [pricingSolution]);

  useEffect(() => {
    const checkScroll = () => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
      }
    };

    const scrollContainer = scrollRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', checkScroll);
      checkScroll();
      return () => scrollContainer.removeEventListener('scroll', checkScroll);
    }
  }, [fares]);

  const scrollLeft = () => {
    if (scrollRef.current) {
      const cardWidth = 320; // Card width (300px) + margin (2 * 10px)
      scrollRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      const cardWidth = 320; // Card width (300px) + margin (2 * 10px)
      scrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
    }
  };

  const processFlightData = () => {
    const allFares = [];
    const segments = [];

    pricingSolution.forEach((solutions, solutionIndex) => {
      let solution = null;
      const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'));

      if (groupKeys.length > 0) {
        groupKeys.forEach((groupKey) => {
          solution = solutions[groupKey];
        });
      } else {
        solution = solutions;
      }

      if (!solution || !solution.pricing) return;

      if (solution.airItinerary && solution.airItinerary["air:AirSegment"]) {
        const airSegments = Array.isArray(solution.airItinerary["air:AirSegment"]) 
          ? solution.airItinerary["air:AirSegment"] 
          : [solution.airItinerary["air:AirSegment"]];

        let uniqueKey = null;
        if (isMultiCity) {
          if (airSegments && airSegments.length > 0) {
            const groupIndex = airSegments[0].Group;
            const groupKey = `group${groupIndex}`;
            uniqueKey = segmentDetails[groupKey]?.flightDetails?.uniqueKey;
          }
        } else {
          if (airSegments[0].Group === '0') {
            uniqueKey = segmentDetails?.outbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
          } else if (airSegments[0].Group === '1') {
            uniqueKey = segmentDetails?.inbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
          } else {
            const groupKey = `group${airSegments[0].Group}`;
            uniqueKey = segmentDetails?.[groupKey]?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
          }
        }

        if (airSegments.length > 0) {
          const firstSegment = airSegments[0];
          const lastSegment = airSegments[airSegments.length - 1];

          if (isInternational && tripType === "round-trip") {
            let segment = [];
            airSegments.map((seg) => {
              if (seg.Group === '0') {
                segment.push(seg);
              }
            });
            segments.push({
              origin: segment[0].Origin || "IND",
              destination: segment[segment.length - 1].Destination || "IND",
              stops: airSegments.length - 1,
              flightNumber: firstSegment.FlightNumber || "N/A",
              departureTime: firstSegment.DepartureTime || "N/A",
              arrivalTime: lastSegment.ArrivalTime || "N/A",
              index: solutionIndex,
              uniqueKey
            });
          } else {
            segments.push({
              origin: firstSegment.Origin || "IND",
              destination: lastSegment.Destination || "IND",
              stops: airSegments.length - 1,
              flightNumber: firstSegment.FlightNumber || "N/A",
              departureTime: firstSegment.DepartureTime || "N/A",
              arrivalTime: lastSegment.ArrivalTime || "N/A",
              index: solutionIndex,
              uniqueKey
            });
          }
        }
      }

      const fareTypes = {};
      solution.pricing.forEach((pricing) => {
        const pricingInfoArray = Array.isArray(pricing["air:AirPricingInfo"]) 
          ? pricing["air:AirPricingInfo"] 
          : [pricing["air:AirPricingInfo"]];

        pricingInfoArray.forEach((pricingInfo) => {
          const fareInfos = Array.isArray(pricingInfo["air:FareInfo"]) 
            ? pricingInfo["air:FareInfo"]
            : [pricingInfo["air:FareInfo"]];

          const origin = fareInfos[0]?.Origin || "IND";
          const destination = fareInfos[fareInfos.length - 1]?.Destination || "IND";

          let fareBrand = null;
          let fareName = "URBANEFLEXI";

          if (fareInfos[0]?.["air:Brand"]) {
            fareBrand = fareInfos[0]["air:Brand"];
          } else if (fareInfos[0] && Array.isArray(fareInfos[0]["air:Brand"])) {
            fareBrand = fareInfos[0]["air:Brand"][0];
          } else {
            for (const fareInfo of fareInfos) {
              if (fareInfo?.["air:Brand"]) {
                fareBrand = fareInfo["air:Brand"];
                break;
              }
            }
          }

          if (fareBrand && fareBrand.Name) {
            fareName = fareBrand.Name;
          }

          const fareKey = `${fareName}-${solutionIndex}`;
          if (!fareTypes[fareKey]) {
            const totalPrice = Number.parseFloat(pricing.TotalPrice.replace(/[^\d.]/g, "")) || 0;
            fareTypes[fareKey] = {
              id: fareKey,
              origin,
              destination,
              segmentIndex: solutionIndex,
              title: fareName,
              amount: totalPrice,
              description: fareBrand?.Description || "Standard fare",
              baggageAllowance: pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {},
              carryOnAllowances: pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [],
              cancelPenalty: pricingInfo["air:CancelPenalty"] || {},
              changePenalty: pricingInfo["air:ChangePenalty"] || {},
              bookingInfo: pricingInfo['air:BookingInfo'] || {},
              fareInfo: fareInfos[0],
              fareFamily: fareName,
              fareCode: fareInfos[0]?.FareBasis || "",
              passengers: {},
              pricing
            };
          }

          const passengerType = pricingInfo["air:PassengerType"]?.Code || "ADT";
          const passengerAge = pricingInfo["air:PassengerType"]?.Age || "";
          let passengerTypeDisplay = "Adult";
          if (passengerType === "CNN") passengerTypeDisplay = "Child";
          if (passengerType === "INF") passengerTypeDisplay = "Infant";

          const baggageAllowances = pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {};
          const baggageAllowanceText = baggageAllowances.Pieces 
            ? `${baggageAllowances.Pieces} piece(s)` 
            : baggageAllowances.Weight 
              ? `${baggageAllowances.Weight}${baggageAllowances.WeightUnit || "kg"}` 
              : "Standard baggage";

          const carryOnAllowances = pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [];
          const carryOnText = carryOnAllowances.length > 0 
            ? `${carryOnAllowances[0].Pieces || 0} piece(s)` 
            : "Standard carry-on";

          const cancelFee = pricingInfo["air:CancelPenalty"]?.["air:Amount"] 
            ? pricingInfo["air:CancelPenalty"]["air:Amount"]
            : "Non-refundable";

          const changeFeeText = pricingInfo["air:ChangePenalty"]?.["air:Amount"] 
            ? pricingInfo["air:ChangePenalty"]["air:Amount"]
            : "Changes not allowed";

          const totalPrice = Number.parseFloat(pricingInfo.TotalPrice.replace(/[^\d.]/g, "")) || 0;
          const basePrice = Number.parseFloat(pricingInfo.BasePrice?.replace(/[^\d.]/g, "")) || 0;
          const taxesPrice = Number.parseFloat(pricingInfo.Taxes?.replace(/[^\d.]/g, "")) || 0;

          if (fareTypes[fareKey]) {
            fareTypes[fareKey].passengers[passengerType] = {
              id: `${fareName}-${passengerType}-${solutionIndex}`,
              passengerType: passengerTypeDisplay,
              passengerAge,
              totalPrice,
              basePrice,
              taxes: taxesPrice,
              baggageAllowance: baggageAllowanceText,
              carryOnAllowance: carryOnText,
              cancelFee,
              changeFeeText,
              origin,
              destination,
              carrier: fareBrand?.Carrier || "",
              fareBasis: fareInfos[0]?.FareBasis || "",
              refundable: pricingInfo.Refundable === "true",
              departureDate: fareInfos[0]?.DepartureDate || "",
              taxInfo: pricingInfo["air:TaxInfo"] || [],
              pricing
            };
          }
        });
      });

      allFares.push(Object.values(fareTypes));
    });

    if (segments.length === 0 && allFares.length > 0) {
      allFares.forEach((segmentFares, index) => {
        let uniqueKey = null;
        if (segmentFares[0].Group === '0') {
          uniqueKey = segmentDetails.outbound?.flightDetails?.uniqueKey;
        } else if (segmentFares[0].Group === '1') {
          uniqueKey = segmentDetails.inbound?.flightDetails?.uniqueKey;
        }

        if (segmentFares.length > 0) {
          segments.push({
            origin: segmentFares[0].origin || "Unknown",
            destination: segmentFares[0].destination || "Unknown",
            index,
            uniqueKey
          });
        }
      });
    }

    setFlightSegments(segments);
    setFares(allFares);

    const initialSelectedFares = {};
    allFares.forEach((segmentFares, index) => {
      if (segmentFares.length > 0) {
        initialSelectedFares[index] = segmentFares[0].id;
      }
    });
    setSelectedFares(initialSelectedFares);
  };

  const handleSelectFare = (segmentIndex, fareId) => {
    setSelectedFares((prev) => ({
      ...prev,
      [segmentIndex]: fareId
    }));
  };

  const stripCurrency = (priceString) => {
    if (!priceString) return 0;
    return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
  };

  const handleConfirmSelection = () => {
    let totalAmount = 0;
    const selectedFaresPerSegment = fares.map((segmentFares, segmentIndex) => {
      const selectedFareId = selectedFares[segmentIndex];
      const selectedFare = segmentFares.find((fare) => fare.id === selectedFareId);
      if (selectedFare) {
        totalAmount += selectedFare.amount;
      }
      return selectedFare;
    });

    const matchingPricings = [];
    if (pricingSolution) {
      pricingSolution.forEach((solutions, index) => {
        let pricingSolu = null;
        const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'));

        if (groupKeys.length > 0) {
          groupKeys.forEach((groupKey) => {
            pricingSolu = solutions[groupKey];
          });
        } else {
          pricingSolu = solutions;
        }

        pricingSolu.pricing.forEach((pricing) => {
          const pricingInfo = Array.isArray(pricing["air:AirPricingInfo"]) 
            ? pricing["air:AirPricingInfo"][0] 
            : pricing["air:AirPricingInfo"];
          const fareInfo = Array.isArray(pricingInfo["air:FareInfo"]) 
            ? pricingInfo["air:FareInfo"][0] 
            : pricingInfo["air:FareInfo"];

          let fareName = "URBANEFLEXI";
          const selectedPricing = stripCurrency(pricing.TotalPrice);
          const brand = fareInfo["air:Brand"];
          if (brand && brand.Name) {
            fareName = brand.Name;
          }

          const selectedFare = selectedFaresPerSegment[index];
          if (selectedFare && selectedFare.title.toUpperCase() === fareName.toUpperCase()) {
            const fareDetails = {
              pricing,
              selectedFare,
              fareName,
              selectedPricing
            };

            if (isMultiCity) {
              const groupKey = `group${selectedFare.segmentIndex}`;
              if (segmentDetails?.[groupKey] || segmentDetails) {
                fareDetails.flight = segmentDetails[groupKey] || segmentDetails;
                fareDetails.airItinerary = pricingSolu?.airItinerary;
              }
            } else {
              if (selectedFare.segmentIndex === 0) {
                fareDetails.flight = segmentDetails?.outbound || segmentDetails;
                fareDetails.airItinerary = pricingSolu?.airItinerary;
              } else if (selectedFare.segmentIndex === 1) {
                fareDetails.flight = segmentDetails?.inbound || segmentDetails;
                fareDetails.airItinerary = pricingSolu?.airItinerary;
              }
            }

            matchingPricings.push(fareDetails);
          }
        });
      });
    }

    onSelectFare({
      selectedPricingSolutions: matchingPricings,
      totalAmount
    });
    onClose();
  };

  const toggleFareDetails = (fareId) => {
    setExpandedFareId(expandedFareId === fareId ? null : fareId);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  };

  const convertToIST24Hour = (dateStr) => {
    if (!dateStr || dateStr === "N/A") return "N/A";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Invalid Date";
    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2");
  };

  if (!isOpen) return null;

  const hasMultipleSegments = fares.length > 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 sm:p-6 backdrop-blur-sm">
      <div className="relative w-full max-w-7xl max-h-[100vh] overflow-auto bg-white rounded-xl shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
          <h2 className="text-xl font-semibold text-orange-700 flex items-center">
            <Route className="w-5 h-5 mr-3 text-orange-600" />
            Select Your Fare
          </h2>
          <button 
            onClick={onClose} 
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segment Tabs */}
        {hasMultipleSegments && (
          <div className="flex border-b border-purple-200 bg-slate-50">
            {flightSegments.map((segment, index) => (
              <button
                key={index}
                className={`flex-1 py-4 px-6 text-center font-medium transition-all duration-200 flex items-center justify-center gap-3 text-sm sm:text-base ${
                  activeTab === index
                    ? "border-b-2 border-purple-600 text-slate-600 bg-white"
                    : "text-slate-600 hover:bg-white hover:text-slate-600"
                }`}
                onClick={() => setActiveTab(index)}
              >
                <Plane className={`h-4 w-4 ${activeTab === index ? "text-slate-900" : "text-slate-500"}`} />
                <span>{segment.origin} → {segment.destination}</span>
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="p-2 bg-slate-50">
          {fares.map((segmentFares, index) => (
            <div key={index} className={`${hasMultipleSegments && activeTab !== index ? "hidden" : "block"}`}>
              {/* Segment Info */}
              {/* <div className="bg-white rounded-lg border border-slate-200 p-4 mb-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center mb-2">
                  <Plane className="h-5 w-5 text-slate-600 mr-3" />
                  {hasMultipleSegments
                    ? `Fare Options for ${flightSegments[index]?.origin || ""} → ${flightSegments[index]?.destination || ""}`
                    : "Available Fare Options"}
                </h3>
                {hasMultipleSegments && (
                  <div className="flex items-center text-sm text-slate-600 space-x-4">
                    <span className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      Flight {flightSegments[index]?.flightNumber || "N/A"}
                    </span>
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      Departure: {convertToIST24Hour(flightSegments[index]?.departureTime) || "N/A"}
                    </span>
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      Arrival: {convertToIST24Hour(flightSegments[index]?.arrivalTime) || "N/A"}
                    </span>
                  </div>
                )}
              </div> */}

              {/* Fare Cards Container */}
              <div className="relative">
                {segmentFares.length > 3 && (
                  <>
                    <button
                      onClick={scrollLeft}
                      className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-slate-300 text-slate-700 rounded-full p-2 shadow-lg hover:bg-slate-50 hover:border-slate-400 transition-all duration-200 ${
                        !canScrollLeft ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                      disabled={!canScrollLeft}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={scrollRight}
                      className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-slate-300 text-slate-700 rounded-full p-2 shadow-lg hover:bg-slate-50 hover:border-slate-400 transition-all duration-200 ${
                        !canScrollRight ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                      disabled={!canScrollRight}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                <div
                  ref={scrollRef}
                  className="flex overflow-x-hidden snap-x snap-mandatory gap-4 p-2"
                  style={{ 
                    scrollBehavior: 'smooth', 
                    WebkitOverflowScrolling: 'touch',
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none'
                  }}
                >
                  <style jsx>{`
                    div::-webkit-scrollbar {
                      display: none;
                    }
                  `}</style>
                  {segmentFares.map((fare) => (
                    <div
                      key={fare.id}
                      className="snap-start flex-shrink-0 w-[400px] h-auto"
                    >
                      <FareCard
                        fare={fare}
                        origin={flightSegments[index]?.origin}
                        destination={flightSegments[index]?.destination}
                        isSelected={selectedFares[fare.segmentIndex] === fare.id}
                        onSelect={() => handleSelectFare(fare.segmentIndex, fare.id)}
                        isExpanded={expandedFareId === fare.id}
                        onToggleDetails={() => toggleFareDetails(fare.id)}
                        formatCurrency={formatCurrency}
                        stripCurrency={stripCurrency}
                        isInternational={isInternational}
                        tripType={tripType}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-slate-200 bg-white px-6 py-3 shadow-lg">
          <div className="flex flex-col items-end justify-between gap-4 sm:flex-row sm:items-center">
            <div className="text-left sm:text-left">
              <p className="text-sm font-medium text-blue-600">Total Fare</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(
                  Object.values(selectedFares).reduce((total, fareId) => {
                    const fare = fares.flat().find((f) => f.id === fareId);
                    return fare ? total + fare.amount : total;
                  }, 0)
                )}
              </p>
              <p className="text-xs text-slate-500">All taxes and fees included</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-6 py-2.5 font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSelection}
                className="rounded-lg bg-orange-600 px-8 py-2.5 font-medium text-white shadow-sm hover:bg-orange-700 transition-all duration-200 flex items-center"
              >
                {/* {isPreview ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Select Fare
                  </>
                ) : (
                  <> */}
                    <Check className="w-4 h-4 mr-2" />
                    Confirm Selection
                  {/* </>
                )} */}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const FareCard = ({ 
  fare, 
  origin, 
  destination, 
  isSelected, 
  onSelect, 
  formatCurrency, 
  stripCurrency, 
  isInternational, 
  tripType 
}) => {
  // Calculate origin and destination
  const from = origin || "N/A";
  const to = destination || "N/A"

  function convertToKgLabel(input) {
    if (typeof input === 'string' && input.toLowerCase().endsWith('k')) {
      const numberPart = input.slice(0, -1)
      if (!isNaN(numberPart)) {
        return `${numberPart}Kg`
      }
    }
    return input
  }

  const pricingInfo = fare.pricing?.['air:AirPricingInfo']
  const pricingInfos = Array.isArray(pricingInfo) ? pricingInfo : [pricingInfo];
  const baggageAllowanceInfo = pricingInfo?.[0]?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo']
  const carryOnAllowanceInfo = pricingInfo?.[0]?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
  const fareInfo = pricingInfos?.[0]?.['air:FareInfo']
  const fareInfos = Array.isArray(fareInfo) ? fareInfo : [fareInfo];
  const OptionalServices = fareInfos[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService']

  const serviceIcons = {
    'Carry On Hand Baggage': <Briefcase className="w-4 h-4 inline mr-1 text-blue-600" />,
    'Checked Baggage': <Luggage className="w-4 h-4 inline mr-1 text-emerald-600" />,
    'Changeable Ticket': <NoChangeableTicketIcon className="w-4 h-4 inline mr-1 text-amber-600" />,
    'Refundable Ticket': <NoRefundableTicketIcon className="w-4 h-4 inline mr-1 text-red-500" />,
    'Pre Reserved Seat Assignment': <NoPreReservedSeatIcon className="w-4 h-4 inline mr-1 text-red-500" />,
    'Meal Services': <NoMealServicesIcon className="w-4 h-4 inline mr-1 text-amber-500" />,
    'WiFi': <NoWifiIcon className="w-4 h-4 inline mr-1 text-slate-500" />,
    'No Show Fee': <NoShowFeeIcon className="w-4 h-4 inline mr-1 text-red-500" />,
    'Upgrade': <NoUpgradeIcon className="w-4 h-4 inline mr-1 text-slate-500" />,
  }

  const offeredServiceIcons = {
    'Carry On Hand Baggage': <Briefcase className="w-4 h-4 inline mr-1 text-blue-600" />,
    'Checked Baggage': <Luggage className="w-4 h-4 inline mr-1 text-emerald-600" />,
    'Changeable Ticket': <XCircle className="w-4 h-4 inline mr-1 text-amber-600" />,
    'Refundable Ticket': <XCircle className="w-4 h-4 inline mr-1 text-red-500" />,
    'Pre Reserved Seat Assignment': <Armchair className="w-4 h-4 inline mr-1 text-slate-600" />,
    'Meal Services': <Utensils className="w-4 h-4 inline mr-1 text-amber-600" />,
    'WiFi': <Wifi className="w-4 h-4 inline mr-1 text-blue-600" />,
    'No Show Fee': <XCircle className="w-4 h-4 inline mr-1 text-red-500" />,
    'Upgrade': <Star className="w-4 h-4 inline mr-1 text-amber-600" />,
    'Food and Beverage': <Utensils className="w-4 h-4 inline mr-1 text-amber-600" />,
  }

  return (
    <div
      className={`relative flex flex-col rounded-xl border-2 transition-all duration-300 shadow-sm hover:shadow-md w-full h-full ${
        isSelected 
          ? 'border-purple-600 bg-gray-50 shadow-lg' 
          : 'border-purple-200 bg-white hover:border-purple-300'
      }`}
    >
      {isSelected && (
        <div className="absolute -right-2 -top-2 rounded-full bg-purple-600 p-1.5 text-white shadow-md">
          <Check className="h-4 w-4" />
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between ">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-purple-700 mb-1">
              {fareInfos[0]?.['air:Brand']?.Name || 'URBANESAVER'}
            </h3>
            {tripType === 'multi-city' && isInternational ? null : (
              tripType === 'round-trip' && isInternational ? (
                <h4 className="text-sm font-medium text-blue-600 mb-1">
                  {origin} → {destination} → {origin}
                </h4>
              ) : (
                <h4 className="text-sm font-medium text-blue-600 mb-1">
                  {origin} → {destination}
                </h4>
              )
            )}
            <p className="text-xs text-slate-500 font-mono">{fareInfos[0]?.FareBasis || 'N/A'}</p>
          </div>
          <div className="text-right mt-3 sm:mt-0 sm:ml-4">
            <p className="text-xl font-bold text-slate-900">
              {formatCurrency(stripCurrency(fare?.pricing?.TotalPrice))}
            </p>
            <p className="text-xs text-blue-500 mb-2">Total Price</p>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
              pricingInfos[0]?.Refundable 
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {pricingInfos[0]?.Refundable ? "Refundable" : "Non-Refundable"}
            </span>
          </div>
        </div>

        {/* Passenger Details */}
        {fare.pricing && pricingInfos && (
          <div className="mt-4 pt-4 mb-3 border-t border-slate-200 ">
            <h4 className="font-semibold text-slate-900 mb-3 flex items-center text-sm">
              <User className="w-4 h-4 mr-2 text-slate-600" />
              Passenger Details
            </h4>
            <div className="space-y-3 max-h-50 overflow-y-auto">
              {[...pricingInfos]
                .sort((a, b) => {
                  const order = { ADT: 0, CNN: 1, INF: 2 };
                  const codeA = a?.['air:PassengerType']?.Code;
                  const codeB = b?.['air:PassengerType']?.Code;
                  return (order[codeA] ?? 3) - (order[codeB] ?? 3);
                })
                .map((info, _, arr) => {
                   const passengers = Array.isArray(info?.['air:PassengerType']) ? info?.['air:PassengerType'] : [info?.['air:PassengerType']]
                   const passengerType = passengers[0]?.Code || 'N/A';                    
                  const code = passengers[0]?.Code  || 'ADT';                  
                  const totalOfSameType = arr.filter(p => p['air:PassengerType']?.Code === code).length;
                  const typeLabel = code === 'ADT'
                    ? totalOfSameType > 1 ? 'Adults' : 'Adult'
                    : code === 'CNN'
                    ? totalOfSameType > 1 ? 'Children' : 'Child'
                    : code === 'INF'
                    ? totalOfSameType > 1 ? 'Infants' : 'Infant'
                    : code;

                  const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo']
                  const carryOnAllowanceInfos = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']) 
                    ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'] 
                    : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']]
                  const changePenalty = info?.['air:ChangePenalty']
                  const cancelPenalty = info?.['air:CancelPenalty']


                  //  const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
                  //                             ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
                  //                             : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

                  //   const carryOnBaggage = carryOnAllowanceInfo.length > 0
                  //           ? carryOnAllowanceInfo.reduce((acc, info) => {
                  //               const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
                  //               if (text !== 'Not specified' && text !== '1P') {
                  //                 return [{ text, route: `(${from} → ${to})` }];
                  //               }
                  //               return acc.length > 0 ? acc : [{ text, route: `(${from} → ${to})` }];
                  //             }, [{ text: 'Not specified', route: `(${from} → ${to})` }])
                  //           : [{ text: 'Not specified', route: `(${from} → ${to})` }];

                  const checkedBaggage = convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0]) || baggageAllowanceInfo?.['air:Amount'] || 'Not specified'
                  // const carryOnBaggages = convertToKgLabel(carryOnAllowanceInfo?.['air:TextInfo']?.['air:Text']) || carryOnAllowanceInfo?.['air:Amount'] || 'Not specified'

                  let checkedBaggageDisplay = checkedBaggage
                  // let carryOnBaggageDisplay = carryOnBaggage
                  let checkedIcon = <Luggage className="w-4 h-4 mr-2 text-emerald-600" />
                  // let carryOnIcon = <Briefcase className="w-4 h-4 mr-2 text-blue-600" />

                  if (checkedBaggageDisplay === '0P') {
                    checkedBaggageDisplay = '0 Kg'
                    checkedIcon = <NoBaggageIcon className="w-4 h-4 mr-2 text-red-500" />
                  } else if (checkedBaggageDisplay && checkedBaggageDisplay.includes('k')) {
                    checkedBaggageDisplay = checkedBaggageDisplay.replace('k', 'Kg')
                  }

                  // if (carryOnBaggageDisplay === '0P') {
                  //   carryOnBaggageDisplay = '0 Kg'
                  //   carryOnIcon = <NoBaggageIcon className="w-4 h-4 mr-2 text-red-500" />
                  // } else if (carryOnBaggageDisplay && carryOnBaggageDisplay.includes('k')) {
                  //   carryOnBaggageDisplay = carryOnBaggageDisplay.replace('k', 'Kg')
                  // }

                  const getPenaltyText = (penalty) => {
                    const percentage = penalty?.['air:Percentage'];
                    const amount = penalty?.['air:Amount'];
                    const applies = penalty?.['PenaltyApplies'] || 'Applies';
                    if (percentage === '100.00') {
                      return 'Non-refundable';
                    }
                    if (percentage === '0.00') {
                      return 'Service Charge Only';
                    }
                    if (amount) {
                      return `${formatCurrency(stripCurrency(amount))} (${applies})`;
                    }
                    return 'Applies';
                  };

                  const changePenaltyText = getPenaltyText(changePenalty);
                  const cancelPenaltyText = getPenaltyText(cancelPenalty);
                       
                    // Returns an array of JSX elements (icon + text)
                   function getCarryOn(data) {
                      return data
                        .map((carryOnAllowanceInfo) => {
                          const rawText = carryOnAllowanceInfo?.['air:TextInfo']?.['air:Text']
                          if (!rawText || rawText === 'BAGGAGE ALLOWANCE DATA NOT AVAILABLE') return null

                          let carryOnBaggage = convertToKgLabel(rawText) || carryOnAllowanceInfo?.['air:Amount'] || 'Not specified'
                          let iconType = <Briefcase className="w-4 h-4 mr-2 text-blue-600" />

                          if (carryOnBaggage === '0P') {
                            carryOnBaggage = '0 Kg'
                            iconType = <NoBaggageIcon className="w-4 h-4 mr-2 text-red-500" />
                          } else if (carryOnBaggage.includes('k')) {
                            carryOnBaggage = carryOnBaggage.replace('k', 'Kg')
                          }

                          return {
                            iconType,   // 'briefcase' or 'no-baggage'
                            label: carryOnBaggage,
                          }
                        })
                        .filter(Boolean)
                    }

                    // Helper: Group carry-on by round-trip legs
                    function getRoundTripCarryOnDetails(data, tripType, origin, destination) {
                      if (tripType !== 'round-trip') return [];

                      const groupKey = (from, to) => `${from}-${to}`;
                      const result = {
                        outbound: [],
                        return: []
                      };

                      let isOutbound = true;

                      for (const segment of data) {
                        const segKey = groupKey(segment.origin, segment.Destination);

                        if (isOutbound) {
                          result.outbound.push(segment);
                          if (segment.Destination === destination) {
                            isOutbound = false;
                          }
                        } else {
                          result.return.push(segment);
                        }
                      }

                      return result;
                    }

                    function groupMulticitySegments(segments) {
                      const chains = [];
                      segments.forEach((segment, i) => {                      
                        const chain = {
                          origin: segment.Origin,
                          destination: segment.Destination
                        };                
                        // Push only origin and final destination
                        chains.push(chain);
                      });

                      return chains;
                    }

                   function getGroupedCarryOnSegments(data, groupedSegments) {
                      // Step 1: Build origin → segments map
                      const segmentMap = new Map();
                      for (const segment of data) {
                        if (!segmentMap.has(segment.Origin)) {
                          segmentMap.set(segment.Origin, []);
                        }
                        segmentMap.get(segment.Origin).push(segment);
                      }

                      // Step 2: DFS to find valid path from origin → destination
                      function dfs(current, destination, visited = new Set()) {
                        if (visited.has(current)) return null;
                        visited.add(current);

                        const nextSegments = segmentMap.get(current) || [];
                        for (const segment of nextSegments) {
                          const { Destination } = segment;

                          if (Destination === destination) {
                            return [segment];
                          }

                          const subPath = dfs(Destination, destination, new Set(visited));
                          if (subPath) {
                            return [segment, ...subPath];
                          }
                        }

                        return null;
                      }

                      // Step 3: Find path for each group
                      const result = groupedSegments.map(({ origin, destination }) => {
                        const path = dfs(origin, destination);
                        return path || []; // return empty array if no path found
                      });

                      return result;
                    }

                  return (
                    <div key={info.Key} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                      <div className="flex justify-between items-center mb-3">
                        <p className="font-semibold text-sm text-slate-900 flex">
                          {typeLabel} {info['air:PassengerType'].Age ? `(Age: ${info['air:PassengerType'].Age})` : ''} <X className="h-4 w-4 pt-1"/> {passengers.length}
                        </p>
                        <p className="font-bold text-lg text-slate-900">
                          {formatCurrency(stripCurrency(info.TotalPrice))}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {/* Baggage Information */}
                        {Array.isArray(baggageAllowanceInfo) && baggageAllowanceInfo.length > 0 ? (
                          baggageAllowanceInfo.map((baggageInfo, index) => (
                           <div key={index} className="py-2 border-b border-slate-200 last:border-b-0">
                            {/* Top line: icon + label + value */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                {checkedIcon}
                                <span className="font-medium text-slate-700 ml-1">Check-In</span>
                              </div>
                              <div className="text-right">
                                <span className="text-slate-900 font-medium">
                                  {convertToKgLabel(baggageInfo?.['air:TextInfo']?.['air:Text']?.[0]) ||
                                  baggageInfo?.['air:Amount'] ||
                                  'Not specified'}
                                </span>
                              </div>
                            </div>

                            {/* Bottom line: origin → destination */}
                            <div className="mt-1 text-right">
                              <span className="inline-block bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px]">
                                {baggageInfo?.Origin} → {baggageInfo?.Destination}
                              </span>
                            </div>
                          </div>

                          ))
                        ) : (
                          <div className="flex items-center justify-between py-2 border-b border-slate-200">
                            <div className="flex items-center">
                              {checkedIcon}
                              <span className="font-medium text-slate-700">Check-In</span>
                            </div>
                            <span className="text-slate-900 font-medium">{checkedBaggageDisplay}</span>
                          </div>
                        )}

                        {isInternational ? (
                          tripType === "round-trip" ? (
                            (() => {
                              const result = getRoundTripCarryOnDetails(
                                carryOnAllowanceInfos,
                                tripType,
                                origin,
                                destination
                              );
                              const outbound = getCarryOn(result.outbound);
                              const inbound = getCarryOn(result.return);
                              return (
                                <>
                                  {/* Outbound */}
                                  <div className="py-2 border-b border-slate-200">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center">
                                        {outbound[0]?.iconType}
                                        <span className="font-medium text-slate-700 ml-1">Carry-On</span>
                                      </div>
                                      <span className="text-slate-900 font-medium">
                                        {outbound[0]?.label || "Not specified"}
                                      </span>
                                    </div>
                                    <div className="mt-1 text-right">
                                      <span className="inline-block bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px]">
                                        {origin} → {destination}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Inbound */}
                                  <div className="py-2 border-b border-slate-200">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center">
                                        {inbound[0]?.iconType}
                                        <span className="font-medium text-slate-700 ml-1">Carry-On</span>
                                      </div>
                                      <span className="text-slate-900 font-medium">
                                        {inbound[0]?.label || "Not specified"}
                                      </span>
                                    </div>
                                    <div className="mt-1 text-right">
                                      <span className="inline-block bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px]">
                                        {destination} → {origin}
                                      </span>
                                    </div>
                                  </div>
                                </>
                              );
                            })()
                          ) : tripType === "multi-city" ? (
                            (() => {
                              const grouped = groupMulticitySegments(baggageAllowanceInfo);
                              console.log(grouped);

                              const carryondetails = getGroupedCarryOnSegments(carryOnAllowanceInfos, grouped)
                              console.log(carryondetails)
                              // Render your multi-city JSX here using grouped if needed
                              return (
                                <>
                                {carryondetails.map((details) =>{

                                  const carry = getCarryOn(details)
                                   return (
                                    <div className="py-2 border-b border-slate-200">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center">
                                        {carry[0]?.iconType}
                                        <span className="font-medium text-slate-700 ml-1">Carry-On</span>
                                      </div>
                                      <span className="text-slate-900 font-medium">
                                        {carry[0]?.label || "Not specified"}
                                      </span>
                                    </div>
                                    <div className="mt-1 text-right">
                                      <span className="inline-block bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px]">
                                        {details[0].Origin} → {details[details.length-1].Destination}
                                      </span>
                                    </div>
                                  </div>
                                   )
                                })}
                                </>
                              ); // Placeholder until you add rendering logic
                            })()
                          ) : (
                            (() => {
                              const carryon = getCarryOn(carryOnAllowanceInfos);
                              return (
                                <div className="py-2 border-b border-slate-200">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                      {carryon[0]?.iconType}
                                      <span className="font-medium text-slate-700 ml-1">Carry-On</span>
                                    </div>
                                    <span className="text-slate-900 font-medium">
                                      {carryon[0]?.label || "Not specified"}
                                    </span>
                                  </div>
                                </div>
                              );
                            })()
                          )
                        ) : (
                          (() => {
                            const carryon = getCarryOn(carryOnAllowanceInfos);
                            return (
                              <div className="py-2 border-b border-slate-200">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center">
                                    {carryon[0]?.iconType}
                                    <span className="font-medium text-slate-700 ml-1">Carry-On</span>
                                  </div>
                                  <span className="text-slate-900 font-medium">
                                    {carryon[0]?.label || "Not specified"}
                                  </span>
                                </div>
                              </div>
                            );
                          })()
                        )}

                        {/* {Array.isArray(carryOnAllowanceInfo) && carryOnAllowanceInfo.length > 0 ? (
                          carryOnAllowanceInfo.map((carryInfo, index) => (
                            <div key={index} className="flex items-center justify-between py-2 border-b border-slate-200 last:border-b-0">
                              <div className="flex items-center">
                                {carryOnIcon}
                                <span className="font-medium text-slate-700">Carry-On</span>
                              </div>
                              <div className="text-right">
                                <span className="text-slate-900 font-medium">
                                  {convertToKgLabel(carryInfo?.['air:TextInfo']?.['air:Text']) || carryInfo?.['air:Amount'] || 'Not specified'}
                                </span>
                                <span className="ml-2 bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px]">
                                  {carryInfo?.Origin} → {carryInfo?.Destination}
                                </span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="flex items-center justify-between py-2 border-b border-slate-200">
                            <div className="flex items-center">
                              {carryOnIcon}
                              <span className="font-medium text-slate-700">Carry-On</span>
                            </div>
                            <span className="text-slate-900 font-medium">{carryOnBaggageDisplay}</span>
                          </div>
                        )} */}

                         {/* {Array.isArray(carryOnAllowanceInfo) && carryOnAllowanceInfo.length > 0 ? (
                            carryOnAllowanceInfo.map((carryInfo, index) => {
                              const raw = carryInfo?.["air:TextInfo"]?.["air:Text"] || carryInfo?.["air:Amount"]
                              const hasInfo = raw && raw !== "BAGGAGE ALLOWANCE DATA NOT AVAILABLE"

                              return hasInfo ? renderCarryOnItem(carryInfo, index) : null
                            })
                          ) : (
                            // One-way fallback (single object)
                            <div className="flex items-center justify-between py-2 border-b border-slate-200">
                              <div className="flex items-center">
                                {carryOnIcon}
                                <span className="font-medium text-slate-700">Carry-On</span>
                              </div>
                              <span className="text-slate-900 font-medium">{carryOnBaggageDisplay}</span>
                            </div>
                          )} */}

                           {/* {carryOnBaggage.map((bag, idx) => (
                            //   <div key={idx} className="mb-1 flex items-center">                                
                            // <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-700'}`}>
                            //   {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Briefcase className="w-4 h-4 inline mr-1" />}
                            //     {bag.text}
                            //      </span>
                            //   {/* {bag.route && <span className="ml-1 bg-orange-100 text-orange-700 px-1 rounded text-[12px]">{bag.route}</span>} 
                            //  </div>
                              <div className="flex items-center justify-between py-2 border-b border-slate-200">
                                <div className="flex items-center">
                                  {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1 text-red-500" /> : <Briefcase className="w-4 h-4 inline mr-1 text-blue-500" />}
                                  <span className="font-medium text-slate-700">Carry-On</span>
                                </div>
                                <span className="text-slate-900 font-medium">{bag.text}</span>
                              </div>
                             ))} */}

                        <div className="flex items-center justify-between py-2 border-b border-slate-200">
                          <div className="flex items-center">
                            <XCircle className="w-4 h-4 mr-2 text-red-500" />
                            <span className="font-medium text-slate-700">Change Penalty</span>
                          </div>
                          <span className="text-slate-900 font-medium">{changePenaltyText}</span>
                        </div>

                        <div className="flex items-center justify-between py-2">
                          <div className="flex items-center">
                            <XCircle className="w-4 h-4 mr-2 text-red-500" />
                            <span className="font-medium text-slate-700">Cancel Penalty</span>
                          </div>
                          <span className="text-slate-900 font-medium">{cancelPenaltyText}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        )}

        {/* Optional Services */}
        {OptionalServices && OptionalServices.length > 0 && (
          <div className="pt-4 border-t border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-3 flex items-center text-sm">
              <Star className="w-4 h-4 mr-2 text-slate-600" />
              Available Services
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto">
              {OptionalServices.map((service, index) => {
                if (service?.Type === "Branded Fares" || service?.Type === "Baggage" || service?.Type === "Upgrades" || service?.Type === "GroundTransportation" || service?.Type === "RuleOverride" || service?.Type === "InFlightEntertainment") {
                  return null;
                }

                if(service.Chargeable === "Not offered"){
                  return null;
                }
                const name = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || service.Tag;
                if(name === "No Show Fee"){
                  return;
                }
                const status = service.Chargeable === "Included in the brand"
                  ? "Included"
                  : service.Chargeable === "Available for a charge"
                  ? "Available for charge"
                  : "";
                const icon = status === "Not offered" ? serviceIcons[name] : offeredServiceIcons[name];

                return (
                  <div
                    key={index}
                    className="flex items-center p-2 bg-slate-50 rounded-lg border border-slate-200 text-xs"
                  >
                    <span className="mr-2">{icon || <Star className="w-4 h-4 text-slate-500" />}</span>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{name}</p>
                      <p className={`text-xs ${
                        status === "Included"
                          ? "text-emerald-600"
                          : status === "Not offered"
                          ? "text-slate-500"
                          : "text-amber-600"
                      }`}>
                        {status}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Select Button */}
        <button
          onClick={onSelect}
          className={`mt-2 w-full rounded-lg py-2 font-semibold text-md transition-all duration-200 ${
            isSelected
              ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm'
              : 'bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-300 hover:border-purple-400'
          }`}
         >
          {isSelected ? (
            <span className="flex items-center justify-center">             
              Selected
               <BadgeCheck className="w-5 h-5 ml-2" />
            </span>
          ) : (          
            <span className="flex items-center justify-center">
             Select Fare 
             {/* <Heart className="w-4 h-4 ml-1 " />  */}
            </span>
          )}
        </button>
      </div>
    </div>
  )
}

FareSidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  pricingSolution: PropTypes.array.isRequired,
  onSelectFare: PropTypes.func.isRequired,
  reservationFlight: PropTypes.array,
  isMultiCity: PropTypes.bool
}

FareCard.propTypes = {
  fare: PropTypes.object.isRequired,
  isSelected: PropTypes.bool.isRequired,
  onSelect: PropTypes.func.isRequired,
  isExpanded: PropTypes.bool.isRequired,
  onToggleDetails: PropTypes.func.isRequired,
  formatCurrency: PropTypes.func.isRequired,
  stripCurrency: PropTypes.func.isRequired
}

export default FareSidebar












// "use client"

// import { useState, useEffect, useRef } from "react"
// import PropTypes from "prop-types"
// import { X, Check, Luggage, Briefcase, XCircle, BaggageClaim, Utensils, Armchair, Wifi, Star, Plane, User, ChevronLeft, ChevronRight, Star as StarIcon
//  } from 'lucide-react'

// // Custom icon for no baggage
// const NoBaggageIcon = () => (
//   <div className="relative w-4 h-4">
//     <Luggage className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no changeable ticket
// const NoChangeableTicketIcon = () => (
//   <div className="relative w-4 h-4">
//     <XCircle className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no refundable ticket
// const NoRefundableTicketIcon = () => (
//   <div className="relative w-4 h-4">
//     <XCircle className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no pre-reserved seat
// const NoPreReservedSeatIcon = () => (
//   <div className="relative w-4 h-4">
//     <Armchair className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no meal services
// const NoMealServicesIcon = () => (
//   <div className="relative w-4 h-4">
//     <Utensils className="absolute w-4 h-4 text-orange-600" />
//     <div className="absolute w-[120%] h-[2px] bg-orange-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no WiFi
// const NoWifiIcon = () => (
//   <div className="relative w-4 h-4">
//     <Wifi className="absolute w-4 h-4 text-purple-600" />
//     <div className="absolute w-[120%] h-[2px] bg-purple-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no show fee
// const NoShowFeeIcon = () => (
//   <div className="relative w-4 h-4">
//     <XCircle className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no upgrade
// const NoUpgradeIcon = () => (
//   <div className="relative w-4 h-4">
//     <Star className="absolute w-4 h-4 text-pink-600" />
//     <div className="absolute w-[120%] h-[2px] bg-pink-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for No Lounge Access
// const NoLoungeIcon = () => (
//   <div className="relative w-4 h-4">
//     <Armchair className="absolute w-4 h-4 text-gray-600" />
//     <div className="absolute w-[120%] h-[2px] bg-gray-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for No Priority Access
// const NoPriorityIcon = () => (
//   <div className="relative w-4 h-4">
//     <StarIcon className="absolute w-4 h-4 text-blue-600" />
//     <div className="absolute w-[120%] h-[2px] bg-blue-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// function FareSidebar({ isOpen, onClose, segmentDetails, pricingSolution, onSelectFare, reservationFlight, isMultiCity, isInternational, tripType, isPreview}) {
//   const [activeTab, setActiveTab] = useState(0);
//   const [selectedFares, setSelectedFares] = useState({});
//   const [expandedFareId, setExpandedFareId] = useState(null);
//   const [fares, setFares] = useState([]);
//   const [flightSegments, setFlightSegments] = useState([]);
//   const scrollRef = useRef(null);
//   const [canScrollLeft, setCanScrollLeft] = useState(false);
//   const [canScrollRight, setCanScrollRight] = useState(true);

//   useEffect(() => {
//     if (pricingSolution && Array.isArray(pricingSolution) && pricingSolution.length > 0) {
//       processFlightData();
//     }
//   }, [pricingSolution]);

//   useEffect(() => {
//     const checkScroll = () => {
//       if (scrollRef.current) {
//         const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
//         setCanScrollLeft(scrollLeft > 0);
//         setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
//       }
//     };

//     const scrollContainer = scrollRef.current;
//     if (scrollContainer) {
//       scrollContainer.addEventListener('scroll', checkScroll);
//       checkScroll();
//       return () => scrollContainer.removeEventListener('scroll', checkScroll);
//     }
//   }, [fares]);

//   const scrollLeft = () => {
//     if (scrollRef.current) {
//       const cardWidth = 320; // Card width (300px) + margin (2 * 10px)
//       scrollRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
//     }
//   };

//   const scrollRight = () => {
//     if (scrollRef.current) {
//       const cardWidth = 320; // Card width (300px) + margin (2 * 10px)
//       scrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
//     }
//   };

//   const processFlightData = () => {
//     const allFares = [];
//     const segments = [];

//     pricingSolution.forEach((solutions, solutionIndex) => {
//       let solution = null;
//       const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'));
//       if (groupKeys.length > 0) {
//         groupKeys.forEach((groupKey) => {
//           solution = solutions[groupKey];
//         });
//       } else {
//         solution = solutions;
//       }

//       if (!solution || !solution.pricing) return;

//       if (solution.airItinerary && solution.airItinerary["air:AirSegment"]) {
//         const airSegments = Array.isArray(solution.airItinerary["air:AirSegment"]) 
//           ? solution.airItinerary["air:AirSegment"] 
//           : [solution.airItinerary["air:AirSegment"]];
        
//         let uniqueKey = null;
//         if (isMultiCity) {
//           if (airSegments && airSegments.length > 0) {
//             const groupIndex = airSegments[0].Group;
//             const groupKey = `group${groupIndex}`;
//             uniqueKey = segmentDetails[groupKey]?.flightDetails?.uniqueKey;
//           }
//         } else {
//           if (airSegments[0].Group === '0') {
//             uniqueKey = segmentDetails?.outbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
//           } else if (airSegments[0].Group === '1') {
//             uniqueKey = segmentDetails?.inbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
//           } else {
//             const groupKey = `group${airSegments[0].Group}`;
//             uniqueKey = segmentDetails?.[groupKey]?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
//           }
//         }

//         if (airSegments.length > 0) {
//           const firstSegment = airSegments[0];
//           const lastSegment = airSegments[airSegments.length - 1];

//           if (isInternational && tripType === "round-trip") {  
//             let segment = [];
//             airSegments.map((seg) => {
//               if (seg.Group === '0') {
//                 segment.push(seg);
//               }
//             });
//             segments.push({
//               origin: segment[0].Origin || "IND",
//               destination: segment[segment.length - 1].Destination || "IND",
//               stops: airSegments.length - 1,
//               flightNumber: firstSegment.FlightNumber || "N/A",
//               departureTime: firstSegment.DepartureTime || "N/A",
//               arrivalTime: lastSegment.ArrivalTime || "N/A",
//               index: solutionIndex,
//               uniqueKey
//             });
//           } else {
//             segments.push({
//               origin: firstSegment.Origin || "IND",
//               destination: lastSegment.Destination || "IND",
//               stops: airSegments.length - 1,
//               flightNumber: firstSegment.FlightNumber || "N/A",
//               departureTime: firstSegment.DepartureTime || "N/A",
//               arrivalTime: lastSegment.ArrivalTime || "N/A",
//               index: solutionIndex,
//               uniqueKey
//             });
//           }        
//         }
//       }

//       const fareTypes = {};
//       solution.pricing.forEach((pricing) => {
//         const pricingInfoArray = Array.isArray(pricing["air:AirPricingInfo"]) 
//           ? pricing["air:AirPricingInfo"] 
//           : [pricing["air:AirPricingInfo"]];

//         pricingInfoArray.forEach((pricingInfo) => {
//           const fareInfos = Array.isArray(pricingInfo["air:FareInfo"]) 
//             ? pricingInfo["air:FareInfo"]         
//             : [pricingInfo["air:FareInfo"]];
//           const origin = fareInfos[0]?.Origin || "IND";
//           const destination = fareInfos[fareInfos.length - 1]?.Destination || "IND";

//           let fareBrand = null;
//           let fareName = "URBANEFLEXI";
//           if (fareInfos[0]?.["air:Brand"]) {
//             fareBrand = fareInfos[0]["air:Brand"];
//           } else if (fareInfos[0] && Array.isArray(fareInfos[0]["air:Brand"])) {
//             fareBrand = fareInfos[0]["air:Brand"][0];
//           } else {
//             for (const fareInfo of fareInfos) {
//               if (fareInfo?.["air:Brand"]) {
//                 fareBrand = fareInfo["air:Brand"];
//                 break;
//               }
//             }
//           }

//           if (fareBrand && fareBrand.Name) {
//             fareName = fareBrand.Name;
//           }

//           const fareKey = `${fareName}-${solutionIndex}`;
//           if (!fareTypes[fareKey]) {
//             const totalPrice = Number.parseFloat(pricing.TotalPrice.replace(/[^\d.]/g, "")) || 0;
//             fareTypes[fareKey] = {
//               id: fareKey,
//               origin,
//               destination,
//               segmentIndex: solutionIndex,
//               title: fareName,
//               amount: totalPrice,
//               description: fareBrand?.Description || "Standard fare",
//               baggageAllowance: pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {},
//               carryOnAllowances: pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [],
//               cancelPenalty: pricingInfo["air:CancelPenalty"] || {},
//               changePenalty: pricingInfo["air:ChangePenalty"] || {},
//               bookingInfo: pricingInfo['air:BookingInfo'] || {},
//               fareInfo: fareInfos[0],
//               fareFamily: fareName,
//               fareCode: fareInfos[0]?.FareBasis || "",
//               passengers: {},
//               pricing
//             };
//           }

//           const passengerType = pricingInfo["air:PassengerType"]?.Code || "ADT";
//           const passengerAge = pricingInfo["air:PassengerType"]?.Age || "";
//           let passengerTypeDisplay = "Adult";
//           if (passengerType === "CNN") passengerTypeDisplay = "Child";
//           if (passengerType === "INF") passengerTypeDisplay = "Infant";

//           const baggageAllowances = pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {};
//           const baggageAllowanceText = baggageAllowances.Pieces 
//             ? `${baggageAllowances.Pieces} piece(s)` 
//             : baggageAllowances.Weight 
//             ? `${baggageAllowances.Weight}${baggageAllowances.WeightUnit || "kg"}` 
//             : "Standard baggage";

//           const carryOnAllowances = pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [];
//           const carryOnText = carryOnAllowances.length > 0 
//             ? `${carryOnAllowances[0].Pieces || 0} piece(s)` 
//             : "Standard carry-on";

//           const cancelFee = pricingInfo["air:CancelPenalty"]?.["air:Amount"] 
//             ? pricingInfo["air:CancelPenalty"]["air:Amount"]
//             : "Non-refundable";
//           const changeFeeText = pricingInfo["air:ChangePenalty"]?.["air:Amount"] 
//             ? pricingInfo["air:ChangePenalty"]["air:Amount"]
//             : "Changes not allowed";

//           const totalPrice = Number.parseFloat(pricingInfo.TotalPrice.replace(/[^\d.]/g, "")) || 0;
//           const basePrice = Number.parseFloat(pricingInfo.BasePrice?.replace(/[^\d.]/g, "")) || 0;
//           const taxesPrice = Number.parseFloat(pricingInfo.Taxes?.replace(/[^\d.]/g, "")) || 0;

//           if (fareTypes[fareKey]) {
//             fareTypes[fareKey].passengers[passengerType] = {
//               id: `${fareName}-${passengerType}-${solutionIndex}`,
//               passengerType: passengerTypeDisplay,
//               passengerAge,
//               totalPrice,
//               basePrice,
//               taxes: taxesPrice,
//               baggageAllowance: baggageAllowanceText,
//               carryOnAllowance: carryOnText,
//               cancelFee,
//               changeFeeText,
//               origin,
//               destination,
//               carrier: fareBrand?.Carrier || "",
//               fareBasis: fareInfos[0]?.FareBasis || "",
//               refundable: pricingInfo.Refundable === "true",
//               departureDate: fareInfos[0]?.DepartureDate || "",
//               taxInfo: pricingInfo["air:TaxInfo"] || [],
//               pricing
//             };
//           }
//         });
//       });

//       allFares.push(Object.values(fareTypes));
//     });

//     if (segments.length === 0 && allFares.length > 0) {
//       allFares.forEach((segmentFares, index) => {
//         let uniqueKey = null;
//         if (segmentFares[0].Group === '0') {
//           uniqueKey = segmentDetails.outbound?.flightDetails?.uniqueKey;
//         } else if (segmentFares[0].Group === '1') {
//           uniqueKey = segmentDetails.inbound?.flightDetails?.uniqueKey;
//         }

//         if (segmentFares.length > 0) {
//           segments.push({
//             origin: segmentFares[0].origin || "Unknown",
//             destination: segmentFares[0].destination || "Unknown",
//             index,
//             uniqueKey
//           });
//         }
//       });
//     }

//     setFlightSegments(segments);
//     setFares(allFares);

//     const initialSelectedFares = {};
//     allFares.forEach((segmentFares, index) => {
//       if (segmentFares.length > 0) {
//         initialSelectedFares[index] = segmentFares[0].id;
//       }
//     });

//     setSelectedFares(initialSelectedFares);
//   };

//   const handleSelectFare = (segmentIndex, fareId) => {
//     setSelectedFares((prev) => ({
//       ...prev,
//       [segmentIndex]: fareId
//     }));
//   };

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0;
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
//   };

//   const handleConfirmSelection = () => {
//     let totalAmount = 0;
//     const selectedFaresPerSegment = fares.map((segmentFares, segmentIndex) => {
//       const selectedFareId = selectedFares[segmentIndex];
//       const selectedFare = segmentFares.find((fare) => fare.id === selectedFareId);
//       if (selectedFare) {
//         totalAmount += selectedFare.amount;
//       }
//       return selectedFare;
//     });

//     const matchingPricings = [];
//     if (pricingSolution) {
//       pricingSolution.forEach((solutions, index) => {
//         let pricingSolu = null;
//         const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'));
//         if (groupKeys.length > 0) {
//           groupKeys.forEach((groupKey) => {
//             pricingSolu = solutions[groupKey];
//           });
//         } else {
//           pricingSolu = solutions;
//         }

//         pricingSolu.pricing.forEach((pricing) => {
//           const pricingInfo = Array.isArray(pricing["air:AirPricingInfo"]) 
//             ? pricing["air:AirPricingInfo"][0] 
//             : pricing["air:AirPricingInfo"];
//           const fareInfo = Array.isArray(pricingInfo["air:FareInfo"]) 
//             ? pricingInfo["air:FareInfo"][0] 
//             : pricingInfo["air:FareInfo"];
//           let fareName = "URBANEFLEXI";
//           let selectedPricing = stripCurrency(pricing.TotalPrice);

//           const brand = fareInfo["air:Brand"];
//           if (brand && brand.Name) {
//             fareName = brand.Name;
//           }

//           const selectedFare = selectedFaresPerSegment[index];
//           if (selectedFare && selectedFare.title.toUpperCase() === fareName.toUpperCase()) {
//             const fareDetails = {
//               pricing,
//               selectedFare,
//               fareName,
//               selectedPricing
//             };

//             if (isMultiCity) {
//               const groupKey = `group${selectedFare.segmentIndex}`;
//               if (segmentDetails?.[groupKey] || segmentDetails) {
//                 fareDetails.flight = segmentDetails[groupKey] || segmentDetails;
//                 fareDetails.airItinerary = pricingSolu?.airItinerary;
//               }
//             } else {
//               if (selectedFare.segmentIndex === 0) {
//                 fareDetails.flight = segmentDetails?.outbound || segmentDetails;
//                 fareDetails.airItinerary = pricingSolu?.airItinerary;
//               } else if (selectedFare.segmentIndex === 1) {
//                 fareDetails.flight = segmentDetails?.inbound || segmentDetails;
//                 fareDetails.airItinerary = pricingSolu?.airItinerary;
//               }
//             }

//             matchingPricings.push(fareDetails);
//           }
//         });
//       });
//     }
//     onSelectFare({
//       selectedPricingSolutions: matchingPricings,
//       totalAmount,
//       isPreview
//     });
//     onClose();
//   };

//   const toggleFareDetails = (fareId) => {
//     setExpandedFareId(expandedFareId === fareId ? null : fareId);
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0
//     }).format(amount);
//   };
  
//   const convertToIST24Hour = (dateStr) => {
//     if (!dateStr || dateStr === "N/A") return "N/A";
//     const date = new Date(dateStr);
//     if (isNaN(date.getTime())) return "Invalid Date";
//     return date.toLocaleString("en-IN", {
//       timeZone: "Asia/Kolkata",
//       hour12: false,
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//       hour: "2-digit",
//       minute: "2-digit",
//     }).replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2");
//   };

//   if (!isOpen) return null;

//   const hasMultipleSegments = fares.length > 1;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 backdrop-blur-sm">
//       <div className="relative w-full max-w-7xl max-h-[90vh] overflow-auto bg-white rounded-2xl shadow-2xl">
//         <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-gradient-to-r from-orange-50 to-white p-4">
//           <h2 className="text-xl font-semibold text-gray-800 flex items-center">
//             <Plane className="w-5 h-5 mr-2 text-orange-500" /> Select Your Fare
//           </h2>
//           <button 
//             onClick={onClose} 
//             className="rounded-full p-1.5 text-gray-500 hover:bg-orange-100 hover:text-orange-500 transition-colors"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>
//         {hasMultipleSegments && (
//           <div className="flex border-b bg-white">
//             {flightSegments.map((segment, index) => (
//               <button
//                 key={index}
//                 className={`flex-1 py-3 px-4 text-center font-medium transition-colors flex items-center justify-center gap-2 text-sm sm:text-base ${
//                   activeTab === index 
//                     ? "border-b-2 border-orange-500 text-orange-500 bg-orange-50" 
//                     : "text-gray-600 hover:bg-orange-50"
//                 }`}
//                 onClick={() => setActiveTab(index)}
//               >
//                 <Plane className={`h-4 w-4 ${activeTab === index ? "text-orange-500" : "text-gray-500"}`} />
//                 <span>{segment.origin} → {segment.destination}</span>
//               </button>
//             ))}
//           </div>
//         )}

//         <div className="p-4 sm:p-6 bg-gradient-to-b from-white to-orange-50">
//           {fares.map((segmentFares, index) => (
//             <div key={index} className={`${hasMultipleSegments && activeTab !== index ? "hidden" : "block"}`}>
//               <div className="bg-white flex space-x-2 p-3 rounded-lg shadow-sm border border-orange-100 mb-4">
//                 <h3 className="text-lg font-medium text-gray-900 flex items-center">
//                   <Plane className="h-5 w-5 text-orange-500 mr-2" />
//                   {hasMultipleSegments 
//                     ? `Fare Options for ${flightSegments[index]?.origin || ""} → ${flightSegments[index]?.destination || ""}`
//                     : "Available Fare Options"}
//                 </h3>
//                 <p className="text-sm font-medium text-gray-700 flex items-center">
//                   {hasMultipleSegments 
//                     ? `Flight No: ${flightSegments[index]?.flightNumber || "N/A"} | 
//                        Dep: ${convertToIST24Hour(flightSegments[index]?.departureTime) || "N/A"} | 
//                        Arr: ${convertToIST24Hour(flightSegments[index]?.arrivalTime) || "N/A"}`
//                     : "Available Fare Options"}
//                 </p>
//               </div>

//               <div className="relative">
//                 {segmentFares.length > 3 && (
//                   <>
//                     <button
//                       onClick={scrollLeft}
//                       className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-orange-500 text-white rounded-full p-1 shadow-lg hover:bg-orange-600 transition-colors ${
//                         !canScrollLeft ? 'opacity-50 cursor-not-allowed' : ''
//                       }`}
//                       disabled={!canScrollLeft}
//                     >
//                       <ChevronLeft className="w-5 h-5" />
//                     </button>
//                     <button
//                       onClick={scrollRight}
//                       className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-orange-500 text-white rounded-full p-1 shadow-lg hover:bg-orange-600 transition-colors ${
//                         !canScrollRight ? 'opacity-50 cursor-not-allowed' : ''
//                       }`}
//                       disabled={!canScrollRight}
//                     >
//                       <ChevronRight className="w-5 h-5" />
//                     </button>
//                   </>
//                 )}
//                 <div
//                   ref={scrollRef}
//                   className="flex overflow-x-hidden snap-x snap-mandatory"
//                   style={{ 
//                     scrollBehavior: 'smooth', 
//                     WebkitOverflowScrolling: 'touch',
//                     scrollbarWidth: 'none', /* Firefox */
//                     msOverflowStyle: 'none' /* IE and Edge */
//                   }}
//                 >
//                   <style jsx>{`
//                     div::-webkit-scrollbar {
//                       display: none; /* Chrome, Safari, and Opera */
//                     }
//                   `}</style>
//                   {segmentFares.map((fare) => (
//                     <div
//                       key={fare.id}
//                       className="snap-start flex-shrink-0 w-[400px] h-[600px] m-2"
//                     >
//                       <FareCard
//                         fare={fare}
//                         origin={flightSegments[index]?.origin}
//                         destination={flightSegments[index]?.destination}
//                         isSelected={selectedFares[fare.segmentIndex] === fare.id}
//                         onSelect={() => handleSelectFare(fare.segmentIndex, fare.id)}
//                         isExpanded={expandedFareId === fare.id}
//                         onToggleDetails={() => toggleFareDetails(fare.id)}
//                         formatCurrency={formatCurrency}
//                         stripCurrency={stripCurrency}
//                         isInternational={isInternational}
//                         tripType={tripType}
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="sticky bottom-0 border-t bg-white p-4 shadow-lg">
//           <div className="flex flex-col items-end justify-between gap-4 sm:flex-row sm:items-center">
//             <div>
//               <p className="text-sm text-gray-600">Total Fare</p>
//               <p className="text-2xl font-bold text-orange-500">
//                 {formatCurrency(
//                   Object.values(selectedFares).reduce((total, fareId) => {
//                     const fare = fares.flat().find((f) => f.id === fareId);
//                     return fare ? total + fare.amount : total;
//                   }, 0)
//                 )}
//               </p>
//             </div>
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={onClose}
//                 className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmSelection}
//                 className="rounded-lg bg-orange-500 px-6 py-2 font-medium text-white shadow-sm hover:bg-orange-700 transition-colors"
//               >
//                {isPreview ?  <>Select Fare</> : <>Confirm Selection</>}
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// const FareCard = ({ fare, origin, destination, isSelected, onSelect, formatCurrency, stripCurrency, isInternational, tripType }) => {

//   // Calculate origin and destination
//   const from = origin || "N/A";
//   const to = destination || "N/A"

//   function convertToKgLabel(input) {
//     if (typeof input === 'string' && input.toLowerCase().endsWith('k')) {
//       const numberPart = input.slice(0, -1)
//       if (!isNaN(numberPart)) {
//         return `${numberPart}Kg`
//       }
//     }
//     return input
//   }

//   const pricingInfo = fare.pricing?.['air:AirPricingInfo']
//   // console.log(pricingInfo)
//   const pricingInfos = Array.isArray(pricingInfo) ? pricingInfo : [pricingInfo];
//   const baggageAllowanceInfo = pricingInfo?.[0]?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo']
//   const carryOnAllowanceInfo = pricingInfo?.[0]?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//   const fareInfo = pricingInfos?.[0]?.['air:FareInfo']
//   const fareInfos = Array.isArray(fareInfo) ? fareInfo : [fareInfo];

//   const OptionalServices = fareInfos[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService']

//   // console.log(OptionalServices)
//   const serviceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <NoChangeableTicketIcon className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <NoRefundableTicketIcon className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <NoPreReservedSeatIcon className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <NoMealServicesIcon className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <NoWifiIcon className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <NoShowFeeIcon className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <NoUpgradeIcon className="w-5 h-5 inline mr-1 text-pink-600" />
//   }

//   const offeredServiceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />,
//     'Food and Beverage': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//   }

//   return (
//     <div
//       className={`relative flex flex-col rounded-xl border-2 border-orange-200 transition-all duration-300 shadow-md w-full ${
//         isSelected
//           ? 'border-orange-400 bg-orange-50 shadow-lg'
//           : 'border-gray-200 bg-white hover:border-orange-300 hover:shadow-md'
//       }`}
//     >
//       {isSelected && (
//         <div className="absolute -right-2 -top-2 rounded-full bg-orange-500 p-1.5 text-white shadow-md">
//           <Check className="h-4 w-4" />
//         </div>
//       )}

//       <div className="p-4">
//         <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4">
//           <div>
//             <h3 className="text-lg font-bold text-gray-900 flex items-center">             
//               {fareInfos[0]?.['air:Brand']?.Name || 'URBANESAVER'}
//             </h3>

//             {tripType === 'multi-city' && isInternational ? null : (
//               tripType === 'round-trip' && isInternational ? (
//                 <h4 className="text-sm font-medium text-gray-700 mt-1">
//                   {origin} → {destination} → {origin}
//                 </h4>
//               ) : (
//                 <h4 className="text-sm font-medium text-gray-700 mt-1">
//                   {origin} → {destination}
//                 </h4>
//               )
//             )}

//             <p className="text-xs text-gray-500">{fareInfos[0]?.FareBasis || 'N/A'}</p>
//           </div>
//           <div className="text-right mt-2 sm:mt-0">
//             <p className="text-xl font-bold text-orange-500">
//               {formatCurrency(stripCurrency(fare?.pricing?.TotalPrice))}
//             </p>
//             <p className="text-xs text-gray-500">Total Price</p>

//             <span className={`ml-2 text-xs text-white p-1 ${pricingInfos[0]?.Refundable ? 'bg-green-500 rounded' : 'bg-red-500 rounded-md'}`}>
//               {pricingInfos[0]?.Refundable ? "Refundable" : "Non-Refundable"}
//             </span>
//           </div>
//         </div>
     
//         {fare.pricing && pricingInfos && (
//           <div className="mt-3 pt-3 border-t border-orange-200">
//             <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//               <User className="w-4 h-4 mr-2 text-orange-500" /> Passenger Details
//             </h4>
//             <div className="space-y-2">
//               {[...pricingInfos]
//               .sort((a, b) => {
//                 const order = { ADT: 0, CNN: 1, INF: 2 };
//                 const codeA = a?.['air:PassengerType']?.Code;
//                 const codeB = b?.['air:PassengerType']?.Code;
//                 return (order[codeA] ?? 3) - (order[codeB] ?? 3);
//               })
//               .map((info, _, arr) => {
//                 const code = info?.['air:PassengerType']?.Code || 'ADT';
//                 const totalOfSameType = arr.filter(p => p['air:PassengerType']?.Code === code).length;

//                 const typeLabel =
//                   code === 'ADT'
//                     ? totalOfSameType > 1 ? 'Adults' : 'Adult'
//                     : code === 'CNN'
//                     ? totalOfSameType > 1 ? 'Children' : 'Child'
//                     : code === 'INF'
//                     ? totalOfSameType > 1 ? 'Infants' : 'Infant'
//                     : code;

//                 const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo']
//                 const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']) ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'] : info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//                 const changePenalty = info?.['air:ChangePenalty']
//                 const cancelPenalty = info?.['air:CancelPenalty']

//                 const checkedBaggage = convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0]) || baggageAllowanceInfo?.['air:Amount'] || 'Not specified'
//                 const carryOnBaggage = convertToKgLabel(carryOnAllowanceInfo?.['air:TextInfo']?.['air:Text']) || carryOnAllowanceInfo?.['air:Amount'] || 'Not specified'

//                 //  const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
//                   // const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
//                   //           ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//                   //           : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

//                   // const checkedBaggage = baggageAllowanceInfo ? Array.isArray(baggageAllowanceInfo) ? baggageAllowanceInfo.map((b) => ({
//                   //    text: convertToKgLabel(b?.['air:TextInfo']?.['air:Text']?.[0] || b?.['air:Amount']),
//                   //   route: b?.Origin && b?.Destination ? `(${b.Origin} → ${b.Destination})` : ''
//                   //    }))
//                   //    : [{
//                   //   text: convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0] || baggageAllowanceInfo?.['air:Amount']),
//                   //    route: baggageAllowanceInfo?.Origin && baggageAllowanceInfo?.Destination ? `(${baggageAllowanceInfo.Origin} → ${baggageAllowanceInfo.Destination})` : ''
//                   //   }]
//                   // : [{ text: 'Not specified', route: '' }];

//                   // console.log(carryOnAllowanceInfo)
//                 // const carryOnBaggage = carryOnAllowanceInfo.length > 0
//                 // ? carryOnAllowanceInfo.reduce((acc, info) => {

//                 //   console.log(info)
//                 //    const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
//                 //    if (text !== 'Not specified' && text !== '1P') {
//                 //      return [{ text, route: `(${from} → ${to})` }];
//                 //    }
//                 //    return acc.length > 0 ? acc : [{ text, route: `(${from} → ${to})` }];
//                 //   }, [{ text: 'Not specified', route: `(${from} → ${to})` }])
//                 //    : [{ text: 'Not specified', route: `(${from} → ${to})` }];
//                 //    console.log(carryOnBaggage)

//                 let checkedBaggageDisplay = checkedBaggage
//                 let carryOnBaggageDisplay = carryOnBaggage
//                 let checkedIcon = <Luggage className="w-4 h-4 mr-1 text-green-700" />
//                 let carryOnIcon = <Briefcase className="w-4 h-4 mr-1 text-blue-700" />

//                 if (checkedBaggageDisplay === '0P') {
//                   checkedBaggageDisplay = '0 Kg'
//                   checkedIcon = <NoBaggageIcon className="w-4 h-4 mr-1 text-red-500" />
//                 } else if (checkedBaggageDisplay && checkedBaggageDisplay.includes('k')) {
//                   checkedBaggageDisplay = checkedBaggageDisplay.replace('k', 'Kg')
//                 }

//                 if (carryOnBaggageDisplay === '0P') {
//                   carryOnBaggageDisplay = '0 Kg'
//                   carryOnIcon = <NoBaggageIcon className="w-4 h-4 mr-1 text-red-500" />
//                 } else if (carryOnBaggageDisplay && carryOnBaggageDisplay.includes('k')) {
//                   carryOnBaggageDisplay = carryOnBaggageDisplay.replace('k', 'Kg')
//                 }                

//                 const getPenaltyText = (penalty) => {
//                   const percentage = penalty?.['air:Percentage'];
//                   const amount = penalty?.['air:Amount'];
//                   const applies = penalty?.['PenaltyApplies'] || 'Applies';

//                   if (percentage === '100.00') {
//                     return 'Non-refundable';
//                   }

//                   if (percentage === '0.00') {
//                     return 'Service Charge Only';
//                   }

//                   if (amount) {
//                     return `${formatCurrency(stripCurrency(amount))} (${applies})`;
//                   }
//                   return 'Applies';
//                 };

//                 const changePenaltyText = getPenaltyText(changePenalty);
//                 const cancelPenaltyText = getPenaltyText(cancelPenalty);

//                 return (
//                   <div key={info.Key} className="bg-gray-50 rounded-lg p-3 text-xs text-gray-700">
//                     <div className="flex justify-between items-center mb-2">
//                       {/* <p className="font-medium text-sm">
//                         {info['air:PassengerType'].Code} {info['air:PassengerType'].Age ? `(Age: ${info['air:PassengerType'].Age})` : ''}
//                       </p> */}

//                       <p className="font-medium text-sm">
//                         {typeLabel} {info['air:PassengerType'].Age ? `(Age: ${info['air:PassengerType'].Age})` : ''}
//                       </p>

//                       <p className="font-semibold text-lg text-orange-500">{formatCurrency(stripCurrency(info.TotalPrice))}</p>
//                     </div>
//                     <div className="grid grid-cols-2 gap-2">
//                       {Array.isArray(baggageAllowanceInfo) && baggageAllowanceInfo.length > 0 ? (
//                         baggageAllowanceInfo.map((baggageInfo, index) => (
//                           <div key={index}>
//                             <p className="font-semibold flex items-center">
//                               {checkedIcon} Check-In 
//                             </p>
//                             <p>
//                               {convertToKgLabel(baggageInfo?.['air:TextInfo']?.['air:Text']?.[0]) || baggageInfo?.['air:Amount'] || 'Not specified'} 
//                               {' '}
//                               <span className="bg-blue-100 text-blue-700 px-1 rounded text-[12px]"> ({baggageInfo?.Origin} → {baggageInfo?.Destination})</span>
//                             </p>
//                           </div>
//                         ))
//                       ) : (
//                         <div>                    
//                           <p className="font-semibold flex items-center">
//                             {checkedIcon} Check-In
//                           </p>
//                           <p>{checkedBaggageDisplay}</p>
//                         </div>
//                       )}
                      
//                       {Array.isArray(carryOnAllowanceInfo) && carryOnAllowanceInfo.length > 0 ? (
//                         carryOnAllowanceInfo.map((carryInfo, index) => (
//                           <div key={index}>
//                             <p className="font-semibold flex items-center">
//                               {carryOnIcon} Carry-On 
//                             </p>                        
//                             <p>
//                               {convertToKgLabel(carryInfo?.['air:TextInfo']?.['air:Text']) || carryInfo?.['air:Amount'] || 'Not specified'} 
//                               {' '}
//                              <span className="bg-orange-100 text-orange-700 px-1 rounded text-[12px]"> ({carryInfo?.Origin} → {carryInfo?.Destination})</span>
//                             </p>
//                           </div>
//                         ))
//                       ) : (
//                         <div>                     
//                           <p className="font-semibold flex items-center">
//                             {carryOnIcon} Carry-On
//                           </p>
//                           <p>{carryOnBaggageDisplay}</p>
//                         </div>
//                       )}    
// {/* 
//                        {carryOnBaggage.map((bag, idx) => (
//                           <div key={idx} className="mb-1 flex items-center">
//                           <p className="font-semibold flex items-center">
//                             {carryOnIcon} Carry-On
//                           </p>
//                            <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-700'}`}>
//                            {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Briefcase className="w-4 h-4 inline mr-1" />}
//                              {bag.text}
//                              </span>
//                           {/* {bag.route && <span className="ml-1 bg-orange-100 text-orange-700 px-1 rounded text-[12px]">{bag.route}</span>} 
//                          </div>
//                         ))} */}
                                                                             
//                       <div>
//                         <p className="font-semibold flex items-center">
//                           <XCircle className="w-4 h-4 mr-1 text-red-700" /> Change Penalty
//                         </p>
//                         <p>{changePenaltyText}</p>
//                       </div>
//                       <div>
//                         <p className="font-semibold flex items-center">
//                           <XCircle className="w-4 h-4 mr-1 text-red-700" /> Cancel Penalty
//                         </p>
//                         <p>{cancelPenaltyText}</p>
//                       </div>
//                     </div>
//                   </div>
//                 )
//               })}



//               {/* {[...pricingInfo]
//                         .sort((a, b) => {
//                           const order = { ADT: 0, CNN: 1, INF: 2 };
//                           const codeA = a?.['air:PassengerType']?.Code || '';
//                           const codeB = b?.['air:PassengerType']?.Code || '';
//                           return (order[codeA] ?? 3) - (order[codeB] ?? 3);
//                         })
//                         .map((info, index) => {
//                           const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
//                           const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
//                           const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
//                             ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//                             : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

//                           const checkedBaggage = baggageAllowanceInfo
//                             ? Array.isArray(baggageAllowanceInfo)
//                               ? baggageAllowanceInfo.map((b) => ({
//                                   text: convertToKgLabel(b?.['air:TextInfo']?.['air:Text']?.[0] || b?.['air:Amount']),
//                                   route: b?.Origin && b?.Destination ? `(${b.Origin} → ${b.Destination})` : ''
//                                 }))
//                               : [{
//                                   text: convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0] || baggageAllowanceInfo?.['air:Amount']),
//                                   route: baggageAllowanceInfo?.Origin && baggageAllowanceInfo?.Destination ? `(${baggageAllowanceInfo.Origin} → ${baggageAllowanceInfo.Destination})` : ''
//                                 }]
//                             : [{ text: 'Not specified', route: '' }];

//                           const carryOnBaggage = carryOnAllowanceInfo.length > 0
//                             ? carryOnAllowanceInfo.reduce((acc, info) => {
//                                 const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
//                                 if (text !== 'Not specified' && text !== '1P') {
//                                   return [{ text, route: `(${from} → ${to})` }];
//                                 }
//                                 return acc.length > 0 ? acc : [{ text, route: `(${from} → ${to})` }];
//                               }, [{ text: 'Not specified', route: `(${from} → ${to})` }])
//                             : [{ text: 'Not specified', route: `(${from} → ${to})` }]; */}

//             </div>
//           </div>
//         )}

//         {OptionalServices && OptionalServices.length > 0 && (
//           <div className="mt-3 pt-3 border-t border-orange-200">
//             <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//               <Star className="w-4 h-4 mr-2 text-orange-500" /> Available Services
//             </h4>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//               {OptionalServices.map((service, index) => {
//                 if (service?.Type === "Branded Fares" || service?.Type === "Baggage" || service?.Type === "Upgrades" || service?.Type === "GroundTransportation") {
//                   return null;
//                 }

//                 const name = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || service.Tag;
//                 if(name === "No Show Fee"){
//                   return;
//                 }
//                 const status =
//                   service.Chargeable === "Included in the brand"
//                     ? "Chargeable"
//                     : service.Chargeable === "Not offered"
//                     ? "Not offered"
//                     : "Available for charge";

//                 const icon = status === "Not offered" ? serviceIcons[name] : offeredServiceIcons[name];

//                 return (
//                   <div
//                     key={index}
//                     className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
//                   >
//                     <span className="mr-2">
//                       {icon || <Star className="w-4 h-4 text-orange-500" />}
//                     </span>
//                     <div>
//                       <p className="font-semibold">{name}</p>
//                       <p
//                         className={`text-xs ${
//                           status === "Included"
//                             ? "text-green-600"
//                             : status === "Not offered"
//                             ? "text-gray-500"
//                             : "text-orange-500"
//                         }`}
//                       >
//                         {status}
//                       </p>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         )}

//         <button
//           onClick={onSelect}
//           className={`mt-4 w-full rounded-lg py-2 font-medium text-sm transition-colors duration-200 ${
//             isSelected
//               ? 'bg-orange-500 text-white hover:bg-orange-700'
//               : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
//           }`}
//         >
//           {isSelected ? 'Selected' : 'Select Fare'}
//         </button>
//       </div>
//     </div>
//   )
// }

// FareSidebar.propTypes = {
//   isOpen: PropTypes.bool.isRequired,
//   onClose: PropTypes.func.isRequired,
//   pricingSolution: PropTypes.array.isRequired,
//   onSelectFare: PropTypes.func.isRequired,
//   reservationFlight: PropTypes.array,
//   isMultiCity: PropTypes.bool
// }

// FareCard.propTypes = {
//   fare: PropTypes.object.isRequired,
//   isSelected: PropTypes.bool.isRequired,
//   onSelect: PropTypes.func.isRequired,
//   isExpanded: PropTypes.bool.isRequired,
//   onToggleDetails: PropTypes.func.isRequired,
//   formatCurrency: PropTypes.func.isRequired,
//   stripCurrency: PropTypes.func.isRequired
// }

// export default FareSidebar


// function FareSidebar({ isOpen, onClose, segmentDetails, pricingSolution, onSelectFare, reservationFlight, isMultiCity, isInternational, tripType }) {
//   const [activeTab, setActiveTab] = useState(0)
//   const [selectedFares, setSelectedFares] = useState({})
//   const [expandedFareId, setExpandedFareId] = useState(null)
//   const [fares, setFares] = useState([])
//   const [flightSegments, setFlightSegments] = useState([])

//   useEffect(() => {
//     if (pricingSolution && Array.isArray(pricingSolution) && pricingSolution.length > 0) {
//       processFlightData()
//     }
//   }, [pricingSolution])

//   const processFlightData = () => {
//     const allFares = []
//     const segments = []

//     pricingSolution.forEach((solutions, solutionIndex) => {
//       let solution = null
//       const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'))
//       if (groupKeys.length > 0) {
//         groupKeys.forEach((groupKey) => {
//  diminuendo
//           solution = solutions[groupKey]
//         })
//       } else {
//         solution = solutions
//       }

//       if (!solution || !solution.pricing) return

//       if (solution.airItinerary && solution.airItinerary["air:AirSegment"]) {
//         const airSegments = Array.isArray(solution.airItinerary["air:AirSegment"]) 
//           ? solution.airItinerary["air:AirSegment"] 
//           : [solution.airItinerary["air:AirSegment"]]
        
//         let uniqueKey = null
//         if (isMultiCity) {
//           if (airSegments && airSegments.length > 0) {
//             const groupIndex = airSegments[0].Group
//             const groupKey = `group${groupIndex}`
//             uniqueKey = segmentDetails[groupKey]?.flightDetails?.uniqueKey
//           }
//         } else {
//           if (airSegments[0].Group === '0') {
//             uniqueKey = segmentDetails?.outbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey
//           } else if (airSegments[0].Group === '1') {
//             uniqueKey = segmentDetails?.inbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey
//           } else {
//             const groupKey = `group${airSegments[0].Group}`
//             uniqueKey = segmentDetails?.[groupKey]?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey
//           }
//         }

//         if (airSegments.length > 0) {
//           const firstSegment = airSegments[0]
//           const lastSegment = airSegments[airSegments.length - 1]

//           if(isInternational && tripType==="round-trip"){  
//             let segment = [];
//             airSegments.map((seg) =>{
//               if(seg.Group === '0'){
//                 segment.push(seg)
//               }
//             })               
//             segments.push({
//               origin: segment[0].Origin || "IND",
//               destination: segment[segment.length -1].Destination || "IND",
//               stops: airSegments.length - 1,
//               flightNumber: firstSegment.FlightNumber || "N/A",
//               departureTime: firstSegment.DepartureTime || "N/A",
//               arrivalTime: lastSegment.ArrivalTime || "N/A",
//               index: solutionIndex,
//               uniqueKey
//             })
//           }else{
//              segments.push({
//                 origin: firstSegment.Origin || "IND",
//                 destination: lastSegment.Destination || "IND",
//                 stops: airSegments.length - 1,
//                 flightNumber: firstSegment.FlightNumber || "N/A",
//                 departureTime: firstSegment.DepartureTime || "N/A",
//                 arrivalTime: lastSegment.ArrivalTime || "N/A",
//                 index: solutionIndex,
//                 uniqueKey
//               })
//           }        
//         }
//       }

//       const fareTypes = {}
//       solution.pricing.forEach((pricing) => {
//         const pricingInfoArray = Array.isArray(pricing["air:AirPricingInfo"]) 
//           ? pricing["air:AirPricingInfo"] 
//           : [pricing["air:AirPricingInfo"]]

//         pricingInfoArray.forEach((pricingInfo) => {
//           const fareInfos = Array.isArray(pricingInfo["air:FareInfo"]) 
//             ? pricingInfo["air:FareInfo"]         
//             : [pricingInfo["air:FareInfo"]]
//           const origin = fareInfos[0]?.Origin || "IND"
//           const destination = fareInfos[fareInfos.length - 1]?.Destination || "IND"

//           let fareBrand = null
//           let fareName = "URBANEFLEXI"
//           if (fareInfos[0]?.["air:Brand"]) {
//             fareBrand = fareInfos[0]["air:Brand"]
//           } else if (fareInfos[0] && Array.isArray(fareInfos[0]["air:Brand"])) {
//             fareBrand = fareInfos[0]["air:Brand"][0]
//           } else {
//             for (const fareInfo of fareInfos) {
//               if (fareInfo?.["air:Brand"]) {
//                 fareBrand = fareInfo["air:Brand"]
//                 break
//               }
//             }
//           }

//           if (fareBrand && fareBrand.Name) {
//             fareName = fareBrand.Name
//           }

//           const fareKey = `${fareName}-${solutionIndex}`
//           if (!fareTypes[fareKey]) {
//             const totalPrice = Number.parseFloat(pricing.TotalPrice.replace(/[^\d.]/g, "")) || 0
//             fareTypes[fareKey] = {
//               id: fareKey,
//               origin,
//               destination,
//               segmentIndex: solutionIndex,
//               title: fareName,
//               amount: totalPrice,
//               description: fareBrand?.Description || "Standard fare",
//               baggageAllowance: pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {},
//               carryOnAllowances: pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [],
//               cancelPenalty: pricingInfo["air:CancelPenalty"] || {},
//               changePenalty: pricingInfo["air:ChangePenalty"] || {},
//               bookingInfo: pricingInfo['air:BookingInfo'] || {},
//               fareInfo: fareInfos[0],
//               fareFamily: fareName,
//               fareCode: fareInfos[0]?.FareBasis || "",
//               passengers: {},
//               pricing
//             }
//           }

//           const passengerType = pricingInfo["air:PassengerType"]?.Code || "ADT"
//           const passengerAge = pricingInfo["air:PassengerType"]?.Age || ""
//           let passengerTypeDisplay = "Adult"
//           if (passengerType === "CNN") passengerTypeDisplay = "Child"
//           if (passengerType === "INF") passengerTypeDisplay = "Infant"

//           const baggageAllowances = pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {}
//           const baggageAllowanceText = baggageAllowances.Pieces 
//             ? `${baggageAllowances.Pieces} piece(s)` 
//             : baggageAllowances.Weight 
//             ? `${baggageAllowances.Weight}${baggageAllowances.WeightUnit || "kg"}` 
//             : "Standard baggage"

//           const carryOnAllowances = pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || []
//           const carryOnText = carryOnAllowances.length > 0 
//             ? `${carryOnAllowances[0].Pieces || 0} piece(s)` 
//             : "Standard carry-on"

//           const cancelFee = pricingInfo["air:CancelPenalty"]?.["air:Amount"] 
//             ? pricingInfo["air:CancelPenalty"]["air:Amount"]
//             : "Non-refundable"
//           const changeFeeText = pricingInfo["air:ChangePenalty"]?.["air:Amount"] 
//             ? pricingInfo["air:ChangePenalty"]["air:Amount"]
//             : "Changes not allowed"

//           const totalPrice = Number.parseFloat(pricingInfo.TotalPrice.replace(/[^\d.]/g, "")) || 0
//           const basePrice = Number.parseFloat(pricingInfo.BasePrice?.replace(/[^\d.]/g, "")) || 0
//           const taxesPrice = Number.parseFloat(pricingInfo.Taxes?.replace(/[^\d.]/g, "")) || 0

//           if (fareTypes[fareKey]) {
//             fareTypes[fareKey].passengers[passengerType] = {
//               id: `${fareName}-${passengerType}-${solutionIndex}`,
//               passengerType: passengerTypeDisplay,
//               passengerAge,
//               totalPrice,
//               basePrice,
//               taxes: taxesPrice,
//               baggageAllowance: baggageAllowanceText,
//               carryOnAllowance: carryOnText,
//               cancelFee,
//               changeFeeText,
//               origin,
//               destination,
//               carrier: fareBrand?.Carrier || "",
//               fareBasis: fareInfos[0]?.FareBasis || "",
//               refundable: pricingInfo.Refundable === "true",
//               departureDate: fareInfos[0]?.DepartureDate || "",
//               taxInfo: pricingInfo["air:TaxInfo"] || [],
//               pricing
//             }
//           }
//         })
//       })

//       allFares.push(Object.values(fareTypes))
//     })

//     if (segments.length === 0 && allFares.length > 0) {
//       allFares.forEach((segmentFares, index) => {
//         let uniqueKey = null
//         if (segmentFares[0].Group === '0') {
//           uniqueKey = segmentDetails.outbound?.flightDetails?.uniqueKey
//         } else if (segmentFares[0].Group === '1') {
//           uniqueKey = segmentDetails.inbound?.flightDetails?.uniqueKey
//         }

//         if (segmentFares.length > 0) {
//           segments.push({
//             origin: segmentFares[0].origin || "Unknown",
//             destination: segmentFares[0].destination || "Unknown",
//             index,
//             uniqueKey
//           })
//         }
//       })
//     }

//     setFlightSegments(segments)
//     setFares(allFares)

//     const initialSelectedFares = {}
//     allFares.forEach((segmentFares, index) => {
//       if (segmentFares.length > 0) {
//         initialSelectedFares[index] = segmentFares[0].id
//       }
//     })

//     setSelectedFares(initialSelectedFares)
//   }

//   const handleSelectFare = (segmentIndex, fareId) => {
//     setSelectedFares((prev) => ({
//       ...prev,
//       [segmentIndex]: fareId
//     }))
//   }

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""))
//   }

//   const handleConfirmSelection = () => {
//     let totalAmount = 0
//     const selectedFaresPerSegment = fares.map((segmentFares, segmentIndex) => {
//       const selectedFareId = selectedFares[segmentIndex]
//       const selectedFare = segmentFares.find((fare) => fare.id === selectedFareId)
//       if (selectedFare) {
//         totalAmount += selectedFare.amount
//       }
//       return selectedFare
//     })

//     const matchingPricings = []
//     if (pricingSolution) {
//       pricingSolution.forEach((solutions, index) => {
//         let pricingSolu = null
//         const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'))
//         if (groupKeys.length > 0) {
//           groupKeys.forEach((groupKey) => {
//             pricingSolu = solutions[groupKey]
//           })
//         } else {
//           pricingSolu = solutions
//         }

//         pricingSolu.pricing.forEach((pricing) => {
//           const pricingInfo = Array.isArray(pricing["air:AirPricingInfo"]) 
//             ? pricing["air:AirPricingInfo"][0] 
//             : pricing["air:AirPricingInfo"]
//           const fareInfo = Array.isArray(pricingInfo["air:FareInfo"]) 
//             ? pricingInfo["air:FareInfo"][0] 
//             : pricingInfo["air:FareInfo"]
//           let fareName = "URBANEFLEXI"
//           let selectedPricing = stripCurrency(pricing.TotalPrice)

//           const brand = fareInfo["air:Brand"]
//           if (brand && brand.Name) {
//             fareName = brand.Name
//           }

//           const selectedFare = selectedFaresPerSegment[index]
//           if (selectedFare && selectedFare.title.toUpperCase() === fareName.toUpperCase()) {
//             const fareDetails = {
//               pricing,
//               selectedFare,
//               fareName,
//               selectedPricing
//             }

//             if (isMultiCity) {
//               const groupKey = `group${selectedFare.segmentIndex}`
//               if (segmentDetails?.[groupKey] || segmentDetails) {
//                 fareDetails.flight = segmentDetails[groupKey] || segmentDetails
//                 fareDetails.airItinerary = pricingSolu?.airItinerary
//               }
//             } else {
//               if (selectedFare.segmentIndex === 0) {
//                 fareDetails.flight = segmentDetails?.outbound || segmentDetails
//                 fareDetails.airItinerary = pricingSolu?.airItinerary
//               } else if (selectedFare.segmentIndex === 1) {
//                 fareDetails.flight = segmentDetails?.inbound || segmentDetails
//                 fareDetails.airItinerary = pricingSolu?.airItinerary
//               }
//             }

//             matchingPricings.push(fareDetails)
//           }
//         })
//       })
//     }

//     onSelectFare({
//       selectedPricingSolutions: matchingPricings,
//       totalAmount
//     })
//     onClose()
//   }

//   const toggleFareDetails = (fareId) => {
//     setExpandedFareId(expandedFareId === fareId ? null : fareId)
//   }

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0
//     }).format(amount)
//   }
  
//   const convertToIST24Hour = (dateStr) => {
//     if (!dateStr || dateStr === "N/A") return "N/A";
//     const date = new Date(dateStr);
//     if (isNaN(date.getTime())) return "Invalid Date";
//     return date.toLocaleString("en-IN", {
//       timeZone: "Asia/Kolkata",
//       hour12: false,
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//       hour: "2-digit",
//       minute: "2-digit",
//     }).replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2");
//   };

//   if (!isOpen) return null

//   const hasMultipleSegments = fares.length > 1

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4 backdrop-blur-sm">
//       <div className="relative w-full max-w-7xl max-h-[90vh] overflow-auto bg-white rounded-xl shadow-2xl">
//         <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-gradient-to-r from-orange-50 to-white p-4">
//           <h2 className="text-xl font-semibold text-gray-800 flex items-center">
//             <Plane className="w-5 h-5 mr-2 text-orange-500" /> Select Your Fare
//           </h2>
//           <button 
//             onClick={onClose} 
//             className="rounded-full p-1.5 text-gray-500 hover:bg-orange-100 hover:text-orange-500 transition-colors"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>
//         {hasMultipleSegments && (
//           <div className="flex border-b overflow-x-auto scrollbar-hide bg-white">
//             {flightSegments.map((segment, index) => (
//               <button
//                 key={index}
//                 className={`flex-1 py-3 px-4 text-center font-medium transition-colors flex items-center justify-center gap-2 text-sm sm:text-base ${
//                   activeTab === index 
//                     ? "border-b-2 border-orange-500 text-orange-500 bg-orange-50" 
//                     : "text-gray-600 hover:bg-orange-50"
//                 }`}
//                 onClick={() => setActiveTab(index)}
//               >
//                 <Plane className={`h-4 w-4 ${activeTab === index ? "text-orange-500" : "text-gray-500"}`} />
//                 <span>{segment.origin} → {segment.destination}</span>
//               </button>
//             ))}
//           </div>
//         )}

//         <div className="p-4 sm:p-6 bg-gradient-to-b from-white to-orange-50">
//           {fares.map((segmentFares, index) => (
//             <div key={index} className={`${hasMultipleSegments && activeTab !== index ? "hidden" : "block"}`}>
//               <div className="bg-white flex space-x-2 p-2 rounded-lg shadow-sm border border-orange-200 mb-4">
//                 <h3 className="text-lg font-medium text-gray-900 flex items-center">
//                   <Plane className="h-5 w-5 text-orange-500 mr-2" />
//                   {hasMultipleSegments 
//                     ? `Fare Options for ${flightSegments[index]?.origin || ""} → ${flightSegments[index]?.destination || ""}`
//                     : "Available Fare Options"}
//                 </h3>
//                 <p className="text-sm font-medium text-gray-900 flex items-center">
//                   {hasMultipleSegments 
//                     ? `Flight No: ${flightSegments[index]?.flightNumber || "N/A"} 
//                        Departure: ${convertToIST24Hour(flightSegments[index]?.departureTime)|| "N/A"} 
//                        Arrival: ${convertToIST24Hour(flightSegments[index]?.arrivalTime) || "N/A"}`
//                     : "Available Fare Options"}
//                 </p>
//               </div>

//               <div className={`grid grid-cols-1 gap-4 ${
//                 segmentFares.length === 2 
//                   ? "sm:grid-cols-2" 
//                   : segmentFares.length >= 3 
//                   ? "lg:grid-cols-3 md:grid-cols-2" 
//                   : ""
//               }`}>
//                 {segmentFares.map((fare) => (
//                   <FareCard
//                     key={fare.id}
//                     fare={fare}
//                     origin={flightSegments[index]?.origin}
//                     destination={flightSegments[index]?.destination}
//                     isSelected={selectedFares[fare.segmentIndex] === fare.id}
//                     onSelect={() => handleSelectFare(fare.segmentIndex, fare.id)}
//                     isExpanded={expandedFareId === fare.id}
//                     onToggleDetails={() => toggleFareDetails(fare.id)}
//                     formatCurrency={formatCurrency}
//                     stripCurrency={stripCurrency}
//                     isInternational={isInternational}
//                     tripType={tripType}
//                   />
//                 ))}
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="sticky bottom-0 border-t bg-white p-4 shadow-lg">
//           <div className="flex flex-col items-end justify-between gap-4 sm:flex-row sm:items-center">
//             <div>
//               <p className="text-sm text-gray-600">Total Fare</p>
//               <p className="text-2xl font-bold text-orange-500">
//                 {formatCurrency(
//                   Object.values(selectedFares).reduce((total, fareId) => {
//                     const fare = fares.flat().find((f) => f.id === fareId)
//                     return fare ? total + fare.amount : total
//                   }, 0)
//                 )}
//               </p>
//             </div>
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={onClose}
//                 className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmSelection}
//                 className="rounded-lg bg-orange-500 px-6 py-2 font-medium text-white shadow-sm hover:bg-orange-700 transition-colors"
//               >
//                 Confirm Selection
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
// "use client"

// import { useState, useEffect, useRef } from "react"
// import PropTypes from "prop-types"
// import { X, Check, Luggage, Briefcase, XCircle, BaggageClaim, Utensils, Armchair, Wifi, Star, Plane, User, ChevronLeft, ChevronRight, Star as StarIcon
//  } from 'lucide-react'

// // Custom icon for no baggage
// const NoBaggageIcon = () => (
//   <div className="relative w-4 h-4">
//     <Luggage className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no changeable ticket
// const NoChangeableTicketIcon = () => (
//   <div className="relative w-4 h-4">
//     <XCircle className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no refundable ticket
// const NoRefundableTicketIcon = () => (
//   <div className="relative w-4 h-4">
//     <XCircle className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no pre-reserved seat
// const NoPreReservedSeatIcon = () => (
//   <div className="relative w-4 h-4">
//     <Armchair className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no meal services
// const NoMealServicesIcon = () => (
//   <div className="relative w-4 h-4">
//     <Utensils className="absolute w-4 h-4 text-orange-600" />
//     <div className="absolute w-[120%] h-[2px] bg-orange-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no WiFi
// const NoWifiIcon = () => (
//   <div className="relative w-4 h-4">
//     <Wifi className="absolute w-4 h-4 text-purple-600" />
//     <div className="absolute w-[120%] h-[2px] bg-purple-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no show fee
// const NoShowFeeIcon = () => (
//   <div className="relative w-4 h-4">
//     <XCircle className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for no upgrade
// const NoUpgradeIcon = () => (
//   <div className="relative w-4 h-4">
//     <Star className="absolute w-4 h-4 text-pink-600" />
//     <div className="absolute w-[120%] h-[2px] bg-pink-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for No Lounge Access
// const NoLoungeIcon = () => (
//   <div className="relative w-4 h-4">
//     <Armchair className="absolute w-4 h-4 text-gray-600" />
//     <div className="absolute w-[120%] h-[2px] bg-gray-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // Custom icon for No Priority Access
// const NoPriorityIcon = () => (
//   <div className="relative w-4 h-4">
//     <StarIcon className="absolute w-4 h-4 text-blue-600" />
//     <div className="absolute w-[120%] h-[2px] bg-blue-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// // function FareSidebar({ isOpen, onClose, segmentDetails, pricingSolution, onSelectFare, reservationFlight, isMultiCity, isInternational, tripType }) {
// //   const [activeTab, setActiveTab] = useState(0)
// //   const [selectedFares, setSelectedFares] = useState({})
// //   const [expandedFareId, setExpandedFareId] = useState(null)
// //   const [fares, setFares] = useState([])
// //   const [flightSegments, setFlightSegments] = useState([])

// //   useEffect(() => {
// //     if (pricingSolution && Array.isArray(pricingSolution) && pricingSolution.length > 0) {
// //       processFlightData()
// //     }
// //   }, [pricingSolution])

// //   const processFlightData = () => {
// //     const allFares = []
// //     const segments = []

// //     pricingSolution.forEach((solutions, solutionIndex) => {
// //       let solution = null
// //       const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'))
// //       if (groupKeys.length > 0) {
// //         groupKeys.forEach((groupKey) => {
// //  diminuendo
// //           solution = solutions[groupKey]
// //         })
// //       } else {
// //         solution = solutions
// //       }

// //       if (!solution || !solution.pricing) return

// //       if (solution.airItinerary && solution.airItinerary["air:AirSegment"]) {
// //         const airSegments = Array.isArray(solution.airItinerary["air:AirSegment"]) 
// //           ? solution.airItinerary["air:AirSegment"] 
// //           : [solution.airItinerary["air:AirSegment"]]
        
// //         let uniqueKey = null
// //         if (isMultiCity) {
// //           if (airSegments && airSegments.length > 0) {
// //             const groupIndex = airSegments[0].Group
// //             const groupKey = `group${groupIndex}`
// //             uniqueKey = segmentDetails[groupKey]?.flightDetails?.uniqueKey
// //           }
// //         } else {
// //           if (airSegments[0].Group === '0') {
// //             uniqueKey = segmentDetails?.outbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey
// //           } else if (airSegments[0].Group === '1') {
// //             uniqueKey = segmentDetails?.inbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey
// //           } else {
// //             const groupKey = `group${airSegments[0].Group}`
// //             uniqueKey = segmentDetails?.[groupKey]?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey
// //           }
// //         }

// //         if (airSegments.length > 0) {
// //           const firstSegment = airSegments[0]
// //           const lastSegment = airSegments[airSegments.length - 1]

// //           if(isInternational && tripType==="round-trip"){  
// //             let segment = [];
// //             airSegments.map((seg) =>{
// //               if(seg.Group === '0'){
// //                 segment.push(seg)
// //               }
// //             })               
// //             segments.push({
// //               origin: segment[0].Origin || "IND",
// //               destination: segment[segment.length -1].Destination || "IND",
// //               stops: airSegments.length - 1,
// //               flightNumber: firstSegment.FlightNumber || "N/A",
// //               departureTime: firstSegment.DepartureTime || "N/A",
// //               arrivalTime: lastSegment.ArrivalTime || "N/A",
// //               index: solutionIndex,
// //               uniqueKey
// //             })
// //           }else{
// //              segments.push({
// //                 origin: firstSegment.Origin || "IND",
// //                 destination: lastSegment.Destination || "IND",
// //                 stops: airSegments.length - 1,
// //                 flightNumber: firstSegment.FlightNumber || "N/A",
// //                 departureTime: firstSegment.DepartureTime || "N/A",
// //                 arrivalTime: lastSegment.ArrivalTime || "N/A",
// //                 index: solutionIndex,
// //                 uniqueKey
// //               })
// //           }        
// //         }
// //       }

// //       const fareTypes = {}
// //       solution.pricing.forEach((pricing) => {
// //         const pricingInfoArray = Array.isArray(pricing["air:AirPricingInfo"]) 
// //           ? pricing["air:AirPricingInfo"] 
// //           : [pricing["air:AirPricingInfo"]]

// //         pricingInfoArray.forEach((pricingInfo) => {
// //           const fareInfos = Array.isArray(pricingInfo["air:FareInfo"]) 
// //             ? pricingInfo["air:FareInfo"]         
// //             : [pricingInfo["air:FareInfo"]]
// //           const origin = fareInfos[0]?.Origin || "IND"
// //           const destination = fareInfos[fareInfos.length - 1]?.Destination || "IND"

// //           let fareBrand = null
// //           let fareName = "URBANEFLEXI"
// //           if (fareInfos[0]?.["air:Brand"]) {
// //             fareBrand = fareInfos[0]["air:Brand"]
// //           } else if (fareInfos[0] && Array.isArray(fareInfos[0]["air:Brand"])) {
// //             fareBrand = fareInfos[0]["air:Brand"][0]
// //           } else {
// //             for (const fareInfo of fareInfos) {
// //               if (fareInfo?.["air:Brand"]) {
// //                 fareBrand = fareInfo["air:Brand"]
// //                 break
// //               }
// //             }
// //           }

// //           if (fareBrand && fareBrand.Name) {
// //             fareName = fareBrand.Name
// //           }

// //           const fareKey = `${fareName}-${solutionIndex}`
// //           if (!fareTypes[fareKey]) {
// //             const totalPrice = Number.parseFloat(pricing.TotalPrice.replace(/[^\d.]/g, "")) || 0
// //             fareTypes[fareKey] = {
// //               id: fareKey,
// //               origin,
// //               destination,
// //               segmentIndex: solutionIndex,
// //               title: fareName,
// //               amount: totalPrice,
// //               description: fareBrand?.Description || "Standard fare",
// //               baggageAllowance: pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {},
// //               carryOnAllowances: pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [],
// //               cancelPenalty: pricingInfo["air:CancelPenalty"] || {},
// //               changePenalty: pricingInfo["air:ChangePenalty"] || {},
// //               bookingInfo: pricingInfo['air:BookingInfo'] || {},
// //               fareInfo: fareInfos[0],
// //               fareFamily: fareName,
// //               fareCode: fareInfos[0]?.FareBasis || "",
// //               passengers: {},
// //               pricing
// //             }
// //           }

// //           const passengerType = pricingInfo["air:PassengerType"]?.Code || "ADT"
// //           const passengerAge = pricingInfo["air:PassengerType"]?.Age || ""
// //           let passengerTypeDisplay = "Adult"
// //           if (passengerType === "CNN") passengerTypeDisplay = "Child"
// //           if (passengerType === "INF") passengerTypeDisplay = "Infant"

// //           const baggageAllowances = pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {}
// //           const baggageAllowanceText = baggageAllowances.Pieces 
// //             ? `${baggageAllowances.Pieces} piece(s)` 
// //             : baggageAllowances.Weight 
// //             ? `${baggageAllowances.Weight}${baggageAllowances.WeightUnit || "kg"}` 
// //             : "Standard baggage"

// //           const carryOnAllowances = pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || []
// //           const carryOnText = carryOnAllowances.length > 0 
// //             ? `${carryOnAllowances[0].Pieces || 0} piece(s)` 
// //             : "Standard carry-on"

// //           const cancelFee = pricingInfo["air:CancelPenalty"]?.["air:Amount"] 
// //             ? pricingInfo["air:CancelPenalty"]["air:Amount"]
// //             : "Non-refundable"
// //           const changeFeeText = pricingInfo["air:ChangePenalty"]?.["air:Amount"] 
// //             ? pricingInfo["air:ChangePenalty"]["air:Amount"]
// //             : "Changes not allowed"

// //           const totalPrice = Number.parseFloat(pricingInfo.TotalPrice.replace(/[^\d.]/g, "")) || 0
// //           const basePrice = Number.parseFloat(pricingInfo.BasePrice?.replace(/[^\d.]/g, "")) || 0
// //           const taxesPrice = Number.parseFloat(pricingInfo.Taxes?.replace(/[^\d.]/g, "")) || 0

// //           if (fareTypes[fareKey]) {
// //             fareTypes[fareKey].passengers[passengerType] = {
// //               id: `${fareName}-${passengerType}-${solutionIndex}`,
// //               passengerType: passengerTypeDisplay,
// //               passengerAge,
// //               totalPrice,
// //               basePrice,
// //               taxes: taxesPrice,
// //               baggageAllowance: baggageAllowanceText,
// //               carryOnAllowance: carryOnText,
// //               cancelFee,
// //               changeFeeText,
// //               origin,
// //               destination,
// //               carrier: fareBrand?.Carrier || "",
// //               fareBasis: fareInfos[0]?.FareBasis || "",
// //               refundable: pricingInfo.Refundable === "true",
// //               departureDate: fareInfos[0]?.DepartureDate || "",
// //               taxInfo: pricingInfo["air:TaxInfo"] || [],
// //               pricing
// //             }
// //           }
// //         })
// //       })

// //       allFares.push(Object.values(fareTypes))
// //     })

// //     if (segments.length === 0 && allFares.length > 0) {
// //       allFares.forEach((segmentFares, index) => {
// //         let uniqueKey = null
// //         if (segmentFares[0].Group === '0') {
// //           uniqueKey = segmentDetails.outbound?.flightDetails?.uniqueKey
// //         } else if (segmentFares[0].Group === '1') {
// //           uniqueKey = segmentDetails.inbound?.flightDetails?.uniqueKey
// //         }

// //         if (segmentFares.length > 0) {
// //           segments.push({
// //             origin: segmentFares[0].origin || "Unknown",
// //             destination: segmentFares[0].destination || "Unknown",
// //             index,
// //             uniqueKey
// //           })
// //         }
// //       })
// //     }

// //     setFlightSegments(segments)
// //     setFares(allFares)

// //     const initialSelectedFares = {}
// //     allFares.forEach((segmentFares, index) => {
// //       if (segmentFares.length > 0) {
// //         initialSelectedFares[index] = segmentFares[0].id
// //       }
// //     })

// //     setSelectedFares(initialSelectedFares)
// //   }

// //   const handleSelectFare = (segmentIndex, fareId) => {
// //     setSelectedFares((prev) => ({
// //       ...prev,
// //       [segmentIndex]: fareId
// //     }))
// //   }

// //   const stripCurrency = (priceString) => {
// //     if (!priceString) return 0
// //     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""))
// //   }

// //   const handleConfirmSelection = () => {
// //     let totalAmount = 0
// //     const selectedFaresPerSegment = fares.map((segmentFares, segmentIndex) => {
// //       const selectedFareId = selectedFares[segmentIndex]
// //       const selectedFare = segmentFares.find((fare) => fare.id === selectedFareId)
// //       if (selectedFare) {
// //         totalAmount += selectedFare.amount
// //       }
// //       return selectedFare
// //     })

// //     const matchingPricings = []
// //     if (pricingSolution) {
// //       pricingSolution.forEach((solutions, index) => {
// //         let pricingSolu = null
// //         const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'))
// //         if (groupKeys.length > 0) {
// //           groupKeys.forEach((groupKey) => {
// //             pricingSolu = solutions[groupKey]
// //           })
// //         } else {
// //           pricingSolu = solutions
// //         }

// //         pricingSolu.pricing.forEach((pricing) => {
// //           const pricingInfo = Array.isArray(pricing["air:AirPricingInfo"]) 
// //             ? pricing["air:AirPricingInfo"][0] 
// //             : pricing["air:AirPricingInfo"]
// //           const fareInfo = Array.isArray(pricingInfo["air:FareInfo"]) 
// //             ? pricingInfo["air:FareInfo"][0] 
// //             : pricingInfo["air:FareInfo"]
// //           let fareName = "URBANEFLEXI"
// //           let selectedPricing = stripCurrency(pricing.TotalPrice)

// //           const brand = fareInfo["air:Brand"]
// //           if (brand && brand.Name) {
// //             fareName = brand.Name
// //           }

// //           const selectedFare = selectedFaresPerSegment[index]
// //           if (selectedFare && selectedFare.title.toUpperCase() === fareName.toUpperCase()) {
// //             const fareDetails = {
// //               pricing,
// //               selectedFare,
// //               fareName,
// //               selectedPricing
// //             }

// //             if (isMultiCity) {
// //               const groupKey = `group${selectedFare.segmentIndex}`
// //               if (segmentDetails?.[groupKey] || segmentDetails) {
// //                 fareDetails.flight = segmentDetails[groupKey] || segmentDetails
// //                 fareDetails.airItinerary = pricingSolu?.airItinerary
// //               }
// //             } else {
// //               if (selectedFare.segmentIndex === 0) {
// //                 fareDetails.flight = segmentDetails?.outbound || segmentDetails
// //                 fareDetails.airItinerary = pricingSolu?.airItinerary
// //               } else if (selectedFare.segmentIndex === 1) {
// //                 fareDetails.flight = segmentDetails?.inbound || segmentDetails
// //                 fareDetails.airItinerary = pricingSolu?.airItinerary
// //               }
// //             }

// //             matchingPricings.push(fareDetails)
// //           }
// //         })
// //       })
// //     }

// //     onSelectFare({
// //       selectedPricingSolutions: matchingPricings,
// //       totalAmount
// //     })
// //     onClose()
// //   }

// //   const toggleFareDetails = (fareId) => {
// //     setExpandedFareId(expandedFareId === fareId ? null : fareId)
// //   }

// //   const formatCurrency = (amount) => {
// //     return new Intl.NumberFormat("en-IN", {
// //       style: "currency",
// //       currency: "INR",
// //       maximumFractionDigits: 0
// //     }).format(amount)
// //   }
  
// //   const convertToIST24Hour = (dateStr) => {
// //     if (!dateStr || dateStr === "N/A") return "N/A";
// //     const date = new Date(dateStr);
// //     if (isNaN(date.getTime())) return "Invalid Date";
// //     return date.toLocaleString("en-IN", {
// //       timeZone: "Asia/Kolkata",
// //       hour12: false,
// //       year: "numeric",
// //       month: "2-digit",
// //       day: "2-digit",
// //       hour: "2-digit",
// //       minute: "2-digit",
// //     }).replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2");
// //   };

// //   if (!isOpen) return null

// //   const hasMultipleSegments = fares.length > 1

// //   return (
// //     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4 backdrop-blur-sm">
// //       <div className="relative w-full max-w-7xl max-h-[90vh] overflow-auto bg-white rounded-xl shadow-2xl">
// //         <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-gradient-to-r from-orange-50 to-white p-4">
// //           <h2 className="text-xl font-semibold text-gray-800 flex items-center">
// //             <Plane className="w-5 h-5 mr-2 text-orange-500" /> Select Your Fare
// //           </h2>
// //           <button 
// //             onClick={onClose} 
// //             className="rounded-full p-1.5 text-gray-500 hover:bg-orange-100 hover:text-orange-500 transition-colors"
// //           >
// //             <X className="h-5 w-5" />
// //           </button>
// //         </div>
// //         {hasMultipleSegments && (
// //           <div className="flex border-b overflow-x-auto scrollbar-hide bg-white">
// //             {flightSegments.map((segment, index) => (
// //               <button
// //                 key={index}
// //                 className={`flex-1 py-3 px-4 text-center font-medium transition-colors flex items-center justify-center gap-2 text-sm sm:text-base ${
// //                   activeTab === index 
// //                     ? "border-b-2 border-orange-500 text-orange-500 bg-orange-50" 
// //                     : "text-gray-600 hover:bg-orange-50"
// //                 }`}
// //                 onClick={() => setActiveTab(index)}
// //               >
// //                 <Plane className={`h-4 w-4 ${activeTab === index ? "text-orange-500" : "text-gray-500"}`} />
// //                 <span>{segment.origin} → {segment.destination}</span>
// //               </button>
// //             ))}
// //           </div>
// //         )}

// //         <div className="p-4 sm:p-6 bg-gradient-to-b from-white to-orange-50">
// //           {fares.map((segmentFares, index) => (
// //             <div key={index} className={`${hasMultipleSegments && activeTab !== index ? "hidden" : "block"}`}>
// //               <div className="bg-white flex space-x-2 p-2 rounded-lg shadow-sm border border-orange-200 mb-4">
// //                 <h3 className="text-lg font-medium text-gray-900 flex items-center">
// //                   <Plane className="h-5 w-5 text-orange-500 mr-2" />
// //                   {hasMultipleSegments 
// //                     ? `Fare Options for ${flightSegments[index]?.origin || ""} → ${flightSegments[index]?.destination || ""}`
// //                     : "Available Fare Options"}
// //                 </h3>
// //                 <p className="text-sm font-medium text-gray-900 flex items-center">
// //                   {hasMultipleSegments 
// //                     ? `Flight No: ${flightSegments[index]?.flightNumber || "N/A"} 
// //                        Departure: ${convertToIST24Hour(flightSegments[index]?.departureTime)|| "N/A"} 
// //                        Arrival: ${convertToIST24Hour(flightSegments[index]?.arrivalTime) || "N/A"}`
// //                     : "Available Fare Options"}
// //                 </p>
// //               </div>

// //               <div className={`grid grid-cols-1 gap-4 ${
// //                 segmentFares.length === 2 
// //                   ? "sm:grid-cols-2" 
// //                   : segmentFares.length >= 3 
// //                   ? "lg:grid-cols-3 md:grid-cols-2" 
// //                   : ""
// //               }`}>
// //                 {segmentFares.map((fare) => (
// //                   <FareCard
// //                     key={fare.id}
// //                     fare={fare}
// //                     origin={flightSegments[index]?.origin}
// //                     destination={flightSegments[index]?.destination}
// //                     isSelected={selectedFares[fare.segmentIndex] === fare.id}
// //                     onSelect={() => handleSelectFare(fare.segmentIndex, fare.id)}
// //                     isExpanded={expandedFareId === fare.id}
// //                     onToggleDetails={() => toggleFareDetails(fare.id)}
// //                     formatCurrency={formatCurrency}
// //                     stripCurrency={stripCurrency}
// //                     isInternational={isInternational}
// //                     tripType={tripType}
// //                   />
// //                 ))}
// //               </div>
// //             </div>
// //           ))}
// //         </div>

// //         <div className="sticky bottom-0 border-t bg-white p-4 shadow-lg">
// //           <div className="flex flex-col items-end justify-between gap-4 sm:flex-row sm:items-center">
// //             <div>
// //               <p className="text-sm text-gray-600">Total Fare</p>
// //               <p className="text-2xl font-bold text-orange-500">
// //                 {formatCurrency(
// //                   Object.values(selectedFares).reduce((total, fareId) => {
// //                     const fare = fares.flat().find((f) => f.id === fareId)
// //                     return fare ? total + fare.amount : total
// //                   }, 0)
// //                 )}
// //               </p>
// //             </div>
// //             <div className="flex items-center gap-3">
// //               <button
// //                 onClick={onClose}
// //                 className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
// //               >
// //                 Cancel
// //               </button>
// //               <button
// //                 onClick={handleConfirmSelection}
// //                 className="rounded-lg bg-orange-500 px-6 py-2 font-medium text-white shadow-sm hover:bg-orange-700 transition-colors"
// //               >
// //                 Confirm Selection
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   )
// // }

// function FareSidebar({ isOpen, onClose, segmentDetails, pricingSolution, onSelectFare, reservationFlight, isMultiCity, isInternational, tripType }) {
//   const [activeTab, setActiveTab] = useState(0);
//   const [selectedFares, setSelectedFares] = useState({});
//   const [expandedFareId, setExpandedFareId] = useState(null);
//   const [fares, setFares] = useState([]);
//   const [flightSegments, setFlightSegments] = useState([]);
//   const scrollRef = useRef(null);
//   const [canScrollLeft, setCanScrollLeft] = useState(false);
//   const [canScrollRight, setCanScrollRight] = useState(true);

//   useEffect(() => {
//     if (pricingSolution && Array.isArray(pricingSolution) && pricingSolution.length > 0) {
//       processFlightData();
//     }
//   }, [pricingSolution]);

//   useEffect(() => {
//     const checkScroll = () => {
//       if (scrollRef.current) {
//         const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
//         setCanScrollLeft(scrollLeft > 0);
//         setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
//       }
//     };

//     const scrollContainer = scrollRef.current;
//     if (scrollContainer) {
//       scrollContainer.addEventListener('scroll', checkScroll);
//       checkScroll();
//       return () => scrollContainer.removeEventListener('scroll', checkScroll);
//     }
//   }, [fares]);

//   const scrollLeft = () => {
//     if (scrollRef.current) {
//       const cardWidth = 320; // Card width (300px) + margin (2 * 10px)
//       scrollRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
//     }
//   };

//   const scrollRight = () => {
//     if (scrollRef.current) {
//       const cardWidth = 320; // Card width (300px) + margin (2 * 10px)
//       scrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
//     }
//   };

//   const processFlightData = () => {
//     const allFares = [];
//     const segments = [];

//     pricingSolution.forEach((solutions, solutionIndex) => {
//       let solution = null;
//       const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'));
//       if (groupKeys.length > 0) {
//         groupKeys.forEach((groupKey) => {
//           solution = solutions[groupKey];
//         });
//       } else {
//         solution = solutions;
//       }

//       if (!solution || !solution.pricing) return;

//       if (solution.airItinerary && solution.airItinerary["air:AirSegment"]) {
//         const airSegments = Array.isArray(solution.airItinerary["air:AirSegment"]) 
//           ? solution.airItinerary["air:AirSegment"] 
//           : [solution.airItinerary["air:AirSegment"]];
        
//         let uniqueKey = null;
//         if (isMultiCity) {
//           if (airSegments && airSegments.length > 0) {
//             const groupIndex = airSegments[0].Group;
//             const groupKey = `group${groupIndex}`;
//             uniqueKey = segmentDetails[groupKey]?.flightDetails?.uniqueKey;
//           }
//         } else {
//           if (airSegments[0].Group === '0') {
//             uniqueKey = segmentDetails?.outbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
//           } else if (airSegments[0].Group === '1') {
//             uniqueKey = segmentDetails?.inbound?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
//           } else {
//             const groupKey = `group${airSegments[0].Group}`;
//             uniqueKey = segmentDetails?.[groupKey]?.flightDetails?.uniqueKey || segmentDetails?.flightDetails?.uniqueKey;
//           }
//         }

//         if (airSegments.length > 0) {
//           const firstSegment = airSegments[0];
//           const lastSegment = airSegments[airSegments.length - 1];

//           if (isInternational && tripType === "round-trip") {  
//             let segment = [];
//             airSegments.map((seg) => {
//               if (seg.Group === '0') {
//                 segment.push(seg);
//               }
//             });
//             segments.push({
//               origin: segment[0].Origin || "IND",
//               destination: segment[segment.length - 1].Destination || "IND",
//               stops: airSegments.length - 1,
//               flightNumber: firstSegment.FlightNumber || "N/A",
//               departureTime: firstSegment.DepartureTime || "N/A",
//               arrivalTime: lastSegment.ArrivalTime || "N/A",
//               index: solutionIndex,
//               uniqueKey
//             });
//           } else {
//             segments.push({
//               origin: firstSegment.Origin || "IND",
//               destination: lastSegment.Destination || "IND",
//               stops: airSegments.length - 1,
//               flightNumber: firstSegment.FlightNumber || "N/A",
//               departureTime: firstSegment.DepartureTime || "N/A",
//               arrivalTime: lastSegment.ArrivalTime || "N/A",
//               index: solutionIndex,
//               uniqueKey
//             });
//           }        
//         }
//       }

//       const fareTypes = {};
//       solution.pricing.forEach((pricing) => {
//         const pricingInfoArray = Array.isArray(pricing["air:AirPricingInfo"]) 
//           ? pricing["air:AirPricingInfo"] 
//           : [pricing["air:AirPricingInfo"]];

//         pricingInfoArray.forEach((pricingInfo) => {
//           const fareInfos = Array.isArray(pricingInfo["air:FareInfo"]) 
//             ? pricingInfo["air:FareInfo"]         
//             : [pricingInfo["air:FareInfo"]];
//           const origin = fareInfos[0]?.Origin || "IND";
//           const destination = fareInfos[fareInfos.length - 1]?.Destination || "IND";

//           let fareBrand = null;
//           let fareName = "URBANEFLEXI";
//           if (fareInfos[0]?.["air:Brand"]) {
//             fareBrand = fareInfos[0]["air:Brand"];
//           } else if (fareInfos[0] && Array.isArray(fareInfos[0]["air:Brand"])) {
//             fareBrand = fareInfos[0]["air:Brand"][0];
//           } else {
//             for (const fareInfo of fareInfos) {
//               if (fareInfo?.["air:Brand"]) {
//                 fareBrand = fareInfo["air:Brand"];
//                 break;
//               }
//             }
//           }

//           if (fareBrand && fareBrand.Name) {
//             fareName = fareBrand.Name;
//           }

//           const fareKey = `${fareName}-${solutionIndex}`;
//           if (!fareTypes[fareKey]) {
//             const totalPrice = Number.parseFloat(pricing.TotalPrice.replace(/[^\d.]/g, "")) || 0;
//             fareTypes[fareKey] = {
//               id: fareKey,
//               origin,
//               destination,
//               segmentIndex: solutionIndex,
//               title: fareName,
//               amount: totalPrice,
//               description: fareBrand?.Description || "Standard fare",
//               baggageAllowance: pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {},
//               carryOnAllowances: pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [],
//               cancelPenalty: pricingInfo["air:CancelPenalty"] || {},
//               changePenalty: pricingInfo["air:ChangePenalty"] || {},
//               bookingInfo: pricingInfo['air:BookingInfo'] || {},
//               fareInfo: fareInfos[0],
//               fareFamily: fareName,
//               fareCode: fareInfos[0]?.FareBasis || "",
//               passengers: {},
//               pricing
//             };
//           }

//           const passengerType = pricingInfo["air:PassengerType"]?.Code || "ADT";
//           const passengerAge = pricingInfo["air:PassengerType"]?.Age || "";
//           let passengerTypeDisplay = "Adult";
//           if (passengerType === "CNN") passengerTypeDisplay = "Child";
//           if (passengerType === "INF") passengerTypeDisplay = "Infant";

//           const baggageAllowances = pricingInfo["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"] || {};
//           const baggageAllowanceText = baggageAllowances.Pieces 
//             ? `${baggageAllowances.Pieces} piece(s)` 
//             : baggageAllowances.Weight 
//             ? `${baggageAllowances.Weight}${baggageAllowances.WeightUnit || "kg"}` 
//             : "Standard baggage";

//           const carryOnAllowances = pricingInfo["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"] || [];
//           const carryOnText = carryOnAllowances.length > 0 
//             ? `${carryOnAllowances[0].Pieces || 0} piece(s)` 
//             : "Standard carry-on";

//           const cancelFee = pricingInfo["air:CancelPenalty"]?.["air:Amount"] 
//             ? pricingInfo["air:CancelPenalty"]["air:Amount"]
//             : "Non-refundable";
//           const changeFeeText = pricingInfo["air:ChangePenalty"]?.["air:Amount"] 
//             ? pricingInfo["air:ChangePenalty"]["air:Amount"]
//             : "Changes not allowed";

//           const totalPrice = Number.parseFloat(pricingInfo.TotalPrice.replace(/[^\d.]/g, "")) || 0;
//           const basePrice = Number.parseFloat(pricingInfo.BasePrice?.replace(/[^\d.]/g, "")) || 0;
//           const taxesPrice = Number.parseFloat(pricingInfo.Taxes?.replace(/[^\d.]/g, "")) || 0;

//           if (fareTypes[fareKey]) {
//             fareTypes[fareKey].passengers[passengerType] = {
//               id: `${fareName}-${passengerType}-${solutionIndex}`,
//               passengerType: passengerTypeDisplay,
//               passengerAge,
//               totalPrice,
//               basePrice,
//               taxes: taxesPrice,
//               baggageAllowance: baggageAllowanceText,
//               carryOnAllowance: carryOnText,
//               cancelFee,
//               changeFeeText,
//               origin,
//               destination,
//               carrier: fareBrand?.Carrier || "",
//               fareBasis: fareInfos[0]?.FareBasis || "",
//               refundable: pricingInfo.Refundable === "true",
//               departureDate: fareInfos[0]?.DepartureDate || "",
//               taxInfo: pricingInfo["air:TaxInfo"] || [],
//               pricing
//             };
//           }
//         });
//       });

//       allFares.push(Object.values(fareTypes));
//     });

//     if (segments.length === 0 && allFares.length > 0) {
//       allFares.forEach((segmentFares, index) => {
//         let uniqueKey = null;
//         if (segmentFares[0].Group === '0') {
//           uniqueKey = segmentDetails.outbound?.flightDetails?.uniqueKey;
//         } else if (segmentFares[0].Group === '1') {
//           uniqueKey = segmentDetails.inbound?.flightDetails?.uniqueKey;
//         }

//         if (segmentFares.length > 0) {
//           segments.push({
//             origin: segmentFares[0].origin || "Unknown",
//             destination: segmentFares[0].destination || "Unknown",
//             index,
//             uniqueKey
//           });
//         }
//       });
//     }

//     setFlightSegments(segments);
//     setFares(allFares);

//     const initialSelectedFares = {};
//     allFares.forEach((segmentFares, index) => {
//       if (segmentFares.length > 0) {
//         initialSelectedFares[index] = segmentFares[0].id;
//       }
//     });

//     setSelectedFares(initialSelectedFares);
//   };

//   const handleSelectFare = (segmentIndex, fareId) => {
//     setSelectedFares((prev) => ({
//       ...prev,
//       [segmentIndex]: fareId
//     }));
//   };

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0;
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
//   };

//   const handleConfirmSelection = () => {
//     let totalAmount = 0;
//     const selectedFaresPerSegment = fares.map((segmentFares, segmentIndex) => {
//       const selectedFareId = selectedFares[segmentIndex];
//       const selectedFare = segmentFares.find((fare) => fare.id === selectedFareId);
//       if (selectedFare) {
//         totalAmount += selectedFare.amount;
//       }
//       return selectedFare;
//     });

//     const matchingPricings = [];
//     if (pricingSolution) {
//       pricingSolution.forEach((solutions, index) => {
//         let pricingSolu = null;
//         const groupKeys = Object.keys(solutions).filter(key => key.startsWith('group'));
//         if (groupKeys.length > 0) {
//           groupKeys.forEach((groupKey) => {
//             pricingSolu = solutions[groupKey];
//           });
//         } else {
//           pricingSolu = solutions;
//         }

//         pricingSolu.pricing.forEach((pricing) => {
//           const pricingInfo = Array.isArray(pricing["air:AirPricingInfo"]) 
//             ? pricing["air:AirPricingInfo"][0] 
//             : pricing["air:AirPricingInfo"];
//           const fareInfo = Array.isArray(pricingInfo["air:FareInfo"]) 
//             ? pricingInfo["air:FareInfo"][0] 
//             : pricingInfo["air:FareInfo"];
//           let fareName = "URBANEFLEXI";
//           let selectedPricing = stripCurrency(pricing.TotalPrice);

//           const brand = fareInfo["air:Brand"];
//           if (brand && brand.Name) {
//             fareName = brand.Name;
//           }

//           const selectedFare = selectedFaresPerSegment[index];
//           if (selectedFare && selectedFare.title.toUpperCase() === fareName.toUpperCase()) {
//             const fareDetails = {
//               pricing,
//               selectedFare,
//               fareName,
//               selectedPricing
//             };

//             if (isMultiCity) {
//               const groupKey = `group${selectedFare.segmentIndex}`;
//               if (segmentDetails?.[groupKey] || segmentDetails) {
//                 fareDetails.flight = segmentDetails[groupKey] || segmentDetails;
//                 fareDetails.airItinerary = pricingSolu?.airItinerary;
//               }
//             } else {
//               if (selectedFare.segmentIndex === 0) {
//                 fareDetails.flight = segmentDetails?.outbound || segmentDetails;
//                 fareDetails.airItinerary = pricingSolu?.airItinerary;
//               } else if (selectedFare.segmentIndex === 1) {
//                 fareDetails.flight = segmentDetails?.inbound || segmentDetails;
//                 fareDetails.airItinerary = pricingSolu?.airItinerary;
//               }
//             }

//             matchingPricings.push(fareDetails);
//           }
//         });
//       });
//     }

//     onSelectFare({
//       selectedPricingSolutions: matchingPricings,
//       totalAmount
//     });
//     onClose();
//   };

//   const toggleFareDetails = (fareId) => {
//     setExpandedFareId(expandedFareId === fareId ? null : fareId);
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0
//     }).format(amount);
//   };
  
//   const convertToIST24Hour = (dateStr) => {
//     if (!dateStr || dateStr === "N/A") return "N/A";
//     const date = new Date(dateStr);
//     if (isNaN(date.getTime())) return "Invalid Date";
//     return date.toLocaleString("en-IN", {
//       timeZone: "Asia/Kolkata",
//       hour12: false,
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//       hour: "2-digit",
//       minute: "2-digit",
//     }).replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2");
//   };

//   if (!isOpen) return null;

//   const hasMultipleSegments = fares.length > 1;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 backdrop-blur-sm">
//       <div className="relative w-full max-w-7xl max-h-[90vh] overflow-auto bg-white rounded-2xl shadow-2xl">
//         <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-gradient-to-r from-orange-50 to-white p-4">
//           <h2 className="text-xl font-semibold text-gray-800 flex items-center">
//             <Plane className="w-5 h-5 mr-2 text-orange-500" /> Select Your Fare
//           </h2>
//           <button 
//             onClick={onClose} 
//             className="rounded-full p-1.5 text-gray-500 hover:bg-orange-100 hover:text-orange-500 transition-colors"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>
//         {hasMultipleSegments && (
//           <div className="flex border-b bg-white">
//             {flightSegments.map((segment, index) => (
//               <button
//                 key={index}
//                 className={`flex-1 py-3 px-4 text-center font-medium transition-colors flex items-center justify-center gap-2 text-sm sm:text-base ${
//                   activeTab === index 
//                     ? "border-b-2 border-orange-500 text-orange-500 bg-orange-50" 
//                     : "text-gray-600 hover:bg-orange-50"
//                 }`}
//                 onClick={() => setActiveTab(index)}
//               >
//                 <Plane className={`h-4 w-4 ${activeTab === index ? "text-orange-500" : "text-gray-500"}`} />
//                 <span>{segment.origin} → {segment.destination}</span>
//               </button>
//             ))}
//           </div>
//         )}

//         <div className="p-4 sm:p-6 bg-gradient-to-b from-white to-orange-50">
//           {fares.map((segmentFares, index) => (
//             <div key={index} className={`${hasMultipleSegments && activeTab !== index ? "hidden" : "block"}`}>
//               <div className="bg-white flex space-x-2 p-3 rounded-lg shadow-sm border border-orange-100 mb-4">
//                 <h3 className="text-lg font-medium text-gray-900 flex items-center">
//                   <Plane className="h-5 w-5 text-orange-500 mr-2" />
//                   {hasMultipleSegments 
//                     ? `Fare Options for ${flightSegments[index]?.origin || ""} → ${flightSegments[index]?.destination || ""}`
//                     : "Available Fare Options"}
//                 </h3>
//                 <p className="text-sm font-medium text-gray-700 flex items-center">
//                   {hasMultipleSegments 
//                     ? `Flight No: ${flightSegments[index]?.flightNumber || "N/A"} | 
//                        Dep: ${convertToIST24Hour(flightSegments[index]?.departureTime) || "N/A"} | 
//                        Arr: ${convertToIST24Hour(flightSegments[index]?.arrivalTime) || "N/A"}`
//                     : "Available Fare Options"}
//                 </p>
//               </div>

//               <div className="relative">
//                 {segmentFares.length > 3 && (
//                   <>
//                     <button
//                       onClick={scrollLeft}
//                       className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-orange-500 text-white rounded-full p-1 shadow-lg hover:bg-orange-600 transition-colors ${
//                         !canScrollLeft ? 'opacity-50 cursor-not-allowed' : ''
//                       }`}
//                       disabled={!canScrollLeft}
//                     >
//                       <ChevronLeft className="w-5 h-5" />
//                     </button>
//                     <button
//                       onClick={scrollRight}
//                       className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-orange-500 text-white rounded-full p-1 shadow-lg hover:bg-orange-600 transition-colors ${
//                         !canScrollRight ? 'opacity-50 cursor-not-allowed' : ''
//                       }`}
//                       disabled={!canScrollRight}
//                     >
//                       <ChevronRight className="w-5 h-5" />
//                     </button>
//                   </>
//                 )}
//                 <div
//                   ref={scrollRef}
//                   className="flex overflow-x-hidden snap-x snap-mandatory"
//                   style={{ 
//                     scrollBehavior: 'smooth', 
//                     WebkitOverflowScrolling: 'touch',
//                     scrollbarWidth: 'none', /* Firefox */
//                     msOverflowStyle: 'none' /* IE and Edge */
//                   }}
//                 >
//                   <style jsx>{`
//                     div::-webkit-scrollbar {
//                       display: none; /* Chrome, Safari, and Opera */
//                     }
//                   `}</style>
//                   {segmentFares.map((fare) => (
//                     <div
//                       key={fare.id}
//                       className="snap-start flex-shrink-0 w-[400px] h-[400px] m-2"
//                     >
//                       <FareCard
//                         fare={fare}
//                         origin={flightSegments[index]?.origin}
//                         destination={flightSegments[index]?.destination}
//                         isSelected={selectedFares[fare.segmentIndex] === fare.id}
//                         onSelect={() => handleSelectFare(fare.segmentIndex, fare.id)}
//                         isExpanded={expandedFareId === fare.id}
//                         onToggleDetails={() => toggleFareDetails(fare.id)}
//                         formatCurrency={formatCurrency}
//                         stripCurrency={stripCurrency}
//                         isInternational={isInternational}
//                         tripType={tripType}
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="sticky bottom-0 border-t bg-white p-4 shadow-lg">
//           <div className="flex flex-col items-end justify-between gap-4 sm:flex-row sm:items-center">
//             <div>
//               <p className="text-sm text-gray-600">Total Fare</p>
//               <p className="text-2xl font-bold text-orange-500">
//                 {formatCurrency(
//                   Object.values(selectedFares).reduce((total, fareId) => {
//                     const fare = fares.flat().find((f) => f.id === fareId);
//                     return fare ? total + fare.amount : total;
//                   }, 0)
//                 )}
//               </p>
//             </div>
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={onClose}
//                 className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleConfirmSelection}
//                 className="rounded-lg bg-orange-500 px-6 py-2 font-medium text-white shadow-sm hover:bg-orange-700 transition-colors"
//               >
//                 Confirm Selection
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// const FareCard = ({ fare, origin, destination, isSelected, onSelect, isExpanded, onToggleDetails, formatCurrency, stripCurrency, isInternational, tripType }) => {

//   // Calculate origin and destination
//   const from = origin || "N/A";
//   const to = destination || "N/A";

//   function convertToKgLabel(input) {
//     if (typeof input === 'string' && input.toLowerCase().endsWith('k')) {
//       const numberPart = input.slice(0, -1)
//       if (!isNaN(numberPart)) {
//         return `${numberPart}Kg`
//       }
//     }
//     return input
//   }

//   const pricingInfo = fare.pricing?.['air:AirPricingInfo']
//   console.log(pricingInfo)
//   const pricingInfos = Array.isArray(pricingInfo) ? pricingInfo : [pricingInfo];
//   const baggageAllowanceInfo = pricingInfo?.[0]?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo']
//   const carryOnAllowanceInfo = pricingInfo?.[0]?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//   const fareInfo = pricingInfos?.[0]?.['air:FareInfo']
//   const fareInfos = Array.isArray(fareInfo) ? fareInfo : [fareInfo];

//   const OptionalServices = fareInfos[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService']

//   console.log(OptionalServices)
//   const serviceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <NoChangeableTicketIcon className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <NoRefundableTicketIcon className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <NoPreReservedSeatIcon className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <NoMealServicesIcon className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <NoWifiIcon className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <NoShowFeeIcon className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <NoUpgradeIcon className="w-5 h-5 inline mr-1 text-pink-600" />
//   }

//   const offeredServiceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />,
//     'Food and Beverage': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//   }

//   return (
//     <div
//       className={`relative flex flex-col rounded-xl border-2 border-orange-200 transition-all duration-300 shadow-md w-full ${
//         isSelected
//           ? 'border-orange-400 bg-orange-50 shadow-lg'
//           : 'border-gray-200 bg-white hover:border-orange-300 hover:shadow-md'
//       }`}
//     >
//       {isSelected && (
//         <div className="absolute -right-2 -top-2 rounded-full bg-orange-500 p-1.5 text-white shadow-md">
//           <Check className="h-4 w-4" />
//         </div>
//       )}

//       <div className="p-4">
//         <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4">
//           <div>
//             <h3 className="text-lg font-bold text-gray-900 flex items-center">             
//               {fareInfos[0]?.['air:Brand']?.Name || 'URBANESAVER'}
//             </h3>

//             {tripType === 'multi-city' && isInternational ? null : (
//               tripType === 'round-trip' && isInternational ? (
//                 <h4 className="text-sm font-medium text-gray-700 mt-1">
//                   {origin} → {destination} → {origin}
//                 </h4>
//               ) : (
//                 <h4 className="text-sm font-medium text-gray-700 mt-1">
//                   {origin} → {destination}
//                 </h4>
//               )
//             )}

//             <p className="text-xs text-gray-500">{fareInfos[0]?.FareBasis || 'N/A'}</p>
//           </div>
//           <div className="text-right mt-2 sm:mt-0">
//             <p className="text-xl font-bold text-orange-500">
//               {formatCurrency(stripCurrency(fare?.pricing?.TotalPrice))}
//             </p>
//             <p className="text-xs text-gray-500">Total Price</p>

//             <span className={`ml-2 text-xs text-white p-1 ${pricingInfos[0]?.Refundable ? 'bg-green-500 rounded' : 'bg-red-500 rounded-md'}`}>
//               {pricingInfos[0]?.Refundable ? "Refundable" : "Non-Refundable"}
//             </span>
//           </div>
//         </div>
     
//         {fare.pricing && pricingInfos && (
//           <div className="mt-3 pt-3 border-t border-orange-200">
//             <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//               <User className="w-4 h-4 mr-2 text-orange-500" /> Passenger Details
//             </h4>
//             <div className="space-y-2">
//               {[...pricingInfos]
//               .sort((a, b) => {
//                 const order = { ADT: 0, CNN: 1, INF: 2 };
//                 const codeA = a?.['air:PassengerType']?.Code;
//                 const codeB = b?.['air:PassengerType']?.Code;
//                 return (order[codeA] ?? 3) - (order[codeB] ?? 3);
//               })
//               .map((info, _, arr) => {
//                 const code = info?.['air:PassengerType']?.Code || 'ADT';
//                 const totalOfSameType = arr.filter(p => p['air:PassengerType']?.Code === code).length;

//                 const typeLabel =
//                   code === 'ADT'
//                     ? totalOfSameType > 1 ? 'Adults' : 'Adult'
//                     : code === 'CNN'
//                     ? totalOfSameType > 1 ? 'Children' : 'Child'
//                     : code === 'INF'
//                     ? totalOfSameType > 1 ? 'Infants' : 'Infant'
//                     : code;

//                 const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo']
//                 const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']) ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'] : info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//                 const changePenalty = info?.['air:ChangePenalty']
//                 const cancelPenalty = info?.['air:CancelPenalty']

//                 const checkedBaggage = convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0]) || baggageAllowanceInfo?.['air:Amount'] || 'Not specified'
//                 const carryOnBaggage = convertToKgLabel(carryOnAllowanceInfo?.['air:TextInfo']?.['air:Text']) || carryOnAllowanceInfo?.['air:Amount'] || 'Not specified'

//                 //  const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
//                   // const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
//                   //           ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//                   //           : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

//                   // const checkedBaggage = baggageAllowanceInfo ? Array.isArray(baggageAllowanceInfo) ? baggageAllowanceInfo.map((b) => ({
//                   //    text: convertToKgLabel(b?.['air:TextInfo']?.['air:Text']?.[0] || b?.['air:Amount']),
//                   //   route: b?.Origin && b?.Destination ? `(${b.Origin} → ${b.Destination})` : ''
//                   //    }))
//                   //    : [{
//                   //   text: convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0] || baggageAllowanceInfo?.['air:Amount']),
//                   //    route: baggageAllowanceInfo?.Origin && baggageAllowanceInfo?.Destination ? `(${baggageAllowanceInfo.Origin} → ${baggageAllowanceInfo.Destination})` : ''
//                   //   }]
//                   // : [{ text: 'Not specified', route: '' }];

//                   // console.log(carryOnAllowanceInfo)
//                 // const carryOnBaggage = carryOnAllowanceInfo.length > 0
//                 // ? carryOnAllowanceInfo.reduce((acc, info) => {

//                 //   console.log(info)
//                 //    const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
//                 //    if (text !== 'Not specified' && text !== '1P') {
//                 //      return [{ text, route: `(${from} → ${to})` }];
//                 //    }
//                 //    return acc.length > 0 ? acc : [{ text, route: `(${from} → ${to})` }];
//                 //   }, [{ text: 'Not specified', route: `(${from} → ${to})` }])
//                 //    : [{ text: 'Not specified', route: `(${from} → ${to})` }];
//                 //    console.log(carryOnBaggage)

//                 let checkedBaggageDisplay = checkedBaggage
//                 let carryOnBaggageDisplay = carryOnBaggage
//                 let checkedIcon = <Luggage className="w-4 h-4 mr-1 text-green-700" />
//                 let carryOnIcon = <Briefcase className="w-4 h-4 mr-1 text-blue-700" />

//                 if (checkedBaggageDisplay === '0P') {
//                   checkedBaggageDisplay = '0 Kg'
//                   checkedIcon = <NoBaggageIcon className="w-4 h-4 mr-1 text-red-500" />
//                 } else if (checkedBaggageDisplay && checkedBaggageDisplay.includes('k')) {
//                   checkedBaggageDisplay = checkedBaggageDisplay.replace('k', 'Kg')
//                 }

//                 if (carryOnBaggageDisplay === '0P') {
//                   carryOnBaggageDisplay = '0 Kg'
//                   carryOnIcon = <NoBaggageIcon className="w-4 h-4 mr-1 text-red-500" />
//                 } else if (carryOnBaggageDisplay && carryOnBaggageDisplay.includes('k')) {
//                   carryOnBaggageDisplay = carryOnBaggageDisplay.replace('k', 'Kg')
//                 }                

//                 const getPenaltyText = (penalty) => {
//                   const percentage = penalty?.['air:Percentage'];
//                   const amount = penalty?.['air:Amount'];
//                   const applies = penalty?.['PenaltyApplies'] || 'Applies';

//                   if (percentage === '100.00') {
//                     return 'Non-refundable';
//                   }

//                   if (percentage === '0.00') {
//                     return 'Service Charge Only';
//                   }

//                   if (amount) {
//                     return `${formatCurrency(stripCurrency(amount))} (${applies})`;
//                   }
//                   return 'Applies';
//                 };

//                 const changePenaltyText = getPenaltyText(changePenalty);
//                 const cancelPenaltyText = getPenaltyText(cancelPenalty);

//                 return (
//                   <div key={info.Key} className="bg-gray-50 rounded-lg p-3 text-xs text-gray-700">
//                     <div className="flex justify-between items-center mb-2">
//                       {/* <p className="font-medium text-sm">
//                         {info['air:PassengerType'].Code} {info['air:PassengerType'].Age ? `(Age: ${info['air:PassengerType'].Age})` : ''}
//                       </p> */}

//                       <p className="font-medium text-sm">
//                         {typeLabel} {info['air:PassengerType'].Age ? `(Age: ${info['air:PassengerType'].Age})` : ''}
//                       </p>

//                       <p className="font-semibold text-lg text-orange-500">{formatCurrency(stripCurrency(info.TotalPrice))}</p>
//                     </div>
//                     <div className="grid grid-cols-2 gap-2">
//                       {Array.isArray(baggageAllowanceInfo) && baggageAllowanceInfo.length > 0 ? (
//                         baggageAllowanceInfo.map((baggageInfo, index) => (
//                           <div key={index}>
//                             <p className="font-semibold flex items-center">
//                               {checkedIcon} Check-In 
//                             </p>
//                             <p>
//                               {convertToKgLabel(baggageInfo?.['air:TextInfo']?.['air:Text']?.[0]) || baggageInfo?.['air:Amount'] || 'Not specified'} 
//                               {' '}
//                               <span className="bg-blue-100 text-blue-700 px-1 rounded text-[12px]"> ({baggageInfo?.Origin} → {baggageInfo?.Destination})</span>
//                             </p>
//                           </div>
//                         ))
//                       ) : (
//                         <div>                    
//                           <p className="font-semibold flex items-center">
//                             {checkedIcon} Check-In
//                           </p>
//                           <p>{checkedBaggageDisplay}</p>
//                         </div>
//                       )}
                      
//                       {Array.isArray(carryOnAllowanceInfo) && carryOnAllowanceInfo.length > 0 ? (
//                         carryOnAllowanceInfo.map((carryInfo, index) => (
//                           <div key={index}>
//                             <p className="font-semibold flex items-center">
//                               {carryOnIcon} Carry-On 
//                             </p>                        
//                             <p>
//                               {convertToKgLabel(carryInfo?.['air:TextInfo']?.['air:Text']) || carryInfo?.['air:Amount'] || 'Not specified'} 
//                               {' '}
//                              <span className="bg-orange-100 text-orange-700 px-1 rounded text-[12px]"> ({carryInfo?.Origin} → {carryInfo?.Destination})</span>
//                             </p>
//                           </div>
//                         ))
//                       ) : (
//                         <div>                     
//                           <p className="font-semibold flex items-center">
//                             {carryOnIcon} Carry-On
//                           </p>
//                           <p>{carryOnBaggageDisplay}</p>
//                         </div>
//                       )}    
// {/* 
//                        {carryOnBaggage.map((bag, idx) => (
//                           <div key={idx} className="mb-1 flex items-center">
//                           <p className="font-semibold flex items-center">
//                             {carryOnIcon} Carry-On
//                           </p>
//                            <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-700'}`}>
//                            {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Briefcase className="w-4 h-4 inline mr-1" />}
//                              {bag.text}
//                              </span>
//                           {/* {bag.route && <span className="ml-1 bg-orange-100 text-orange-700 px-1 rounded text-[12px]">{bag.route}</span>} 
//                          </div>
//                         ))} */}
                                                                             
//                       <div>
//                         <p className="font-semibold flex items-center">
//                           <XCircle className="w-4 h-4 mr-1 text-red-700" /> Change Penalty
//                         </p>
//                         <p>{changePenaltyText}</p>
//                       </div>
//                       <div>
//                         <p className="font-semibold flex items-center">
//                           <XCircle className="w-4 h-4 mr-1 text-red-700" /> Cancel Penalty
//                         </p>
//                         <p>{cancelPenaltyText}</p>
//                       </div>
//                     </div>
//                   </div>
//                 )
//               })}



//               {/* {[...pricingInfo]
//                         .sort((a, b) => {
//                           const order = { ADT: 0, CNN: 1, INF: 2 };
//                           const codeA = a?.['air:PassengerType']?.Code || '';
//                           const codeB = b?.['air:PassengerType']?.Code || '';
//                           return (order[codeA] ?? 3) - (order[codeB] ?? 3);
//                         })
//                         .map((info, index) => {
//                           const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
//                           const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
//                           const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
//                             ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
//                             : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

//                           const checkedBaggage = baggageAllowanceInfo
//                             ? Array.isArray(baggageAllowanceInfo)
//                               ? baggageAllowanceInfo.map((b) => ({
//                                   text: convertToKgLabel(b?.['air:TextInfo']?.['air:Text']?.[0] || b?.['air:Amount']),
//                                   route: b?.Origin && b?.Destination ? `(${b.Origin} → ${b.Destination})` : ''
//                                 }))
//                               : [{
//                                   text: convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0] || baggageAllowanceInfo?.['air:Amount']),
//                                   route: baggageAllowanceInfo?.Origin && baggageAllowanceInfo?.Destination ? `(${baggageAllowanceInfo.Origin} → ${baggageAllowanceInfo.Destination})` : ''
//                                 }]
//                             : [{ text: 'Not specified', route: '' }];

//                           const carryOnBaggage = carryOnAllowanceInfo.length > 0
//                             ? carryOnAllowanceInfo.reduce((acc, info) => {
//                                 const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
//                                 if (text !== 'Not specified' && text !== '1P') {
//                                   return [{ text, route: `(${from} → ${to})` }];
//                                 }
//                                 return acc.length > 0 ? acc : [{ text, route: `(${from} → ${to})` }];
//                               }, [{ text: 'Not specified', route: `(${from} → ${to})` }])
//                             : [{ text: 'Not specified', route: `(${from} → ${to})` }]; */}

//             </div>
//           </div>
//         )}

//         {OptionalServices && OptionalServices.length > 0 && (
//           <div className="mt-3 pt-3 border-t border-orange-200">
//             <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//               <Star className="w-4 h-4 mr-2 text-orange-500" /> Available Services
//             </h4>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//               {OptionalServices.map((service, index) => {
//                 if (service?.Type === "Branded Fares" || service?.Type === "Baggage" || service?.Type === "Upgrades" || service?.Type === "GroundTransportation") {
//                   return null;
//                 }

//                 const name = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || service.Tag;
//                 if(name === "No Show Fee"){
//                   return;
//                 }
//                 const status =
//                   service.Chargeable === "Included in the brand"
//                     ? "Chargeable"
//                     : service.Chargeable === "Not offered"
//                     ? "Not offered"
//                     : "Available for charge";

//                 const icon = status === "Not offered" ? serviceIcons[name] : offeredServiceIcons[name];

//                 return (
//                   <div
//                     key={index}
//                     className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
//                   >
//                     <span className="mr-2">
//                       {icon || <Star className="w-4 h-4 text-orange-500" />}
//                     </span>
//                     <div>
//                       <p className="font-semibold">{name}</p>
//                       <p
//                         className={`text-xs ${
//                           status === "Included"
//                             ? "text-green-600"
//                             : status === "Not offered"
//                             ? "text-gray-500"
//                             : "text-orange-500"
//                         }`}
//                       >
//                         {status}
//                       </p>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         )}

//         <button
//           onClick={onSelect}
//           className={`mt-4 w-full rounded-lg py-2 font-medium text-sm transition-colors duration-200 ${
//             isSelected
//               ? 'bg-orange-500 text-white hover:bg-orange-700'
//               : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
//           }`}
//         >
//           {isSelected ? 'Selected' : 'Select Fare'}
//         </button>
//       </div>
//     </div>
//   )
// }

// FareSidebar.propTypes = {
//   isOpen: PropTypes.bool.isRequired,
//   onClose: PropTypes.func.isRequired,
//   pricingSolution: PropTypes.array.isRequired,
//   onSelectFare: PropTypes.func.isRequired,
//   reservationFlight: PropTypes.array,
//   isMultiCity: PropTypes.bool
// }

// FareCard.propTypes = {
//   fare: PropTypes.object.isRequired,
//   isSelected: PropTypes.bool.isRequired,
//   onSelect: PropTypes.func.isRequired,
//   isExpanded: PropTypes.bool.isRequired,
//   onToggleDetails: PropTypes.func.isRequired,
//   formatCurrency: PropTypes.func.isRequired,
//   stripCurrency: PropTypes.func.isRequired
// }

// export default FareSidebar

