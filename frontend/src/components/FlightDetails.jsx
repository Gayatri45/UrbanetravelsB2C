import {
  Clock,
  Plane,
  Luggage,
  Info,
  CreditCard,
  AlertCircle,
  Wifi,
  MapPin,
  Calendar,
  ChevronDown,
  ChevronUp,
  Utensils,
  Monitor,
  Headphones,
  Briefcase,
  XCircle,
  Armchair,
  Star,
  X
} from "lucide-react";

const NoBaggageIcon = () => (
  <div className="relative w-4 h-4">
    <Luggage className="absolute w-4 h-4 text-red-600" />
    <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
  </div>
);

function FlightDetails({ flight, type, className = "", tripType, isInternational }) {
  if (!flight) {
    return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
  }

  let airSegments = null;
  let pricingSolution = null;

  // Handle airSegments and pricingSolution
  const segment = Array.isArray(flight.airSegments) ? flight.airSegments : [flight.airSegments];

  // if (tripType === "one-way") {
    airSegments = segment;
    pricingSolution = flight?.pricingSolutions;
  // } else if (tripType === "round-trip") {
  //   airSegments = type === "outbound" ? flight?.airSegments?.outboundFlight?.airSegments || [] : flight?.airSegments?.returnFlight?.airSegments || [];
  //   pricingSolution = flight?.pricingSolutions;
  // }

  if (!airSegments || airSegments.length === 0) {
    return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
  }

  // Get first and last segments
  const firstSegment = airSegments[0];
  const lastSegment = airSegments[airSegments.length - 1];

  // Calculate origin and destination
  const from = firstSegment?.Origin || "N/A";
  const to = lastSegment?.Destination || "N/A";

  // Format departure and arrival times
  const departureDateTime = new Date(firstSegment?.DepartureTime || "");
  const arrivalDateTime = new Date(lastSegment?.ArrivalTime || "");

  const departTime = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const arriveTime = isNaN(arrivalDateTime) ? "N/A" : arrivalDateTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  // Format date
  const departDate = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Calculate total duration
  let totalDuration = 0;
  airSegments.forEach((segment) => {
    totalDuration += Number.parseInt(segment?.FlightTime || "0");
  });

  const hours = Math.floor(totalDuration / 60);
  const minutes = totalDuration % 60;
  const duration = totalDuration > 0 ? `${hours}h ${minutes}m` : "N/A";

  // Extract pricing information
  const basePrice = pricingSolution ? Number.parseInt(pricingSolution?.ApproximateBasePrice?.replace(/\D/g, "") || "0") : 0;
  const taxes = pricingSolution ? Number.parseInt(pricingSolution?.Taxes?.replace(/\D/g, "") || "0") : 0;
  const totalPrice = pricingSolution ? Number.parseInt(pricingSolution?.TotalPrice?.replace(/\D/g, "") || "0") : 0;

  // Determine flight type
  const flightType = airSegments.length > 1 ? `${airSegments.length - 1} ${airSegments.length === 2 ? "stop" : "stops"}` : "Non-stop";

  // Normalize AirPricingInfo
  const airPricingInfos = pricingSolution?.["air:AirPricingInfo"];
  const pricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos : [airPricingInfos] || [];

  const fareInfo = pricingInfo?.[0]?.['air:FareInfo'];
  const fareInfoss = Array.isArray(fareInfo) ? fareInfo : [fareInfo];
  const brandName = fareInfoss[0]?.["air:Brand"]?.["Name"] || "";
  const OptionalServices = fareInfoss[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService'];

  // Map passenger type codes
  const passengerTypeMap = {
    ADT: "Adult",
    CNN: "Child",
    INF: "Infant",
  };

  function convertToKgLabel(input) {
    if (!input || typeof input !== 'string') return 'Not specified';
    if (input === 'BAGGAGE ALLOWANCE DATA NOT AVAILABLE') return 'Not specified';
    if (input.toLowerCase().endsWith('k')) {
      const numberPart = input.slice(0, -1);
      if (!isNaN(numberPart)) {
        return `${numberPart}Kg`;
      }
    } else if (input === '0P') {
      return '0Kg';
    } else if (input === '1P') {
      return '1 Piece';
    }
    return input;
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  };

  const stripCurrency = (priceString) => {
    if (!priceString) return 0;
    return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
  };

  const serviceIcons = {
    'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
    'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
    'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
    'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
    'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
    'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
    'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
    'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
    'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />
  };

  return (
    <div className={`bg-white border border-gray-100 rounded-xl p-6 ${className} shadow-lg hover:shadow-xl transition-all duration-300`}>
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-3 rounded-full mr-4 shadow-md">
            <Plane className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-800 flex items-center">
              <span>{from}</span>
              <span className="mx-2 text-amber-500">→</span>
              <span>{to}</span>
            </div>
            <div className="flex items-center text-gray-500 mt-1">
              <Calendar className="w-3.5 h-3.5 mr-1" />
              <span className="text-sm">{departDate}</span>
              <span className="mx-2">•</span>
              <span className="text-sm font-medium">
                {firstSegment?.Carrier || "N/A"} {firstSegment?.FlightNumber || "N/A"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {brandName && (
            <div className="bg-gradient-to-r from-sky-50 to-sky-100 text-sky-700 px-4 py-1.5 rounded-full text-sm font-medium border border-sky-200">
              {brandName}
            </div>
          )}
          <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
            {isInternational ? "International" : "Domestic"}
          </div>
          <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
            {type === "multicity" ? "Multicity" : type === "outbound" ? "Outbound" : "Return"}
          </div>
        </div>
      </div>

      {/* Flight Path Visualization */}
      <div className="flex justify-between items-center my-8 relative">
        <div className="text-center">
          <div className="text-sm font-medium text-gray-500 mb-1">{from}</div>
          <div className="text-2xl font-bold text-gray-800">{departTime}</div>
          <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
        </div>
        <div className="flex-1 px-6 relative">
          <div className="relative">
            <div className="border-t-2 border-amber-300 border-dashed"></div>
            <div className="absolute left-0 top-1/2 -mt-2 -ml-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
            <div className="absolute right-0 top-1/2 -mt-2 -mr-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-3 py-1.5 rounded-full shadow-md border border-gray-100 flex items-center">
              <Clock className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
              <span className="text-sm font-medium text-gray-700">{duration}</span>
            </div>
          </div>
          {airSegments.length > 1 && (
            <div className="text-center mt-3">
              <span className="text-sm bg-amber-50 text-amber-600 font-medium px-3 py-1 rounded-full border border-amber-100">
                {flightType}
              </span>
            </div>
          )}
        </div>
        <div className="text-center">
          <div className="text-sm font-medium text-gray-500 mb-1">{to}</div>
          <div className="text-2xl font-bold text-gray-800">{arriveTime}</div>
          <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
        </div>
      </div>

      {/* Flight Connections */}
      {airSegments.length > 1 && (
        <div className="mt-6 mb-8 bg-gray-50 p-5 rounded-xl border border-gray-100">
          <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
            <Info className="w-4 h-4 text-amber-500 mr-2" />
            Flight Connections
          </h4>
          <div className="space-y-4">
            {airSegments.map((segment, index) => {
              const segmentDepartTime = new Date(segment?.DepartureTime || "").toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }) || "N/A";

              const segmentArriveTime = new Date(segment?.ArrivalTime || "").toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }) || "N/A";

              const segmentDuration = segment?.FlightTime
                ? `${Math.floor(Number.parseInt(segment.FlightTime) / 60)}h ${Number.parseInt(segment.FlightTime) % 60}m`
                : "N/A";

              return (
                <div key={segment?.Key || index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                  <div className="flex justify-between text-sm mb-2">
                    <div className="font-semibold text-gray-800 flex items-center">
                      <Plane className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                      {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                      {segmentDuration}
                    </div>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 items-center">
                    <div className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
                      <span>{segment?.Origin || "N/A"}</span>
                      <span className="ml-1 text-gray-500">{segmentDepartTime}</span>
                    </div>
                    <div className="text-amber-500">→</div>
                    <div className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
                      <span>{segment?.Destination || "N/A"}</span>
                      <span className="ml-1 text-gray-500">{segmentArriveTime}</span>
                    </div>
                  </div>
                  {index < airSegments.length - 1 && (
                    <div className="mt-3 flex items-center">
                      {(() => {
                        const currentArrival = new Date(segment?.ArrivalTime || "");
                        const nextDeparture = new Date(airSegments[index + 1]?.DepartureTime || "");
                        const layoverMinutes = !isNaN(currentArrival) && !isNaN(nextDeparture)
                          ? Math.round((nextDeparture - currentArrival) / 60000)
                          : 0;
                        const layoverHours = Math.floor(layoverMinutes / 60);
                        const remainingMinutes = layoverMinutes % 60;

                        return (
                          <div className="w-full bg-amber-50 text-amber-700 px-3 py-2 rounded-lg border border-amber-100 text-sm flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                            <span className="font-medium">
                              Layover: {layoverHours}h {remainingMinutes}m in {segment?.Destination || "N/A"}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pricing and Aircraft Info */}
      <div className="mt-6 pt-5 border-t border-gray-100">
        <div className="flex flex-col md:flex-row md:justify-between">
          <div className="mb-4 md:mb-0 bg-gray-50 px-3 rounded-lg border border-gray-100 flex items-center">
            <div className="bg-white p-2 rounded-full mr-3 shadow-sm">
              <Plane className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <div className="text-xs text-gray-500 uppercase">Aircraft</div>
              <div className="text-sm font-medium text-gray-800">{firstSegment?.Equipment || "N/A"}</div>
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="flex justify-between text-sm mb-1">
              <div className="text-gray-500 mr-6">Base Fare:</div>
              <div className="font-medium">₹{basePrice.toLocaleString()}</div>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <div className="text-gray-500 mr-6">Taxes & Fees:</div>
              <div className="font-medium">₹{taxes.toLocaleString()}</div>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-gray-200">
              <div className="mr-6">Total:</div>
              <div className="text-amber-600">₹{totalPrice.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Fare Details Accordion */}
      <div className="mt-6">
        <details className="group">
          <summary className="flex justify-between items-center cursor-pointer list-none pt-4 border-t border-gray-100">
            <div className="flex items-center text-sm font-semibold text-gray-700">
              <Info className="w-4 h-4 mr-2 text-amber-500" />
              Fare Details & Policies
            </div>
            <div className="text-amber-500 group-open:hidden">
              <ChevronDown className="w-5 h-5" />
            </div>
            <div className="text-amber-500 hidden group-open:block">
              <ChevronUp className="w-5 h-5" />
            </div>
          </summary>

          <div className="mt-5 bg-gray-50 rounded-xl p-5 text-sm">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <h4 className="font-semibold flex items-center mb-3 text-gray-700">
                  <Luggage className="w-4 h-4 mr-2 text-amber-500" />
                  Baggage Information
                </h4>
                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                  <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-200 text-sm text-left">
                      <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                        <tr>
                          <th className="px-4 py-2 border">Passenger Type</th>
                          <th className="px-4 py-2 border">Check-In Baggage</th>
                          <th className="px-4 py-2 border">Carry-On Baggage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pricingInfo.map((info, index) => {

                          // console.log(info)

                          const passengers = Array.isArray(info?.['air:PassengerType']) ? info?.['air:PassengerType'] : [info?.['air:PassengerType']]
                          const passengerType = passengers[0]?.Code || 'N/A';
                          const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo'];
                          const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'])
                            ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
                            : [info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']].filter(Boolean);

                          const checkedBaggage = baggageAllowanceInfo
                            ? Array.isArray(baggageAllowanceInfo)
                              ? baggageAllowanceInfo.map((b) => ({
                                  text: convertToKgLabel(b?.['air:TextInfo']?.['air:Text']?.[0] || b?.['air:Amount']),
                                  route: b?.Origin && b?.Destination ? `(${b.Origin} → ${b.Destination})` : ''
                                }))
                              : [{
                                  text: convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0] || baggageAllowanceInfo?.['air:Amount']),
                                  route: baggageAllowanceInfo?.Origin && baggageAllowanceInfo?.Destination ? `(${baggageAllowanceInfo.Origin} → ${baggageAllowanceInfo.Destination})` : ''
                                }]
                            : [{ text: 'Not specified', route: '' }];

                          const carryOnBaggage = carryOnAllowanceInfo.length > 0
                            ? carryOnAllowanceInfo.reduce((acc, info) => {
                                const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
                                if (text !== 'Not specified' && text !== '1P') {
                                  return [{ text, route: `(${from} → ${to})` }];
                                }
                                return acc.length > 0 ? acc : [{ text, route: `(${from} → ${to})` }];
                              }, [{ text: 'Not specified', route: `(${from} → ${to})` }])
                            : [{ text: 'Not specified', route: `(${from} → ${to})` }];
                          return (
                            <tr key={index} className="bg-white">
                              <td className="px-4 py-2 border font-medium ">
                          <span className="flex">{passengerTypeMap[passengerType] || passengerType}  <X className="h-4 w-4 pt-1"/> {passengers.length}</span>

                              </td>
                              <td className="px-4 py-2 border">
                                {checkedBaggage.map((bag, idx) => (
                                  <div key={idx} className="mb-1 flex items-center">
                                    <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-green-700'}`}>
                                      {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Luggage className="w-4 h-4 inline mr-1" />}
                                      {bag.text}
                                    </span>
                                    {/* {bag.route && <span className="ml-1 bg-blue-100 text-blue-700 px-1 rounded text-[12px]">{bag.route}</span>} */}
                                  </div>
                                ))}
                              </td>
                              <td className="px-4 py-2 border">
                                {carryOnBaggage.map((bag, idx) => (
                                  <div key={idx} className="mb-1 flex items-center">
                                    <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-700'}`}>
                                      {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Briefcase className="w-4 h-4 inline mr-1" />}
                                      {bag.text}
                                    </span>
                                    {/* {bag.route && <span className="ml-1 bg-orange-100 text-orange-700 px-1 rounded text-[12px]">{bag.route}</span>} */}
                                  </div>
                                ))}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold flex items-center mb-3 text-gray-700">
                  <CreditCard className="w-4 h-4 mr-2 text-amber-500" />
                  Fare & Cancellation, Change Details
                </h4>
                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 space-y-6">
                  {pricingInfo.map((info, idx) => {
                    const fareInfo = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'][0] : info['air:FareInfo'];
                    // const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
                     const passengers = Array.isArray(info?.['air:PassengerType']) ? info?.['air:PassengerType'] :[info?.['air:PassengerType']]
                    const passengerType = passengers[0]?.Code || 'N/A';

                    const fareBasis = fareInfo?.FareBasis || 'N/A';
                    const basePrice = info?.BasePrice || info?.ApproximateBasePrice || 'N/A';
                    const taxes = info?.Taxes || info?.ApproximateTaxes || 'N/A';
                    const totalPrice = info?.TotalPrice || info?.ApproximateTotalPrice || 'N/A';
                    const changePenalty = info?.['air:ChangePenalty'];
                    const cancelPenalty = info?.['air:CancelPenalty'];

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

                    return (
                      <div key={idx} className="overflow-x-auto">
                        <table className="min-w-full border border-gray-200 text-sm text-left">
                          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                            <tr>
                              <th className="px-4 py-2 border">Passenger Type</th>
                              <th className="px-4 py-2 border">Base Fare</th>
                              <th className="px-4 py-2 border">Taxes</th>
                              <th className="px-4 py-2 border">Total Price</th>
                              <th className="px-4 py-2 border">Cancellation Price</th>
                              <th className="px-4 py-2 border">Change Price</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="bg-white">
                              <td className="px-4 py-2 border font-medium ">
                                <span className="flex">{passengerTypeMap[passengerType] || passengerType}  <X className="h-4 w-4 pt-1"/> {passengers.length}</span>
                              </td>
                              <td className="px-4 py-2 border">{basePrice}</td>
                              <td className="px-4 py-2 border">{taxes}</td>
                              <td className="px-4 py-2 border">{totalPrice}</td>
                              <td className="px-4 py-2 border">{changePenaltyText}</td>
                              <td className="px-4 py-2 border">{cancelPenaltyText}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    );
                  })}
                </div>
              </div>
            {OptionalServices && OptionalServices.length > 0 && (
              <div>
                <h4 className="font-semibold flex items-center mb-3 text-gray-700">
                  <Utensils className="w-4 h-4 mr-2 text-amber-500" />
                  Onboard Services
                </h4>
                <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                  {OptionalServices && OptionalServices.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-orange-200">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
                        <Star className="w-4 h-4 mr-2 text-orange-500" /> Included Services
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {OptionalServices.map((service, index) => {

                          // if (service?.Type === "Branded Fares" || service?.Type === "Baggage" || service?.Type === "Upgrades" || service?.Type === "GroundTransportation" || service?.Type === "RuleOverride" || service?.Type === "InFlightEntertainment") {
                          //   return null;
                          // }

                          if(service.Chargeable === "Not offered"){
                            return null;
                          }

                          if (service?.Type !== "Branded Fares") {
                            const name = service['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || service.Tag;
                            const status = service.Chargeable === 'Included in the brand'
                              ? 'Included'
                              : service.Chargeable === 'Not offered'
                              ? 'Not offered'
                              : 'Available for charge';
                            return (
                              <div
                                key={index}
                                className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
                              >
                                <span className="mr-2">{serviceIcons[name] || <Star className="w-4 h-4 text-orange-500" />}</span>
                                <div>
                                  <p className="font-semibold">{name}</p>
                                  <p className={`text-xs ${status === 'Included' ? 'text-green-600' : status === 'Not offered' ? 'text-gray-500' : 'text-orange-500'}`}>
                                    {status}
                                  </p>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
               )}
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}

export default FlightDetails;




// import {
//   Clock,
//   Plane,
//   Luggage,
//   Info,
//   CreditCard,
//   AlertCircle,
//   Wifi,
//   MapPin,
//   Calendar,
//   ChevronDown,
//   ChevronUp,
//   Utensils,
//   Monitor,
//   Headphones,
//   Briefcase,
//   XCircle,
//   Armchair,
//   Star
// } from "lucide-react";

// const NoBaggageIcon = () => (
//   <div className="relative w-4 h-4">
//     <Luggage className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// function FlightDetails({ flight, type, className = "", tripType, isInternational }) {
//   if (!flight) {
//     return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
//   }

//   let airSegments = null;
//   let pricingSolution = null;

//   // Handle airSegments and pricingSolution
//   const segment = Array.isArray(flight.airSegments) ? flight.airSegments : [flight.airSegments];

//   // if (tripType === "one-way") {
//     airSegments = segment;
//     pricingSolution = flight?.pricingSolutions;
//   // } else if (tripType === "round-trip") {
//   //   airSegments = type === "outbound" ? flight?.airSegments?.outboundFlight?.airSegments || [] : flight?.airSegments?.returnFlight?.airSegments || [];
//   //   pricingSolution = flight?.pricingSolutions;
//   // }

//   if (!airSegments || airSegments.length === 0) {
//     return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
//   }

//   // Get first and last segments
//   const firstSegment = airSegments[0];
//   const lastSegment = airSegments[airSegments.length - 1];

//   // Calculate origin and destination
//   const from = firstSegment?.Origin || "N/A";
//   const to = lastSegment?.Destination || "N/A";

//   // Format departure and arrival times
//   const departureDateTime = new Date(firstSegment?.DepartureTime || "");
//   const arrivalDateTime = new Date(lastSegment?.ArrivalTime || "");

//   const departTime = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });

//   const arriveTime = isNaN(arrivalDateTime) ? "N/A" : arrivalDateTime.toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });

//   // Format date
//   const departDate = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleDateString("en-US", {
//     weekday: "short",
//     month: "short",
//     day: "numeric",
//     year: "numeric",
//   });

//   // Calculate total duration
//   let totalDuration = 0;
//   airSegments.forEach((segment) => {
//     totalDuration += Number.parseInt(segment?.FlightTime || "0");
//   });

//   const hours = Math.floor(totalDuration / 60);
//   const minutes = totalDuration % 60;
//   const duration = totalDuration > 0 ? `${hours}h ${minutes}m` : "N/A";

//   // Extract pricing information
//   const basePrice = pricingSolution ? Number.parseInt(pricingSolution?.ApproximateBasePrice?.replace(/\D/g, "") || "0") : 0;
//   const taxes = pricingSolution ? Number.parseInt(pricingSolution?.Taxes?.replace(/\D/g, "") || "0") : 0;
//   const totalPrice = pricingSolution ? Number.parseInt(pricingSolution?.TotalPrice?.replace(/\D/g, "") || "0") : 0;

//   // Determine flight type
//   const flightType = airSegments.length > 1 ? `${airSegments.length - 1} ${airSegments.length === 2 ? "stop" : "stops"}` : "Non-stop";

//   // Normalize AirPricingInfo
//   const airPricingInfos = pricingSolution?.["air:AirPricingInfo"];
//   const pricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos : [airPricingInfos] || [];

//   const firstAirPricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos[0] : airPricingInfos || {};

//   const fareInfo = pricingInfo?.[0]?.['air:FareInfo'];
//   const fareInfoss = Array.isArray(fareInfo) ? fareInfo : [fareInfo];
//   const OptionalServices = fareInfoss[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService'];

//   // Map passenger type codes
//   const passengerTypeMap = {
//     ADT: "Adult",
//     CNN: "Child",
//     INF: "Infant",
//   };

//   function convertToKgLabel(input) {
//     if (!input || typeof input !== 'string') return 'Not specified';
//     if (input === 'BAGGAGE ALLOWANCE DATA NOT AVAILABLE') return 'Not specified';
//     if (input.toLowerCase().endsWith('k')) {
//       const numberPart = input.slice(0, -1);
//       if (!isNaN(numberPart)) {
//         return `${numberPart}Kg`;
//       }
//     } else if (input === '0P') {
//       return '0Kg';
//     } else if (input === '1P') {
//       return '1 Piece';
//     }
//     return input;
//   }

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0
//     }).format(amount);
//   };

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0;
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
//   };

//   const serviceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />
//   };

//   return (
//     <div className={`bg-white border border-gray-100 rounded-xl p-6 ${className} shadow-lg hover:shadow-xl transition-all duration-300`}>
//       {/* Header Section */}
//       <div className="flex justify-between items-center mb-6">
//         <div className="flex items-center">
//           <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-3 rounded-full mr-4 shadow-md">
//             <Plane className="w-5 h-5 text-white" />
//           </div>
//           <div>
//             <div className="text-lg font-semibold text-gray-800 flex items-center">
//               <span>{from}</span>
//               <span className="mx-2 text-amber-500">→</span>
//               <span>{to}</span>
//             </div>
//             <div className="flex items-center text-gray-500 mt-1">
//               <Calendar className="w-3.5 h-3.5 mr-1" />
//               <span className="text-sm">{departDate}</span>
//               <span className="mx-2">•</span>
//               <span className="text-sm font-medium">
//                 {firstSegment?.Carrier || "N/A"} {firstSegment?.FlightNumber || "N/A"}
//               </span>
//             </div>
//           </div>
//         </div>
//         <div className="flex items-center space-x-3">
//           {firstAirPricingInfo?.['air:FareInfo']?.[0]?.['air:Brand']?.Name && (
//             <div className="bg-gradient-to-r from-sky-50 to-sky-100 text-sky-700 px-4 py-1.5 rounded-full text-sm font-medium border border-sky-200">
//               {firstAirPricingInfo['air:FareInfo'][0]['air:Brand'].Name}
//             </div>
//           )}
//           <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
//             {isInternational ? "International" : "Domestic"}
//           </div>
//           <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
//             {type === "multicity" ? "Multicity" : type === "outbound" ? "Outbound" : "Return"}
//           </div>
//         </div>
//       </div>

//       {/* Flight Path Visualization */}
//       <div className="flex justify-between items-center my-8 relative">
//         <div className="text-center">
//           <div className="text-sm font-medium text-gray-500 mb-1">{from}</div>
//           <div className="text-2xl font-bold text-gray-800">{departTime}</div>
//           <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
//         </div>
//         <div className="flex-1 px-6 relative">
//           <div className="relative">
//             <div className="border-t-2 border-amber-300 border-dashed"></div>
//             <div className="absolute left-0 top-1/2 -mt-2 -ml-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//             <div className="absolute right-0 top-1/2 -mt-2 -mr-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-3 py-1.5 rounded-full shadow-md border border-gray-100 flex items-center">
//               <Clock className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
//               <span className="text-sm font-medium text-gray-700">{duration}</span>
//             </div>
//           </div>
//           {airSegments.length > 1 && (
//             <div className="text-center mt-3">
//               <span className="text-sm bg-amber-50 text-amber-600 font-medium px-3 py-1 rounded-full border border-amber-100">
//                 {flightType}
//               </span>
//             </div>
//           )}
//         </div>
//         <div className="text-center">
//           <div className="text-sm font-medium text-gray-500 mb-1">{to}</div>
//           <div className="text-2xl font-bold text-gray-800">{arriveTime}</div>
//           <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
//         </div>
//       </div>

//       {/* Flight Connections */}
//       {airSegments.length > 1 && (
//         <div className="mt-6 mb-8 bg-gray-50 p-5 rounded-xl border border-gray-100">
//           <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
//             <Info className="w-4 h-4 text-amber-500 mr-2" />
//             Flight Connections
//           </h4>
//           <div className="space-y-4">
//             {airSegments.map((segment, index) => {
//               const segmentDepartTime = new Date(segment?.DepartureTime || "").toLocaleTimeString("en-US", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//                 hour12: true,
//               }) || "N/A";

//               const segmentArriveTime = new Date(segment?.ArrivalTime || "").toLocaleTimeString("en-US", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//                 hour12: true,
//               }) || "N/A";

//               const segmentDuration = segment?.FlightTime
//                 ? `${Math.floor(Number.parseInt(segment.FlightTime) / 60)}h ${Number.parseInt(segment.FlightTime) % 60}m`
//                 : "N/A";

//               return (
//                 <div key={segment?.Key || index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
//                   <div className="flex justify-between text-sm mb-2">
//                     <div className="font-semibold text-gray-800 flex items-center">
//                       <Plane className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                       {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                     </div>
//                     <div className="flex items-center text-gray-600">
//                       <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                       {segmentDuration}
//                     </div>
//                   </div>
//                   <div className="flex justify-between text-sm text-gray-600 items-center">
//                     <div className="flex items-center">
//                       <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                       <span>{segment?.Origin || "N/A"}</span>
//                       <span className="ml-1 text-gray-500">{segmentDepartTime}</span>
//                     </div>
//                     <div className="text-amber-500">→</div>
//                     <div className="flex items-center">
//                       <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                       <span>{segment?.Destination || "N/A"}</span>
//                       <span className="ml-1 text-gray-500">{segmentArriveTime}</span>
//                     </div>
//                   </div>
//                   {index < airSegments.length - 1 && (
//                     <div className="mt-3 flex items-center">
//                       {(() => {
//                         const currentArrival = new Date(segment?.ArrivalTime || "");
//                         const nextDeparture = new Date(airSegments[index + 1]?.DepartureTime || "");
//                         const layoverMinutes = !isNaN(currentArrival) && !isNaN(nextDeparture)
//                           ? Math.round((nextDeparture - currentArrival) / 60000)
//                           : 0;
//                         const layoverHours = Math.floor(layoverMinutes / 60);
//                         const remainingMinutes = layoverMinutes % 60;

//                         return (
//                           <div className="w-full bg-amber-50 text-amber-700 px-3 py-2 rounded-lg border border-amber-100 text-sm flex items-center">
//                             <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                             <span className="font-medium">
//                               Layover: {layoverHours}h {remainingMinutes}m in {segment?.Destination || "N/A"}
//                             </span>
//                           </div>
//                         );
//                       })()}
//                     </div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       )}

//       {/* Pricing and Aircraft Info */}
//       <div className="mt-6 pt-5 border-t border-gray-100">
//         <div className="flex flex-col md:flex-row md:justify-between">
//           <div className="mb-4 md:mb-0 bg-gray-50 px-3 rounded-lg border border-gray-100 flex items-center">
//             <div className="bg-white p-2 rounded-full mr-3 shadow-sm">
//               <Plane className="w-4 h-4 text-amber-500" />
//             </div>
//             <div>
//               <div className="text-xs text-gray-500 uppercase">Aircraft</div>
//               <div className="text-sm font-medium text-gray-800">{firstSegment?.Equipment || "N/A"}</div>
//             </div>
//           </div>
//           <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
//             <div className="flex justify-between text-sm mb-1">
//               <div className="text-gray-500 mr-6">Base Fare:</div>
//               <div className="font-medium">₹{basePrice.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between text-sm mb-2">
//               <div className="text-gray-500 mr-6">Taxes & Fees:</div>
//               <div className="font-medium">₹{taxes.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between font-semibold text-base pt-2 border-t border-gray-200">
//               <div className="mr-6">Total:</div>
//               <div className="text-amber-600">₹{totalPrice.toLocaleString()}</div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Fare Details Accordion */}
//       <div className="mt-6">
//         <details className="group">
//           <summary className="flex justify-between items-center cursor-pointer list-none pt-4 border-t border-gray-100">
//             <div className="flex items-center text-sm font-semibold text-gray-700">
//               <Info className="w-4 h-4 mr-2 text-amber-500" />
//               Fare Details & Policies
//             </div>
//             <div className="text-amber-500 group-open:hidden">
//               <ChevronDown className="w-5 h-5" />
//             </div>
//             <div className="text-amber-500 hidden group-open:block">
//               <ChevronUp className="w-5 h-5" />
//             </div>
//           </summary>

//           <div className="mt-5 bg-gray-50 rounded-xl p-5 text-sm">
//             <div className="grid grid-cols-1 gap-4">
//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Luggage className="w-4 h-4 mr-2 text-amber-500" />
//                   Baggage Information
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                   <div className="overflow-x-auto">
//                     <table className="min-w-full border border-gray-200 text-sm text-left">
//                       <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
//                         <tr>
//                           <th className="px-4 py-2 border">Passenger Type</th>
//                           <th className="px-4 py-2 border">Check-In Baggage</th>
//                           <th className="px-4 py-2 border">Carry-On Baggage</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {pricingInfo.map((info, index) => {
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
//                             : [{ text: 'Not specified', route: `(${from} → ${to})` }];
//                           return (
//                             <tr key={index} className="bg-white">
//                               <td className="px-4 py-2 border font-medium">
//                                 {passengerTypeMap[passengerType] || passengerType}
//                               </td>
//                               <td className="px-4 py-2 border">
//                                 {checkedBaggage.map((bag, idx) => (
//                                   <div key={idx} className="mb-1 flex items-center">
//                                     <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-green-700'}`}>
//                                       {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Luggage className="w-4 h-4 inline mr-1" />}
//                                       {bag.text}
//                                     </span>
//                                     {/* {bag.route && <span className="ml-1 bg-blue-100 text-blue-700 px-1 rounded text-[12px]">{bag.route}</span>} */}
//                                   </div>
//                                 ))}
//                               </td>
//                               <td className="px-4 py-2 border">
//                                 {carryOnBaggage.map((bag, idx) => (
//                                   <div key={idx} className="mb-1 flex items-center">
//                                     <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-700'}`}>
//                                       {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Briefcase className="w-4 h-4 inline mr-1" />}
//                                       {bag.text}
//                                     </span>
//                                     {/* {bag.route && <span className="ml-1 bg-orange-100 text-orange-700 px-1 rounded text-[12px]">{bag.route}</span>} */}
//                                   </div>
//                                 ))}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               </div>

//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <CreditCard className="w-4 h-4 mr-2 text-amber-500" />
//                   Fare & Cancellation, Change Details
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 space-y-6">
//                   {pricingInfo.map((info, idx) => {
//                     const fareInfo = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'][0] : info['air:FareInfo'];
//                     const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
//                     const fareBasis = fareInfo?.FareBasis || 'N/A';
//                     const basePrice = info?.BasePrice || info?.ApproximateBasePrice || 'N/A';
//                     const taxes = info?.Taxes || info?.ApproximateTaxes || 'N/A';
//                     const totalPrice = info?.TotalPrice || info?.ApproximateTotalPrice || 'N/A';
//                     const changePenalty = info?.['air:ChangePenalty'];
//                     const cancelPenalty = info?.['air:CancelPenalty'];

//                     const getPenaltyText = (penalty) => {
//                       const percentage = penalty?.['air:Percentage'];
//                       const amount = penalty?.['air:Amount'];
//                       const applies = penalty?.['PenaltyApplies'] || 'Applies';

//                       if (percentage === '100.00') {
//                         return 'Non-refundable';
//                       }
//                       if (percentage === '0.00') {
//                         return 'Service Charge Only';
//                       }
//                       if (amount) {
//                         return `${formatCurrency(stripCurrency(amount))} (${applies})`;
//                       }
//                       return 'Applies';
//                     };

//                     const changePenaltyText = getPenaltyText(changePenalty);
//                     const cancelPenaltyText = getPenaltyText(cancelPenalty);

//                     return (
//                       <div key={idx} className="overflow-x-auto">
//                         <table className="min-w-full border border-gray-200 text-sm text-left">
//                           <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
//                             <tr>
//                               <th className="px-4 py-2 border">Passenger Type</th>
//                               <th className="px-4 py-2 border">Base Fare</th>
//                               <th className="px-4 py-2 border">Taxes</th>
//                               <th className="px-4 py-2 border">Total Price</th>
//                               <th className="px-4 py-2 border">Cancellation Price</th>
//                               <th className="px-4 py-2 border">Change Price</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             <tr className="bg-white">
//                               <td className="px-4 py-2 border font-medium">
//                                 {passengerTypeMap[passengerType] || passengerType}
//                               </td>
//                               <td className="px-4 py-2 border">{basePrice}</td>
//                               <td className="px-4 py-2 border">{taxes}</td>
//                               <td className="px-4 py-2 border">{totalPrice}</td>
//                               <td className="px-4 py-2 border">{changePenaltyText}</td>
//                               <td className="px-4 py-2 border">{cancelPenaltyText}</td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>

//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Utensils className="w-4 h-4 mr-2 text-amber-500" />
//                   Onboard Services
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                   {OptionalServices && OptionalServices.length > 0 && (
//                     <div className="mt-3 pt-3 border-t border-orange-200">
//                       <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//                         <Star className="w-4 h-4 mr-2 text-orange-500" /> Included Services
//                       </h4>
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         {OptionalServices.map((service, index) => {
//                           if (service?.Type !== "Branded Fares") {
//                             const name = service['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || service.Tag;
//                             const status = service.Chargeable === 'Included in the brand'
//                               ? 'Included'
//                               : service.Chargeable === 'Not offered'
//                               ? 'Not offered'
//                               : 'Available for charge';
//                             return (
//                               <div
//                                 key={index}
//                                 className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
//                               >
//                                 <span className="mr-2">{serviceIcons[name] || <Star className="w-4 h-4 text-orange-500" />}</span>
//                                 <div>
//                                   <p className="font-semibold">{name}</p>
//                                   <p className={`text-xs ${status === 'Included' ? 'text-green-600' : status === 'Not offered' ? 'text-gray-500' : 'text-orange-500'}`}>
//                                     {status}
//                                   </p>
//                                 </div>
//                               </div>
//                             );
//                           }
//                           return null;
//                         })}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </details>
//       </div>
//     </div>
//   );
// }

// export default FlightDetails;

// import {
//   Clock,
//   Plane,
//   Luggage,
//   Info,
//   CreditCard,
//   AlertCircle,
//   Wifi,
//   MapPin,
//   Calendar,
//   ChevronDown,
//   ChevronUp,
//   Utensils,
//   Monitor,
//   Headphones,
//   Briefcase,
//   XCircle,
//   Armchair,
//   Star
// } from "lucide-react"

// const NoBaggageIcon = () => (
//   <div className="relative w-4 h-4">
//     {/* Base baggage icon */}
//     <Luggage className="absolute w-4 h-4 text-red-600" />

//     {/* Diagonal slash using a custom div or SVG */}
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// function FlightDetails({ flight, type, className = "" , tripType, isInternational}) {

//   console.log(flight)

//   let airSegments = null
//   let pricingSolution = null

//   const segment = Array.isArray(flight.airSegments) ? flight.airSegments : [flight.airSegments] 
 
//   airSegments = segment;
//   pricingSolution = flight?.pricingSolutions
  
//   if (!airSegments || airSegments.length === 0) {
//     return <div>No flight details available.</div>
//   }

//   // Get first and last segments to determine overall journey details
//   const firstSegment = airSegments[0]
//   const lastSegment = airSegments[airSegments.length - 1]

//   // Calculate origin and destination
//   const from = firstSegment.Origin
//   const to = lastSegment.Destination

//   // Format departure and arrival times
//   const departureDateTime = new Date(firstSegment.DepartureTime)
//   const arrivalDateTime = new Date(lastSegment.ArrivalTime)

//   const departTime = departureDateTime.toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   })

//   const arriveTime = arrivalDateTime.toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   })

//   // Format date
//   const departDate = departureDateTime.toLocaleDateString("en-US", {
//     weekday: "short",
//     month: "short",
//     day: "numeric",
//     year: "numeric",
//   })

//   // Calculate total duration in minutes
//   let totalDuration = 0
//   airSegments.forEach((segment) => {
//     totalDuration += Number.parseInt(segment.FlightTime)
//   })

//   // Format duration as hours and minutes
//   const hours = Math.floor(totalDuration / 60)
//   const minutes = totalDuration % 60
//   const duration = `${hours}h ${minutes}m`

//   // Extract pricing information from pricingSolution
//   const basePrice = pricingSolution ? Number.parseInt(pricingSolution?.ApproximateBasePrice?.replace(/\D/g, "")) : 0
//   const taxes = pricingSolution ? Number.parseInt(pricingSolution?.Taxes?.replace(/\D/g, "")) : 0
//   const totalPrice = pricingSolution ? Number.parseInt(pricingSolution?.TotalPrice?.replace(/\D/g, "")) : 0

//   // Determine flight type (non-stop, 1-stop, etc.)
//   let flightType = "Non-stop"
//   if (airSegments.length > 1) {
//     flightType = `${airSegments.length - 1} ${airSegments.length === 2 ? "stop" : "stops"}`
//   }

//   // Normalize AirPricingInfo to always be an array and take the 0th element
//   const airPricingInfos = pricingSolution?.["air:AirPricingInfo"]
//   const pricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos : [airPricingInfos] || {}

//   const firstAirPricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos[0] : airPricingInfos || {}

//   const fareInfo = pricingInfo?.[0]?.['air:FareInfo']
//   const fareInfoss = Array.isArray(fareInfo) ? fareInfo : [fareInfo];
//   const OptionalServices = fareInfoss[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService']

//   const baggageAllowance = firstAirPricingInfo?.["air:BaggageAllowances"]?.["air:BaggageAllowanceInfo"]?.["air:TextInfo"]?.["air:Text"]?.[0] || "No baggage information available"

//   const cabinBaggage = firstAirPricingInfo?.["air:BaggageAllowances"]?.["air:CarryOnAllowanceInfo"]?.[0]?.["air:TextInfo"]?.["air:Text"] || "No cabin baggage information available"

//   const changePenalty = firstAirPricingInfo?.["air:ChangePenalty"]?.["air:Amount"] || "No change penalty information available"

//   const cancelPenalty = firstAirPricingInfo?.["air:CancelPenalty"]?.["air:Amount"] || "No cancellation penalty information available"

//   // Normalize FareInfo to an array and take 0th index
//   const fareInfos = firstAirPricingInfo?.["air:FareInfo"]
//   const firstFareInfo = Array.isArray(fareInfos) ? fareInfos[0] : fareInfos || {}

//   const fareBasis = firstFareInfo?.["FareBasis"] || "No fare basis information available"

//   const brandName = firstFareInfo?.["air:Brand"]?.["Name"] || ""

//   const passengerType = firstAirPricingInfo?.["air:PassengerType"]?.["Code"] || "ADT"

//   // Map passenger type codes to readable names
//   const passengerTypeMap = {
//     ADT: "Adult",
//     CNN: "Child",
//     INF: "Infant",
//   }
  
//   function convertToKgLabel(input) {
//     if (typeof input === 'string' && input.toLowerCase().endsWith('k')) {
//       const numberPart = input.slice(0, -1)
//       if (!isNaN(numberPart)) {
//         return `${numberPart}Kg`
//       }
//     }else{

//     }
//     return input
//   }

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0
//     }).format(amount)
//   }

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""))
//   }

//    const serviceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />
//   }

//   return (
//     <div
//       className={`bg-white border border-gray-100 rounded-xl p-6 ${className} shadow-lg hover:shadow-xl transition-all duration-300`}
//     >
//       {/* Header Section */}
//       <div className="flex justify-between items-center mb-6">
//         <div className="flex items-center">
//           <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-3 rounded-full mr-4 shadow-md">
//             <Plane className="w-5 h-5 text-white" />
//           </div>
//           <div>
//             <div className="text-lg font-semibold text-gray-800 flex items-center">
//               <span>{from}</span>
//               <span className="mx-2 text-amber-500">→</span>
//               <span>{to}</span>
//             </div>
//             <div className="flex items-center text-gray-500 mt-1">
//               <Calendar className="w-3.5 h-3.5 mr-1" />
//               <span className="text-sm">{departDate}</span>
//               <span className="mx-2">•</span>
//               <span className="text-sm font-medium">
//                 {firstSegment.Carrier} {firstSegment.FlightNumber}
//               </span>
//             </div>
//           </div>
//         </div>
//         <div className="flex items-center space-x-3">
//           {brandName && (
//             <div className="bg-gradient-to-r from-sky-50 to-sky-100 text-sky-700 px-4 py-1.5 rounded-full text-sm font-medium border border-sky-200">
//               {brandName}
//             </div>
//           )}
//           <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
//             {isInternational ? "International" : "Domestic"}
//           </div>
//           <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
//             {type === "multicity" ? "Multicity" : type === "outbound" ? "Outbound" : "Return"}
//           </div>
//         </div>
//       </div>

//       {/* Flight Path Visualization */}
//       <div className="flex justify-between items-center my-8 relative">
//         <div className="text-center">
//           <div className="text-sm font-medium text-gray-500 mb-1">{from}</div>
//           <div className="text-2xl font-bold text-gray-800">{departTime}</div>
//           <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
//         </div>

//         <div className="flex-1 px-6 relative">
//           <div className="relative">
//             <div className="border-t-2 border-amber-300 border-dashed"></div>
//             <div className="absolute left-0 top-1/2 -mt-2 -ml-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//             <div className="absolute right-0 top-1/2 -mt-2 -mr-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-3 py-1.5 rounded-full shadow-md border border-gray-100 flex items-center">
//               <Clock className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
//               <span className="text-sm font-medium text-gray-700">{duration}</span>
//             </div>
//           </div>
//           {airSegments.length > 1 && (
//             <div className="text-center mt-3">
//               <span className="text-sm bg-amber-50 text-amber-600 font-medium px-3 py-1 rounded-full border border-amber-100">
//                 {flightType}
//               </span>
//             </div>
//           )}
//         </div>

//         <div className="text-center">
//           <div className="text-sm font-medium text-gray-500 mb-1">{to}</div>
//           <div className="text-2xl font-bold text-gray-800">{arriveTime}</div>
//           <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
//         </div>
//       </div>

//       {/* Show connecting flight details if there are multiple segments */}
//       {airSegments.length > 1 && (
//         <div className="mt-6 mb-8 bg-gray-50 p-5 rounded-xl border border-gray-100">
//           <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
//             <Info className="w-4 h-4 text-amber-500 mr-2" />
//             Flight Connections
//           </h4>
//           <div className="space-y-4">
//             {airSegments.map((segment, index) => {
//               const segmentDepartTime = new Date(segment.DepartureTime).toLocaleTimeString("en-US", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//                 hour12: true,
//               })

//               const segmentArriveTime = new Date(segment.ArrivalTime).toLocaleTimeString("en-US", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//                 hour12: true,
//               })

//               const segmentDuration = `${Math.floor(Number.parseInt(segment.FlightTime) / 60)}h ${Number.parseInt(segment.FlightTime) % 60}m`

//               return (
//                 <div key={segment.Key} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
//                   <div className="flex justify-between text-sm mb-2">
//                     <div className="font-semibold text-gray-800 flex items-center">
//                       <Plane className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                       {segment.Carrier} {segment.FlightNumber}
//                     </div>
//                     <div className="flex items-center text-gray-600">
//                       <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                       {segmentDuration}
//                     </div>
//                   </div>
//                   <div className="flex justify-between text-sm text-gray-600 items-center">
//                     <div className="flex items-center">
//                       <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                       <span>{segment.Origin}</span>
//                       <span className="ml-1 text-gray-500">{segmentDepartTime}</span>
//                     </div>
//                     <div className="text-amber-500">→</div>
//                     <div className="flex items-center">
//                       <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                       <span>{segment.Destination}</span>
//                       <span className="ml-1 text-gray-500">{segmentArriveTime}</span>
//                     </div>
//                   </div>

//                   {/* Show layover information if there's a next segment */}
//                   {index < airSegments.length - 1 && (
//                     <div className="mt-3 flex items-center">
//                       {(() => {
//                         const currentArrival = new Date(segment.ArrivalTime)
//                         const nextDeparture = new Date(airSegments[index + 1].DepartureTime)
//                         const layoverMinutes = Math.round((nextDeparture - currentArrival) / 60000)
//                         const layoverHours = Math.floor(layoverMinutes / 60)
//                         const remainingMinutes = layoverMinutes % 60

//                         return (
//                           <div className="w-full bg-amber-50 text-amber-700 px-3 py-2 rounded-lg border border-amber-100 text-sm flex items-center">
//                             <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                             <span className="font-medium">
//                               Layover: {layoverHours}h {remainingMinutes}m in {segment.Destination}
//                             </span>
//                           </div>
//                         )
//                       })()}
//                     </div>
//                   )}
//                 </div>
//               )
//             })}
//           </div>
//         </div>
//       )}

//       {/* Pricing and Aircraft Info */}
//       <div className="mt-6 pt-5 border-t border-gray-100">
//         <div className="flex flex-col md:flex-row md:justify-between">
//           <div className="mb-4 md:mb-0 bg-gray-50 px-3 rounded-lg border border-gray-100 flex items-center">
//             <div className="bg-white p-2 rounded-full mr-3 shadow-sm">
//               <Plane className="w-4 h-4 text-amber-500" />
//             </div>
//             <div>
//               <div className="text-xs text-gray-500 uppercase">Aircraft</div>
//               <div className="text-sm font-medium text-gray-800">{firstSegment.Equipment}</div>
//             </div>
//           </div>

//           <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
//             <div className="flex justify-between text-sm mb-1">
//               <div className="text-gray-500 mr-6">Base Fare:</div>
//               <div className="font-medium">₹{basePrice.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between text-sm mb-2">
//               <div className="text-gray-500 mr-6">Taxes & Fees:</div>
//               <div className="font-medium">₹{taxes.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between font-semibold text-base pt-2 border-t border-gray-200">
//               <div className="mr-6">Total:</div>
//               <div className="text-amber-600">₹{totalPrice.toLocaleString()}</div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Fare Details Accordion */}
//       <div className="mt-6">
//         <details className="group">
//           <summary className="flex justify-between items-center cursor-pointer list-none pt-4 border-t border-gray-100">
//             <div className="flex items-center text-sm font-semibold text-gray-700">
//               <Info className="w-4 h-4 mr-2 text-amber-500" />
//               Fare Details & Policies
//             </div>
//             <div className="text-amber-500 group-open:hidden">
//               <ChevronDown className="w-5 h-5" />
//             </div>
//             <div className="text-amber-500 hidden group-open:block">
//               <ChevronUp className="w-5 h-5" />
//             </div>
//           </summary>

//           <div className="mt-5 bg-gray-50 rounded-xl p-5 text-sm">
        
//             <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Luggage className="w-4 h-4 mr-2 text-amber-500" />
//                   Baggage Information
//                 </h4>
//                 {pricingInfo.map((info) =>{
//                   const baggageAllowanceInfo = info?.['air:BaggageAllowances']?.['air:BaggageAllowanceInfo']
//                   const carryOnAllowanceInfo = Array.isArray(info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']) ? info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo'] : info?.['air:BaggageAllowances']?.['air:CarryOnAllowanceInfo']
                
//                   const checkedBaggage = convertToKgLabel(baggageAllowanceInfo?.['air:TextInfo']?.['air:Text']?.[0]) || baggageAllowanceInfo?.['air:Amount'] || 'Not specified'
//                   const carryOnBaggage = convertToKgLabel(carryOnAllowanceInfo?.['air:TextInfo']?.['air:Text']) || carryOnAllowanceInfo?.['air:Amount'] || 'Not specified'

//                   let checkedBaggageDisplay = checkedBaggage
//                   let carryOnBaggageDisplay = carryOnBaggage
//                   let checkedIcon = <Luggage className="w-4 h-4 mr-1 text-green-700" />
//                   let carryOnIcon = <Briefcase className="w-4 h-4 mr-1 text-blue-700" />

//                   if (checkedBaggageDisplay === '0P') {
//                     checkedBaggageDisplay = '0 Kg'
//                     checkedIcon = <NoBaggageIcon className="w-4 h-4 mr-1 text-red-500" />
//                   } else if (checkedBaggageDisplay && checkedBaggageDisplay.includes('k')) {
//                     checkedBaggageDisplay = checkedBaggageDisplay.replace('k', 'Kg')
//                   }

//                   if (carryOnBaggageDisplay === '0P') {
//                     carryOnBaggageDisplay = '0 Kg'
//                     carryOnIcon = <NoBaggageIcon className="w-4 h-4 mr-1 text-red-500" />
//                   } else if (carryOnBaggageDisplay && carryOnBaggageDisplay.includes('k')) {
//                     carryOnBaggageDisplay = carryOnBaggageDisplay.replace('k', 'Kg')
//                   }

//                   return (
//                     <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                       {/* <div className="mb-3"> */}

//                      <>                     
//                       {Array.isArray(carryOnAllowanceInfo) && baggageAllowanceInfo.length > 0 ? (
//                         baggageAllowanceInfo.map((baggageInfo, index) => (
//                           <div key={index} className="mb-3">
//                             <span className="text-xs text-gray-500 block mb-1 flex"> {checkedIcon} Check-In</span>
//                             <p>
//                               {convertToKgLabel(baggageInfo?.['air:TextInfo']?.['air:Text']?.[0]) || baggageInfo?.['air:Amount'] || 'Not specified'} 
//                               {' '}
//                               <span className="bg-blue-100 text-blue-700 px-1 rounded text-[12px]"> ({baggageInfo?.Origin} → {baggageInfo?.Destination})</span>
//                             </p>
//                             {/* <p>Carrier: {baggageInfo.Carrier || 'N/A'}</p> */}
//                           </div>
//                         ))
//                       ) : (
//                         <div className="mb-3">                    
//                           <span className="text-xs text-gray-500 block mb-1 flex"> {checkedIcon} Check-In</span>
//                           <span className="font-medium text-gray-800">{checkedBaggageDisplay}</span> 
//                        </div> 
//                       )}                      
                  
//                         {Array.isArray(carryOnAllowanceInfo) && carryOnAllowanceInfo.length > 0 ? (
//                         carryOnAllowanceInfo.map((carryInfo, index) => (
//                           <div key={index} className="mb-3">
//                             <p className="font-semibold flex items-center">
//                               {carryOnIcon} Carry-On {index + 1}
//                             </p>                        
//                             <p>
//                               {convertToKgLabel(carryInfo?.['air:TextInfo']?.['air:Text']) || carryInfo?.['air:Amount'] || 'Not specified'} 
//                               {' '}
//                              <span className="bg-orange-100 text-orange-700 px-1 rounded text-[12px]"> ({carryInfo?.Origin} → {carryInfo?.Destination})</span>
//                             </p>
//                             {/* <p>Carrier: {carryInfo.Carrier || 'N/A'}</p> */}
//                           </div>
//                         ))
//                       ) : (
//                         <div>                     
//                           <span className="text-xs text-gray-500 block mb-1"> {carryOnIcon} Carry-On</span>                          
//                           <span className="font-medium text-gray-800">{carryOnBaggageDisplay}</span>
//                         </div>
//                       )}
//                       </>
//                     </div>
//                   )})}
//               </div>

//               {/* <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <AlertCircle className="w-4 h-4 mr-2 text-amber-500" />
//                   Cancellation & Change Policy
//                 </h4>
//                  {pricingInfo.map((info, index) =>{
             
//                 const changePenalty = info?.['air:ChangePenalty']
//                 const cancelPenalty = info?.['air:CancelPenalty']
          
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

//                   return (
//                     <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                      <div key={index+1} className="mb-3">
//                         <span className="text-xs text-gray-500 block mb-1 flex">
//                           <XCircle className="w-4 h-4 mr-1 text-red-700" /> Change Penalty</span>                        
//                         <span className="font-medium text-gray-800">{cancelPenaltyText}</span>
//                       </div>
//                       <div>
//                         <span className="text-xs text-gray-500 block mb-1 flex">
//                             <XCircle className="w-4 h-4 mr-1 text-red-700" /> Cancel Penalty
//                         </span>
//                         <span className="font-medium text-gray-800">{changePenaltyText}</span>
//                       </div>                  
//                     </div>
//                   )})}
//               </div>  */}

//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <CreditCard className="w-4 h-4 mr-2 text-amber-500" />
//                   Fare & Cancellation, Change Details
//                 </h4>

//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 space-y-6">
//                   {pricingInfo.map((info, idx) => {
//                     const fareInfo = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'][0] : info['air:FareInfo'];
//                     const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
//                     const fareBasis = fareInfo?.FareBasis || 'N/A';
//                     const basePrice = info?.BasePrice || info?.ApproximateBasePrice || 'N/A';
//                     const taxes = info?.Taxes || info?.ApproximateTaxes || 'N/A';
//                     const totalPrice = info?.TotalPrice || info?.ApproximateTotalPrice || 'N/A';
                    
//                     const changePenalty = info?.['air:ChangePenalty']
//                     const cancelPenalty = info?.['air:CancelPenalty']
              
//                     const getPenaltyText = (penalty) => {
//                       const percentage = penalty?.['air:Percentage'];
//                       const amount = penalty?.['air:Amount'];
//                       const applies = penalty?.['PenaltyApplies'] || 'Applies';

//                       if (percentage === '100.00') {
//                         return 'Non-refundable';
//                       }

//                       if (percentage === '0.00') {
//                         return 'Service Charge Only';
//                       }

//                       if (amount) {
//                         return `${formatCurrency(stripCurrency(amount))} (${applies})`;
//                       }
//                       return 'Applies';
//                     };

//                     const changePenaltyText = getPenaltyText(changePenalty);
//                     const cancelPenaltyText = getPenaltyText(cancelPenalty);

//                     return (
//                       <div key={idx} className="overflow-x-auto">
//                         <table className="min-w-full border border-gray-200 text-sm text-left">
//                           <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
//                             <tr>
//                               <th className="px-4 py-2 border">Passenger Type</th>
//                               {/* <th className="px-4 py-2 border">Fare Basis</th> */}
//                               <th className="px-4 py-2 border">Base Fare</th>
//                               <th className="px-4 py-2 border">Taxes</th>
//                               <th className="px-4 py-2 border">Total Price</th>
//                               <th className="px-4 py-2 border">Cancellation Price</th>
//                               <th className="px-4 py-2 border">Change Price</th>                              
//                             </tr>
//                           </thead>
//                           <tbody>
//                             <tr className="bg-white">
//                               <td className="px-4 py-2 border font-medium">
//                                 {passengerTypeMap?.[passengerType] || passengerType}
//                               </td>
//                               {/* <td className="px-4 py-2 border">{fareBasis}</td> */}
//                               <td className="px-4 py-2 border">{basePrice}</td>
//                               <td className="px-4 py-2 border">{taxes}</td>
//                               <td className="px-4 py-2 border">{totalPrice}</td>
//                               <td className="px-4 py-2 border">{changePenaltyText}</td>
//                               <td className="px-4 py-2 border">{cancelPenaltyText}</td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>

//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Utensils className="w-4 h-4 mr-2 text-amber-500" />
//                   Onboard Services
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                   {/* <div className="flex items-center mb-2">
//                     <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center mr-2">
//                       <Utensils className="w-3 h-3 text-amber-500" />
//                     </div>
//                     <span className="text-sm text-gray-700">Complimentary meals & beverages</span>
//                   </div>
//                   <div className="flex items-center mb-2">
//                     <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center mr-2">
//                       <Wifi className="w-3 h-3 text-amber-500" />
//                     </div>
//                     <span className="text-sm text-gray-700">WiFi available (charges may apply)</span>
//                   </div>
//                   <div className="flex items-center">
//                     <div className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center mr-2">
//                       <Monitor className="w-3 h-3 text-amber-500" />
//                     </div>
//                     <span className="text-sm text-gray-700">Personal entertainment system</span>
//                   </div> */}


//                    {OptionalServices && OptionalServices.length > 0 && (
//                     <div className="mt-3 pt-3 border-t border-orange-200">
//                       <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//                         <Star className="w-4 h-4 mr-2 text-orange-500" /> Included Services
//                       </h4>
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         {OptionalServices.map((service, index) => {
//                           if (service?.Type !== "Branded Fares") {
//                             const name = service['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || service.Tag
//                             const status = service.Chargeable === 'Included in the brand'
//                               ? 'Included'
//                               : service.Chargeable === 'Not offered'
//                               ? 'Not offered'
//                               : 'Available for charge'
//                             return (
//                               <div
//                                 key={index}
//                                 className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
//                               >
//                                 <span className="mr-2">{serviceIcons[name] || <Star className="w-4 h-4 text-orange-500" />}</span>
//                                 <div>
//                                   <p className="font-semibold">{name}</p>
//                                   <p className={`text-xs ${status === 'Included' ? 'text-green-600' : status === 'Not offered' ? 'text-gray-500' : 'text-orange-500'}`}>
//                                     {status}
//                                   </p>
//                                 </div>
//                               </div>
//                             )
//                           }
//                           return null
//                         })}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>             
//             </div> 
                   
//             {/* Brand Features */}
//             {/* {brandName && (
//               <div className="mt-5">
//                 <h4 className="font-semibold mb-3 text-sky-700 flex items-center">
//                   <div className="w-5 h-5 rounded-full bg-sky-100 flex items-center justify-center mr-2">
//                     <Headphones className="w-3 h-3 text-sky-500" />
//                   </div>
//                   {brandName} Premium Features
//                 </h4>
//                 <div className="bg-gradient-to-r from-sky-50 to-white rounded-lg p-4 shadow-sm border border-sky-100">
//                   <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                     <li className="flex items-center text-sm text-gray-700">
//                       <div className="w-5 h-5 rounded-full bg-sky-100 flex items-center justify-center mr-2">
//                         <Luggage className="w-3 h-3 text-sky-500" />
//                       </div>
//                       Checked baggage allowance of {baggageAllowance}
//                     </li>
//                     <li className="flex items-center text-sm text-gray-700">
//                       <div className="w-5 h-5 rounded-full bg-sky-100 flex items-center justify-center mr-2">
//                         <Luggage className="w-3 h-3 text-sky-500" />
//                       </div>
//                       Cabin baggage allowance of {cabinBaggage}
//                     </li>
//                     <li className="flex items-center text-sm text-gray-700">
//                       <div className="w-5 h-5 rounded-full bg-sky-100 flex items-center justify-center mr-2">
//                         <MapPin className="w-3 h-3 text-sky-500" />
//                       </div>
//                       Complimentary seat selection (standard seats)
//                     </li>
//                     <li className="flex items-center text-sm text-gray-700">
//                       <div className="w-5 h-5 rounded-full bg-sky-100 flex items-center justify-center mr-2">
//                         <Plane className="w-3 h-3 text-sky-500" />
//                       </div>
//                       Earn miles with Falcon Flyer program
//                     </li>
//                     <li className="flex items-center text-sm text-gray-700">
//                       <div className="w-5 h-5 rounded-full bg-sky-100 flex items-center justify-center mr-2">
//                         <Utensils className="w-3 h-3 text-sky-500" />
//                       </div>
//                       Complimentary meals and beverages
//                     </li>
//                   </ul>
//                 </div>
//               </div>
//             )} */}
//           </div>
//         </details>
//       </div>
     
//     </div>
//   )
// }

// export default FlightDetails

// import {
//   Clock,
//   Plane,
//   Luggage,
//   Info,
//   CreditCard,
//   AlertCircle,
//   Wifi,
//   MapPin,
//   Calendar,
//   ChevronDown,
//   ChevronUp,
//   Utensils,
//   Monitor,
//   Headphones,
//   Briefcase,
//   XCircle,
//   Armchair,
//   Star
// } from "lucide-react";

// const NoBaggageIcon = () => (
//   <div className="relative w-4 h-4">
//     <Luggage className="absolute w-4 h-4 text-red-600" />
//     <div className="absolute w-[120%] h-[2px] bg-red-600 rotate-45 top-1/2 left-[-10%]" />
//   </div>
// );

// function FlightDetails({ flight, type, className = "", tripType, isInternational }) {
//   if (!flight) {
//     return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
//   }

//   console.log(flight)

//   let airSegments = null;
//   let pricingSolution = null;

//   // Handle airSegments and pricingSolution
//   const segment = Array.isArray(flight.airSegments) ? flight.airSegments : [flight.airSegments];

//     airSegments = segment;
//     pricingSolution = flight?.pricingSolutions;


//   if (!airSegments || airSegments.length === 0) {
//     return <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-lg">No flight details available.</div>;
//   }

//   // Get first and last segments
//   const firstSegment = airSegments[0];
//   const lastSegment = airSegments[airSegments.length - 1];

//   // Calculate origin and destination
//   const from = firstSegment?.Origin || "N/A";
//   const to = lastSegment?.Destination || "N/A";

//   // Format departure and arrival times
//   const departureDateTime = new Date(firstSegment?.DepartureTime || "");
//   const arrivalDateTime = new Date(lastSegment?.ArrivalTime || "");

//   const departTime = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });

//   const arriveTime = isNaN(arrivalDateTime) ? "N/A" : arrivalDateTime.toLocaleTimeString("en-US", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });

//   // Format date
//   const departDate = isNaN(departureDateTime) ? "N/A" : departureDateTime.toLocaleDateString("en-US", {
//     weekday: "short",
//     month: "short",
//     day: "numeric",
//     year: "numeric",
//   });

//   // Calculate total duration
//   let totalDuration = 0;
//   airSegments.forEach((segment) => {
//     totalDuration += Number.parseInt(segment?.FlightTime || "0");
//   });

//   const hours = Math.floor(totalDuration / 60);
//   const minutes = totalDuration % 60;
//   const duration = totalDuration > 0 ? `${hours}h ${minutes}m` : "N/A";

//   // Extract pricing information
//   const basePrice = pricingSolution ? Number.parseInt(pricingSolution?.ApproximateBasePrice?.replace(/\D/g, "") || "0") : 0;
//   const taxes = pricingSolution ? Number.parseInt(pricingSolution?.Taxes?.replace(/\D/g, "") || "0") : 0;
//   const totalPrice = pricingSolution ? Number.parseInt(pricingSolution?.TotalPrice?.replace(/\D/g, "") || "0") : 0;

//   // Determine flight type
//   const flightType = airSegments.length > 1 ? `${airSegments.length - 1} ${airSegments.length === 2 ? "stop" : "stops"}` : "Non-stop";

//   // Normalize AirPricingInfo
//   const airPricingInfos = pricingSolution?.["air:AirPricingInfo"];
//   const pricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos : [airPricingInfos] || [];

//   const firstAirPricingInfo = Array.isArray(airPricingInfos) ? airPricingInfos[0] : airPricingInfos || {};

//   const fareInfo = pricingInfo?.[0]?.['air:FareInfo'];
//   const fareInfoss = Array.isArray(fareInfo) ? fareInfo : [fareInfo];
//   const OptionalServices = fareInfoss[0]?.['air:Brand']?.['air:OptionalServices']?.['air:OptionalService'];

//   // Map passenger type codes
//   const passengerTypeMap = {
//     ADT: "Adult",
//     CNN: "Child",
//     INF: "Infant",
//   };

//   function convertToKgLabel(input) {
//     if (!input || typeof input !== 'string') return 'Not specified';
//     if (input.toLowerCase().endsWith('k')) {
//       const numberPart = input.slice(0, -1);
//       if (!isNaN(numberPart)) {
//         return `${numberPart}Kg`;
//       }
//     } else if (input === '0P') {
//       return '0Kg';
//     } else if (input === '1P') {
//       return '1 Piece';
//     }
//     return input;
//   }

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 0
//     }).format(amount);
//   };

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0;
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
//   };

//   const serviceIcons = {
//     'Carry On Hand Baggage': <Briefcase className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Checked Baggage': <Luggage className="w-5 h-5 inline mr-1 text-green-600" />,
//     'Changeable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-yellow-600" />,
//     'Refundable Ticket': <XCircle className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Pre Reserved Seat Assignment': <Armchair className="w-5 h-5 inline mr-1 text-red-600" />,
//     'Meal Services': <Utensils className="w-5 h-5 inline mr-1 text-orange-600" />,
//     'WiFi': <Wifi className="w-5 h-5 inline mr-1 text-purple-600" />,
//     'No Show Fee': <XCircle className="w-5 h-5 inline mr-1 text-teal-600" />,
//     'Upgrade': <Star className="w-5 h-5 inline mr-1 text-pink-600" />
//   };

//   return (
//     <div className={`bg-white border border-gray-100 rounded-xl p-6 ${className} shadow-lg hover:shadow-xl transition-all duration-300`}>
//       {/* Header Section */}
//       <div className="flex justify-between items-center mb-6">
//         <div className="flex items-center">
//           <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-3 rounded-full mr-4 shadow-md">
//             <Plane className="w-5 h-5 text-white" />
//           </div>
//           <div>
//             <div className="text-lg font-semibold text-gray-800 flex items-center">
//               <span>{from}</span>
//               <span className="mx-2 text-amber-500">→</span>
//               <span>{to}</span>
//             </div>
//             <div className="flex items-center text-gray-500 mt-1">
//               <Calendar className="w-3.5 h-3.5 mr-1" />
//               <span className="text-sm">{departDate}</span>
//               <span className="mx-2">•</span>
//               <span className="text-sm font-medium">
//                 {firstSegment?.Carrier || "N/A"} {firstSegment?.FlightNumber || "N/A"}
//               </span>
//             </div>
//           </div>
//         </div>
//         <div className="flex items-center space-x-3">
//           {firstAirPricingInfo?.['air:FareInfo']?.[0]?.['air:Brand']?.Name && (
//             <div className="bg-gradient-to-r from-sky-50 to-sky-100 text-sky-700 px-4 py-1.5 rounded-full text-sm font-medium border border-sky-200">
//               {firstAirPricingInfo['air:FareInfo'][0]['air:Brand'].Name}
//             </div>
//           )}
//           <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
//             {isInternational ? "International" : "Domestic"}
//           </div>
//           <div className="bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium border border-amber-200">
//             {type === "multicity" ? "Multicity" : type === "outbound" ? "Outbound" : "Return"}
//           </div>
//         </div>
//       </div>

//       {/* Flight Path Visualization */}
//       <div className="flex justify-between items-center my-8 relative">
//         <div className="text-center">
//           <div className="text-sm font-medium text-gray-500 mb-1">{from}</div>
//           <div className="text-2xl font-bold text-gray-800">{departTime}</div>
//           <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
//         </div>
//         <div className="flex-1 px-6 relative">
//           <div className="relative">
//             <div className="border-t-2 border-amber-300 border-dashed"></div>
//             <div className="absolute left-0 top-1/2 -mt-2 -ml-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//             <div className="absolute right-0 top-1/2 -mt-2 -mr-1 w-4 h-4 rounded-full bg-white border-2 border-amber-500"></div>
//             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-3 py-1.5 rounded-full shadow-md border border-gray-100 flex items-center">
//               <Clock className="w-3.5 h-3.5 text-amber-500 mr-1.5" />
//               <span className="text-sm font-medium text-gray-700">{duration}</span>
//             </div>
//           </div>
//           {airSegments.length > 1 && (
//             <div className="text-center mt-3">
//               <span className="text-sm bg-amber-50 text-amber-600 font-medium px-3 py-1 rounded-full border border-amber-100">
//                 {flightType}
//               </span>
//             </div>
//           )}
//         </div>
//         <div className="text-center">
//           <div className="text-sm font-medium text-gray-500 mb-1">{to}</div>
//           <div className="text-2xl font-bold text-gray-800">{arriveTime}</div>
//           <div className="text-sm text-gray-500 mt-1">{departDate.split(",")[0]}</div>
//         </div>
//       </div>

//       {/* Flight Connections */}
//       {airSegments.length > 1 && (
//         <div className="mt-6 mb-8 bg-gray-50 p-5 rounded-xl border border-gray-100">
//           <h4 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
//             <Info className="w-4 h-4 text-amber-500 mr-2" />
//             Flight Connections
//           </h4>
//           <div className="space-y-4">
//             {airSegments.map((segment, index) => {
//               const segmentDepartTime = new Date(segment?.DepartureTime || "").toLocaleTimeString("en-US", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//                 hour12: true,
//               }) || "N/A";

//               const segmentArriveTime = new Date(segment?.ArrivalTime || "").toLocaleTimeString("en-US", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//                 hour12: true,
//               }) || "N/A";

//               const segmentDuration = segment?.FlightTime
//                 ? `${Math.floor(Number.parseInt(segment.FlightTime) / 60)}h ${Number.parseInt(segment.FlightTime) % 60}m`
//                 : "N/A";

//               return (
//                 <div key={segment?.Key || index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
//                   <div className="flex justify-between text-sm mb-2">
//                     <div className="font-semibold text-gray-800 flex items-center">
//                       <Plane className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                       {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
//                     </div>
//                     <div className="flex items-center text-gray-600">
//                       <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                       {segmentDuration}
//                     </div>
//                   </div>
//                   <div className="flex justify-between text-sm text-gray-600 items-center">
//                     <div className="flex items-center">
//                       <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                       <span>{segment?.Origin || "N/A"}</span>
//                       <span className="ml-1 text-gray-500">{segmentDepartTime}</span>
//                     </div>
//                     <div className="text-amber-500">→</div>
//                     <div className="flex items-center">
//                       <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
//                       <span>{segment?.Destination || "N/A"}</span>
//                       <span className="ml-1 text-gray-500">{segmentArriveTime}</span>
//                     </div>
//                   </div>
//                   {index < airSegments.length - 1 && (
//                     <div className="mt-3 flex items-center">
//                       {(() => {
//                         const currentArrival = new Date(segment?.ArrivalTime || "");
//                         const nextDeparture = new Date(airSegments[index + 1]?.DepartureTime || "");
//                         const layoverMinutes = !isNaN(currentArrival) && !isNaN(nextDeparture)
//                           ? Math.round((nextDeparture - currentArrival) / 60000)
//                           : 0;
//                         const layoverHours = Math.floor(layoverMinutes / 60);
//                         const remainingMinutes = layoverMinutes % 60;

//                         return (
//                           <div className="w-full bg-amber-50 text-amber-700 px-3 py-2 rounded-lg border border-amber-100 text-sm flex items-center">
//                             <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
//                             <span className="font-medium">
//                               Layover: {layoverHours}h {remainingMinutes}m in {segment?.Destination || "N/A"}
//                             </span>
//                           </div>
//                         );
//                       })()}
//                     </div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       )}

//       {/* Pricing and Aircraft Info */}
//       <div className="mt-6 pt-5 border-t border-gray-100">
//         <div className="flex flex-col md:flex-row md:justify-between">
//           <div className="mb-4 md:mb-0 bg-gray-50 px-3 rounded-lg border border-gray-100 flex items-center">
//             <div className="bg-white p-2 rounded-full mr-3 shadow-sm">
//               <Plane className="w-4 h-4 text-amber-500" />
//             </div>
//             <div>
//               <div className="text-xs text-gray-500 uppercase">Aircraft</div>
//               <div className="text-sm font-medium text-gray-800">{firstSegment?.Equipment || "N/A"}</div>
//             </div>
//           </div>
//           <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
//             <div className="flex justify-between text-sm mb-1">
//               <div className="text-gray-500 mr-6">Base Fare:</div>
//               <div className="font-medium">₹{basePrice.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between text-sm mb-2">
//               <div className="text-gray-500 mr-6">Taxes & Fees:</div>
//               <div className="font-medium">₹{taxes.toLocaleString()}</div>
//             </div>
//             <div className="flex justify-between font-semibold text-base pt-2 border-t border-gray-200">
//               <div className="mr-6">Total:</div>
//               <div className="text-amber-600">₹{totalPrice.toLocaleString()}</div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Fare Details Accordion */}
//       <div className="mt-6">
//         <details className="group">
//           <summary className="flex justify-between items-center cursor-pointer list-none pt-4 border-t border-gray-100">
//             <div className="flex items-center text-sm font-semibold text-gray-700">
//               <Info className="w-4 h-4 mr-2 text-amber-500" />
//               Fare Details & Policies
//             </div>
//             <div className="text-amber-500 group-open:hidden">
//               <ChevronDown className="w-5 h-5" />
//             </div>
//             <div className="text-amber-500 hidden group-open:block">
//               <ChevronUp className="w-5 h-5" />
//             </div>
//           </summary>

//           <div className="mt-5 bg-gray-50 rounded-xl p-5 text-sm">
//             <div className="grid grid-cols-1 gap-4">
//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Luggage className="w-4 h-4 mr-2 text-amber-500" />
//                   Baggage Information
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                   <div className="overflow-x-auto">
//                     <table className="min-w-full border border-gray-200 text-sm text-left">
//                       <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
//                         <tr>
//                           <th className="px-4 py-2 border">Passenger Type</th>
//                           <th className="px-4 py-2 border">Check-In Baggage</th>
//                           <th className="px-4 py-2 border">Carry-On Baggage</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {pricingInfo.map((info, index) => {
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
                          
//                             console.log(carryOnAllowanceInfo)

//                           const carryOnBaggage = carryOnAllowanceInfo.length > 0
//                             ? carryOnAllowanceInfo.reduce((acc, info) => {
//                                 const text = convertToKgLabel(info?.['air:TextInfo']?.['air:Text'] || info?.['air:Amount']);
//                                 if (text !== '1P' && text !== 'Not specified') {
//                                   return [{ text, route: `(${from} → ${to})` }];
//                                 }
//                                 return acc.length > 0 ? acc : [{ text, route: `(${from} → ${to})` }];
//                               }, [{ text: 'Not specified', route: `(${from} → ${to})` }])
//                             : [{ text: 'Not specified', route: `(${from} → ${to})` }];

//                             console.log(carryOnBaggage)

//                           return (
//                             <tr key={index} className="bg-white">
//                               <td className="px-4 py-2 border font-medium">
//                                 {passengerTypeMap[passengerType] || passengerType}
//                               </td>
//                               <td className="px-4 py-2 border">
//                                 {checkedBaggage.map((bag, idx) => (
//                                   <div key={idx} className="mb-1 flex items-center">
//                                     <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-green-700'}`}>
//                                       {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Luggage className="w-4 h-4 inline mr-1" />}
//                                       {bag.text}
//                                     </span>
//                                     {/* {bag.route && <span className="ml-1 bg-blue-100 text-blue-700 px-1 rounded text-[12px]">{bag.route}</span>} */}
//                                   </div>
//                                 ))}
//                               </td>
//                               <td className="px-4 py-2 border">
//                                 {carryOnBaggage.map((bag, idx) => (
//                                   <div key={idx} className="mb-1 flex items-center">
//                                     <span className={`${bag.text === '0Kg' ? 'text-red-500' : 'text-blue-700'}`}>
//                                       {bag.text === '0Kg' ? <NoBaggageIcon className="w-4 h-4 inline mr-1" /> : <Briefcase className="w-4 h-4 inline mr-1" />}
//                                       {bag.text}
//                                     </span>
//                                     {/* {bag.route && <span className="ml-1 bg-orange-100 text-orange-700 px-1 rounded text-[12px]">{bag.route}</span>} */}
//                                   </div>
//                                 ))}
//                               </td>
//                             </tr>
//                           );
//                         })}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               </div>

//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <CreditCard className="w-4 h-4 mr-2 text-amber-500" />
//                   Fare & Cancellation, Change Details
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 space-y-6">
//                   {pricingInfo.map((info, idx) => {
//                     const fareInfo = Array.isArray(info?.['air:FareInfo']) ? info['air:FareInfo'][0] : info['air:FareInfo'];
//                     const passengerType = info?.['air:PassengerType']?.Code || 'N/A';
//                     const fareBasis = fareInfo?.FareBasis || 'N/A';
//                     const basePrice = info?.BasePrice || info?.ApproximateBasePrice || 'N/A';
//                     const taxes = info?.Taxes || info?.ApproximateTaxes || 'N/A';
//                     const totalPrice = info?.TotalPrice || info?.ApproximateTotalPrice || 'N/A';
//                     const changePenalty = info?.['air:ChangePenalty'];
//                     const cancelPenalty = info?.['air:CancelPenalty'];

//                     const getPenaltyText = (penalty) => {
//                       const percentage = penalty?.['air:Percentage'];
//                       const amount = penalty?.['air:Amount'];
//                       const applies = penalty?.['PenaltyApplies'] || 'Applies';

//                       if (percentage === '100.00') {
//                         return 'Non-refundable';
//                       }
//                       if (percentage === '0.00') {
//                         return 'Service Charge Only';
//                       }
//                       if (amount) {
//                         return `${formatCurrency(stripCurrency(amount))} (${applies})`;
//                       }
//                       return 'Applies';
//                     };

//                     const changePenaltyText = getPenaltyText(changePenalty);
//                     const cancelPenaltyText = getPenaltyText(cancelPenalty);

//                     return (
//                       <div key={idx} className="overflow-x-auto">
//                         <table className="min-w-full border border-gray-200 text-sm text-left">
//                           <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
//                             <tr>
//                               <th className="px-4 py-2 border">Passenger Type</th>
//                               <th className="px-4 py-2 border">Base Fare</th>
//                               <th className="px-4 py-2 border">Taxes</th>
//                               <th className="px-4 py-2 border">Total Price</th>
//                               <th className="px-4 py-2 border">Cancellation Price</th>
//                               <th className="px-4 py-2 border">Change Price</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             <tr className="bg-white">
//                               <td className="px-4 py-2 border font-medium">
//                                 {passengerTypeMap[passengerType] || passengerType}
//                               </td>
//                               <td className="px-4 py-2 border">{basePrice}</td>
//                               <td className="px-4 py-2 border">{taxes}</td>
//                               <td className="px-4 py-2 border">{totalPrice}</td>
//                               <td className="px-4 py-2 border">{changePenaltyText}</td>
//                               <td className="px-4 py-2 border">{cancelPenaltyText}</td>
//                             </tr>
//                           </tbody>
//                         </table>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>

//               <div>
//                 <h4 className="font-semibold flex items-center mb-3 text-gray-700">
//                   <Utensils className="w-4 h-4 mr-2 text-amber-500" />
//                   Onboard Services
//                 </h4>
//                 <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
//                   {OptionalServices && OptionalServices.length > 0 && (
//                     <div className="mt-3 pt-3 border-t border-orange-200">
//                       <h4 className="font-medium text-gray-900 mb-2 flex items-center text-sm">
//                         <Star className="w-4 h-4 mr-2 text-orange-500" /> Included Services
//                       </h4>
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         {OptionalServices.map((service, index) => {
//                           if (service?.Type !== "Branded Fares") {
//                             const name = service['common_v52_0:ServiceInfo']?.['common_v52_0:Description'] || service.Tag;
//                             const status = service.Chargeable === 'Included in the brand'
//                               ? 'Included'
//                               : service.Chargeable === 'Not offered'
//                               ? 'Not offered'
//                               : 'Available for charge';
//                             return (
//                               <div
//                                 key={index}
//                                 className="flex items-center p-2 bg-gray-50 rounded-lg text-xs text-gray-700"
//                               >
//                                 <span className="mr-2">{serviceIcons[name] || <Star className="w-4 h-4 text-orange-500" />}</span>
//                                 <div>
//                                   <p className="font-semibold">{name}</p>
//                                   <p className={`text-xs ${status === 'Included' ? 'text-green-600' : status === 'Not offered' ? 'text-gray-500' : 'text-orange-500'}`}>
//                                     {status}
//                                   </p>
//                                 </div>
//                               </div>
//                             );
//                           }
//                           return null;
//                         })}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </details>
//       </div>
//     </div>
//   );
// }

// export default FlightDetails;



