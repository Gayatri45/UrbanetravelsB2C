"use client"

import { useState, useRef, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import FlightDetails from "../../components/FlightDetails"
import BookingProgress from "../../components/BookingProgress"

// Import the createReservation function if it's not already imported
import {
  SeatMapping,
  merchandisingOfferReq,
  EmdIssuanceReq,
} from "../../api/api" // Adjust the path as needed

import {
  AlertCircle,
  Loader2,
  Percent,
  DollarSign,
  CheckCircle2,
  Plane,
  UserCircle,
  Armchair,
  Edit,
  CreditCard,
  ShoppingBag,
  ChevronRight,
  ChevronLeft,
  Gift,
  X,
  Award,
  User,
  ChevronDown,
  ChevronUp,
  Check,
  Shield,
  Sparkles,
  Briefcase,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building,
  Globe2,
  LocateFixed,
  Flag,
  Clock,
  Users,
  TrendingUp,
  Plus,
} from "lucide-react"

import TravelerDetails from "../../components/TravelerDetails"
import SeatMapSelection from "../../components/SeatMapSelection"
import FlightAddOns from "../../components/FlightAddOns"
import PriceSummary from "../../components/PriceSummary"
import FlightDetailsCombined from "../../components/FlightDetailsCombined"
import FlightDetailsMulticity from "../../components/FlightDetailsMulticity"
import { add } from "airline-codes"
import PriceSummaryWithMarkup from "../../components/PriceSummaryWithMarkup"
// Utility to generate a unique identifier for air segments
const generateSegmentIdentifier = (segments) => {
  if (!segments) return ''
   const segArray = Array.isArray(segments) ? segments : [segments]
   return segArray.map(seg => `${seg.Key || ''}_${seg.FlightNumber || ''}_${seg.DepartureTime || ''}`).join('|')
}    

const FlightBookingPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const data = location.state?.data || {}

  console.log(data)
  const [hostTokens, setHostTokens] = useState([])
  const tripType = data?.tripType;
  const isInternational = data?.isInternational;

  // const showSummaryView = location.state?.showSummaryView
  const [showSummaryView, setShowSummaryView] = useState(location.state?.showSummaryView || false)
  const paymentsummaryData = location.state?.summaryData || null

  // console.log("paymentsummaryData ",paymentsummaryData)
  // const returnFromPayment = location.state?.returnFromPayment || {}
  const [returnFromPayment, setReturnFromPayment] = useState(location.state?.returnFromPayment || false)

  // console.log(data)

  // Helper to compute step from URL or payment return
  const getStepFromUrl = () => {
      const searchParams = new URLSearchParams(location.search);
      const stepParam = searchParams.get("step");
      return stepParam ? Number.parseInt(stepParam, 10) : 1;
    // }
  };

  // ✅ initialize state with computed value (not function reference)
  const [currentStep, setCurrentStep] = useState(() => getStepFromUrl());

  const [travelers, setTravelers] = useState({
    adults: data.adults || 1,
    children: data.children || 0,
    infants: data.infants || 0,
  })

  const [passengerDetails, setPassengerDetails] = useState({
    adults: [],
    children: [],
    infants: [],
    contact: {    
    },
  })

  // Organize flight segments by group
  const flightSegmentsByGroup = {}
  const airItinerary = Array.isArray(data.airItinerary) ? data.airItinerary : [data.airItinerary] 
  airItinerary?.forEach((airSegment) => {
    const group = airSegment.Group
    if (!flightSegmentsByGroup[group]) {
      flightSegmentsByGroup[group] = []
    }
    flightSegmentsByGroup[group].push(airSegment)
  })
  // Create flight objects for each group
  const flightsByGroup = []
  Object.keys(flightSegmentsByGroup).forEach((group) => {
    const segments = flightSegmentsByGroup[group]
    flightsByGroup.push({
      pricingSolution: data.selectedPricingSolutions?.selectedPricingSolutions?.[group],
      airSegments: segments,
      group: group,
    })
  })

  const flightsGrouping = []
  let outboundFlights = null;
  let returnFlights = null;
  let segments = {
      pricingSolution: null,
      airSegments: null,    
  };
  let segmentForHostToken = [];
  
  if(tripType === "one-way"){
      if(isInternational){
        outboundFlights = {
         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.airItinerary?.['air:AirSegment'],
        }      
      segmentForHostToken.push(data.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing?.['common_v52_0:HostToken'])
      }else{
        outboundFlights = {
         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.airItinerary?.['air:AirSegment'],
        }  
      segmentForHostToken.push(data.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing?.['common_v52_0:HostToken'])
      }
  }else if(tripType === "round-trip"){
      if(isInternational){
       const outboundFlight = flightsByGroup.find((flight) => flight.group === "0") || {  
          airSegments: flightSegmentsByGroup["0"] || [],
        };
        const returnFlight = flightsByGroup.find((flight) => flight.group === "1") || {  
          airSegments: flightSegmentsByGroup["1"] || [],
        };
        segments.pricingSolution = data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing
        segments.airSegments = {
          outboundFlight,
          returnFlight
        };
        const selected = data.selectedPricingSolutions.selectedPricingSolutions[0];
        segmentForHostToken.push(selected?.pricing?.['common_v52_0:HostToken']);
      }else{
        outboundFlights = {
         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.airItinerary?.['air:AirSegment'],
        }  
        returnFlights = {
         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[1]?.pricing,
         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[1]?.airItinerary?.['air:AirSegment'],
        } 
        const solutions = data?.selectedPricingSolutions?.selectedPricingSolutions
        solutions.map((solution) =>{
            segmentForHostToken.push({
              segments : solution?.airItinerary?.['air:AirSegment'],
              hostToken: solution?.pricing?.['common_v52_0:HostToken']
            })    
        })       
        
      }
  }else if(tripType === "multi-city"){
      if(isInternational){
        // Dynamically gather all grouped segments with pricing
        const multiCitySegments = Object.keys(flightSegmentsByGroup)
          .sort((a, b) => Number(a) - Number(b)) // Ensure correct order
          .map((group) => {
            return {
              group,
              pricingSolution: data?.selectedPricingSolutions?.selectedPricingSolutions?.[group]?.pricing,
              airSegments: flightSegmentsByGroup[group],
            };
          });
        segments.pricingSolution = data?.selectedPricingSolutions?.selectedPricingSolutions?.[0]?.pricing;
        segments.airSegments = multiCitySegments;
        const selected = data.selectedPricingSolutions.selectedPricingSolutions[0];
        segmentForHostToken.push(selected?.pricing?.['common_v52_0:HostToken']);

      }else{
        const selectPricing = data?.selectedPricingSolutions?.selectedPricingSolutions     
        selectPricing.map((select) =>{
          flightsGrouping.push({
            pricingSolutions: select.pricing,
            airSegments: select.airItinerary?.['air:AirSegment']
          })
        })   
        
        const solutions = data?.selectedPricingSolutions?.selectedPricingSolutions
        solutions.map((solution) =>{
            segmentForHostToken.push({
              segments : solution?.airItinerary?.['air:AirSegment'],
              hostToken: solution?.pricing?.['common_v52_0:HostToken']
            })    
        })    
      }
  }

  // Cached data states
  const [seatData, setSeatData] = useState(paymentsummaryData ? paymentsummaryData?.seatData : null)
  const [seatDataCached, setSeatDataCached] = useState(paymentsummaryData ? paymentsummaryData?.seatDataCached : false)
  const [allMerchandisingOfferMap, setAllMerchandisingOfferMap] = useState(null)
  const [merchandisingCached, setMerchandisingCached] = useState(paymentsummaryData ? paymentsummaryData?.merchandisingCached : false)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [selectedSeats, setSelectedSeats] = useState(paymentsummaryData ? paymentsummaryData?.selectedSeats : {})
  const [addOns, setAddOns] = useState({
    meals: [],
    baggage: [],
    travelservices: [],
    seats: [],
    insurance: null,
    lounge: [],
    pets: [],
    mealorbeverage: [],
  })

  // Loading states for individual buttons
  const [buttonLoading, setButtonLoading] = useState({
    nextStep: false,
    prevStep: false,
    seatSelection: false,
    addOns: false,
    completeBooking: false,
    saveTraveler: false,
  })

  // New state for saved data and modals
  const [savedTravelerDetails, setSavedTravelerDetails] = useState(paymentsummaryData ? paymentsummaryData?.savedTravelerDetails : null)
  const [savedSeats, setSavedSeats] = useState(null)
  const [savedAddOns, setSavedAddOns] = useState(null)
  const [showSeatModal, setShowSeatModal] = useState(false)
  const [showAddOnsModal, setShowAddOnsModal] = useState(false)
  const [showTravelerModal, setShowTravelerModal] = useState(false)
  const [seatsSkipped, setSeatsSkipped] = useState(false)
  const [addOnsSkipped, setAddOnsSkipped] = useState(false)
  const [alloptionalServicewithSegmentRef, setAllOptionalServicesSegmentRef] = useState(paymentsummaryData ? paymentsummaryData?.alloptionalServicewithSegmentRef : [])
  const [alloptionalServicesBaggage, setAlloptionalServicesBaggage] = useState([])
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0)
  const [universalLocatorCode, setUniversalLocatorCode] = useState()
  const [carrierCodes, setCarrierCodes] = useState([])
  const [carrierLocatorCodes, setCarrierLocatorCodes] = useState([])

  const [carrierInfoList, setCarrierInfoList] = useState([])
  const [providerLocatorCode, setProviderLocatorCode] = useState()
  const [reservationlocatorCode, setReservationlocatorCode] = useState()

  const [isFetchingMerchandising, setIsFetchingMerchandising] = useState(false)
  const [merchandisingError, setMerchandisingError] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  
  const [traveler, setTraveler] = useState([])
  const [airSegmentsReserv, setAirSegmentsReserv] = useState(data.airItinerary)

  const travelerRef = useRef([])
  const airSegmentsRef = useRef([])

  const totalSteps = 5
  // ... (Previous state declarations remain unchanged)
  // New state to track the last segment identifier
  const [lastSegmentIdentifier, setLastSegmentIdentifier] = useState('')
  const [lastMerchandisingSegmentIdentifier, setLastMerchandisingSegmentIdentifier] = useState('')

  // Modified useEffect to detect changes in airSegmentsReserv
  useEffect(() => {
    const currentIdentifier = generateSegmentIdentifier(airSegmentsReserv)
    if (currentIdentifier && currentIdentifier !== lastSegmentIdentifier) {
      // Flight segments have changed, invalidate seat map cache
      setSeatData(null)
      setSeatDataCached(false)
      setSelectedSeats({})
      setSavedSeats(null)
      setAddOns(prev => ({ ...prev, seats: [] }))
      sessionStorage.removeItem('cachedSeatData')
      sessionStorage.removeItem('selectedSeats')
      setLastSegmentIdentifier(currentIdentifier)
    }
  }, [airSegmentsReserv, lastSegmentIdentifier])

  // Modified handleSeatMap to ensure it respects cache invalidation
  const handleSeatMap = async () => {
    // Check if seat data is already cached

    console.log(seatDataCached)
    console.log(seatData)

    if (seatDataCached && seatData) {
      console.log("Using cached seat data")
      setSuccessMessage("Seat map loaded from cache!")
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
      return
    }
    setIsLoading(true)
    setError(null)
   
    try {
      console.log(passengerDetails)
      console.log(airSegmentsReserv)
      // console.log(segmentForHostToken.pricingSolution?.['common_v52_0:HostToken'])
      // const hostTokens = segmentForHostToken.pricingSolution?.['common_v52_0:HostToken'];      
      // console.log(hostTokens)
      console.log(segmentForHostToken)
      const allSeatMaps = []
      // Handle both array and single object cases
      const segments = Array.isArray(airSegmentsReserv) ? airSegmentsReserv : [airSegmentsReserv]
      const travelers = [] 

     if(tripType == "one-way"){
        const requestData = {
          segments: segments,
          bookingTraveler: passengerDetails,
          traceId: data.traceId,
          hostTokens: segmentForHostToken,
        }

        try {
        console.log("Seat map request:", requestData)

          const seatMap = await SeatMapping(requestData);
        console.log("Seat map response:", seatMap)

          const seatRsp = seatMap?.data?.SeatMapRsp;

          if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
            console.warn("Seat map unavailable");
            // optionally show info to user, but continue
            return;
          }

          const searchTravelers = seatRsp['air:SearchTraveler'];
          const airsegments = Array.isArray(seatRsp['air:AirSegment'])
            ? seatRsp['air:AirSegment']
            : [seatRsp['air:AirSegment']];
            
          const airSegmentRef = airsegments.map((seg) => seg.Key);

          travelers.push({
            searchTravelers,
            airSegmentRef,
          });

          allSeatMaps.push(seatRsp);
        } catch (err) {
          console.error("Seat map error:", err?.response?.data || err.message);
          return;
        }
      //   const seatMap = await SeatMapping(requestData)

      //   console.log("Seat map Response:", seatMap)      
      //   const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler']; 
      //   const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
      //  let airSegmentRef = []
      //   airsegments.forEach((seg) =>{
      //     airSegmentRef.push(seg.Key)
      //   })

      //   // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
      //   travelers.push({
      //     searchTravelers,
      //     airSegmentRef
      //   });       
      //   allSeatMaps.push(seatMap.data.SeatMapRsp)
     }else if(tripType == "round-trip"){

      if(isInternational){
         const requestData = {
            segments: segments,
            bookingTraveler: passengerDetails,
            traceId: data.traceId,
            hostTokens: segmentForHostToken[0],
          }
          console.log("Seat map request:", requestData)
          try {
            const seatMap = await SeatMapping(requestData);
        console.log("Seat map response:", seatMap)

            const seatRsp = seatMap?.data?.SeatMapRsp;

            if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
              console.warn("Seat map unavailable");
              // optionally show info to user, but continue
              return;
            }

            const searchTravelers = seatRsp['air:SearchTraveler'];
            const airsegments = Array.isArray(seatRsp['air:AirSegment'])
              ? seatRsp['air:AirSegment']
              : [seatRsp['air:AirSegment']];
              
            const airSegmentRef = airsegments.map((seg) => seg.Key);

            travelers.push({
              searchTravelers,
              airSegmentRef,
            });

            allSeatMaps.push(seatRsp);
          } catch (err) {
            console.error("Seat map error:", err?.response?.data || err.message);
            return;
          }

          // const seatMap = await SeatMapping(requestData)

          // console.log("Seat map Response:", seatMap)      
          // const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler']; 
          // const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
          // let airSegmentRef = []
          // airsegments.forEach((seg) =>{
          //   airSegmentRef.push(seg.Key)
          // })

          // // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
          // travelers.push({
          //   searchTravelers,
          //   airSegmentRef
          // });       
          // allSeatMaps.push(seatMap.data.SeatMapRsp)
      }else{
      //    for (const segment of segmentForHostToken) {
      //     const requestData = {
      //       segments: segment.segments,
      //       bookingTraveler: passengerDetails,
      //       traceId: data.traceId,
      //       hostTokens: segment.hostToken,
      //     }

      //     console.log("Seat map request:", requestData)
      //     const seatMap = await SeatMapping(requestData)

      //     console.log("Seat map Response:", seatMap)      
      //     const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler']; 
      //     const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
      //    let airSegmentRef = []
      //     airsegments.forEach((seg) =>{
      //       airSegmentRef.push(seg.Key)
      //     })

      //     // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
      //     travelers.push({
      //       searchTravelers,
      //       airSegmentRef
      //     });       
      //     allSeatMaps.push(seatMap.data.SeatMapRsp)
      //  }
      for (const segment of segmentForHostToken) {
          const requestData = {
            segments: segment.segments,
            bookingTraveler: passengerDetails,
            traceId: data.traceId,
            hostTokens: segment.hostToken,
          };

          console.log("Seat map request:", requestData);
          try {
            const seatMap = await SeatMapping(requestData);
            console.log("Seat map response:", seatMap)

            const seatRsp = seatMap?.data?.SeatMapRsp;

            if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
              console.warn("Seat map unavailable for segment", segment);
              continue; // skip this segment
            }

            const searchTravelers = seatRsp['air:SearchTraveler'];
            const airsegments = Array.isArray(seatRsp['air:AirSegment'])
              ? seatRsp['air:AirSegment']
              : [seatRsp['air:AirSegment']];
              
            const airSegmentRef = airsegments.map((seg) => seg.Key);

            travelers.push({
              searchTravelers,
              airSegmentRef,
            });

            allSeatMaps.push(seatRsp);
          } catch (err) {
            console.error("Seat map failed for segment:", segment, err?.response?.data || err.message);
            // Skip on seat map failure for this segment
          }
        }

      }
     }else if(tripType === "multi-city"){
      if(isInternational){
         const requestData = {
            segments: segments,
            bookingTraveler: passengerDetails,
            traceId: data.traceId,
            hostTokens: segmentForHostToken,
          }
          console.log("Seat map request:", requestData)
          try {
              const seatMap = await SeatMapping(requestData);
              console.log("Seat map response:", seatMap)

              const seatRsp = seatMap?.data?.SeatMapRsp;

              if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
                console.warn("Seat map unavailable");
                // optionally show info to user, but continue
                return;
              }

              const searchTravelers = seatRsp['air:SearchTraveler'];
              const airsegments = Array.isArray(seatRsp['air:AirSegment'])
                ? seatRsp['air:AirSegment']
                : [seatRsp['air:AirSegment']];
                
              const airSegmentRef = airsegments.map((seg) => seg.Key);

              travelers.push({
                searchTravelers,
                airSegmentRef,
              });

              allSeatMaps.push(seatRsp);
            } catch (err) {
              console.error("Seat map error:", err?.response?.data || err.message);
              return;
            }
          // const seatMap = await SeatMapping(requestData)

          // console.log("Seat map Response:", seatMap)      
          // const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler']; 
          // const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
          // let airSegmentRef = []
          // airsegments.forEach((seg) =>{
          //   airSegmentRef.push(seg.Key)
          // })

          // // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
          // travelers.push({
          //   searchTravelers,
          //   airSegmentRef
          // });       
          // allSeatMaps.push(seatMap.data.SeatMapRsp)
      }else{
      //    for (const segment of segmentForHostToken) {
      //     const requestData = {
      //       segments: segment.segments,
      //       bookingTraveler: passengerDetails,
      //       traceId: data.traceId,
      //       hostTokens: segment.hostToken,
      //     }

      //     console.log("Seat map request:", requestData)
      //     const seatMap = await SeatMapping(requestData)

      //     console.log("Seat map Response:", seatMap)      
      //     const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler']; 
      //     const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
      //    let airSegmentRef = []
      //     airsegments.forEach((seg) =>{
      //       airSegmentRef.push(seg.Key)
      //     })

      //     // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
      //     travelers.push({
      //       searchTravelers,
      //       airSegmentRef
      //     });       
      //     allSeatMaps.push(seatMap.data.SeatMapRsp)
      //  }
      for (const segment of segmentForHostToken) {
        const requestData = {
          segments: segment.segments,
          bookingTraveler: passengerDetails,
          traceId: data.traceId,
          hostTokens: segment.hostToken,
        };

        console.log("Seat map request:", requestData);
        try {
          const seatMap = await SeatMapping(requestData);
        console.log("Seat map response:", seatMap)

          const seatRsp = seatMap?.data?.SeatMapRsp;

          if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
            console.warn("Seat map unavailable for segment", segment);
            continue; // skip this segment
          }

          const searchTravelers = seatRsp['air:SearchTraveler'];
          const airsegments = Array.isArray(seatRsp['air:AirSegment'])
            ? seatRsp['air:AirSegment']
            : [seatRsp['air:AirSegment']];
            
          const airSegmentRef = airsegments.map((seg) => seg.Key);

          travelers.push({
            searchTravelers,
            airSegmentRef,
          });

          allSeatMaps.push(seatRsp);
        } catch (err) {
          console.error("Seat map failed for segment:", segment, err?.response?.data || err.message);
          // Skip on seat map failure for this segment
        }
      }

      }
     }    
      setTraveler(travelers)
      setSeatData(allSeatMaps)
      setSeatDataCached(true)
      // Show success message
      setSuccessMessage("Seat map loaded successfully!")
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
    } catch (error) {
      console.error("Error fetching Seat map:", error)
      setError("Failed to load seat map: " + (error.message || "Unknown error"))
    } finally {
      setIsLoading(false)
    }
  }
  
  // Modified handleSeatModalContinue to properly manage loading states
  const handleSeatModalContinue = async () => {
    setButtonLoading((prev) => ({ ...prev, seatSelection: true }))
    console.log("Seat skip is false")
    setSeatsSkipped(false)
    try {
      await handleSeatMap() // This will fetch new data if cache was invalidated
      setShowSeatModal(false)
      setCurrentStep(3)
    } catch (error) {
      console.error("Error loading seat map:", error)
      // Don't close modal if there's an error
    } finally {
      setButtonLoading((prev) => ({ ...prev, seatSelection: false }))
    }
  }

  useEffect(() => {
    const currentIdentifier = generateSegmentIdentifier(airSegmentsReserv)
    if (currentIdentifier && currentIdentifier !== lastMerchandisingSegmentIdentifier) {
      setAllOptionalServicesSegmentRef([])
      setMerchandisingCached(false)
      setAddOns({
        meals: [],
        baggage: [],
        travelservices: [],
        seats: [],
        insurance: null,
        lounge: [],
        pets: [],
        mealorbeverage: [],
      })
      setAlloptionalServicesBaggage([])
      sessionStorage.removeItem('cachedMerchandising')
      setLastMerchandisingSegmentIdentifier(currentIdentifier)
    }
  }, [airSegmentsReserv, lastMerchandisingSegmentIdentifier])

  // Update URL when step changes
  useEffect(() => {
    const currentUrl = `${location.pathname}?step=${currentStep}`
    const currentSearch = new URLSearchParams(location.search).get("step")

    if (currentSearch !== String(currentStep)) {
      navigate(currentUrl, {
        replace: true,
        state: location.state,
      })
    }
  }, [currentStep, navigate, location.pathname, location.search, location.state])

  // Update step from URL on location change
  useEffect(() => {
    setCurrentStep(getStepFromUrl())
  }, [location.search])

  // Load saved data from sessionStorage on initial load
  useEffect(() => {
    const loadSavedData = () => {
      try {
        const savedPassengerDetails = sessionStorage.getItem("passengerDetails")
        const savedSelectedSeats = sessionStorage.getItem("selectedSeats")
        const savedAddOns = sessionStorage.getItem("addOns")
        const savedTravelerDetails = sessionStorage.getItem("savedTravelerDetails")
        const savedSeatsSkipped = sessionStorage.getItem("seatsSkipped")
        const savedAddOnsSkipped = sessionStorage.getItem("addOnsSkipped")
        const cachedSeatData = sessionStorage.getItem("cachedSeatData")
        const cachedMerchandising = sessionStorage.getItem("cachedMerchandising")

        if (savedPassengerDetails) setPassengerDetails(JSON.parse(savedPassengerDetails))
        if (savedSelectedSeats) setSelectedSeats(JSON.parse(savedSelectedSeats))
        if (savedAddOns) setAddOns(JSON.parse(savedAddOns))
        if (savedTravelerDetails) setSavedTravelerDetails(JSON.parse(savedTravelerDetails))
        if (savedSeatsSkipped) setSeatsSkipped(JSON.parse(savedSeatsSkipped))
        if (savedAddOnsSkipped) setAddOnsSkipped(JSON.parse(savedAddOnsSkipped))

        // Load cached API data
        if (cachedSeatData) {
          setSeatData(JSON.parse(cachedSeatData))
          setSeatDataCached(true)
        }
        if (cachedMerchandising) {
          setAllOptionalServicesSegmentRef(JSON.parse(cachedMerchandising))
          setMerchandisingCached(true)
        }
      } catch (error) {
        console.error("Error loading saved data:", error)
      }
    }

    loadSavedData()
  }, [])

  // Save data to sessionStorage when it changes
  useEffect(() => {
    if (passengerDetails) sessionStorage.setItem("passengerDetails", JSON.stringify(passengerDetails))      
    if (selectedSeats) sessionStorage.setItem("selectedSeats", JSON.stringify(selectedSeats))
    if (addOns) sessionStorage.setItem("addOns", JSON.stringify(addOns))
    if (savedTravelerDetails) sessionStorage.setItem("savedTravelerDetails", JSON.stringify(savedTravelerDetails))
    sessionStorage.setItem("seatsSkipped", JSON.stringify(seatsSkipped))
    sessionStorage.setItem("addOnsSkipped", JSON.stringify(addOnsSkipped))

    // Cache API data
    if (seatData && seatDataCached) {
      sessionStorage.setItem("cachedSeatData", JSON.stringify(seatData))
    }
    if (alloptionalServicewithSegmentRef && merchandisingCached) {
      sessionStorage.setItem("cachedMerchandising", JSON.stringify(alloptionalServicewithSegmentRef))
    }
  }, [
    passengerDetails,
    selectedSeats,
    addOns,
    savedTravelerDetails,
    seatsSkipped,
    addOnsSkipped,
    seatData,
    seatDataCached,
    alloptionalServicewithSegmentRef,
    merchandisingCached,
  ])

  const handleSeatSelection = (allSeats) => {
    console.log("Selected seats:", allSeats)

    // Update the selectedSeats state with all the seat selections from all segments
    setSelectedSeats(allSeats)
    setSavedSeats(allSeats)

    // Calculate total seat prices for all segments
    const seatAddOns = []

    // Process each segment's seats
    Object.keys(allSeats).forEach((segmentId) => {
      const segmentSeats = allSeats[segmentId]

      // Add each seat as an add-on
      segmentSeats.forEach((seat) => {
        seatAddOns.push({
          id: `${segmentId}-${seat.passengerId}-${seat.seatNumber}`,
          type: "seat",
          name: `Seat ${seat.seatNumber}`,
          description: `${seat.segmentInfo?.origin || ""} to ${seat.segmentInfo?.destination || ""} for ${seat.passengerName}`,
          price: seat.price,
          passenger: seat.passengerName,
          flight: `${seat.segmentInfo?.carrier || ""} ${seat.segmentInfo?.flightNumber || ""}`,
        })
      })
    })

    // Update the seats in the addOns state
    setAddOns((prev) => ({
      ...prev,
      seats: seatAddOns,
    }))

    // Show success message
    setSuccessMessage("Seats selected successfully!")
    setShowSuccessMessage(true)
    setTimeout(() => setShowSuccessMessage(false), 3000)
  }

  const stripCurrency = (priceString) => {
    if (!priceString) return 0;
    return Number.parseFloat(priceString.replace(/[^\d.]/g, ""));
  };

  const[totalAddons, setTotalAddons] = useState(0)

  const handleAddOnChange = (serviceType, travelerKey, travelerRef, optionalService, isSelected) => {
    console.log("handleAddOnChange called:", serviceType, travelerRef, travelerKey, isSelected);
    console.log("Optional service:", optionalService);

    const serviceTypeKey = serviceType.toLowerCase();

    setAddOns((prev) => {
      const prevServices = prev[serviceTypeKey] || {};

      // For insurance, handle as a single selection
      if (serviceTypeKey === "insurance") {
        return { ...prev, insurance: isSelected ? optionalService : null };
      }

      // For other services, handle per traveler
      return {
        ...prev,
        [serviceTypeKey]: {
          ...prevServices,
          [travelerKey]: isSelected ? optionalService : undefined,
        },
      };
    });

    // --- Amount calculation ---
    const amount = stripCurrency(optionalService?.optionalService?.TotalPrice) || 0;

    setTotalAddons((prevTotal) => {
      let updatedTotal = prevTotal;

      // Check if there was a previously selected service for this travelerKey
      const prevServices = addOns[serviceTypeKey] || {};
      const previousService = prevServices[travelerKey];

      // If a previous service exists and the new selection is different, subtract its price
      if (previousService && isSelected && previousService.id !== optionalService.id) {
        const previousAmount = stripCurrency(previousService?.optionalService?.TotalPrice) || 0;
        updatedTotal -= previousAmount;
      }

      // Add or subtract the current service's amount based on isSelected
      updatedTotal = isSelected ? updatedTotal + amount : updatedTotal - amount;

      console.log(updatedTotal)

      return updatedTotal;
    });

    // Handle backend list (unchanged)
    if (
      serviceTypeKey === "baggage" ||
      serviceTypeKey === "lounge" ||
      serviceTypeKey === "travelservices" ||
      serviceTypeKey === "mealorbeverage" ||
      serviceTypeKey === "pets"
    ) {
      if (isSelected) {
        const optionalServiceSegRef = {
          segmentRef: optionalService.segmentRef,
          optionalServices: optionalService.optionalService,
        };
        setAlloptionalServicesBaggage((prev) => [...prev, optionalServiceSegRef]);
        setSuccessMessage(`${serviceType} add-on selected successfully!`);
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      } else {
        setAlloptionalServicesBaggage((prev) =>
          prev.filter(
            (service) =>
              !(
                service.segmentRef === optionalService.segmentRef &&
                service.optionalServices?.Key === optionalService.optionalService?.Key
              )
          )
        );
        setSuccessMessage(`${serviceType} add-on removed successfully!`);
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      }
    }
  };
  
  const handleNextStep = async () => {
    if (currentStep === 2) {
      // Save traveler details and create reservation
      try {
        setButtonLoading((prev) => ({ ...prev, saveTraveler: true }))
        setSavedTravelerDetails(passengerDetails)
        // await handleCreateReservation()
        // Show seat selection modal
        setShowSeatModal(true)
        // Show success message
        setSuccessMessage("Reservation created successfully!")
        setShowSuccessMessage(true)
        setTimeout(() => setShowSuccessMessage(false), 3000)
      } catch (err) {
        console.error("Failed to create reservation:", err)
        setError("Failed to create reservation: " + (err.message || "Unknown error"))
      } finally {
        setButtonLoading((prev) => ({ ...prev, saveTraveler: false }))
      }
    } else {
      setButtonLoading((prev) => ({ ...prev, nextStep: true }))
      console.log(currentStep)
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps))
      setTimeout(() => {
        setButtonLoading((prev) => ({ ...prev, nextStep: false }))
      }, 500)
    }
  }

  const handlePrevStep = () => {
    setButtonLoading((prev) => ({ ...prev, prevStep: true }));

    if (showSummaryView && currentStep === 4 ) {
      // If in summary view, go back to Add-ons (step 4) if not skipped, else to Seat Selection (step 3)
      setShowSummaryView(false);
      if (addOnsSkipped) {
        setCurrentStep(3); // Go to Seat Selection if add-ons were skipped
        if (seatsSkipped) {
          setCurrentStep(2); // Go to Traveler Details if both add-ons and seats were skipped
        }
      } else {
        setCurrentStep(4); // Go to Add-ons
      }
    } else if (showSeatModal) {
      // If seat modal is open, close it and stay on step 2
      setShowSeatModal(false);
      setCurrentStep(2);
    } else if (showAddOnsModal) {
      // If add-ons modal is open, close it and go to step 2 (Traveler Details) or 3 (Seat Selection)
      setShowAddOnsModal(false);
      setCurrentStep(seatsSkipped ? 2 : 3);
    } else {
      // Default case: go to previous step, but not below step 1
      setCurrentStep((prev) => Math.max(prev - 1, 1));
    }

    setTimeout(() => {
      setButtonLoading((prev) => ({ ...prev, prevStep: false }));
    }, 500);
  };

  // ======================

  const handleMerchandisingOfferMap = async () => {
    // Check if merchandising data is already cached
    if (merchandisingCached && alloptionalServicewithSegmentRef.length > 0) {
      console.log("Using cached merchandising data")
      setSuccessMessage("Add-ons loaded from cache!")
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
      return
    }

    setIsFetchingMerchandising(true)
    setMerchandisingError(null)
    setError(null)

    try {
      // Handle both array and single object cases
      const segments = Array.isArray(airSegmentsReserv) ? airSegmentsReserv : [airSegmentsReserv]
      const alloptionalServicewithSegmentRef = []

      console.log(carrierCodes)
      console.log(carrierLocatorCodes)
      console.log(carrierInfoList)
      console.log(traveler)
      console.log(passengerDetails)
      for (const segment of segments) {
        // const travelers = traveler.filter((t) => t.airSegmentRef === segment.Key);
        const requestData = {
          segment,
          bookingTraveler: passengerDetails,
          traceId: data.traceId,
        }
        console.log("merchandisingOffer Request", requestData)
        try {
          const response = await merchandisingOfferReq(requestData)
          console.log("merchandisingOffer Response", response)
          const optionalServices = response.data?.airMerchandisingOfferAvailabilityRsp?.["air:OptionalServices"]
          const airsegment = response.data?.airMerchandisingOfferAvailabilityRsp?.["air:AirSolution"]?.['air:AirSegment']
          const searchTravelers = response.data?.airMerchandisingOfferAvailabilityRsp?.["air:AirSolution"]?.['air:SearchTraveler']
          alloptionalServicewithSegmentRef.push({
            segmentRef: segment.Key,
            optionalServices: optionalServices || [],
            airsegment,
            searchTravelers,
            segmentInfo: {
              origin: airsegment.Origin,
              destination: airsegment.Destination,
              carrier: airsegment.Carrier,
              flightNumber: airsegment.FlightNumber,
              departureTime: airsegment.DepartureTime || new Date().toISOString(),
              cabinClass: airsegment.CabinClass || "Economy",
            }
          })
        } catch (error) {
          console.error("Error during merchandisingOfferReq:", error)
        }
      }

      console.log("All optional services:", alloptionalServicewithSegmentRef)
      setAllOptionalServicesSegmentRef(alloptionalServicewithSegmentRef)
      setMerchandisingCached(true)

      // Show success message
      setSuccessMessage("Add-ons loaded successfully!")
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)

      return alloptionalServicewithSegmentRef
    } catch (error) {
      console.error("Error fetching merchandising offers:", error)
      setMerchandisingError(error.message || "Failed to load add-on options")
      setError("Failed to load add-on options: " + (error.message || "Unknown error"))
      throw error
    } finally {
      setIsFetchingMerchandising(false)
    }
  }

  const handleEmdInssuanceReq = async (
    SupplierCode,
    segments,
    CreditCardAuth,
    FormOfPayment,
    ticketsAndTravelers,
    optionalServices,
    BookingTravelersSSR,
  ) => {
    setIsLoading(true)
    setError(null)

    try {
      console.log(SupplierCode)
      console.log(segments)
      console.log(CreditCardAuth)
      console.log(FormOfPayment)
      console.log(ticketsAndTravelers)

      console.log(optionalServices)
      console.log(BookingTravelersSSR)

      const BookingTravelersSSRs = Array.isArray(BookingTravelersSSR) ? BookingTravelersSSR : [BookingTravelersSSR]
      const OptionalServices = Array.isArray(optionalServices) ? optionalServices : [optionalServices]

      console.log(BookingTravelersSSRs)

      // Step 1: Group optional services by BookingTravelerRef and Type
      const groupedServices = {}

      for (const service of OptionalServices) {
        const travelerRef = service?.["common_v52_0:ServiceData"]?.BookingTravelerRef
        const type = service.Type

        if (!travelerRef || !type) continue

        const key = `${travelerRef}_${type}`
        if (!groupedServices[key]) {
          groupedServices[key] = {
            travelerRef,
            type,
            services: [],
          }
        }
        groupedServices[key].services.push(service)
      }

      // Step 2: Iterate over grouped services and run one EMD request per traveler + type
      for (const key in groupedServices) {
        const group = groupedServices[key]

        const matchingTicket = ticketsAndTravelers.find((ticket) => ticket.BookingTravelerKey === group.travelerRef)

        const checkForASVC = BookingTravelersSSRs.find(
          (bookingtraveler) => bookingtraveler.Key === matchingTicket.BookingTravelerKey,
        )

        if (!matchingTicket) continue

        if (!checkForASVC) continue

        console.log(checkForASVC?.["common_v52_0:SSR"])
        console.log(group.services)

        const bookingSSR = checkForASVC?.["common_v52_0:SSR"]
        const checkServiceIsKDORHD = []

        group.services.map((service) => {

          let bookingTravelerSSR = null;

          if(service?.ServiceStatus === "Confirmed"){
            bookingTravelerSSR = bookingSSR.find(
              (booking) => booking.Key === service?.["common_v52_0:ServiceData"]?.["common_v52_0:SSRRef"]?.Key,
            )
          }
          console.log(bookingTravelerSSR)
          if(bookingTravelerSSR){
            if (bookingTravelerSSR.Status === "KD" || "HD") {
              checkServiceIsKDORHD.push(service)
            }
          }
        })
        console.log(checkServiceIsKDORHD)
        const requestData = {
          universalLocatorCode,
          providerLocatorCode,
          SupplierCode,
          ticketNumber: matchingTicket.TicketNumber,
          segments,
          traceId: data.traceId,
          FormOfPayment,
          optionalServices: checkServiceIsKDORHD, // Pass all services of that type
        }

        console.log("Grouped EMD Issuance Request", requestData)
        try {
          const response = await EmdIssuanceReq(requestData)
          console.log("Grouped EMD Issuance Response", response)
        } catch (error) {
          console.error("Grouped EMD Issuance Failed", error)
        }
      }
      // Show success message
      setSuccessMessage("EMD issuance completed successfully!")
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
    } catch (error) {
      console.error("Error in EMD issuance:", error)
      setError("EMD issuance failed: " + (error.message || "Unknown error"))
      throw error
    } finally {
      setIsLoading(false)
    }
  }
  // =============   

  const handleSeatModalSkip = () => {
    setShowSeatModal(false)
    setSeatsSkipped(true)
    setShowAddOnsModal(true)
  }

  const handleAddOnsModalContinue = async () => {
    setShowAddOnsModal(false)
    console.log("set AddsOns Skipped is false");
    setAddOnsSkipped(false)
    setButtonLoading((prev) => ({ ...prev, addOns: true }))
    await handleMerchandisingOfferMap()
    setCurrentStep(4)
    setButtonLoading((prev) => ({ ...prev, addOns: false }))
  }

  const handleAddOnsModalSkip = async () => {
    setShowAddOnsModal(false)
    setAddOnsSkipped(true)

    const nextAddOnsSkipped = true // we just set this
    const nextSeatsSkipped = seatsSkipped // assuming this is already up to date

    console.log("addOnsSkipped (will be):", nextAddOnsSkipped)

    if (nextSeatsSkipped && nextAddOnsSkipped) {
      setShowSummaryView(true)
      setCurrentStep(4)
    } else {
      if (currentStep === 3) {
        setShowSummaryView(true)
        setCurrentStep(4)
      }
    }
  }

  const handleContinueToAddOnsFromStep3 = () => {
    console.log("selectedSeats ", selectedSeats)
    if (Object.keys(selectedSeats).length === 0) {
      console.log("selectedSeats is empty");
      console.log("Seat skipped is true")
      setSeatsSkipped(true)
    }
    setShowAddOnsModal(true)
  }

  const handleCompleteBookingClick = () => {
    console.log("All optional services baggage:", alloptionalServicesBaggage)
    if (alloptionalServicesBaggage.length === 0) {
      console.log("No optional services baggage found");
      console.log("skipped adds ons is true")
      setAddOnsSkipped(true)
    }
    setShowSummaryView(true)
    setCurrentStep(5)
    // handleNavigateAddMarkUpPage();
  }

  const navigateToSeatSelection = (segmentId = null) => {
    handleSeatModalContinue()
    // Store current state so we can return to add-ons tab
    setSavedAddOns(addOns)
    setShowSummaryView(false)

    // Navigate to seat selection step
    setCurrentStep(3)

    // If a specific segment ID was provided, set that as the active segment
    if (segmentId !== null) {
      setActiveSegmentIndex(Number.parseInt(segmentId))
    }
  }

  const navigateToAddOns = () => {
    setAddOnsSkipped(false)
    handleAddOnsModalContinue()
    setShowSummaryView(false)
    setCurrentStep(4)
  }

  const editTravelerDetails = () => {
    // Set passenger details to the saved details for editing
    setPassengerDetails(savedTravelerDetails)
    // Go back to step 2 (traveler details step)
    setCurrentStep(2)
    setShowSummaryView(false)
  }

  const saveTravelerDetailsFromModal = (details) => {
    setPassengerDetails(details)
    setSavedTravelerDetails(details)
    setShowTravelerModal(false)

    // Show success message
    setSuccessMessage("Traveler details saved successfully!")
    setShowSuccessMessage(true)
    setTimeout(() => setShowSuccessMessage(false), 3000)
  }

  const calculateFlightTotal = () => {
    const amount = data?.selectedPricingSolutions?.totalAmount || 0;
    return amount;//Number(amount).toFixed(2); // e.g., "123.00"
  }

  const calculatePriceForEachTravelers = (travelers) => {
    const solutions = data?.selectedPricingSolutions?.selectedPricingSolutions;

    if (!solutions || !Array.isArray(solutions)) {
      console.warn("No pricing solutions found or solutions is not an array.");
      return [];
    }

    const results = solutions.map((solution) => {
      const pricingInfoArray = Array.isArray(solution?.pricing?.["air:AirPricingInfo"])
        ? solution?.pricing?.["air:AirPricingInfo"]
        : [solution?.pricing?.["air:AirPricingInfo"]];

      const resultMap = {
        ADT: { type: "Adult", count: 0, totalPrice: 0, origin: '', destination: '' },
        CNN: { type: "Child", count: 0, totalPrice: 0, origin: '', destination: '' },
        INF: { type: "Infant", count: 0, totalPrice: 0, origin: '', destination: '' },
      };

      pricingInfoArray.forEach((pricing) => {
        const passengerTypes = pricing?.["air:PassengerType"];
        const totalPrice = Number.parseFloat(pricing?.TotalPrice?.replace(/[^\d.]/g, "") || 0);

        const passengerArray = Array.isArray(passengerTypes) ? passengerTypes : [passengerTypes];

        passengerArray.forEach((pt) => {
          const code = pt?.Code;
          const quantity = Number.parseInt(pt?.Quantity || 1);

          if (resultMap[code]) {
            resultMap[code].count += quantity;
            resultMap[code].totalPrice += totalPrice * quantity;
            resultMap[code].origin = solution?.selectedFare?.origin || '';
            resultMap[code].destination = solution?.selectedFare?.destination || '';
          }
        });
      });

      const travelerCounts = {
        ADT: travelers?.adults || 0,
        CNN: travelers?.children || 0,
        INF: travelers?.infants || 0,
      };

      Object.keys(travelerCounts).forEach((code) => {
        if (travelerCounts[code] > resultMap[code].count) {
          const diff = travelerCounts[code] - resultMap[code].count;
          resultMap[code].count += diff;
        }
      });

      const result = Object.values(resultMap)
        .filter((entry) => entry.count > 0)
        .map((entry) => ({
          type: entry.type,
          count: entry.count,
          totalPrice: entry.totalPrice.toFixed(2),
          origin: entry.origin,
          destination: entry.destination,
        }));

      return result;
    });

    // console.log(results);
    return results;
  };

  const calculateSeatsTotal = () => {
    let total = 0
    Object.values(selectedSeats).forEach((segmentSeats) => {
      segmentSeats.forEach((seat) => {
        total += seat.price || 0
      })
    })
    return total
  }
  // Calculate total selected seats
  let totalSelectedSeats = Object.values(selectedSeats).reduce((total, segmentSeats) => {
    return total + (segmentSeats?.length || 0)
  }, 0)

  let totalAddOnsSelected = Object.keys(addOns).reduce((total, key) => {
      // if (key === "insurance") {
      //   return total + (addOns.insurance ? 1 : 0)
      // }      

      // if (key != "seats" && key !=  "insurance") {
      //   return total // skip seats
      // }

      // console.log(key)
      let serviceEntries = null;
      // console.log(addOns[key])
      if (key != "seats" && key !=  "insurance") {
       serviceEntries = addOns[key]
      }
      // console.log(serviceEntries)
      
      if (serviceEntries && typeof serviceEntries === "object") {
        return total + Object.keys(serviceEntries).length
      }

      return total
    }, 0)

  const calculateAddOnsTotal = (addOns) => {
      let total = 0

      // Loop through each service type (like lounge, insurance, etc.)
      for (const serviceType in addOns) {
        const serviceItems = addOns[serviceType]

        if (Array.isArray(serviceItems)) {
          serviceItems.forEach((item) => {
            const price = Number(item?.price || item?.optionalService?.TotalPrice?.replace(/[^\d.]/g, '') || 0)
            total += price
          })
        } else if (serviceItems && typeof serviceItems === "object") {
          // For single selection types like insurance
          const price = Number(serviceItems?.price || serviceItems?.optionalService?.TotalPrice?.replace(/[^\d.]/g, '') || 0)
          total += price
        }
      }

      return total
   }

  const flightTotal = calculateFlightTotal()
  const addOnsTotal = calculateAddOnsTotal()
  const seatsTotal = calculateSeatsTotal()
  const travelerPrice = calculatePriceForEachTravelers()
  let totalPrice = paymentsummaryData ? paymentsummaryData?.totalPrice : flightTotal + seatsTotal + totalAddons 
  const [showModal, setShowModal] = useState(false)
  const [useGST, setUseGST] = useState(false)
  const [errors, setErrors] = useState({
    adults: [],
    children: [],
    infants: [],
    contact: {},
  })

  const [localPassengerDetails, setLocalPassengerDetails] = useState({
    adults: [],
    children: [],
    infants: [],
    contact: {
      email: "",
      phone: "",
      gstNumber: "",
      gstCompanyName: "",
      gstAddress: "",
      gstArea: "",
      gstCity: "",
      gstPostalCode: "",
      gstEmail: "",
      gstPhoneNumber: "",
    },
  })
 
  // Validation functions
  const validateEmail = (email) => {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  const validatePassportNumber = (passportNumber) => {
    if (!passportNumber) return false;
    const passportRegex = /^[A-Za-z0-9]{6,12}$/;
    return passportRegex.test(passportNumber);
  }

  const validateFrequentFlyerNumber = (frequentFlyerNo) => {
    if (!frequentFlyerNo) return true; // Optional field
    const ffRegex = /^[A-Za-z0-9]{6,20}$/;
    return ffRegex.test(frequentFlyerNo);
  }

  const validateGSTNumber = (gstNumber) => {
    if (!gstNumber) return true; // Optional if not using GST
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gstNumber);
  }

  const validateExpiryDate = (expiryDate, travelDate) => {
    if (!expiryDate || !travelDate) return false;
      // Parse expiryDate (format: ddMMMyy, e.g., "01JAN27")
      const months = {
        JAN: 0,
        FEB: 1,
        MAR: 2,
        APR: 3,
        MAY: 4,
        JUN: 5,
        JUL: 6,
        AUG: 7,
        SEP: 8,
        OCT: 9,
        NOV: 10,
        DEC: 11,
      };
      const day = parseInt(expiryDate.slice(0, 2), 10);
      const monthStr = expiryDate.slice(2, 5).toUpperCase();
      const yearStr = expiryDate.slice(5, 7);
      const month = months[monthStr];
      if (month === undefined) return false; // Invalid month
      const year = parseInt(`20${yearStr}`, 10); // Assume 20xx for yy format
      const expiryDateDate = new Date(year, month, day);

      // Parse travelDate (assume format: YYYY-MM-DD or ISO string)
      const travel = new Date(travelDate);

      // Check if dates are valid
      if (isNaN(expiryDateDate) || isNaN(travel)) return false;

      // Calculate the date 6 months after travelDate
      const minValidExpiryDate = new Date(travel);
      minValidExpiryDate.setMonth(travel.getMonth() + 6);

      // Return true if expiryDate is on or after minValidExpiryDate
      return expiryDateDate >= minValidExpiryDate;
  };

  const validateAdultAge = (dob, travelDate) => {
    if (!dob || !travelDate) return false;
    const monthMap = {
      JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
      JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11
    };

    let parsedDob;

    // Clean and normalize DOB string
    const cleanDob = dob.replace(/\s+/g, '').toUpperCase();

    // Match pattern like "20SEP07"
    const dobMatch = cleanDob.match(/^(\d{2})([A-Z]{3})(\d{2})$/);
    if (dobMatch) {
      const [, dayStr, monthStr, yearStr] = dobMatch;
      const day = parseInt(dayStr, 10);
      const month = monthMap[monthStr];

      // Handle 2-digit year (assume year >= 1950 is 19xx, otherwise 20xx)
      let year = parseInt(yearStr, 10);
      year += year >= 50 ? 1900 : 2000;

      parsedDob = new Date(year, month, day);
    } else {
      parsedDob = new Date(dob); // fallback
    }

    const travel = new Date(travelDate);

    if (isNaN(parsedDob.getTime()) || isNaN(travel.getTime())) return false;

    const ageInYears = (travel - parsedDob) / (1000 * 60 * 60 * 24 * 365.25);
    return ageInYears >= 12;
  };

  const validateChildAge = (dob, travelDate) => {

    console.log(dob)
    console.log(travelDate)
    if (!dob || !travelDate) return false;
    const dobDate = new Date(dob);
    const travel = new Date(travelDate);

    console.log(dobDate)
    console.log(travel)
    const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);

    console.log(ageInYears)
    return ageInYears >= 2 && ageInYears < 12;
  }

  const validateInfantAge = (dob, travelDate) => {
    if (!dob || !travelDate) return false;
    const dobDate = new Date(dob);
    const travel = new Date(travelDate);
    const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25);
    return ageInYears < 2;
  }

  const validateUniqueNames = (passengerDetails) => {
    const allPassengers = [
      ...passengerDetails.adults.map((p, i) => ({ ...p, type: 'adults', index: i })),
      ...passengerDetails.children.map((p, i) => ({ ...p, type: 'children', index: i })),
      ...passengerDetails.infants.map((p, i) => ({ ...p, type: 'infants', index: i })),
    ];
    const nameSet = new Set();
    const duplicates = [];

    allPassengers.forEach((passenger, index) => {
      const fullName = `${passenger.title} ${passenger.firstName} ${passenger.lastName}`.trim().toLowerCase();
      if (nameSet.has(fullName)) {
        duplicates.push({ type: passenger.type, index: passenger.index, fullName });
      } else {
        nameSet.add(fullName);
      }
    });

    return duplicates;
  }

  const validateForm = () => {
    const newErrors = {
      adults: Array(localPassengerDetails.adults.length).fill({}),
      children: Array(localPassengerDetails.children.length).fill({}),
      infants: Array(localPassengerDetails.infants.length).fill({}),
      contact: {},
    };

    localPassengerDetails.adults.forEach((adult, index) => {
      const adultErrors = {};
      if (!adult.title) adultErrors.title = "Title is required";
      if (!adult.firstName) adultErrors.firstName = "First name is required";
      if (!adult.lastName) adultErrors.lastName = "Last name is required";
      if (isInternational) {
        if (!adult.dob) adultErrors.dob = "Date of birth is required";
        else if (!validateAdultAge(adult.dob, data?.searchParams?.departureDate))
          adultErrors.dob = "Adult must be greater than 12 years old on travel date";
        if (!adult.passportNumber) adultErrors.passportNumber = "Passport number is required";
        else if (!validatePassportNumber(adult.passportNumber))
          adultErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
        if (!adult.nationality) adultErrors.nationality = "Nationality is required";
        if (!adult.expiryDate) adultErrors.expiryDate = "Passport expiry date is required";
        else if (!validateExpiryDate(adult.expiryDate, data?.searchParams?.departureDate))
          adultErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
      }
      if (adult.email && !validateEmail(adult.email)) adultErrors.email = "Invalid email format";
      if (adult.frequentFlyerNo && !validateFrequentFlyerNumber(adult.frequentFlyerNo))
        adultErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
      newErrors.adults[index] = adultErrors;
    });

    localPassengerDetails.children.forEach((child, index) => {
      const childErrors = {};
      if (!child.title) childErrors.title = "Title is required";
      if (!child.firstName) childErrors.firstName = "First name is required";
      if (!child.lastName) childErrors.lastName = "Last name is required";
      if (isInternational) {
        if (!child.dob) childErrors.dob = "Date of birth is required";
        else if (!validateChildAge(child.dob, data?.searchParams?.departureDate))
          childErrors.dob = "Child must be between 2 and 12 years old on travel date";
        if (!child.passportNumber) childErrors.passportNumber = "Passport number is required";
        else if (!validatePassportNumber(child.passportNumber))
          childErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
        if (!child.nationality) childErrors.nationality = "Nationality is required";
        if (!child.expiryDate) childErrors.expiryDate = "Passport expiry date is required";
        else if (!validateExpiryDate(child.expiryDate, data?.searchParams?.departureDate))
          childErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
      }
      if (child.email && !validateEmail(child.email)) childErrors.email = "Invalid email format";
      if (child.frequentFlyerNo && !validateFrequentFlyerNumber(child.frequentFlyerNo))
        childErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
      newErrors.children[index] = childErrors;
    });

    localPassengerDetails.infants.forEach((infant, index) => {
      const infantErrors = {};
      if (!infant.title) infantErrors.title = "Title is required";
      if (!infant.firstName) infantErrors.firstName = "First name is required";
      if (!infant.lastName) infantErrors.lastName = "Last name is required";
      if (isInternational) {
        if (!infant.dob) infantErrors.dob = "Date of birth is required";
        else if (!validateInfantAge(infant.dob, data?.searchParams?.departureDate))
          infantErrors.dob = "Infant must be under 2 years old on travel date";
        if (!infant.passportNumber) infantErrors.passportNumber = "Passport number is required";
        else if (!validatePassportNumber(infant.passportNumber))
          infantErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)";
        if (!infant.nationality) infantErrors.nationality = "Nationality is required";
        if (!infant.expiryDate) infantErrors.expiryDate = "Passport expiry date is required";
        else if (!validateExpiryDate(infant.expiryDate, data?.searchParams?.departureDate))
          infantErrors.expiryDate = "Expiry date must be after 6 months of the travel date";
      }
      if (infant.email && !validateEmail(infant.email)) infantErrors.email = "Invalid email format";
      if (infant.frequentFlyerNo && !validateFrequentFlyerNumber(infant.frequentFlyerNo))
        infantErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)";
      newErrors.infants[index] = infantErrors;
    });

    const contactErrors = {};
    if (!localPassengerDetails.contact.email) contactErrors.email = "Email is required";
    else if (!validateEmail(localPassengerDetails.contact.email)) contactErrors.email = "Invalid email format";
    if (!localPassengerDetails.contact.phone) contactErrors.phone = "Phone number is required";
    if (useGST) {
      if (!localPassengerDetails.contact.gstNumber) contactErrors.gstNumber = "GST number is required";
      else if (!validateGSTNumber(localPassengerDetails.contact.gstNumber))
        contactErrors.gstNumber = "Invalid GST number (15 characters, e.g., 27ABCDE1234F1Z5)";
      if (!localPassengerDetails.contact.gstCompanyName) contactErrors.gstCompanyName = "Company name is required";
      if (!localPassengerDetails.contact.gstAddress) contactErrors.gstAddress = "GST address is required";
      if (!localPassengerDetails.contact.gstArea) contactErrors.gstAddress = "GST area is required";
      if (!localPassengerDetails.contact.gstCity) contactErrors.gstAddress = "GST city is required";
      if (!localPassengerDetails.contact.gstPostalCode) contactErrors.gstAddress = "GST postal code is required";
      if (!localPassengerDetails.contact.gstEmail) contactErrors.gstEmail = "GST email is required";
      else if (!validateEmail(localPassengerDetails.contact.gstEmail)) contactErrors.gstEmail = "Invalid GST email format";
    }
    newErrors.contact = contactErrors;
    console.log(localPassengerDetails)
    const duplicates = validateUniqueNames(localPassengerDetails);
    // duplicates.forEach(({ type, index }) => {
    //   newErrors[type][index] = {
    //     ...newErrors[type][index],
    //     firstName: "This name is already used by another passenger",
    //     lastName: "This name is already used by another passenger",
    //   };
    // });

    // Assign duplicate errors safely
    duplicates.forEach(({ type, index }) => {
      console.log(type)
      console.log(index)
      console.log(newErrors[type][index])
      if (!newErrors[type][index]) {
        newErrors[type][index] = {};
      }

      newErrors[type][index] = {
        ...newErrors[type][index],
        firstName: "This name is already used by another passenger",
        lastName: "This name is already used by another passenger",
      };
    });

    console.log(newErrors);

    // duplicates.forEach(({ type, index }) => {
    //   // Ensure the error array exists
    //   if (!newErrors[type]) {
    //     newErrors[type] = [];
    //   }

    //   // Ensure the specific index object exists
    //   if (!newErrors[type][index]) {
    //     newErrors[type][index] = {};
    //   }

    //   newErrors[type][index] = {
    //     ...newErrors[type][index],
    //     firstName: "This name is already used by another passenger",
    //     lastName: "This name is already used by another passenger",
    //   };
    // });

    console.log(newErrors)
    setErrors(newErrors);
    const hasErrors = [
      ...newErrors.adults,
      ...newErrors.children,
      ...newErrors.infants,
      newErrors.contact,
    ].some((errorObj) => Object.keys(errorObj).length > 0);

    return !hasErrors;
  };

  const openDetailsModal = () => {
    if (validateForm()) {
      setShowModal(true)
    } else {
      setShowSuccessMessage(false);
      // setTimeout(() => {
      //   setShowSuccessMessage(true);
      //   setTimeout(() => setShowSuccessMessage(false), 3000);
      // }, 100);
    }
  }

  const closeModal = () => {
    setShowModal(false)
  }

  useEffect(() => {
    setPassengerDetails(localPassengerDetails)
  }, [localPassengerDetails])
  
  const savePassengerDetails = () => {
    console.log(localPassengerDetails)
    // Update parent component's state with the current passenger details
    setPassengerDetails(localPassengerDetails)
    sessionStorage.setItem("passengerDetails", JSON.stringify(localPassengerDetails))
    setShowModal(false)
    // Show success message
    setShowSuccessMessage(true)
    handleNextStep()
    // Hide success message after 3 seconds
    setTimeout(() => {
      setShowSuccessMessage(false)
    }, 3000)
  }

  const getCountryName = (code) => {
    const countries = {
      IN: "India",
      US: "United States",
      UK: "United Kingdom",
      CA: "Canada",
      AU: "Australia",
      SG: "Singapore",
      AE: "United Arab Emirates",
    }
    return countries[code] || code
  }

  const PassengerCard = ({ passenger, type, index }) => {
    const typeColors = {
      adult: "border-amber-300 bg-gradient-to-br from-amber-100 to-orange-100",
      child: "border-sky-300 bg-gradient-to-br from-sky-100 to-blue-100",
      infant: "border-purple-300 bg-gradient-to-br from-purple-100 to-pink-100",
    }

    const iconColors = {
      adult: "bg-amber-200 text-amber-700",
      child: "bg-sky-200 text-sky-700",
      infant: "bg-purple-200 text-purple-700",
    }

    return (
      <div
        className={`border-2 rounded-xl p-6 ${typeColors[type]} shadow-md hover:shadow-lg transition-all duration-300 w-full max-w-sm`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className={`w-10 h-10 rounded-full ${iconColors[type]} flex items-center justify-center mr-3`}>
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800 capitalize">
                {type} {index + 1}
              </h3>
              <p className="text-sm text-gray-600">
                {type === "child" ? "(2-11 yrs)" : type === "infant" ? "(under 2 yrs)" : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="bg-white/80 rounded-lg p-4 border border-white/50">
            <h4 className="text-lg font-semibold text-gray-800 mb-1">
              {passenger.firstName} {passenger.lastName}
            </h4>
            <div className="flex items-center text-gray-600 text-sm">
              <Calendar className="w-4 h-4 mr-2" />
              <span>DOB: {passenger.dob}</span>
            </div>
            {passenger.email && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Mail className="w-4 h-4 mr-2" />
                <span>Email: {passenger.email}</span>
              </div>
            )}
            {passenger.phone && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Phone className="w-4 h-4 mr-2" />
                <span>Phone: {passenger.phone}</span>
              </div>
            )}
            {passenger.frequentFlyerNo && (
              <div className="flex items-center text-gray-600 text-sm mt-2">
                <Award className="w-4 h-4 mr-2" />
                <span>Frequent Flyer No.: {passenger.frequentFlyerNo}</span>
              </div>
            )}
          </div>
        </div>

        {isInternational && passenger.passportNumber && (
          <div className="mt-4 pt-4 border-t border-white/50">
            <div className="flex items-center text-gray-700">
              <div className="bg-white/80 rounded-lg p-2 mr-3">
                <Briefcase className="w-4 h-4 text-gray-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Passport</p>
                <p className="text-sm font-medium">{passenger.passportNumber}</p>
              </div>
            </div>
            {passenger.nationality && (
              <div className="flex items-center text-gray-700 mt-2">
                <div className="bg-white/80 rounded-lg p-2 mr-3">
                  <Flag className="w-4 h-4 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Nationality</p>
                  <p className="text-sm font-medium">{getCountryName(passenger.nationality)}</p>
                </div>
              </div>
            )}
            {passenger.expiryDate && (
              <div className="flex items-center text-gray-700 mt-2">
                <div className="bg-white/80 rounded-lg p-2 mr-3">
                  <Calendar className="w-4 h-4 text-gray-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Expiry Date</p>
                  <p className="text-sm font-medium">{passenger.expiryDate}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {(passenger.mealPreference || passenger.seatPreference) && (
          <div className="mt-4 pt-4 border-t border-white/50">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Preferences</p>
            <div className="space-y-1">
              {passenger.mealPreference && (
                <span className="inline-block bg-white/80 text-gray-700 text-xs px-2 py-1 rounded-full mr-2">
                  🍽️ {passenger.mealPreference}
                </span>
              )}
              {passenger.seatPreference && (
                <span className="inline-block bg-white/80 text-gray-700 text-xs px-2 py-1 rounded-full">
                  💺 {passenger.seatPreference}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Modified useEffect to detect changes in airSegmentsReserv
  useEffect(() => {
    if (returnFromPayment) {
      const data = location?.state?.summaryData;
      console.log("data ", data)
      totalSelectedSeats = data?.totalSelectedSeats;
      totalAddOnsSelected = data?.totalAddOnsSelected;
      setSavedTravelerDetails(data?.savedTravelerDetails)
      setSelectedSeats(data?.selectedSeats)
      setAddOns(data?.addOns)
      setTotalAddons(data?.totalAddons)
      setTravelers(data?.travelers)
      totalPrice = data?.totalPrice
      setSeatDataCached(data?.seatDataCached)
      setSeatData(data?.seatData)
      if (data?.savedTravelerDetails) sessionStorage.setItem("passengerDetails", JSON.stringify(data?.savedTravelerDetails))      
      if (data?.selectedSeats) sessionStorage.setItem("selectedSeats", JSON.stringify(data?.selectedSeats))
      if (data?.addOns) sessionStorage.setItem("addOns", JSON.stringify(data?.addOns))
      if (data?.savedTravelerDetails) sessionStorage.setItem("savedTravelerDetails", JSON.stringify(data?.savedTravelerDetails))
      sessionStorage.setItem("seatsSkipped", JSON.stringify(data?.seatsSkipped))
      sessionStorage.setItem("addOnsSkipped", JSON.stringify(data?.addOnsSkipped))

      // Cache API data
      if (data?.seatData && data?.seatDataCached) {
        sessionStorage.setItem("cachedSeatData", JSON.stringify(data?.seatData))
      }
      if (data?.alloptionalServicewithSegmentRef && data?.merchandisingCached) {
        sessionStorage.setItem("cachedMerchandising", JSON.stringify(data?.alloptionalServicewithSegmentRef))
      }
    } 
  }, [returnFromPayment])

  const summaryData = {
    outboundFlights,
    segments,
    returnFlights,
    segments,
    savedTravelerDetails,
    totalSelectedSeats,
    selectedSeats,
    totalAddOnsSelected,
    addOns,
    travelers,
    totalPrice,
    totalAddons,
    seatsSkipped,
    addOnsSkipped,
    seatData,
    seatDataCached,
    alloptionalServicewithSegmentRef,
    merchandisingCached
  }

  console.log(savedTravelerDetails)

  const handleNavigateToPayment = () => {    
    navigate("/payment-gateway", {
      state: {
        data,
        passengerDetails,
        totalPrice,
        traceId: data.traceId,
        seatsSkipped,
        addOnsSkipped,
        selectedSeats,
        addOns,
        alloptionalServicesBaggage,
        traveler,
        airSegmentsReserv,
        carrierInfoList,
        summaryData
      },
    })
  }

  const SummaryCards = () => {
    // Helper function to render flight segments
    const renderFlightSegment = (segment, idx, title) => {
      // Ensure segment is valid and has required properties
      if (!segment || !segment.Origin || !segment.Destination) return null;

      return (
        <div key={idx} className="mb-3 last:mb-0">
          <div className="flex justify-between items-center mb-1">
            <span className="font-medium text-base">
              {segment.Origin} → {segment.Destination}
            </span>
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
              {segment.Carrier} {segment.FlightNumber}
            </span>
          </div>
          <div className="flex items-center text-xs text-gray-600 space-x-3">
            <div className="flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              <span>
                {new Date(segment.DepartureTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <div className="flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              <span>{new Date(segment.DepartureTime).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      );
    };
    // Determine which flight data to display based on tripType and isInternational
    const renderFlights = () => {
      if (tripType === "one-way") {
        if(isInternational){        
        // Handle one-way flights (domestic or international)
        const segmentsToRender = isInternational
          ? Array.isArray(outboundFlights?.airSegments)
            ? outboundFlights.airSegments
            : [outboundFlights?.airSegments].filter(Boolean)
          : Array.isArray(outboundFlights?.airSegments)
          ? outboundFlights.airSegments
          : [outboundFlights?.airSegments].filter(Boolean);

        return segmentsToRender.length > 0 ? (
          <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
            <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Outbound Flight
            </h4>
            {segmentsToRender.map((segment, idx) => renderFlightSegment(segment, idx))}
          </div>
        ) : null;
      }else{
           // Domestic round-trip: use outboundFlights and returnFlights
        const outboundSegments = Array.isArray(outboundFlights?.airSegments)
          ? outboundFlights.airSegments
          : [outboundFlights?.airSegments].filter(Boolean);
          
           return (
          <>
            {outboundSegments.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Outbound Flight
                </h4>
                {outboundSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
              </div>
            )}         
          </>
        );
      }
      } else if (tripType === "round-trip") {
        if (isInternational) {
          // International round-trip: use segments.airSegments
          const { outboundFlight, returnFlight } = segments.airSegments || {};
          return (
            <>
              {outboundFlight?.airSegments?.length > 0 && (
                <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                  <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Outbound Flight
                  </h4>
                  {Array.isArray(outboundFlight.airSegments)
                    ? outboundFlight.airSegments.map((segment, idx) => renderFlightSegment(segment, idx))
                    : renderFlightSegment(outboundFlight.airSegments, 0)}
                </div>
              )}
              {returnFlight?.airSegments?.length > 0 && (
                <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                  <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                    Return Flight
                  </h4>
                  {Array.isArray(returnFlight.airSegments)
                    ? returnFlight.airSegments.map((segment, idx) => renderFlightSegment(segment, idx))
                    : renderFlightSegment(returnFlight.airSegments, 0)}
                </div>
              )}
            </>
          );
        } else {
          // Domestic round-trip: use outboundFlights and returnFlights
        const outboundSegments = Array.isArray(outboundFlights?.airSegments)
          ? outboundFlights.airSegments
          : [outboundFlights?.airSegments].filter(Boolean);
        const returnSegments = Array.isArray(returnFlights?.airSegments)
          ? returnFlights.airSegments
          : [returnFlights?.airSegments].filter(Boolean);

        return (
          <>
            {outboundSegments.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Outbound Flight
                </h4>
                {outboundSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
              </div>
            )}
            {returnSegments.length > 0 && (
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Return Flight
                </h4>
                {returnSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
              </div>
            )}
          </>
        );
      }        
      } else if (tripType === "multi-city") {
        // Handle multi-city flights
        const segmentsToRender = isInternational
          ? segments.airSegments || []
          : flightsGrouping || [];

        return segmentsToRender.length > 0 ? (
          segmentsToRender.map((flight, idx) => (
            <div key={idx} className="bg-white/80 rounded-lg p-4 border border-blue-100">
              <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                Flight {idx + 1}
              </h4>
              {Array.isArray(flight.airSegments)
                ? flight.airSegments.map((segment, sIdx) => renderFlightSegment(segment, sIdx))
                : renderFlightSegment(flight.airSegments, 0)}
            </div>
          ))
        ) : null;
      }
      return null;
    };
    return (    
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
          {/* Left Column - Booking Details */}
        <div className="space-y-6">
          {/* Flight Information Card */}
          <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-blue-900 flex items-center">
                <div className="bg-blue-500 p-2 rounded-full mr-3">
                  <Plane className="w-5 h-5 text-white" />
                </div>
                Flight Details
              </h3>
              <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                {tripType}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderFlights()}
            </div>

            <div className="mt-4 bg-white/50 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-blue-600 mr-2" />
                  <span className="font-medium text-blue-800 text-sm">
                    {travelers.adults} Adult{travelers.adults > 1 ? "s" : ""}
                    {travelers.children > 0 && `, ${travelers.children} Child${travelers.children > 1 ? "ren" : ""}`}
                    {travelers.infants > 0 && `, ${travelers.infants} Infant${travelers.infants > 1 ? "s" : ""}`}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-xl font-semibold text-blue-900">₹{flightTotal.toLocaleString()}</div>
                  <div className="text-xs text-blue-600">Base Fare</div>
                </div>
              </div>
            </div>
          </div>

          {/* Traveler Details Card */}
          <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-amber-50 to-orange-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-amber-900 flex items-center">
                <div className="bg-amber-500 p-2 rounded-full mr-3">
                  <UserCircle className="w-5 h-5 text-white" />
                </div>
                Traveler Details
              </h3>
              <button
                onClick={editTravelerDetails}
                className="flex items-center bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
              >
                <Edit className="w-3 h-3 mr-1" />
                Edit
              </button>
            </div>

            <div className="space-y-4">
              {/* Adults */}
              {savedTravelerDetails?.adults?.length > 0 && (
                <div className="bg-white/80 rounded-lg p-4 border border-amber-100">
                  <h4 className="font-semibold text-amber-800 mb-3 flex items-center">
                    <div className="w-6 h-6 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center mr-2 text-xs font-semibold">
                      A
                    </div>
                    Adults ({savedTravelerDetails.adults.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {savedTravelerDetails.adults.map((adult, index) => (
                      <div key={index} className="bg-white rounded-md p-3 border border-amber-50">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-800 text-base">
                            {adult.firstName} {adult.lastName}
                          </span>
                          <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full">
                            Adult {index + 1}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            DOB: {adult.dob}
                          </div>
                          {adult.passportNumber && (
                            <div className="flex items-center">
                              <Briefcase className="w-3 h-3 mr-1" />
                              Passport: {adult.passportNumber}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Children */}
              {savedTravelerDetails?.children?.length > 0 && (
                <div className="bg-white/80 rounded-lg p-4 border border-sky-100">
                  <h4 className="font-semibold text-sky-800 mb-3 flex items-center">
                    <div className="w-6 h-6 rounded-full bg-sky-200 text-sky-800 flex items-center justify-center mr-2 text-xs font-semibold">
                      C
                    </div>
                    Children ({savedTravelerDetails.children.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {savedTravelerDetails.children.map((child, index) => (
                      <div key={index} className="bg-white rounded-md p-3 border border-sky-50">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-800 text-base">
                            {child.firstName} {child.lastName}
                          </span>
                          <span className="text-xs bg-sky-200 text-sky-800 px-2 py-1 rounded-full">
                            Child {index + 1}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            DOB: {child.dob}
                          </div>
                          {child.age && (
                            <div className="flex items-center">
                              <User className="w-3 h-3 mr-1" />
                              Age: {child.age}
                            </div>
                          )}
                          {child.passportNumber && (
                            <div className="flex items-center">
                              <Briefcase className="w-3 h-3 mr-1" />
                              Passport: {child.passportNumber}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Infants */}
              {savedTravelerDetails?.infants?.length > 0 && (
                <div className="bg-white/80 rounded-lg p-4 border border-purple-100">
                  <h4 className="font-semibold text-purple-800 mb-3 flex items-center">
                    <div className="w-6 h-6 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center mr-2 text-xs font-semibold">
                      I
                    </div>
                    Infants ({savedTravelerDetails.infants.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {savedTravelerDetails.infants.map((infant, index) => (
                      <div key={index} className="bg-white rounded-md p-3 border border-purple-50">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-800 text-base">
                            {infant.firstName} {infant.lastName}
                          </span>
                          <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                            Infant {index + 1}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            DOB: {infant.dob}
                          </div>
                          {infant.passportNumber && (
                            <div className="flex items-center">
                              <Briefcase className="w-3 h-3 mr-1" />
                              Passport: {infant.passportNumber}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact Information */}
              <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                  <div className="w-6 h-6 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center mr-2 text-xs font-semibold">
                    @
                  </div>
                  Contact Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white rounded-md p-3 border border-blue-50">
                    <div className="flex items-center mb-1">
                      <Mail className="w-3 h-3 text-blue-600 mr-1" />
                      <span className="font-medium text-gray-700">Email:</span>
                    </div>
                    <div className="text-gray-600">{savedTravelerDetails.contact?.email ? savedTravelerDetails.contact?.email : ''}</div>
                  </div>
                  <div className="bg-white rounded-md p-3 border border-blue-50">
                    <div className="flex items-center mb-1">
                      <Phone className="w-3 h-3 text-green-600 mr-1" />
                      <span className="font-medium text-gray-700">Phone:</span>
                    </div>
                    <div className="text-gray-600">{savedTravelerDetails.contact?.phone ? savedTravelerDetails.contact?.phone : ''}</div>
                  </div>
                  <div className="md:col-span-2 bg-white rounded-md p-3 border border-blue-50">
                    <div className="flex items-center mb-1">
                      <MapPin className="w-3 h-3 text-purple-600 mr-1" />
                      <span className="font-medium text-gray-700">Address:</span>
                    </div>
                    <div className="text-gray-600">
                      {savedTravelerDetails.contact?.addressLine}, {savedTravelerDetails.contact?.city},{" "}
                      {savedTravelerDetails.contact?.state} {savedTravelerDetails.contact?.postalCode},{" "}
                      {savedTravelerDetails.contact?.country}
                    </div>
                  </div>
                  {savedTravelerDetails.contact?.gstNumber && (
                    <div className="md:col-span-2 bg-white rounded-md p-3 border border-blue-50">
                      <div className="flex items-center mb-1">
                        <Briefcase className="w-3 h-3 text-amber-600 mr-1" />
                        <span className="font-medium text-gray-700">GST Number:</span>
                      </div>
                      <div className="text-gray-600">{savedTravelerDetails.contact.gstNumber}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Seat Selection Card */}
          <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-green-900 flex items-center">
                <div className="bg-green-500 p-2 rounded-full mr-3">
                  <Armchair className="w-5 h-5 text-white" />
                </div>
                Seat Selection
              </h3>
              <button
                onClick={() => navigateToSeatSelection()}
                className="flex items-center bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
              >
                {totalSelectedSeats > 0 ? (
                  <>
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </>
                ) : (
                  <>
                    <Armchair className="w-3 h-3 mr-1" />
                    Choose
                  </>
                )}
              </button>
            </div>

            {totalSelectedSeats > 0 ? (
              <div className="space-y-3">
                <div className="bg-white/80 rounded-lg p-4 border border-green-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-green-800 font-semibold text-base flex items-center">
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      {totalSelectedSeats} seats selected
                    </span>
                    <span className="text-xl font-semibold text-green-900">₹{seatsTotal.toLocaleString()}</span>
                  </div>

                  {Object.keys(selectedSeats).map((segmentId) => {
                    const segmentSeats = selectedSeats[segmentId];
                    if (!segmentSeats || segmentSeats.length === 0) return null;

                    const firstSeat = segmentSeats[0];
                    const flightInfo = firstSeat.segmentInfo || {};

                    return (
                      <div key={segmentId} className="bg-white rounded-md p-3 border border-green-50 mb-3 last:mb-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center">
                            <Plane className="w-3 h-3 text-green-600 mr-1" />
                            <span className="font-medium text-green-800 text-sm">
                              {flightInfo.origin} → {flightInfo.destination}
                            </span>
                          </div>
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                            {flightInfo.carrier} {flightInfo.flightNumber}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {segmentSeats.map((seat, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-green-50 rounded-md p-2">
                              <div className="flex items-center">
                                <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center mr-2">
                                  <User className="w-3 h-3 text-green-700" />
                                </div>
                                <div>
                                  <div className="font-medium text-gray-800 text-sm">{seat.passengerName}</div>
                                  <div className="text-xs text-gray-600">Seat {seat.seatNumber}</div>
                                </div>
                              </div>
                              <span className="font-semibold text-green-700 text-sm">₹{seat.price}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white/80 rounded-lg p-4 border border-green-100 text-center">
                <Armchair className="w-12 h-12 text-green-400 mx-auto mb-2" />
                <h4 className="font-semibold text-green-800 mb-1">No seats selected</h4>
                <p className="text-green-600 text-sm mb-3">
                  Select your preferred seats for a better travel experience.
                </p>
                <button
                  className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
                  onClick={() => navigateToSeatSelection()}
                >
                  Select Seats
                </button>
              </div>
            )}
          </div>

          {/* Add-ons Card */}
          <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-purple-50 to-pink-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-purple-900 flex items-center">
                <div className="bg-purple-500 p-2 rounded-full mr-3">
                  <ShoppingBag className="w-5 h-5 text-white" />
                </div>
                Add-ons & Extras
              </h3>
              <button
                onClick={navigateToAddOns}
                className="flex items-center bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
              >
                {totalAddOnsSelected > 0 ? (
                  <>
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3 h-3 mr-1" />
                    Choose
                  </>
                )}
              </button>
            </div>

            {totalAddOnsSelected > 0 ? (
              <div className="space-y-3">
                <div className="bg-white/80 rounded-lg p-4 border border-purple-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-purple-800 font-semibold text-base flex items-center">
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      {totalAddOnsSelected} add-ons selected
                    </span>
                    <span className="text-xl font-semibold text-purple-900">₹{totalAddons}</span>
                  </div>

                  {Object.keys(addOns).map((category) => {
                    if (category === "insurance" && addOns.insurance) {
                      return (
                        <div key={category} className="bg-white rounded-md p-3 border border-purple-50 mb-3 last:mb-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center">
                              <Shield className="w-4 h-4 text-purple-600 mr-1" />
                              <span className="font-medium text-purple-800 text-sm">Travel Insurance</span>
                            </div>
                            <span className="font-semibold text-purple-700 text-sm">₹{addOns.insurance.price}</span>
                          </div>
                          <div className="text-xs text-gray-600">{addOns.insurance.name}</div>
                        </div>
                      );
                    }
                    const itemsObj = addOns[category];
                    if (category !== "seats" && itemsObj && typeof itemsObj === "object" && Object.keys(itemsObj).length > 0) {
                      return (
                        <div key={category} className="bg-white rounded-md p-3 border border-purple-50 mb-3 last:mb-0">
                          <div className="flex items-center mb-2">
                            <Gift className="w-4 h-4 text-purple-600 mr-1" />
                            <span className="font-medium text-purple-800 text-sm capitalize">
                              {category.charAt(0).toUpperCase() + category.slice(1)}
                            </span>
                          </div>
                          <div className="space-y-2">
                            {Object.entries(itemsObj).map(([travelerKey, item]) =>{
                              console.log(item)
                              return  (
                              <div key={travelerKey} className="flex justify-between items-center bg-purple-50 rounded-md p-2">
                                <div>
                                  <div className="font-medium text-gray-800 text-sm">{item?.optionalService?.['common_v52_0:ServiceInfo']?.['common_v52_0:Description']}</div>
                                  {item.passenger && (
                                    <div className="text-xs text-gray-600">For: {item.passenger}</div>
                                  )}
                                </div>
                                <span className="font-semibold text-purple-700 text-sm">₹{stripCurrency(item?.optionalService?.ApproximateTotalPrice)}</span>
                              </div>
                            )
                            })}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white/80 rounded-lg p-4 border border-purple-100 text-center">
                <ShoppingBag className="w-12 h-12 text-purple-400 mx-auto mb-2" />
                <h4 className="font-semibold text-purple-800 mb-1">No add-ons selected</h4>
                <p className="text-purple-600 text-sm mb-3">
                  Add meals, baggage, or insurance to enhance your trip.
                </p>
                <button
                  className="bg-purple-500 hover:bg-purple-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
                  onClick={navigateToAddOns}
                >
                  Browse Add-ons
                </button>
              </div>
            )}
          </div>

          {/* Complete Booking Card */}
          <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
            <h3 className="text-xl font-semibold text-green-900 flex items-center mb-4">
              <div className="bg-green-500 p-2 rounded-full mr-3">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              Complete Your Booking
            </h3>

            <div className="bg-white/80 rounded-lg p-4 border border-green-100 mb-4">
              <h4 className="font-semibold text-green-800 mb-2">Booking Summary</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                <div className="bg-white rounded-md p-2 border border-green-50">
                  <div className="text-xl font-semibold text-green-700">{travelers.adults + travelers.children}</div>
                  <div className="text-xs text-gray-600">Passengers</div>
                </div>
                <div className="bg-white rounded-md p-2 border border-green-50">
                  <div className="text-xl font-semibold text-blue-700">{totalSelectedSeats}</div>
                  <div className="text-xs text-gray-600">Seats</div>
                </div>
                <div className="bg-white rounded-md p-2 border border-green-50">
                  <div className="text-xl font-semibold text-purple-700">{totalAddOnsSelected}</div>
                  <div className="text-xs text-gray-600">Add-ons</div>
                </div>
                <div className="bg-white rounded-md p-2 border border-green-50">
                  <div className="text-xl font-semibold text-green-700">₹{totalPrice.toLocaleString()}</div>
                  <div className="text-xs text-gray-600">Total</div>
                </div>
              </div>
            </div>

            <button
              onClick={handleNavigateToPayment}
              disabled={buttonLoading.completeBooking}
              className={`flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base w-full md:w-auto ${
                buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {buttonLoading.completeBooking ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5 mr-2" />
                  Proceed to Payment
                </>
              )}
            </button> 

          {/* <div className="flex justify-between">
            <button
              onClick={handlePrevStep}
              disabled={buttonLoading.prevStep}
              className={`border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-lg transition duration-200 flex items-center shadow-sm hover:shadow ${
                buttonLoading.prevStep ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {buttonLoading.prevStep ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Loading...
                </>
              ) : (
                <>
                  <ChevronLeft className="mr-2 w-5 h-5" />
                  Back
                </>
              )}
            </button>

            <button
              onClick={handleNavigateAddMarkUpPage}
              disabled={buttonLoading.completeBooking}
              className={`flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base ${
                buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {buttonLoading.completeBooking ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 mr-2" />
                  Add Markup
                </>
              )}
            </button>

            <button
              onClick={handleNavigateToPayment}
              disabled={buttonLoading.completeBooking}
              className={`flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base ${
                buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {buttonLoading.completeBooking ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5 mr-2" />
                  Proceed to Payment
                </>
              )}
            </button>
          </div> */}
            <div className="mt-3 text-center text-xs text-green-700">
              <Shield className="w-3 h-3 inline mr-1" />
              Secure payment • 24-hour refund
            </div>
          </div>
        </div>          
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-20 right-4 z-50 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center">
          <CheckCircle2 className="w-6 h-6 mr-3" />
          <div>
            <p className="font-bold">Success!</p>
            <p>{successMessage}</p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <BookingProgress currentStep={currentStep} totalSteps={totalSteps} />

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-6 py-4 rounded-lg mb-6 shadow-sm">
            <div className="flex items-start">
              <AlertCircle className="w-6 h-6 mr-3 text-red-500 flex-shrink-0" />
              <div>
                <p className="font-bold">An error occurred</p>
                <p>{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 mt-6">
          <div className="lg:w-2/3">
            {/* Saved Traveler Details Section - Show on all steps after step 2 */}
            {currentStep > 2 && savedTravelerDetails && !showSummaryView && (
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                    <UserCircle className="w-5 h-5 mr-2" />
                    Traveler Details
                  </h3>
                  <button
                    onClick={editTravelerDetails}
                    className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Adults */}
                  {savedTravelerDetails.adults?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-3 flex items-center">
                        <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mr-2 text-xs">
                          A
                        </div>
                        Adults ({savedTravelerDetails.adults.length})
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {savedTravelerDetails.adults.map((adult, index) => (
                          <div key={`adult-${index}`} className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-gray-800">
                                {adult.firstName} {adult.lastName}
                              </span>
                              <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded">
                                Adult {index + 1}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <div>DOB: {adult.dob}</div>
                              {adult.passportNumber && <div>Passport: {adult.passportNumber}</div>}
                              {adult.mealPreference && <div>Meal: {adult.mealPreference}</div>}
                              {adult.seatPreference && <div>Seat: {adult.seatPreference}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Children */}
                  {savedTravelerDetails.children?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-3 flex items-center">
                        <div className="w-6 h-6 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center mr-2 text-xs">
                          C
                        </div>
                        Children ({savedTravelerDetails.children.length})
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {savedTravelerDetails.children.map((child, index) => (
                          <div key={`child-${index}`} className="bg-sky-50 border border-sky-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-gray-800">
                                {child.firstName} {child.lastName}
                              </span>
                              <span className="text-xs bg-sky-200 text-sky-800 px-2 py-1 rounded">
                                Child {index + 1}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <div>DOB: {child.dob}</div>
                              {child.age && <div>Age: {child.age}</div>}
                              {child.passportNumber && <div>Passport: {child.passportNumber}</div>}
                              {child.mealPreference && <div>Meal: {child.mealPreference}</div>}
                              {child.seatPreference && <div>Seat: {child.seatPreference}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Infants */}
                  {savedTravelerDetails.infants?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-3 flex items-center">
                        <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mr-2 text-xs">
                          I
                        </div>
                        Infants ({savedTravelerDetails.infants.length})
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {savedTravelerDetails.infants.map((infant, index) => (
                          <div key={`infant-${index}`} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-gray-800">
                                {infant.firstName} {infant.lastName}
                              </span>
                              <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded">
                                Infant {index + 1}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <div>DOB: {infant.dob}</div>
                              {infant.passportNumber && <div>Passport: {infant.passportNumber}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contact Information */}
                  <div>
                    <h4 className="font-medium text-gray-700 mb-3 flex items-center">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2 text-xs">
                        @
                      </div>
                      Contact Information
                    </h4>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Email:</span>
                          <div className="text-gray-600">{savedTravelerDetails.contact?.email}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Phone:</span>
                          <div className="text-gray-600">{savedTravelerDetails.contact?.phone}</div>
                        </div>
                        <div className="md:col-span-2">
                          <span className="font-medium text-gray-700">Address:</span>
                          <div className="text-gray-600">
                            {savedTravelerDetails.contact?.addressLine}, {savedTravelerDetails.contact?.city},{" "}
                            {savedTravelerDetails.contact?.state} {savedTravelerDetails.contact?.postalCode},{" "}
                            {savedTravelerDetails.contact?.country}
                          </div>
                        </div>
                        {savedTravelerDetails.contact?.gstNumber && (
                          <div className="md:col-span-2">
                            <span className="font-medium text-gray-700">GST Number:</span>
                            <div className="text-gray-600">{savedTravelerDetails.contact.gstNumber}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step Content */}
            {currentStep === 1 && (
              <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                  <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
                    <Plane className="w-5 h-5" />
                  </div>
                  Flight Details
                </h2> 

              {tripType === "multi-city" ? (
                data?.isInternational ? (
                  <FlightDetailsMulticity flight={segments} type="outbound" />
                ) : (
                  flightsGrouping.map((flight, index) => (
                    <div key={`flight-${index}`}>
                      <FlightDetails
                        flight={flight}
                        type="multicity"
                        tripType={tripType} isInternational={isInternational}
                        className={index > 0 ? "mt-8" : ""}
                      />
                    </div>
                  ))
                )
              ) : data?.tripType === "round-trip" && data?.isInternational ? (
                <FlightDetailsCombined flight={segments} type="international" />
              ) : (
                <>
                  <FlightDetails flight={outboundFlights} type="outbound" tripType={tripType} isInternational={isInternational}/>
                  {tripType === "round-trip" && (
                    <FlightDetails flight={returnFlights} type="return" tripType={tripType} isInternational={isInternational}/>
                  )}
                </>
              )}

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleNextStep}
                    disabled={buttonLoading.nextStep}
                    className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
                      buttonLoading.nextStep ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  >
                    {buttonLoading.nextStep ? (
                      <>
                        <Loader2 className="animate-spin mr-3 h-5 w-5" />
                        Loading...
                      </>
                    ) : (
                      <>
                        Continue to Traveler Details
                        <ChevronRight className="ml-2 w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                  <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
                    <UserCircle className="w-5 h-5" />
                  </div>
                  Traveler Details
                </h2>
                <TravelerDetails
                  travelers={travelers}
                  setPassengerDetails={setPassengerDetails}
                  initialPassengerDetails={passengerDetails}
                  savedTravelerDetails={savedTravelerDetails}
                  setLocalPassengerDetails={setLocalPassengerDetails}
                  originAirport={data?.originAirport}
                  destinationAirport={data?.destinationAirport}        
                  searchParams={data?.searchParams}    
                  error={errors}  
                  useGST={useGST}
                  setUseGST={setUseGST}    
                />
                <div className="mt-8 flex justify-between">
                  <button
                    onClick={handlePrevStep}
                    disabled={buttonLoading.prevStep}
                    className={`border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-lg transition duration-200 flex items-center shadow-sm hover:shadow ${
                      buttonLoading.prevStep ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  >
                    {buttonLoading.prevStep ? (
                      <>
                        <Loader2 className="animate-spin mr-2 h-4 w-4" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <ChevronLeft className="mr-2 w-5 h-5" />
                        Back to Flight Details
                      </>
                    )}
                  </button>

                  <button
                    onClick={openDetailsModal}
                    disabled={buttonLoading.saveTraveler}
                    className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
                      buttonLoading.saveTraveler ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  >
                    {buttonLoading.saveTraveler ? (
                      <>
                        <Loader2 className="animate-spin mr-3 h-5 w-5" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Award className="w-5 h-5 mr-2" />
                        Save Passenger Details
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && !showSummaryView && (
              <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                  <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
                    <Armchair className="w-5 h-5" />
                  </div>
                  Seat Selection
                </h2>              
                  <SeatMapSelection
                    seatData={seatData}
                    passengers={traveler}
                    onSeatSelect={handleSeatSelection}
                    selectedSeats={savedSeats}
                  />
                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleContinueToAddOnsFromStep3}
                    disabled={buttonLoading.addOns}
                    className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
                      buttonLoading.addOns ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  >
                    {buttonLoading.addOns ? (
                      <>
                        <Loader2 className="animate-spin mr-3 h-5 w-5" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Continue to Add-ons
                        <ChevronRight className="ml-2 w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {currentStep === 4 && !showSummaryView && (
              <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                  <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
                    <Gift className="w-5 h-5" />
                  </div>
                  Add-ons & Extras
                </h2>

                <FlightAddOns
                  addOns={addOns}
                  onAddOnChange={handleAddOnChange}
                  travelers={travelers}
                  selectedSeats={selectedSeats}
                  alloptionalServicewithSegmentRef={alloptionalServicewithSegmentRef}
                  onNavigateToSeatSelection={navigateToSeatSelection}
                  airSegments={airSegmentsReserv}
                />

                <div className="mt-8 flex justify-end">
                  <button
                    onClick={handleCompleteBookingClick}
                    disabled={buttonLoading.completeBooking}
                    className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
                      buttonLoading.completeBooking ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  >
                    {buttonLoading.completeBooking ? (
                      <>
                        <Loader2 className="animate-spin mr-3 h-5 w-5" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Complete Booking
                        <CheckCircle2 className="ml-2 w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Summary View - Show when seats and/or add-ons are skipped */}
            {showSummaryView && currentStep === 5 && (
              <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                  <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
                    <CheckCircle2 className="w-5 h-5"/>
                  </div>
                  Booking Summary
                </h2>

                <SummaryCards />
              </div>
            )}
          </div>

          <div className="lg:w-1/3">
            <div className="sticky top-6">
              <PriceSummary
                flightTotalPrice={flightTotal}
                seatsTotal={seatsTotal}
                travelers={travelers}
                travelerPrice={travelerPrice}
                totalPrice={totalPrice}
                addOnsTotal={totalAddons}
                currentStep={currentStep}
                tripType="roundtrip"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Seat Selection Modal */}
      {showSeatModal && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Seat Selection</h3>
                <button onClick={() => setShowSeatModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  Your reservation has been created successfully! Would you like to select seats for your flight?
                </p>

                <div className="space-y-2 text-sm text-gray-500">
                  <p>• Premium seats available</p>
                  <p>• Window and aisle seats available</p>
                  <p>• You can also skip and select later</p>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleSeatModalSkip}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Skip Seat Selection
                </button>
                {/* <button
                  onClick={handleSeatModalContinue}
                  disabled={buttonLoading.seatSelection}
                  className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors ${
                    buttonLoading.seatSelection ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {buttonLoading.seatSelection ? (
                    <>
                      <Loader2 className="animate-spin mr-2 h-4 w-4" />
                      Loading...
                    </>
                  ) : (
                    "Select Seats"
                  )}
                </button> */}
                  <button
                  onClick={handleSeatModalContinue}
                  disabled={buttonLoading.seatSelection}
                  className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center ${
                    buttonLoading.seatSelection ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {buttonLoading.seatSelection ? (
                    <>
                      <Loader2 className="animate-spin mr-2 h-4 w-4" />
                      Loading Seats...
                    </>
                  ) : (
                    "Select Seats"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add-ons Modal */}
      {showAddOnsModal && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Add-ons & Extras</h3>
                <button onClick={() => setShowAddOnsModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  Enhance your travel experience with additional services like meals, baggage, and travel insurance.
                </p>

                <div className="space-y-2 text-sm text-gray-500">
                  <p>• Extra baggage from ₹1,500</p>
                  <p>• Special meals from ₹800</p>
                  <p>• Travel insurance from ₹699</p>
                  <p>• You can also skip and continue</p>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleAddOnsModalSkip}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Skip Add-ons
                </button>
                <button
                  onClick={handleAddOnsModalContinue}
                  disabled={buttonLoading.addOns}
                  className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors ${
                    buttonLoading.addOns ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {buttonLoading.addOns ? (
                    <>
                      <Loader2 className="animate-spin mr-2 h-4 w-4" />
                      Loading...
                    </>
                  ) : (
                    "Select Add-ons"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Traveler Details Edit Modal */}
      {showTravelerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Edit Traveler Details</h3>
                <button onClick={() => setShowTravelerModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <TravelerDetails travelers={travelers} setPassengerDetails={saveTravelerDetailsFromModal} />

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowTravelerModal(false)}
                  className="border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => saveTravelerDetailsFromModal(passengerDetails)}
                  className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Modal with Horizontal Card Layout */}
      {showModal && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Award className="w-6 h-6 text-amber-500 mr-2" />
                  Passenger Details Summary
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
                {/* Contact Information */}
                <div className="mb-8">
                  <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
                    <div className="bg-blue-100 p-2 rounded-full mr-3">
                      <Mail className="w-5 h-5 text-blue-600" />
                    </div>
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-xl">
                    {/* Email */}
                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <Mail className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{localPassengerDetails.contact.email}</p>
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <Phone className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">{localPassengerDetails.contact.phone}</p>
                      </div>
                    </div>

                    {/* Address Line
                    <div className="flex items-center md:col-span-2">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <MapPin className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Address</p>
                        <p className="font-medium">{localPassengerDetails.contact.addressLine}</p>
                      </div>
                    </div>

                    {/* City 
                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <Building className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">City</p>
                        <p className="font-medium">{localPassengerDetails.contact.city}</p>
                      </div>
                    </div>

                    {/* State 
                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <Globe2 className="w-5 h-5 text-pink-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">State</p>
                        <p className="font-medium">{localPassengerDetails.contact.state}</p>
                      </div>
                    </div>

                    {/* Postal Code 
                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <LocateFixed className="w-5 h-5 text-teal-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Postal Code</p>
                        <p className="font-medium">{localPassengerDetails.contact.postalCode}</p>
                      </div>
                    </div>

                    {/* Country 
                    <div className="flex items-center">
                      <div className="bg-white p-2 rounded-lg mr-3">
                        <Flag className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Country</p>
                        <p className="font-medium">{localPassengerDetails.contact.country}</p>
                      </div>
                    </div> */}

                    {/* GST Number - Only if useGST and gstNumber is available */}
                    {/* {useGST && localPassengerDetails.contact.gstNumber && (
                      <div className="flex items-center md:col-span-2">
                        <div className="bg-white p-2 rounded-lg mr-3">
                          <Briefcase className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">GST Number</p>
                          <p className="font-medium">{localPassengerDetails.contact.gstNumber}</p>
                        </div>
                      </div>
                    )} */}


                     {useGST && (
                      <>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Number</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstNumber}</p>
                          </div>
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">Company Name</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstCompanyName}</p>
                          </div>
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Address</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstAddress}</p>
                          </div>
                        </div>
                          <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Area/Street</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstArea}</p>
                          </div>
                        </div>
                          <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST City</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstCity}</p>
                          </div>
                        </div>
                          <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Briefcase className="w-5 h-5 text-amber-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Postal Code</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstPostalCode}</p>
                          </div>
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Mail className="w-5 h-5 text-blue-700" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">GST Email</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstEmail}</p>
                          </div>                        
                        </div>
                        <div className="flex items-center md:col-span-2">
                          <div className="bg-white p-2 rounded-lg mr-3">
                            <Phone className="w-5 h-5 text-blue-700" />
                          </div>                         
                            <div>
                            <p className="text-sm text-gray-500">GST Phone Number</p>
                            <p className="font-medium">{localPassengerDetails.contact.gstPhoneNumber}</p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Adults Section */}
                {localPassengerDetails.adults.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
                      <div className="bg-amber-100 p-2 rounded-full mr-3">
                        <User className="w-5 h-5 text-amber-600" />
                      </div>
                      Adults ({localPassengerDetails.adults.length})
                    </h3>
                    <div className="flex gap-4 overflow-x-auto pb-4">
                      {localPassengerDetails.adults.map((adult, index) => (
                        <PassengerCard key={`adult-${index}`} passenger={adult} type="adult" index={index} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Children Section */}
                {localPassengerDetails.children.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
                      <div className="bg-sky-100 p-2 rounded-full mr-3">
                        <User className="w-5 h-5 text-sky-600" />
                      </div>
                      Children ({localPassengerDetails.children.length})
                    </h3>
                    <div className="flex gap-4 overflow-x-auto pb-4">
                      {localPassengerDetails.children.map((child, index) => (
                        <PassengerCard key={`child-${index}`} passenger={child} type="child" index={index} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Infants Section */}
                {localPassengerDetails.infants.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
                      <div className="bg-purple-100 p-2 rounded-full mr-3">
                        <User className="w-5 h-5 text-purple-600" />
                      </div>
                      Infants ({localPassengerDetails.infants.length})
                    </h3>
                    <div className="flex gap-4 overflow-x-auto pb-4">
                      {localPassengerDetails.infants.map((infant, index) => (
                        <PassengerCard key={`infant-${index}`} passenger={infant} type="infant" index={index} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
                <button
                  onClick={closeModal}
                  className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 shadow-sm transition-all duration-200 font-medium"
                >
                  Edit Details
                </button>
                <button
                  onClick={savePassengerDetails}
                  className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center"
                >
                  <Check className="w-5 h-5 mr-2" />
                  Confirm & Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FlightBookingPage




{/* Right Column - Markup Controls & Summary */}
          // <div className="space-y-6">
          //   {/* Markup Controls */}
          //   <div className="rounded-xl shadow-md p-6 bg-white">
          //     <h3 className="text-xl font-semibold text-gray-800 flex items-center mb-6">
          //       <div className="bg-purple-500 p-2 rounded-full mr-3">
          //         <Percent className="w-5 h-5 text-white" />
          //       </div>
          //       Add Markup
          //     </h3>

          //     <div className="space-y-4">
          //       <MarkupInput label="Flight Price" category="flightMarkup" baseAmount={flightTotal} icon={Plane} />

          //       {seatsTotal > 0 && (
          //         <MarkupInput label="Seat Selection" category="seatMarkup" baseAmount={seatsTotal} icon={Armchair} />
          //       )}

          //       {/* <MarkupInput label="Baggage" category="baggageMarkup" baseAmount={0} icon={ShoppingBag} /> */}

          //       {totalAddons > 0 && (
          //         <MarkupInput label="Add-on Services" category="addonsMarkup" baseAmount={totalAddons} icon={Gift} />
          //       )}
          //     </div>
          //   </div>

          //   {/* Price Summary */}
          //   <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
          //     <h3 className="text-xl font-semibold text-green-900 flex items-center mb-4">
          //       <div className="bg-green-500 p-2 rounded-full mr-3">
          //         <DollarSign className="w-5 h-5 text-white" />
          //       </div>
          //       Price Summary
          //     </h3>

          //     <div className="space-y-3">
          //       <div className="flex justify-between items-center py-2 border-b border-green-200">
          //         <span className="text-green-800">Base Flight Price</span>
          //         <span className="font-semibold">₹{(flightTotal || 0).toLocaleString()}</span>
          //       </div>

          //       {seatsTotal > 0 && (
          //         <div className="flex justify-between items-center py-2 border-b border-green-200">
          //           <span className="text-green-800">Seats</span>
          //           <span className="font-semibold">₹{seatsTotal.toLocaleString()}</span>
          //         </div>
          //       )}

          //       {totalAddons > 0 && (
          //         <div className="flex justify-between items-center py-2 border-b border-green-200">
          //           <span className="text-green-800">Add-ons</span>
          //           <span className="font-semibold">₹{totalAddons.toLocaleString()}</span>
          //         </div>
          //       )}

          //       <div className="flex justify-between items-center py-2 border-b border-green-200">
          //         <span className="text-green-800">Subtotal</span>
          //         <span className="font-semibold">₹{(totalPrice || 0).toLocaleString()}</span>
          //       </div>

          //       <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
          //         <div className="flex justify-between items-center mb-2">
          //           <span className="text-purple-800 font-medium">Total Markup</span>
          //           <span className="font-semibold text-purple-900">₹{totalMarkup.toLocaleString()}</span>
          //         </div>
          //         <div className="text-xs text-purple-600 space-y-1">
          //           {flightMarkupAmount > 0 && (
          //             <div className="flex justify-between">
          //               <span>Flight markup</span>
          //               <span>₹{flightMarkupAmount.toLocaleString()}</span>
          //             </div>
          //           )}
          //           {seatMarkupAmount > 0 && (
          //             <div className="flex justify-between">
          //               <span>Seat markup</span>
          //               <span>₹{seatMarkupAmount.toLocaleString()}</span>
          //             </div>
          //           )}
          //           {baggageMarkupAmount > 0 && (
          //             <div className="flex justify-between">
          //               <span>Baggage markup</span>
          //               <span>₹{baggageMarkupAmount.toLocaleString()}</span>
          //             </div>
          //           )}
          //           {addonsMarkupAmount > 0 && (
          //             <div className="flex justify-between">
          //               <span>Add-ons markup</span>
          //               <span>₹{addonsMarkupAmount.toLocaleString()}</span>
          //             </div>
          //           )}
          //         </div>
          //       </div>

          //       <div className="flex justify-between items-center py-3 border-t-2 border-green-300 bg-green-100 rounded-lg px-3">
          //         <span className="text-green-900 font-bold text-lg">Final Total</span>
          //         <span className="font-bold text-green-900 text-xl">₹{finalTotal.toLocaleString()}</span>
          //       </div>
          //     </div>
          //   </div>

          //   {/* Action Buttons */}
          //   <div className="space-y-3">
          //     <button
          //       onClick={handleSaveMarkup}
          //       disabled={isLoading}
          //       className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          //     >
          //       {isLoading ? (
          //         <>
          //           <Loader2 className="w-5 h-5 mr-2 animate-spin" />
          //           Saving...
          //         </>
          //       ) : (
          //         <>
          //           <CheckCircle2 className="w-5 h-5 mr-2" />
          //           Save Markup
          //         </>
          //       )}
          //     </button>

          //     <button
          //       onClick={handleNavigateToPayment}
          //       className="w-full flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          //     >
          //       <CreditCard className="w-5 h-5 mr-2" />
          //       Proceed to Payment
          //     </button>
          //   </div>
          // </div>

// "use client"

// import { useState, useRef, useEffect } from "react"
// import { useNavigate, useLocation } from "react-router-dom"
// import FlightDetails from "../../components/FlightDetails"
// import BookingProgress from "../../components/BookingProgress"

// // Import the createReservation function if it's not already imported
// import {
//   createReservation,
//   retriveRecord,
//   SeatMapping,
//   merchandisingFullFillmentReq,
//   merchandisingOfferReq,
//   AirTicketingReq,
//   EmdIssuanceReq,
// } from "../../api/api" // Adjust the path as needed

// import {
//   AlertCircle,
//   Loader2,
//   CheckCircle2,
//   Plane,
//   UserCircle,
//   Armchair,
//   Edit,
//   CreditCard,
//   ShoppingBag,
//   ChevronRight,
//   ChevronLeft,
//   Gift,
//   X,
//   Award,
//   User,
//   ChevronDown,
//   ChevronUp,
//   Check,
//   Shield,
//   Sparkles,
//   Briefcase,
//   Mail,
//   Phone,
//   Calendar,
//   MapPin,
//   Building,
//   Globe2,
//   LocateFixed,
//   Flag,
//   Clock,
//   Users,
//   TrendingUp,
//   Plus,
// } from "lucide-react"

// import TravelerDetails from "../../components/TravelerDetails"
// import SeatMapSelection from "../../components/SeatMapSelection"
// import FlightAddOns from "../../components/FlightAddOns"
// import PriceSummary from "../../components/PriceSummary"
// import FlightDetailsCombined from "../../components/FlightDetailsCombined"
// import FlightDetailsMulticity from "../../components/FlightDetailsMulticity"
// import { add } from "airline-codes"
// // Utility to generate a unique identifier for air segments
// const generateSegmentIdentifier = (segments) => {
//   if (!segments) return ''
//    const segArray = Array.isArray(segments) ? segments : [segments]
//    return segArray.map(seg => `${seg.Key || ''}_${seg.FlightNumber || ''}_${seg.DepartureTime || ''}`).join('|')
// }    

// const FlightBookingPage = () => {
//   const location = useLocation()
//   const navigate = useNavigate()
//   const data = location.state?.data || {}

//   const [hostTokens, setHostTokens] = useState([])
//   const tripType = data?.tripType
//   const isInternational = data?.isInternational

//   const [showSummaryView, setShowSummaryView] = useState(false)

//   // console.log(data)

//   // Helper to compute step from URL or payment return
//   const getStepFromUrl = () => {
//     const searchParams = new URLSearchParams(location.search)
//     const stepParam = searchParams.get("step")
//     return stepParam ? Number.parseInt(stepParam, 10) : 1
//     // }
//   }

//   // ✅ initialize state with computed value (not function reference)
//   const [currentStep, setCurrentStep] = useState(() => getStepFromUrl())

//   const [travelers, setTravelers] = useState({
//     adults: data.adults || 1,
//     children: data.children || 0,
//     infants: data.infants || 0,
//   })

//   const [passengerDetails, setPassengerDetails] = useState({
//     adults: [],
//     children: [],
//     infants: [],
//     contact: {},
//   })

//   // Organize flight segments by group
//   const flightSegmentsByGroup = {}

//   const airItinerary = Array.isArray(data.airItinerary) ? data.airItinerary : [data.airItinerary]
//   airItinerary?.forEach((airSegment) => {
//     const group = airSegment.Group
//     if (!flightSegmentsByGroup[group]) {
//       flightSegmentsByGroup[group] = []
//     }
//     flightSegmentsByGroup[group].push(airSegment)
//   })

//   // Create flight objects for each group
//   const flightsByGroup = []
//   Object.keys(flightSegmentsByGroup).forEach((group) => {
//     const segments = flightSegmentsByGroup[group]
//     flightsByGroup.push({
//       pricingSolution: data.selectedPricingSolutions?.selectedPricingSolutions?.[group],
//       airSegments: segments,
//       group: group,
//     })
//   })

//   const flightsGrouping = []
//   let outboundFlights = null
//   let returnFlights = null
//   const segments = {
//     pricingSolution: null,
//     airSegments: null,
//   }
//   const segmentForHostToken = []

//   if (tripType === "one-way") {
//     if (isInternational) {
//       outboundFlights = {
//         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
//         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.airItinerary?.["air:AirSegment"],
//       }
//       segmentForHostToken.push(
//         data.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing?.["common_v52_0:HostToken"],
//       )
//     } else {
//       outboundFlights = {
//         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
//         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.airItinerary?.["air:AirSegment"],
//       }
//       segmentForHostToken.push(
//         data.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing?.["common_v52_0:HostToken"],
//       )
//     }
//   } else if (tripType === "round-trip") {
//     if (isInternational) {
//       const outboundFlight = flightsByGroup.find((flight) => flight.group === "0") || {
//         airSegments: flightSegmentsByGroup["0"] || [],
//       }
//       const returnFlight = flightsByGroup.find((flight) => flight.group === "1") || {
//         airSegments: flightSegmentsByGroup["1"] || [],
//       }
//       segments.pricingSolution = data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing
//       segments.airSegments = {
//         outboundFlight,
//         returnFlight,
//       }
//       const selected = data.selectedPricingSolutions.selectedPricingSolutions[0]
//       segmentForHostToken.push(selected?.pricing?.["common_v52_0:HostToken"])
//     } else {
//       outboundFlights = {
//         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.pricing,
//         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[0]?.airItinerary?.["air:AirSegment"],
//       }
//       returnFlights = {
//         pricingSolutions: data?.selectedPricingSolutions?.selectedPricingSolutions[1]?.pricing,
//         airSegments: data?.selectedPricingSolutions?.selectedPricingSolutions[1]?.airItinerary?.["air:AirSegment"],
//       }
//       const solutions = data?.selectedPricingSolutions?.selectedPricingSolutions
//       solutions.map((solution) => {
//         segmentForHostToken.push({
//           segments: solution?.airItinerary?.["air:AirSegment"],
//           hostToken: solution?.pricing?.["common_v52_0:HostToken"],
//         })
//       })
//     }
//   } else if (tripType === "multi-city") {
//     if (isInternational) {
//       // Dynamically gather all grouped segments with pricing
//       const multiCitySegments = Object.keys(flightSegmentsByGroup)
//         .sort((a, b) => Number(a) - Number(b)) // Ensure correct order
//         .map((group) => {
//           return {
//             group,
//             pricingSolution: data?.selectedPricingSolutions?.selectedPricingSolutions?.[group]?.pricing,
//             airSegments: flightSegmentsByGroup[group],
//           }
//         })
//       segments.pricingSolution = data?.selectedPricingSolutions?.selectedPricingSolutions?.[0]?.pricing
//       segments.airSegments = multiCitySegments
//       const selected = data.selectedPricingSolutions.selectedPricingSolutions[0]
//       segmentForHostToken.push(selected?.pricing?.["common_v52_0:HostToken"])
//     } else {
//       const selectPricing = data?.selectedPricingSolutions?.selectedPricingSolutions
//       selectPricing.map((select) => {
//         flightsGrouping.push({
//           pricingSolutions: select.pricing,
//           airSegments: select.airItinerary?.["air:AirSegment"],
//         })
//       })

//       const solutions = data?.selectedPricingSolutions?.selectedPricingSolutions
//       solutions.map((solution) => {
//         segmentForHostToken.push({
//           segments: solution?.airItinerary?.["air:AirSegment"],
//           hostToken: solution?.pricing?.["common_v52_0:HostToken"],
//         })
//       })
//     }
//   }

//   // Cached data states
//   const [seatData, setSeatData] = useState(null)
//   const [seatDataCached, setSeatDataCached] = useState(false)
//   const [allMerchandisingOfferMap, setAllMerchandisingOfferMap] = useState(null)
//   const [merchandisingCached, setMerchandisingCached] = useState(false)

//   const [isLoading, setIsLoading] = useState(false)
//   const [error, setError] = useState(null)
//   const [showSuccessMessage, setShowSuccessMessage] = useState(false)
//   const [successMessage, setSuccessMessage] = useState("")
//   const [selectedSeats, setSelectedSeats] = useState({})
//   const [addOns, setAddOns] = useState({
//     meals: [],
//     baggage: [],
//     travelservices: [],
//     seats: [],
//     insurance: null,
//     lounge: [],
//     pets: [],
//     mealorbeverage: [],
//   })

//   // Loading states for individual buttons
//   const [buttonLoading, setButtonLoading] = useState({
//     nextStep: false,
//     prevStep: false,
//     seatSelection: false,
//     addOns: false,
//     completeBooking: false,
//     saveTraveler: false,
//   })

//   // New state for saved data and modals
//   const [savedTravelerDetails, setSavedTravelerDetails] = useState(null)
//   const [savedSeats, setSavedSeats] = useState(null)
//   const [savedAddOns, setSavedAddOns] = useState(null)
//   const [showSeatModal, setShowSeatModal] = useState(false)
//   const [showAddOnsModal, setShowAddOnsModal] = useState(false)
//   const [showTravelerModal, setShowTravelerModal] = useState(false)
//   const [seatsSkipped, setSeatsSkipped] = useState(false)
//   const [addOnsSkipped, setAddOnsSkipped] = useState(false)
//   const [alloptionalServicewithSegmentRef, setAllOptionalServicesSegmentRef] = useState([])
//   const [alloptionalServicesBaggage, setAlloptionalServicesBaggage] = useState([])
//   const [activeSegmentIndex, setActiveSegmentIndex] = useState(0)
//   const [universalLocatorCode, setUniversalLocatorCode] = useState()
//   const [carrierCodes, setCarrierCodes] = useState([])
//   const [carrierLocatorCodes, setCarrierLocatorCodes] = useState([])

//   const [carrierInfoList, setCarrierInfoList] = useState([])
//   const [providerLocatorCode, setProviderLocatorCode] = useState()
//   const [reservationlocatorCode, setReservationlocatorCode] = useState()

//   const [isFetchingMerchandising, setIsFetchingMerchandising] = useState(false)
//   const [merchandisingError, setMerchandisingError] = useState(null)
//   const [formErrors, setFormErrors] = useState({})

//   const [traveler, setTraveler] = useState([])
//   const [airSegmentsReserv, setAirSegmentsReserv] = useState(data.airItinerary)

//   const travelerRef = useRef([])
//   const airSegmentsRef = useRef([])

//   const totalSteps = 4
//   // ... (Previous state declarations remain unchanged)
//   // New state to track the last segment identifier
//   const [lastSegmentIdentifier, setLastSegmentIdentifier] = useState("")
//   const [lastMerchandisingSegmentIdentifier, setLastMerchandisingSegmentIdentifier] = useState("")

//   // Modified useEffect to detect changes in airSegmentsReserv
//   useEffect(() => {
//     const currentIdentifier = generateSegmentIdentifier(airSegmentsReserv)
//     if (currentIdentifier && currentIdentifier !== lastSegmentIdentifier) {
//       // Flight segments have changed, invalidate seat map cache
//       setSeatData(null)
//       setSeatDataCached(false)
//       setSelectedSeats({})
//       setSavedSeats(null)
//       setAddOns((prev) => ({ ...prev, seats: [] }))
//       sessionStorage.removeItem("cachedSeatData")
//       sessionStorage.removeItem("selectedSeats")
//       setLastSegmentIdentifier(currentIdentifier)
//     }
//   }, [airSegmentsReserv, lastSegmentIdentifier])

//   // Modified handleSeatMap to ensure it respects cache invalidation
//   const handleSeatMap = async () => {
//     // Check if seat data is already cached

//     console.log(seatDataCached)
//     console.log(seatData)

//     if (seatDataCached && seatData) {
//       console.log("Using cached seat data")
//       setSuccessMessage("Seat map loaded from cache!")
//       setShowSuccessMessage(true)
//       setTimeout(() => setShowSuccessMessage(false), 3000)
//       return
//     }
//     setIsLoading(true)
//     setError(null)

//     try {
//       console.log(passengerDetails)
//       console.log(airSegmentsReserv)
//       // console.log(segmentForHostToken.pricingSolution?.['common_v52_0:HostToken'])
//       // const hostTokens = segmentForHostToken.pricingSolution?.['common_v52_0:HostToken'];
//       // console.log(hostTokens)
//       console.log(segmentForHostToken)
//       const allSeatMaps = []
//       // Handle both array and single object cases
//       const segments = Array.isArray(airSegmentsReserv) ? airSegmentsReserv : [airSegmentsReserv]
//       const travelers = []

//       if (tripType == "one-way") {
//         const requestData = {
//           segments: segments,
//           bookingTraveler: passengerDetails,
//           traceId: data.traceId,
//           hostTokens: segmentForHostToken,
//         }

//         try {
//           console.log("Seat map request:", requestData)

//           const seatMap = await SeatMapping(requestData)
//           console.log("Seat map response:", seatMap)

//           const seatRsp = seatMap?.data?.SeatMapRsp

//           if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
//             console.warn("Seat map unavailable")
//             // optionally show info to user, but continue
//             return
//           }

//           const searchTravelers = seatRsp["air:SearchTraveler"]
//           const airsegments = Array.isArray(seatRsp["air:AirSegment"])
//             ? seatRsp["air:AirSegment"]
//             : [seatRsp["air:AirSegment"]]

//           const airSegmentRef = airsegments.map((seg) => seg.Key)

//           travelers.push({
//             searchTravelers,
//             airSegmentRef,
//           })

//           allSeatMaps.push(seatRsp)
//         } catch (err) {
//           console.error("Seat map error:", err?.response?.data || err.message)
//           return
//         }
//         //   const seatMap = await SeatMapping(requestData)

//         //   console.log("Seat map Response:", seatMap)
//         //   const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler'];
//         //   const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
//         //  let airSegmentRef = []
//         //   airsegments.forEach((seg) =>{
//         //     airSegmentRef.push(seg.Key)
//         //   })

//         //   // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
//         //   travelers.push({
//         //     searchTravelers,
//         //     airSegmentRef
//         //   });
//         //   allSeatMaps.push(seatMap.data.SeatMapRsp)
//       } else if (tripType == "round-trip") {
//         if (isInternational) {
//           const requestData = {
//             segments: segments,
//             bookingTraveler: passengerDetails,
//             traceId: data.traceId,
//             hostTokens: segmentForHostToken[0],
//           }
//           console.log("Seat map request:", requestData)
//           try {
//             const seatMap = await SeatMapping(requestData)
//             console.log("Seat map response:", seatMap)

//             const seatRsp = seatMap?.data?.SeatMapRsp

//             if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
//               console.warn("Seat map unavailable")
//               // optionally show info to user, but continue
//               return
//             }

//             const searchTravelers = seatRsp["air:SearchTraveler"]
//             const airsegments = Array.isArray(seatRsp["air:AirSegment"])
//               ? seatRsp["air:AirSegment"]
//               : [seatRsp["air:AirSegment"]]

//             const airSegmentRef = airsegments.map((seg) => seg.Key)

//             travelers.push({
//               searchTravelers,
//               airSegmentRef,
//             })

//             allSeatMaps.push(seatRsp)
//           } catch (err) {
//             console.error("Seat map error:", err?.response?.data || err.message)
//             return
//           }

//           // const seatMap = await SeatMapping(requestData)

//           // console.log("Seat map Response:", seatMap)
//           // const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler'];
//           // const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
//           // let airSegmentRef = []
//           // airsegments.forEach((seg) =>{
//           //   airSegmentRef.push(seg.Key)
//           // })

//           // // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
//           // travelers.push({
//           //   searchTravelers,
//           //   airSegmentRef
//           // });
//           // allSeatMaps.push(seatMap.data.SeatMapRsp)
//         } else {
//           //    for (const segment of segmentForHostToken) {
//           //     const requestData = {
//           //       segments: segment.segments,
//           //       bookingTraveler: passengerDetails,
//           //       traceId: data.traceId,
//           //       hostTokens: segment.hostToken,
//           //     }

//           //     console.log("Seat map request:", requestData)
//           //     const seatMap = await SeatMapping(requestData)

//           //     console.log("Seat map Response:", seatMap)
//           //     const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler'];
//           //     const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
//           //    let airSegmentRef = []
//           //     airsegments.forEach((seg) =>{
//           //       airSegmentRef.push(seg.Key)
//           //     })

//           //     // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
//           //     travelers.push({
//           //       searchTravelers,
//           //       airSegmentRef
//           //     });
//           //     allSeatMaps.push(seatMap.data.SeatMapRsp)
//           //  }
//           for (const segment of segmentForHostToken) {
//             const requestData = {
//               segments: segment.segments,
//               bookingTraveler: passengerDetails,
//               traceId: data.traceId,
//               hostTokens: segment.hostToken,
//             }

//             console.log("Seat map request:", requestData)
//             try {
//               const seatMap = await SeatMapping(requestData)
//               console.log("Seat map response:", seatMap)

//               const seatRsp = seatMap?.data?.SeatMapRsp

//               if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
//                 console.warn("Seat map unavailable for segment", segment)
//                 continue // skip this segment
//               }

//               const searchTravelers = seatRsp["air:SearchTraveler"]
//               const airsegments = Array.isArray(seatRsp["air:AirSegment"])
//                 ? seatRsp["air:AirSegment"]
//                 : [seatRsp["air:AirSegment"]]

//               const airSegmentRef = airsegments.map((seg) => seg.Key)

//               travelers.push({
//                 searchTravelers,
//                 airSegmentRef,
//               })

//               allSeatMaps.push(seatRsp)
//             } catch (err) {
//               console.error("Seat map failed for segment:", segment, err?.response?.data || err.message)
//               // Skip on seat map failure for this segment
//             }
//           }
//         }
//       } else if (tripType === "multi-city") {
//         if (isInternational) {
//           const requestData = {
//             segments: segments,
//             bookingTraveler: passengerDetails,
//             traceId: data.traceId,
//             hostTokens: segmentForHostToken,
//           }
//           console.log("Seat map request:", requestData)
//           try {
//             const seatMap = await SeatMapping(requestData)
//             console.log("Seat map response:", seatMap)

//             const seatRsp = seatMap?.data?.SeatMapRsp

//             if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
//               console.warn("Seat map unavailable")
//               // optionally show info to user, but continue
//               return
//             }

//             const searchTravelers = seatRsp["air:SearchTraveler"]
//             const airsegments = Array.isArray(seatRsp["air:AirSegment"])
//               ? seatRsp["air:AirSegment"]
//               : [seatRsp["air:AirSegment"]]

//             const airSegmentRef = airsegments.map((seg) => seg.Key)

//             travelers.push({
//               searchTravelers,
//               airSegmentRef,
//             })

//             allSeatMaps.push(seatRsp)
//           } catch (err) {
//             console.error("Seat map error:", err?.response?.data || err.message)
//             return
//           }
//           // const seatMap = await SeatMapping(requestData)

//           // console.log("Seat map Response:", seatMap)
//           // const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler'];
//           // const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
//           // let airSegmentRef = []
//           // airsegments.forEach((seg) =>{
//           //   airSegmentRef.push(seg.Key)
//           // })

//           // // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
//           // travelers.push({
//           //   searchTravelers,
//           //   airSegmentRef
//           // });
//           // allSeatMaps.push(seatMap.data.SeatMapRsp)
//         } else {
//           //    for (const segment of segmentForHostToken) {
//           //     const requestData = {
//           //       segments: segment.segments,
//           //       bookingTraveler: passengerDetails,
//           //       traceId: data.traceId,
//           //       hostTokens: segment.hostToken,
//           //     }

//           //     console.log("Seat map request:", requestData)
//           //     const seatMap = await SeatMapping(requestData)

//           //     console.log("Seat map Response:", seatMap)
//           //     const searchTravelers = seatMap?.data?.SeatMapRsp?.['air:SearchTraveler'];
//           //     const airsegments = Array.isArray(seatMap?.data?.SeatMapRsp?.['air:AirSegment']) ? seatMap?.data?.SeatMapRsp?.['air:AirSegment'] : [seatMap?.data?.SeatMapRsp?.['air:AirSegment']]
//           //    let airSegmentRef = []
//           //     airsegments.forEach((seg) =>{
//           //       airSegmentRef.push(seg.Key)
//           //     })

//           //     // const airSegmentRef = seatMap?.data?.SeatMapRsp?.['air:AirSegment'];
//           //     travelers.push({
//           //       searchTravelers,
//           //       airSegmentRef
//           //     });
//           //     allSeatMaps.push(seatMap.data.SeatMapRsp)
//           //  }
//           for (const segment of segmentForHostToken) {
//             const requestData = {
//               segments: segment.segments,
//               bookingTraveler: passengerDetails,
//               traceId: data.traceId,
//               hostTokens: segment.hostToken,
//             }

//             console.log("Seat map request:", requestData)
//             try {
//               const seatMap = await SeatMapping(requestData)
//               console.log("Seat map response:", seatMap)

//               const seatRsp = seatMap?.data?.SeatMapRsp

//               if (!seatRsp || seatMap?.data?.error === "Seat Map is unavailable") {
//                 console.warn("Seat map unavailable for segment", segment)
//                 continue // skip this segment
//               }

//               const searchTravelers = seatRsp["air:SearchTraveler"]
//               const airsegments = Array.isArray(seatRsp["air:AirSegment"])
//                 ? seatRsp["air:AirSegment"]
//                 : [seatRsp["air:AirSegment"]]

//               const airSegmentRef = airsegments.map((seg) => seg.Key)

//               travelers.push({
//                 searchTravelers,
//                 airSegmentRef,
//               })

//               allSeatMaps.push(seatRsp)
//             } catch (err) {
//               console.error("Seat map failed for segment:", segment, err?.response?.data || err.message)
//               // Skip on seat map failure for this segment
//             }
//           }
//         }
//       }
//       setTraveler(travelers)
//       setSeatData(allSeatMaps)
//       setSeatDataCached(true)
//       // Show success message
//       setSuccessMessage("Seat map loaded successfully!")
//       setShowSuccessMessage(true)
//       setTimeout(() => setShowSuccessMessage(false), 3000)
//     } catch (error) {
//       console.error("Error fetching Seat map:", error)
//       setError("Failed to load seat map: " + (error.message || "Unknown error"))
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   // Modified handleSeatModalContinue to properly manage loading states
//   const handleSeatModalContinue = async () => {
//     setButtonLoading((prev) => ({ ...prev, seatSelection: true }))
//     console.log("Seat skip is false")
//     setSeatsSkipped(false)
//     try {
//       await handleSeatMap() // This will fetch new data if cache was invalidated
//       setShowSeatModal(false)
//       setCurrentStep(3)
//     } catch (error) {
//       console.error("Error loading seat map:", error)
//       // Don't close modal if there's an error
//     } finally {
//       setButtonLoading((prev) => ({ ...prev, seatSelection: false }))
//     }
//   }

//   useEffect(() => {
//     const currentIdentifier = generateSegmentIdentifier(airSegmentsReserv)
//     if (currentIdentifier && currentIdentifier !== lastMerchandisingSegmentIdentifier) {
//       setAllOptionalServicesSegmentRef([])
//       setMerchandisingCached(false)
//       setAddOns({
//         meals: [],
//         baggage: [],
//         travelservices: [],
//         seats: [],
//         insurance: null,
//         lounge: [],
//         pets: [],
//         mealorbeverage: [],
//       })
//       setAlloptionalServicesBaggage([])
//       sessionStorage.removeItem("cachedMerchandising")
//       setLastMerchandisingSegmentIdentifier(currentIdentifier)
//     }
//   }, [airSegmentsReserv, lastMerchandisingSegmentIdentifier])

//   // Update URL when step changes
//   useEffect(() => {
//     const currentUrl = `${location.pathname}?step=${currentStep}`
//     const currentSearch = new URLSearchParams(location.search).get("step")

//     if (currentSearch !== String(currentStep)) {
//       navigate(currentUrl, {
//         replace: true,
//         state: location.state,
//       })
//     }
//   }, [currentStep, navigate, location.pathname, location.search, location.state])

//   // Update step from URL on location change
//   useEffect(() => {
//     setCurrentStep(getStepFromUrl())
//   }, [location.search])

//   // Load saved data from sessionStorage on initial load
//   useEffect(() => {
//     const loadSavedData = () => {
//       try {
//         const savedPassengerDetails = sessionStorage.getItem("passengerDetails")
//         const savedSelectedSeats = sessionStorage.getItem("selectedSeats")
//         const savedAddOns = sessionStorage.getItem("addOns")
//         const savedTravelerDetails = sessionStorage.getItem("savedTravelerDetails")
//         const savedSeatsSkipped = sessionStorage.getItem("seatsSkipped")
//         const savedAddOnsSkipped = sessionStorage.getItem("addOnsSkipped")
//         const cachedSeatData = sessionStorage.getItem("cachedSeatData")
//         const cachedMerchandising = sessionStorage.getItem("cachedMerchandising")

//         if (savedPassengerDetails) setPassengerDetails(JSON.parse(savedPassengerDetails))
//         if (savedSelectedSeats) setSelectedSeats(JSON.parse(savedSelectedSeats))
//         if (savedAddOns) setAddOns(JSON.parse(savedAddOns))
//         if (savedTravelerDetails) setSavedTravelerDetails(JSON.parse(savedTravelerDetails))
//         if (savedSeatsSkipped) setSeatsSkipped(JSON.parse(savedSeatsSkipped))
//         if (savedAddOnsSkipped) setAddOnsSkipped(JSON.parse(savedAddOnsSkipped))

//         // Load cached API data
//         if (cachedSeatData) {
//           setSeatData(JSON.parse(cachedSeatData))
//           setSeatDataCached(true)
//         }
//         if (cachedMerchandising) {
//           setAllOptionalServicesSegmentRef(JSON.parse(cachedMerchandising))
//           setMerchandisingCached(true)
//         }
//       } catch (error) {
//         console.error("Error loading saved data:", error)
//       }
//     }

//     loadSavedData()
//   }, [])

//   // Save data to sessionStorage when it changes
//   useEffect(() => {
//     if (passengerDetails) sessionStorage.setItem("passengerDetails", JSON.stringify(passengerDetails))
//     if (selectedSeats) sessionStorage.setItem("selectedSeats", JSON.stringify(selectedSeats))
//     if (addOns) sessionStorage.setItem("addOns", JSON.stringify(addOns))
//     if (savedTravelerDetails) sessionStorage.setItem("savedTravelerDetails", JSON.stringify(savedTravelerDetails))
//     sessionStorage.setItem("seatsSkipped", JSON.stringify(seatsSkipped))
//     sessionStorage.setItem("addOnsSkipped", JSON.stringify(addOnsSkipped))

//     // Cache API data
//     if (seatData && seatDataCached) {
//       sessionStorage.setItem("cachedSeatData", JSON.stringify(seatData))
//     }
//     if (alloptionalServicewithSegmentRef && merchandisingCached) {
//       sessionStorage.setItem("cachedMerchandising", JSON.stringify(alloptionalServicewithSegmentRef))
//     }
//   }, [
//     passengerDetails,
//     selectedSeats,
//     addOns,
//     savedTravelerDetails,
//     seatsSkipped,
//     addOnsSkipped,
//     seatData,
//     seatDataCached,
//     alloptionalServicewithSegmentRef,
//     merchandisingCached,
//   ])

//   const handleSeatSelection = (allSeats) => {
//     console.log("Selected seats:", allSeats)

//     // Update the selectedSeats state with all the seat selections from all segments
//     setSelectedSeats(allSeats)
//     setSavedSeats(allSeats)

//     // Calculate total seat prices for all segments
//     const seatAddOns = []

//     // Process each segment's seats
//     Object.keys(allSeats).forEach((segmentId) => {
//       const segmentSeats = allSeats[segmentId]

//       // Add each seat as an add-on
//       segmentSeats.forEach((seat) => {
//         seatAddOns.push({
//           id: `${segmentId}-${seat.passengerId}-${seat.seatNumber}`,
//           type: "seat",
//           name: `Seat ${seat.seatNumber}`,
//           description: `${seat.segmentInfo?.origin || ""} to ${seat.segmentInfo?.destination || ""} for ${seat.passengerName}`,
//           price: seat.price,
//           passenger: seat.passengerName,
//           flight: `${seat.segmentInfo?.carrier || ""} ${seat.segmentInfo?.flightNumber || ""}`,
//         })
//       })
//     })

//     // Update the seats in the addOns state
//     setAddOns((prev) => ({
//       ...prev,
//       seats: seatAddOns,
//     }))

//     // Show success message
//     setSuccessMessage("Seats selected successfully!")
//     setShowSuccessMessage(true)
//     setTimeout(() => setShowSuccessMessage(false), 3000)
//   }

//   const stripCurrency = (priceString) => {
//     if (!priceString) return 0
//     return Number.parseFloat(priceString.replace(/[^\d.]/g, ""))
//   }

//   const [totalAddons, setTotalAddons] = useState(0)

//   const handleAddOnChange = (serviceType, travelerKey, travelerRef, optionalService, isSelected) => {
//     console.log("handleAddOnChange called:", serviceType, travelerRef, travelerKey, isSelected)
//     console.log("Optional service:", optionalService)

//     const serviceTypeKey = serviceType.toLowerCase()

//     setAddOns((prev) => {
//       const prevServices = prev[serviceTypeKey] || {}

//       // For insurance, handle as a single selection
//       if (serviceTypeKey === "insurance") {
//         return { ...prev, insurance: isSelected ? optionalService : null }
//       }

//       // For other services, handle per traveler
//       return {
//         ...prev,
//         [serviceTypeKey]: {
//           ...prevServices,
//           [travelerKey]: isSelected ? optionalService : undefined,
//         },
//       }
//     })

//     // --- Amount calculation ---
//     const amount = stripCurrency(optionalService?.optionalService?.TotalPrice) || 0

//     setTotalAddons((prevTotal) => {
//       let updatedTotal = prevTotal

//       // Check if there was a previously selected service for this travelerKey
//       const prevServices = addOns[serviceTypeKey] || {}
//       const previousService = prevServices[travelerKey]

//       // If a previous service exists and the new selection is different, subtract its price
//       if (previousService && isSelected && previousService.id !== optionalService.id) {
//         const previousAmount = stripCurrency(previousService?.optionalService?.TotalPrice) || 0
//         updatedTotal -= previousAmount
//       }

//       // Add or subtract the current service's amount based on isSelected
//       updatedTotal = isSelected ? updatedTotal + amount : updatedTotal - amount

//       console.log(updatedTotal)

//       return updatedTotal
//     })

//     // Handle backend list (unchanged)
//     if (
//       serviceTypeKey === "baggage" ||
//       serviceTypeKey === "lounge" ||
//       serviceTypeKey === "travelservices" ||
//       serviceTypeKey === "mealorbeverage" ||
//       serviceTypeKey === "pets"
//     ) {
//       if (isSelected) {
//         const optionalServiceSegRef = {
//           segmentRef: optionalService.segmentRef,
//           optionalServices: optionalService.optionalService,
//         }
//         setAlloptionalServicesBaggage((prev) => [...prev, optionalServiceSegRef])
//         setSuccessMessage(`${serviceType} add-on selected successfully!`)
//         setShowSuccessMessage(true)
//         setTimeout(() => setShowSuccessMessage(false), 3000)
//       } else {
//         setAlloptionalServicesBaggage((prev) =>
//           prev.filter(
//             (service) =>
//               !(
//                 service.segmentRef === optionalService.segmentRef &&
//                 service.optionalServices?.Key === optionalService.optionalService?.Key
//               ),
//           ),
//         )
//         setSuccessMessage(`${serviceType} add-on removed successfully!`)
//         setShowSuccessMessage(true)
//         setTimeout(() => setShowSuccessMessage(false), 3000)
//       }
//     }
//   }

//   const handleNextStep = async () => {
//     if (currentStep === 2) {
//       // Save traveler details and create reservation
//       try {
//         setButtonLoading((prev) => ({ ...prev, saveTraveler: true }))
//         setSavedTravelerDetails(passengerDetails)
//         // await handleCreateReservation()
//         // Show seat selection modal
//         setShowSeatModal(true)
//         // Show success message
//         setSuccessMessage("Reservation created successfully!")
//         setShowSuccessMessage(true)
//         setTimeout(() => setShowSuccessMessage(false), 3000)
//       } catch (err) {
//         console.error("Failed to create reservation:", err)
//         setError("Failed to create reservation: " + (err.message || "Unknown error"))
//       } finally {
//         setButtonLoading((prev) => ({ ...prev, saveTraveler: false }))
//       }
//     } else {
//       setButtonLoading((prev) => ({ ...prev, nextStep: true }))
//       console.log(currentStep)
//       setCurrentStep((prev) => Math.min(prev + 1, totalSteps))
//       setTimeout(() => {
//         setButtonLoading((prev) => ({ ...prev, nextStep: false }))
//       }, 500)
//     }
//   }

//   const handlePrevStep = () => {
//     setButtonLoading((prev) => ({ ...prev, prevStep: true }))

//     if (showSummaryView && currentStep === 4) {
//       // If in summary view, go back to Add-ons (step 4) if not skipped, else to Seat Selection (step 3)
//       setShowSummaryView(false)
//       if (addOnsSkipped) {
//         setCurrentStep(3) // Go to Seat Selection if add-ons were skipped
//         if (seatsSkipped) {
//           setCurrentStep(2) // Go to Traveler Details if both add-ons and seats were skipped
//         }
//       } else {
//         setCurrentStep(4) // Go to Add-ons
//       }
//     } else if (showSeatModal) {
//       // If seat modal is open, close it and stay on step 2
//       setShowSeatModal(false)
//       setCurrentStep(2)
//     } else if (showAddOnsModal) {
//       // If add-ons modal is open, close it and go to step 2 (Traveler Details) or 3 (Seat Selection)
//       setShowAddOnsModal(false)
//       setCurrentStep(seatsSkipped ? 2 : 3)
//     } else {
//       // Default case: go to previous step, but not below step 1
//       setCurrentStep((prev) => Math.max(prev - 1, 1))
//     }

//     setTimeout(() => {
//       setButtonLoading((prev) => ({ ...prev, prevStep: false }))
//     }, 500)
//   }

//   // ======================

//   const handleMerchandisingOfferMap = async () => {
//     // Check if merchandising data is already cached
//     if (merchandisingCached && alloptionalServicewithSegmentRef.length > 0) {
//       console.log("Using cached merchandising data")
//       setSuccessMessage("Add-ons loaded from cache!")
//       setShowSuccessMessage(true)
//       setTimeout(() => setShowSuccessMessage(false), 3000)
//       return
//     }

//     setIsFetchingMerchandising(true)
//     setMerchandisingError(null)
//     setError(null)

//     try {
//       // Handle both array and single object cases
//       const segments = Array.isArray(airSegmentsReserv) ? airSegmentsReserv : [airSegmentsReserv]
//       const alloptionalServicewithSegmentRef = []

//       console.log(carrierCodes)
//       console.log(carrierLocatorCodes)
//       console.log(carrierInfoList)
//       console.log(traveler)
//       console.log(passengerDetails)
//       for (const segment of segments) {
//         // const travelers = traveler.filter((t) => t.airSegmentRef === segment.Key);
//         const requestData = {
//           segment,
//           bookingTraveler: passengerDetails,
//           traceId: data.traceId,
//         }
//         console.log("merchandisingOffer Request", requestData)
//         try {
//           const response = await merchandisingOfferReq(requestData)
//           console.log("merchandisingOffer Response", response)
//           const optionalServices = response.data?.airMerchandisingOfferAvailabilityRsp?.["air:OptionalServices"]
//           const airsegment =
//             response.data?.airMerchandisingOfferAvailabilityRsp?.["air:AirSolution"]?.["air:AirSegment"]
//           const searchTravelers =
//             response.data?.airMerchandisingOfferAvailabilityRsp?.["air:AirSolution"]?.["air:SearchTraveler"]
//           alloptionalServicewithSegmentRef.push({
//             segmentRef: segment.Key,
//             optionalServices: optionalServices || [],
//             airsegment,
//             searchTravelers,
//             segmentInfo: {
//               origin: airsegment.Origin,
//               destination: airsegment.Destination,
//               carrier: airsegment.Carrier,
//               flightNumber: airsegment.FlightNumber,
//               departureTime: airsegment.DepartureTime || new Date().toISOString(),
//               cabinClass: airsegment.CabinClass || "Economy",
//             },
//           })
//         } catch (error) {
//           console.error("Error during merchandisingOfferReq:", error)
//         }
//       }

//       console.log("All optional services:", alloptionalServicewithSegmentRef)
//       setAllOptionalServicesSegmentRef(alloptionalServicewithSegmentRef)
//       setMerchandisingCached(true)

//       // Show success message
//       setSuccessMessage("Add-ons loaded successfully!")
//       setShowSuccessMessage(true)
//       setTimeout(() => setShowSuccessMessage(false), 3000)

//       return alloptionalServicewithSegmentRef
//     } catch (error) {
//       console.error("Error fetching merchandising offers:", error)
//       setMerchandisingError(error.message || "Failed to load add-on options")
//       setError("Failed to load add-on options: " + (error.message || "Unknown error"))
//       throw error
//     } finally {
//       setIsFetchingMerchandising(false)
//     }
//   }

//   const handleEmdInssuanceReq = async (
//     SupplierCode,
//     segments,
//     CreditCardAuth,
//     FormOfPayment,
//     ticketsAndTravelers,
//     optionalServices,
//     BookingTravelersSSR,
//   ) => {
//     setIsLoading(true)
//     setError(null)

//     try {
//       console.log(SupplierCode)
//       console.log(segments)
//       console.log(CreditCardAuth)
//       console.log(FormOfPayment)
//       console.log(ticketsAndTravelers)

//       console.log(optionalServices)
//       console.log(BookingTravelersSSR)

//       const BookingTravelersSSRs = Array.isArray(BookingTravelersSSR) ? BookingTravelersSSR : [BookingTravelersSSR]
//       const OptionalServices = Array.isArray(optionalServices) ? optionalServices : [optionalServices]

//       console.log(BookingTravelersSSRs)

//       // Step 1: Group optional services by BookingTravelerRef and Type
//       const groupedServices = {}

//       for (const service of OptionalServices) {
//         const travelerRef = service?.["common_v52_0:ServiceData"]?.BookingTravelerRef
//         const type = service.Type

//         if (!travelerRef || !type) continue

//         const key = `${travelerRef}_${type}`
//         if (!groupedServices[key]) {
//           groupedServices[key] = {
//             travelerRef,
//             type,
//             services: [],
//           }
//         }
//         groupedServices[key].services.push(service)
//       }

//       // Step 2: Iterate over grouped services and run one EMD request per traveler + type
//       for (const key in groupedServices) {
//         const group = groupedServices[key]

//         const matchingTicket = ticketsAndTravelers.find((ticket) => ticket.BookingTravelerKey === group.travelerRef)

//         const checkForASVC = BookingTravelersSSRs.find(
//           (bookingtraveler) => bookingtraveler.Key === matchingTicket.BookingTravelerKey,
//         )

//         if (!matchingTicket) continue

//         if (!checkForASVC) continue

//         console.log(checkForASVC?.["common_v52_0:SSR"])
//         console.log(group.services)

//         const bookingSSR = checkForASVC?.["common_v52_0:SSR"]
//         const checkServiceIsKDORHD = []

//         group.services.map((service) => {
//           let bookingTravelerSSR = null

//           if (service?.ServiceStatus === "Confirmed") {
//             bookingTravelerSSR = bookingSSR.find(
//               (booking) => booking.Key === service?.["common_v52_0:ServiceData"]?.["common_v52_0:SSRRef"]?.Key,
//             )
//           }
//           console.log(bookingTravelerSSR)
//           if (bookingTravelerSSR) {
//             if (bookingTravelerSSR.Status === "KD" || "HD") {
//               checkServiceIsKDORHD.push(service)
//             }
//           }
//         })
//         console.log(checkServiceIsKDORHD)
//         const requestData = {
//           universalLocatorCode,
//           providerLocatorCode,
//           SupplierCode,
//           ticketNumber: matchingTicket.TicketNumber,
//           segments,
//           traceId: data.traceId,
//           FormOfPayment,
//           optionalServices: checkServiceIsKDORHD, // Pass all services of that type
//         }

//         console.log("Grouped EMD Issuance Request", requestData)
//         try {
//           const response = await EmdIssuanceReq(requestData)
//           console.log("Grouped EMD Issuance Response", response)
//         } catch (error) {
//           console.error("Grouped EMD Issuance Failed", error)
//         }
//       }
//       // Show success message
//       setSuccessMessage("EMD issuance completed successfully!")
//       setShowSuccessMessage(true)
//       setTimeout(() => setShowSuccessMessage(false), 3000)
//     } catch (error) {
//       console.error("Error in EMD issuance:", error)
//       setError("EMD issuance failed: " + (error.message || "Unknown error"))
//       throw error
//     } finally {
//       setIsLoading(false)
//     }
//   }
//   // =============

//   const handleSeatModalSkip = () => {
//     setShowSeatModal(false)
//     setSeatsSkipped(true)
//     setShowAddOnsModal(true)
//   }

//   const handleAddOnsModalContinue = async () => {
//     setShowAddOnsModal(false)
//     console.log("set AddsOns Skipped is false")
//     setAddOnsSkipped(false)
//     setButtonLoading((prev) => ({ ...prev, addOns: true }))
//     await handleMerchandisingOfferMap()
//     setCurrentStep(4)
//     setButtonLoading((prev) => ({ ...prev, addOns: false }))
//   }

//   const handleAddOnsModalSkip = async () => {
//     setShowAddOnsModal(false)
//     setAddOnsSkipped(true)

//     const nextAddOnsSkipped = true // we just set this
//     const nextSeatsSkipped = seatsSkipped // assuming this is already up to date

//     console.log("addOnsSkipped (will be):", nextAddOnsSkipped)

//     if (nextSeatsSkipped && nextAddOnsSkipped) {
//       setShowSummaryView(true)
//       setCurrentStep(4)
//     } else {
//       if (currentStep === 3) {
//         setShowSummaryView(true)
//         setCurrentStep(4)
//       }
//     }
//   }

//   const handleContinueToAddOnsFromStep3 = () => {
//     console.log("selectedSeats ", selectedSeats)
//     if (Object.keys(selectedSeats).length === 0) {
//       console.log("selectedSeats is empty")
//       console.log("Seat skipped is true")
//       setSeatsSkipped(true)
//     }
//     setShowAddOnsModal(true)
//   }

//   const handleCompleteBookingClick = () => {
//     console.log("All optional services baggage:", alloptionalServicesBaggage)
//     if (alloptionalServicesBaggage.length === 0) {
//       console.log("No optional services baggage found")
//       console.log("skipped adds ons is true")
//       setAddOnsSkipped(true)
//     }

//     handleNavigateAddMarkUpPage()
//     setShowSummaryView(true)
//   }

//   const navigateToSeatSelection = (segmentId = null) => {
//     handleSeatModalContinue()
//     // Store current state so we can return to add-ons tab
//     setSavedAddOns(addOns)
//     setShowSummaryView(false)

//     // Navigate to seat selection step
//     setCurrentStep(3)

//     // If a specific segment ID was provided, set that as the active segment
//     if (segmentId !== null) {
//       setActiveSegmentIndex(Number.parseInt(segmentId))
//     }
//   }

//   const navigateToAddOns = () => {
//     setAddOnsSkipped(false)
//     handleAddOnsModalContinue()
//     setShowSummaryView(false)
//     setCurrentStep(4)
//   }

//   const editTravelerDetails = () => {
//     // Set passenger details to the saved details for editing
//     setPassengerDetails(savedTravelerDetails)
//     // Go back to step 2 (traveler details step)
//     setCurrentStep(2)
//     setShowSummaryView(false)
//   }

//   const saveTravelerDetailsFromModal = (details) => {
//     setPassengerDetails(details)
//     setSavedTravelerDetails(details)
//     setShowTravelerModal(false)

//     // Show success message
//     setSuccessMessage("Traveler details saved successfully!")
//     setShowSuccessMessage(true)
//     setTimeout(() => setShowSuccessMessage(false), 3000)
//   }

//   const calculateFlightTotal = () => {
//     const amount = data?.selectedPricingSolutions?.totalAmount || 0
//     return amount //Number(amount).toFixed(2); // e.g., "123.00"
//   }

//   const calculatePriceForEachTravelers = (travelers) => {
//     const solutions = data?.selectedPricingSolutions?.selectedPricingSolutions

//     if (!solutions || !Array.isArray(solutions)) {
//       console.warn("No pricing solutions found or solutions is not an array.")
//       return []
//     }

//     const results = solutions.map((solution) => {
//       const pricingInfoArray = Array.isArray(solution?.pricing?.["air:AirPricingInfo"])
//         ? solution?.pricing?.["air:AirPricingInfo"]
//         : [solution?.pricing?.["air:AirPricingInfo"]]

//       const resultMap = {
//         ADT: { type: "Adult", count: 0, totalPrice: 0, origin: "", destination: "" },
//         CNN: { type: "Child", count: 0, totalPrice: 0, origin: "", destination: "" },
//         INF: { type: "Infant", count: 0, totalPrice: 0, origin: "", destination: "" },
//       }

//       pricingInfoArray.forEach((pricing) => {
//         const passengerTypes = pricing?.["air:PassengerType"]
//         const totalPrice = Number.parseFloat(pricing?.TotalPrice?.replace(/[^\d.]/g, "") || 0)

//         const passengerArray = Array.isArray(passengerTypes) ? passengerTypes : [passengerTypes]

//         passengerArray.forEach((pt) => {
//           const code = pt?.Code
//           const quantity = Number.parseInt(pt?.Quantity || 1)

//           if (resultMap[code]) {
//             resultMap[code].count += quantity
//             resultMap[code].totalPrice += totalPrice * quantity
//             resultMap[code].origin = solution?.selectedFare?.origin || ""
//             resultMap[code].destination = solution?.selectedFare?.destination || ""
//           }
//         })
//       })

//       const travelerCounts = {
//         ADT: travelers?.adults || 0,
//         CNN: travelers?.children || 0,
//         INF: travelers?.infants || 0,
//       }

//       Object.keys(travelerCounts).forEach((code) => {
//         if (travelerCounts[code] > resultMap[code].count) {
//           const diff = travelerCounts[code] - resultMap[code].count
//           resultMap[code].count += diff
//         }
//       })

//       const result = Object.values(resultMap)
//         .filter((entry) => entry.count > 0)
//         .map((entry) => ({
//           type: entry.type,
//           count: entry.count,
//           totalPrice: entry.totalPrice.toFixed(2),
//           origin: entry.origin,
//           destination: entry.destination,
//         }))

//       return result
//     })

//     // console.log(results);
//     return results
//   }

//   const calculateSeatsTotal = () => {
//     let total = 0
//     Object.values(selectedSeats).forEach((segmentSeats) => {
//       segmentSeats.forEach((seat) => {
//         total += seat.price || 0
//       })
//     })
//     return total
//   }
//   // Calculate total selected seats
//   const totalSelectedSeats = Object.values(selectedSeats).reduce((total, segmentSeats) => {
//     return total + (segmentSeats?.length || 0)
//   }, 0)

//   const totalAddOnsSelected = Object.keys(addOns).reduce((total, key) => {
//     // if (key === "insurance") {
//     //   return total + (addOns.insurance ? 1 : 0)
//     // }

//     // if (key != "seats" && key !=  "insurance") {
//     //   return total // skip seats
//     // }

//     // console.log(key)
//     let serviceEntries = null
//     // console.log(addOns[key])
//     if (key != "seats" && key != "insurance") {
//       serviceEntries = addOns[key]
//     }
//     // console.log(serviceEntries)

//     if (serviceEntries && typeof serviceEntries === "object") {
//       return total + Object.keys(serviceEntries).length
//     }

//     return total
//   }, 0)

//   const calculateAddOnsTotal = (addOns) => {
//     let total = 0

//     // Loop through each service type (like lounge, insurance, etc.)
//     for (const serviceType in addOns) {
//       const serviceItems = addOns[serviceType]

//       if (Array.isArray(serviceItems)) {
//         serviceItems.forEach((item) => {
//           const price = Number(item?.price || item?.optionalService?.TotalPrice?.replace(/[^\d.]/g, "") || 0)
//           total += price
//         })
//       } else if (serviceItems && typeof serviceItems === "object") {
//         // For single selection types like insurance
//         const price = Number(
//           serviceItems?.price || serviceItems?.optionalService?.TotalPrice?.replace(/[^\d.]/g, "") || 0,
//         )
//         total += price
//       }
//     }

//     return total
//   }

//   const flightTotal = calculateFlightTotal()
//   const addOnsTotal = calculateAddOnsTotal()
//   const seatsTotal = calculateSeatsTotal()
//   const travelerPrice = calculatePriceForEachTravelers()
//   const totalPrice = flightTotal + seatsTotal + totalAddons
//   const [showModal, setShowModal] = useState(false)
//   const [useGST, setUseGST] = useState(false)
//   const [errors, setErrors] = useState({
//     adults: [],
//     children: [],
//     infants: [],
//     contact: {},
//   })

//   const [localPassengerDetails, setLocalPassengerDetails] = useState({
//     adults: [],
//     children: [],
//     infants: [],
//     contact: {
//       email: "",
//       phone: "",
//       gstNumber: "",
//       gstCompanyName: "",
//       gstAddress: "",
//       gstArea: "",
//       gstCity: "",
//       gstPostalCode: "",
//       gstEmail: "",
//       gstPhoneNumber: "",
//     },
//   })

//   // Validation functions
//   const validateEmail = (email) => {
//     if (!email) return false
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
//     return emailRegex.test(email)
//   }

//   const validatePassportNumber = (passportNumber) => {
//     if (!passportNumber) return false
//     const passportRegex = /^[A-Za-z0-9]{6,12}$/
//     return passportRegex.test(passportNumber)
//   }

//   const validateFrequentFlyerNumber = (frequentFlyerNo) => {
//     if (!frequentFlyerNo) return true // Optional field
//     const ffRegex = /^[A-Za-z0-9]{6,20}$/
//     return ffRegex.test(frequentFlyerNo)
//   }

//   const validateGSTNumber = (gstNumber) => {
//     if (!gstNumber) return true // Optional if not using GST
//     const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
//     return gstRegex.test(gstNumber)
//   }

//   const validateExpiryDate = (expiryDate, travelDate) => {
//     if (!expiryDate || !travelDate) return false
//     // Parse expiryDate (format: ddMMMyy, e.g., "01JAN27")
//     const months = {
//       JAN: 0,
//       FEB: 1,
//       MAR: 2,
//       APR: 3,
//       MAY: 4,
//       JUN: 5,
//       JUL: 6,
//       AUG: 7,
//       SEP: 8,
//       OCT: 9,
//       NOV: 10,
//       DEC: 11,
//     }
//     const day = Number.parseInt(expiryDate.slice(0, 2), 10)
//     const monthStr = expiryDate.slice(2, 5).toUpperCase()
//     const yearStr = expiryDate.slice(5, 7)
//     const month = months[monthStr]
//     if (month === undefined) return false // Invalid month
//     const year = Number.parseInt(`20${yearStr}`, 10) // Assume 20xx for yy format
//     const expiryDateDate = new Date(year, month, day)

//     // Parse travelDate (assume format: YYYY-MM-DD or ISO string)
//     const travel = new Date(travelDate)

//     // Check if dates are valid
//     if (isNaN(expiryDateDate) || isNaN(travel)) return false

//     // Calculate the date 6 months after travelDate
//     const minValidExpiryDate = new Date(travel)
//     minValidExpiryDate.setMonth(travel.getMonth() + 6)

//     // Return true if expiryDate is on or after minValidExpiryDate
//     return expiryDateDate >= minValidExpiryDate
//   }

//   const validateAdultAge = (dob, travelDate) => {
//     if (!dob || !travelDate) return false
//     const monthMap = {
//       JAN: 0,
//       FEB: 1,
//       MAR: 2,
//       APR: 3,
//       MAY: 4,
//       JUN: 5,
//       JUL: 6,
//       AUG: 7,
//       SEP: 8,
//       OCT: 9,
//       NOV: 10,
//       DEC: 11,
//     }

//     let parsedDob

//     // Clean and normalize DOB string
//     const cleanDob = dob.replace(/\s+/g, "").toUpperCase()

//     // Match pattern like "20SEP07"
//     const dobMatch = cleanDob.match(/^(\d{2})([A-Z]{3})(\d{2})$/)
//     if (dobMatch) {
//       const [, dayStr, monthStr, yearStr] = dobMatch
//       const day = Number.parseInt(dayStr, 10)
//       const month = monthMap[monthStr]

//       // Handle 2-digit year (assume year >= 1950 is 19xx, otherwise 20xx)
//       let year = Number.parseInt(yearStr, 10)
//       year += year >= 50 ? 1900 : 2000

//       parsedDob = new Date(year, month, day)
//     } else {
//       parsedDob = new Date(dob) // fallback
//     }

//     const travel = new Date(travelDate)

//     if (isNaN(parsedDob.getTime()) || isNaN(travel.getTime())) return false

//     const ageInYears = (travel - parsedDob) / (1000 * 60 * 60 * 24 * 365.25)
//     return ageInYears >= 12
//   }

//   const validateChildAge = (dob, travelDate) => {
//     console.log(dob)
//     console.log(travelDate)
//     if (!dob || !travelDate) return false
//     const dobDate = new Date(dob)
//     const travel = new Date(travelDate)

//     console.log(dobDate)
//     console.log(travel)
//     const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25)

//     console.log(ageInYears)
//     return ageInYears >= 2 && ageInYears < 12
//   }

//   const validateInfantAge = (dob, travelDate) => {
//     if (!dob || !travelDate) return false
//     const dobDate = new Date(dob)
//     const travel = new Date(travelDate)
//     const ageInYears = (travel - dobDate) / (1000 * 60 * 60 * 24 * 365.25)
//     return ageInYears < 2
//   }

//   const validateUniqueNames = (passengerDetails) => {
//     const allPassengers = [
//       ...passengerDetails.adults.map((p, i) => ({ ...p, type: "adult", index: i })),
//       ...passengerDetails.children.map((p, i) => ({ ...p, type: "child", index: i })),
//       ...passengerDetails.infants.map((p, i) => ({ ...p, type: "infant", index: i })),
//     ]
//     const nameSet = new Set()
//     const duplicates = []

//     allPassengers.forEach((passenger, index) => {
//       const fullName = `${passenger.title} ${passenger.firstName} ${passenger.lastName}`.trim().toLowerCase()
//       if (nameSet.has(fullName)) {
//         duplicates.push({ type: passenger.type, index: passenger.index, fullName })
//       } else {
//         nameSet.add(fullName)
//       }
//     })

//     return duplicates
//   }

//   const validateForm = () => {
//     const newErrors = {
//       adults: Array(localPassengerDetails.adults.length).fill({}),
//       children: Array(localPassengerDetails.children.length).fill({}),
//       infants: Array(localPassengerDetails.infants.length).fill({}),
//       contact: {},
//     }

//     localPassengerDetails.adults.forEach((adult, index) => {
//       const adultErrors = {}
//       if (!adult.title) adultErrors.title = "Title is required"
//       if (!adult.firstName) adultErrors.firstName = "First name is required"
//       if (!adult.lastName) adultErrors.lastName = "Last name is required"
//       if (isInternational) {
//         if (!adult.dob) adultErrors.dob = "Date of birth is required"
//         else if (!validateAdultAge(adult.dob, data?.searchParams?.departureDate))
//           adultErrors.dob = "Adult must be greater than 12 years old on travel date"
//         if (!adult.passportNumber) adultErrors.passportNumber = "Passport number is required"
//         else if (!validatePassportNumber(adult.passportNumber))
//           adultErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)"
//         if (!adult.nationality) adultErrors.nationality = "Nationality is required"
//         if (!adult.expiryDate) adultErrors.expiryDate = "Passport expiry date is required"
//         else if (!validateExpiryDate(adult.expiryDate, data?.searchParams?.departureDate))
//           adultErrors.expiryDate = "Expiry date must be after 6 months of the travel date"
//       }
//       if (adult.email && !validateEmail(adult.email)) adultErrors.email = "Invalid email format"
//       if (adult.frequentFlyerNo && !validateFrequentFlyerNumber(adult.frequentFlyerNo))
//         adultErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)"
//       newErrors.adults[index] = adultErrors
//     })

//     localPassengerDetails.children.forEach((child, index) => {
//       const childErrors = {}
//       if (!child.title) childErrors.title = "Title is required"
//       if (!child.firstName) childErrors.firstName = "First name is required"
//       if (!child.lastName) childErrors.lastName = "Last name is required"
//       if (isInternational) {
//         if (!child.dob) childErrors.dob = "Date of birth is required"
//         else if (!validateChildAge(child.dob, data?.searchParams?.departureDate))
//           childErrors.dob = "Child must be between 2 and 12 years old on travel date"
//         if (!child.passportNumber) childErrors.passportNumber = "Passport number is required"
//         else if (!validatePassportNumber(child.passportNumber))
//           childErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)"
//         if (!child.nationality) childErrors.nationality = "Nationality is required"
//         if (!child.expiryDate) childErrors.expiryDate = "Passport expiry date is required"
//         else if (!validateExpiryDate(child.expiryDate, data?.searchParams?.departureDate))
//           childErrors.expiryDate = "Expiry date must be after 6 months of the travel date"
//       }
//       if (child.email && !validateEmail(child.email)) childErrors.email = "Invalid email format"
//       if (child.frequentFlyerNo && !validateFrequentFlyerNumber(child.frequentFlyerNo))
//         childErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)"
//       newErrors.children[index] = childErrors
//     })

//     localPassengerDetails.infants.forEach((infant, index) => {
//       const infantErrors = {}
//       if (!infant.title) infantErrors.title = "Title is required"
//       if (!infant.firstName) infantErrors.firstName = "First name is required"
//       if (!infant.lastName) infantErrors.lastName = "Last name is required"
//       if (isInternational) {
//         if (!infant.dob) infantErrors.dob = "Date of birth is required"
//         else if (!validateInfantAge(infant.dob, data?.searchParams?.departureDate))
//           infantErrors.dob = "Infant must be under 2 years old on travel date"
//         if (!infant.passportNumber) infantErrors.passportNumber = "Passport number is required"
//         else if (!validatePassportNumber(infant.passportNumber))
//           infantErrors.passportNumber = "Invalid passport number (6-12 alphanumeric characters)"
//         if (!infant.nationality) infantErrors.nationality = "Nationality is required"
//         if (!infant.expiryDate) infantErrors.expiryDate = "Passport expiry date is required"
//         else if (!validateExpiryDate(infant.expiryDate, data?.searchParams?.departureDate))
//           infantErrors.expiryDate = "Expiry date must be after 6 months of the travel date"
//       }
//       if (infant.email && !validateEmail(infant.email)) infantErrors.email = "Invalid email format"
//       if (infant.frequentFlyerNo && !validateFrequentFlyerNumber(infant.frequentFlyerNo))
//         infantErrors.frequentFlyerNo = "Invalid frequent flyer number (6-20 alphanumeric characters)"
//       newErrors.infants[index] = infantErrors
//     })

//     const contactErrors = {}
//     if (!localPassengerDetails.contact.email) contactErrors.email = "Email is required"
//     else if (!validateEmail(localPassengerDetails.contact.email)) contactErrors.email = "Invalid email format"
//     if (!localPassengerDetails.contact.phone) contactErrors.phone = "Phone number is required"
//     if (useGST) {
//       if (!localPassengerDetails.contact.gstNumber) contactErrors.gstNumber = "GST number is required"
//       else if (!validateGSTNumber(localPassengerDetails.contact.gstNumber))
//         contactErrors.gstNumber = "Invalid GST number (15 characters, e.g., 27ABCDE1234F1Z5)"
//       if (!localPassengerDetails.contact.gstCompanyName) contactErrors.gstCompanyName = "Company name is required"
//       if (!localPassengerDetails.contact.gstAddress) contactErrors.gstAddress = "GST address is required"
//       if (!localPassengerDetails.contact.gstArea) contactErrors.gstAddress = "GST area is required"
//       if (!localPassengerDetails.contact.gstCity) contactErrors.gstAddress = "GST city is required"
//       if (!localPassengerDetails.contact.gstPostalCode) contactErrors.gstAddress = "GST postal code is required"
//       if (!localPassengerDetails.contact.gstEmail) contactErrors.gstEmail = "GST email is required"
//       else if (!validateEmail(localPassengerDetails.contact.gstEmail))
//         contactErrors.gstEmail = "Invalid GST email format"
//     }
//     newErrors.contact = contactErrors

//     const duplicates = validateUniqueNames(localPassengerDetails)
//     duplicates.forEach(({ type, index }) => {
//       newErrors[type][index] = {
//         ...newErrors[type][index],
//         firstName: "This name is already used by another passenger",
//         lastName: "This name is already used by another passenger",
//       }
//     })

//     setErrors(newErrors)
//     const hasErrors = [...newErrors.adults, ...newErrors.children, ...newErrors.infants, newErrors.contact].some(
//       (errorObj) => Object.keys(errorObj).length > 0,
//     )

//     return !hasErrors
//   }

//   const openDetailsModal = () => {
//     if (validateForm()) {
//       setShowModal(true)
//     } else {
//       setShowSuccessMessage(false)
//       // setTimeout(() => {
//       //   setShowSuccessMessage(true);
//       //   setTimeout(() => setShowSuccessMessage(false), 3000);
//       // }, 100);
//     }
//   }

//   const closeModal = () => {
//     setShowModal(false)
//   }

//   useEffect(() => {
//     setPassengerDetails(localPassengerDetails)
//   }, [localPassengerDetails])

//   const savePassengerDetails = () => {
//     console.log(localPassengerDetails)
//     // Update parent component's state with the current passenger details
//     setPassengerDetails(localPassengerDetails)
//     sessionStorage.setItem("passengerDetails", JSON.stringify(localPassengerDetails))
//     setShowModal(false)
//     // Show success message
//     setShowSuccessMessage(true)
//     handleNextStep()
//     // Hide success message after 3 seconds
//     setTimeout(() => {
//       setShowSuccessMessage(false)
//     }, 3000)
//   }

//   const getCountryName = (code) => {
//     const countries = {
//       IN: "India",
//       US: "United States",
//       UK: "United Kingdom",
//       CA: "Canada",
//       AU: "Australia",
//       SG: "Singapore",
//       AE: "United Arab Emirates",
//     }
//     return countries[code] || code
//   }

//   const PassengerCard = ({ passenger, type, index }) => {
//     const typeColors = {
//       adult: "border-amber-300 bg-gradient-to-br from-amber-100 to-orange-100",
//       child: "border-sky-300 bg-gradient-to-br from-sky-100 to-blue-100",
//       infant: "border-purple-300 bg-gradient-to-br from-purple-100 to-pink-100",
//     }

//     const iconColors = {
//       adult: "bg-amber-200 text-amber-700",
//       child: "bg-sky-200 text-sky-700",
//       infant: "bg-purple-200 text-purple-700",
//     }

//     return (
//       <div
//         className={`border-2 rounded-xl p-6 ${typeColors[type]} shadow-md hover:shadow-lg transition-all duration-300 w-full max-w-sm`}
//       >
//         <div className="flex items-center justify-between mb-4">
//           <div className="flex items-center">
//             <div className={`w-10 h-10 rounded-full ${iconColors[type]} flex items-center justify-center mr-3`}>
//               <User className="w-5 h-5" />
//             </div>
//             <div>
//               <h3 className="text-lg font-semibold text-gray-800 capitalize">
//                 {type} {index + 1}
//               </h3>
//               <p className="text-sm text-gray-600">
//                 {type === "child" ? "(2-11 yrs)" : type === "infant" ? "(under 2 yrs)" : ""}
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="mb-4">
//           <div className="bg-white/80 rounded-lg p-4 border border-white/50">
//             <h4 className="text-lg font-semibold text-gray-800 mb-1">
//               {passenger.firstName} {passenger.lastName}
//             </h4>
//             <div className="flex items-center text-gray-600 text-sm">
//               <Calendar className="w-4 h-4 mr-2" />
//               <span>DOB: {passenger.dob}</span>
//             </div>
//             {passenger.email && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Mail className="w-4 h-4 mr-2" />
//                 <span>Email: {passenger.email}</span>
//               </div>
//             )}
//             {passenger.phone && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Phone className="w-4 h-4 mr-2" />
//                 <span>Phone: {passenger.phone}</span>
//               </div>
//             )}
//             {passenger.frequentFlyerNo && (
//               <div className="flex items-center text-gray-600 text-sm mt-2">
//                 <Award className="w-4 h-4 mr-2" />
//                 <span>Frequent Flyer No.: {passenger.frequentFlyerNo}</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {isInternational && passenger.passportNumber && (
//           <div className="mt-4 pt-4 border-t border-white/50">
//             <div className="flex items-center text-gray-700">
//               <div className="bg-white/80 rounded-lg p-2 mr-3">
//                 <Briefcase className="w-4 h-4 text-gray-600" />
//               </div>
//               <div className="flex-1">
//                 <p className="text-xs text-gray-500 uppercase tracking-wide">Passport</p>
//                 <p className="text-sm font-medium">{passenger.passportNumber}</p>
//               </div>
//             </div>
//             {passenger.nationality && (
//               <div className="flex items-center text-gray-700 mt-2">
//                 <div className="bg-white/80 rounded-lg p-2 mr-3">
//                   <Flag className="w-4 h-4 text-gray-600" />
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-xs text-gray-500 uppercase tracking-wide">Nationality</p>
//                   <p className="text-sm font-medium">{getCountryName(passenger.nationality)}</p>
//                 </div>
//               </div>
//             )}
//             {passenger.expiryDate && (
//               <div className="flex items-center text-gray-700 mt-2">
//                 <div className="bg-white/80 rounded-lg p-2 mr-3">
//                   <Calendar className="w-4 h-4 text-gray-600" />
//                 </div>
//                 <div className="flex-1">
//                   <p className="text-xs text-gray-500 uppercase tracking-wide">Expiry Date</p>
//                   <p className="text-sm font-medium">{passenger.expiryDate}</p>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}

//         {(passenger.mealPreference || passenger.seatPreference) && (
//           <div className="mt-4 pt-4 border-t border-white/50">
//             <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Preferences</p>
//             <div className="space-y-1">
//               {passenger.mealPreference && (
//                 <span className="inline-block bg-white/80 text-gray-700 text-xs px-2 py-1 rounded-full mr-2">
//                   🍽️ {passenger.mealPreference}
//                 </span>
//               )}
//               {passenger.seatPreference && (
//                 <span className="inline-block bg-white/80 text-gray-700 text-xs px-2 py-1 rounded-full">
//                   💺 {passenger.seatPreference}
//                 </span>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     )
//   }

//   const handleNavigateToPayment = () => {
//     navigate("/payment-gateway", {
//       state: {
//         data,
//         passengerDetails,
//         totalPrice,
//         traceId: data.traceId,
//         seatsSkipped,
//         addOnsSkipped,
//         selectedSeats,
//         addOns,
//         alloptionalServicesBaggage,
//         traveler,
//         airSegmentsReserv,
//         carrierInfoList,
//       },
//     })
//   }

//   const handleNavigateAddMarkUpPage = () => {
//     navigate("/reviewmarkupPage", {
//       state: {
//         data,
//         passengerDetails,
//         totalPrice,
//         traceId: data.traceId,
//         seatsSkipped,
//         addOnsSkipped,
//         selectedSeats,
//         addOns,
//         alloptionalServicesBaggage,
//         travelers,
//         airSegmentsReserv,
//         carrierInfoList,
//         flightTotal,
//         savedTravelerDetails,
//         totalSelectedSeats,
//         tripType,
//         // setAddOnsSkipped,
//         // handleAddOnsModalContinue,
//         totalAddOnsSelected,
//         segments,
//         outboundFlights,
//         returnFlights,
//         flightsGrouping,
//         seatDataCached,
//       },
//     })
//   }

//   const SummaryCards = () => {
//     // Helper function to render flight segments
//     const renderFlightSegment = (segment, idx, title) => {
//       // Ensure segment is valid and has required properties
//       if (!segment || !segment.Origin || !segment.Destination) return null

//       return (
//         <div key={idx} className="mb-3 last:mb-0">
//           <div className="flex justify-between items-center mb-1">
//             <span className="font-medium text-base">
//               {segment.Origin} → {segment.Destination}
//             </span>
//             <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
//               {segment.Carrier} {segment.FlightNumber}
//             </span>
//           </div>
//           <div className="flex items-center text-xs text-gray-600 space-x-3">
//             <div className="flex items-center">
//               <Clock className="w-3 h-3 mr-1" />
//               <span>
//                 {new Date(segment.DepartureTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
//               </span>
//             </div>
//             <div className="flex items-center">
//               <Calendar className="w-3 h-3 mr-1" />
//               <span>{new Date(segment.DepartureTime).toLocaleDateString()}</span>
//             </div>
//           </div>
//         </div>
//       )
//     }
//     // Determine which flight data to display based on tripType and isInternational
//     const renderFlights = () => {
//       if (tripType === "one-way") {
//         if (isInternational) {
//           // Handle one-way flights (domestic or international)
//           const segmentsToRender = isInternational
//             ? Array.isArray(outboundFlights?.airSegments)
//               ? outboundFlights.airSegments
//               : [outboundFlights?.airSegments].filter(Boolean)
//             : Array.isArray(outboundFlights?.airSegments)
//               ? outboundFlights.airSegments
//               : [outboundFlights?.airSegments].filter(Boolean)

//           return segmentsToRender.length > 0 ? (
//             <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
//               <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                 <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
//                 Outbound Flight
//               </h4>
//               {segmentsToRender.map((segment, idx) => renderFlightSegment(segment, idx))}
//             </div>
//           ) : null
//         } else {
//           // Domestic round-trip: use outboundFlights and returnFlights
//           const outboundSegments = Array.isArray(outboundFlights?.airSegments)
//             ? outboundFlights.airSegments
//             : [outboundFlights?.airSegments].filter(Boolean)

//           return (
//             <>
//               {outboundSegments.length > 0 && (
//                 <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
//                   <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                     <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
//                     Outbound Flight
//                   </h4>
//                   {outboundSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
//                 </div>
//               )}
//             </>
//           )
//         }
//       } else if (tripType === "round-trip") {
//         if (isInternational) {
//           // International round-trip: use segments.airSegments
//           const { outboundFlight, returnFlight } = segments.airSegments || {}
//           return (
//             <>
//               {outboundFlight?.airSegments?.length > 0 && (
//                 <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
//                   <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                     <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
//                     Outbound Flight
//                   </h4>
//                   {Array.isArray(outboundFlight.airSegments)
//                     ? outboundFlight.airSegments.map((segment, idx) => renderFlightSegment(segment, idx))
//                     : renderFlightSegment(outboundFlight.airSegments, 0)}
//                 </div>
//               )}
//               {returnFlight?.airSegments?.length > 0 && (
//                 <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
//                   <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                     <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
//                     Return Flight
//                   </h4>
//                   {Array.isArray(returnFlight.airSegments)
//                     ? returnFlight.airSegments.map((segment, idx) => renderFlightSegment(segment, idx))
//                     : renderFlightSegment(returnFlight.airSegments, 0)}
//                 </div>
//               )}
//             </>
//           )
//         } else {
//           // Domestic round-trip: use outboundFlights and returnFlights
//           const outboundSegments = Array.isArray(outboundFlights?.airSegments)
//             ? outboundFlights.airSegments
//             : [outboundFlights?.airSegments].filter(Boolean)
//           const returnSegments = Array.isArray(returnFlights?.airSegments)
//             ? returnFlights.airSegments
//             : [returnFlights?.airSegments].filter(Boolean)

//           return (
//             <>
//               {outboundSegments.length > 0 && (
//                 <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
//                   <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                     <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
//                     Outbound Flight
//                   </h4>
//                   {outboundSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
//                 </div>
//               )}
//               {returnSegments.length > 0 && (
//                 <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
//                   <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                     <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
//                     Return Flight
//                   </h4>
//                   {returnSegments.map((segment, idx) => renderFlightSegment(segment, idx))}
//                 </div>
//               )}
//             </>
//           )
//         }
//       } else if (tripType === "multi-city") {
//         // Handle multi-city flights
//         const segmentsToRender = isInternational ? segments.airSegments || [] : flightsGrouping || []

//         return segmentsToRender.length > 0
//           ? segmentsToRender.map((flight, idx) => (
//               <div key={idx} className="bg-white/80 rounded-lg p-4 border border-blue-100">
//                 <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                   <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
//                   Flight {idx + 1}
//                 </h4>
//                 {Array.isArray(flight.airSegments)
//                   ? flight.airSegments.map((segment, sIdx) => renderFlightSegment(segment, sIdx))
//                   : renderFlightSegment(flight.airSegments, 0)}
//               </div>
//             ))
//           : null
//       }
//       return null
//     }
//     return (
//       <div className="space-y-6">
//         {/* Flight Information Card */}
//         <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-blue-50 to-indigo-100">
//           <div className="flex items-center justify-between mb-4">
//             <h3 className="text-xl font-semibold text-blue-900 flex items-center">
//               <div className="bg-blue-500 p-2 rounded-full mr-3">
//                 <Plane className="w-5 h-5 text-white" />
//               </div>
//               Flight Details
//             </h3>
//             <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">{tripType}</div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{renderFlights()}</div>

//           <div className="mt-4 bg-white/50 rounded-lg p-3">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center">
//                 <Users className="w-4 h-4 text-blue-600 mr-2" />
//                 <span className="font-medium text-blue-800 text-sm">
//                   {travelers.adults} Adult{travelers.adults > 1 ? "s" : ""}
//                   {travelers.children > 0 && `, ${travelers.children} Child${travelers.children > 1 ? "ren" : ""}`}
//                   {travelers.infants > 0 && `, ${travelers.infants} Infant${travelers.infants > 1 ? "s" : ""}`}
//                 </span>
//               </div>
//               <div className="text-right">
//                 <div className="text-xl font-semibold text-blue-900">₹{flightTotal.toLocaleString()}</div>
//                 <div className="text-xs text-blue-600">Base Fare</div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Traveler Details Card */}
//         <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-amber-50 to-orange-100">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-xl font-semibold text-amber-900 flex items-center">
//               <div className="bg-amber-500 p-2 rounded-full mr-3">
//                 <UserCircle className="w-5 h-5 text-white" />
//               </div>
//               Traveler Details
//             </h3>
//             <button
//               onClick={editTravelerDetails}
//               className="flex items-center bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
//             >
//               <Edit className="w-3 h-3 mr-1" />
//               Edit
//             </button>
//           </div>

//           <div className="space-y-4">
//             {/* Adults */}
//             {savedTravelerDetails?.adults?.length > 0 && (
//               <div className="bg-white/80 rounded-lg p-4 border border-amber-100">
//                 <h4 className="font-semibold text-amber-800 mb-3 flex items-center">
//                   <div className="w-6 h-6 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center mr-2 text-xs font-semibold">
//                     A
//                   </div>
//                   Adults ({savedTravelerDetails.adults.length})
//                 </h4>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   {savedTravelerDetails.adults.map((adult, index) => (
//                     <div key={index} className="bg-white rounded-md p-3 border border-amber-50">
//                       <div className="flex items-center justify-between mb-1">
//                         <span className="font-medium text-gray-800 text-base">
//                           {adult.firstName} {adult.lastName}
//                         </span>
//                         <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full">
//                           Adult {index + 1}
//                         </span>
//                       </div>
//                       <div className="text-xs text-gray-600 space-y-1">
//                         <div className="flex items-center">
//                           <Calendar className="w-3 h-3 mr-1" />
//                           DOB: {adult.dob}
//                         </div>
//                         {adult.passportNumber && (
//                           <div className="flex items-center">
//                             <Briefcase className="w-3 h-3 mr-1" />
//                             Passport: {adult.passportNumber}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Children */}
//             {savedTravelerDetails?.children?.length > 0 && (
//               <div className="bg-white/80 rounded-lg p-4 border border-sky-100">
//                 <h4 className="font-semibold text-sky-800 mb-3 flex items-center">
//                   <div className="w-6 h-6 rounded-full bg-sky-200 text-sky-800 flex items-center justify-center mr-2 text-xs font-semibold">
//                     C
//                   </div>
//                   Children ({savedTravelerDetails.children.length})
//                 </h4>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   {savedTravelerDetails.children.map((child, index) => (
//                     <div key={index} className="bg-white rounded-md p-3 border border-sky-50">
//                       <div className="flex items-center justify-between mb-1">
//                         <span className="font-medium text-gray-800 text-base">
//                           {child.firstName} {child.lastName}
//                         </span>
//                         <span className="text-xs bg-sky-200 text-sky-800 px-2 py-1 rounded-full">
//                           Child {index + 1}
//                         </span>
//                       </div>
//                       <div className="text-xs text-gray-600 space-y-1">
//                         <div className="flex items-center">
//                           <Calendar className="w-3 h-3 mr-1" />
//                           DOB: {child.dob}
//                         </div>
//                         {child.age && (
//                           <div className="flex items-center">
//                             <User className="w-3 h-3 mr-1" />
//                             Age: {child.age}
//                           </div>
//                         )}
//                         {child.passportNumber && (
//                           <div className="flex items-center">
//                             <Briefcase className="w-3 h-3 mr-1" />
//                             Passport: {child.passportNumber}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Infants */}
//             {savedTravelerDetails?.infants?.length > 0 && (
//               <div className="bg-white/80 rounded-lg p-4 border border-purple-100">
//                 <h4 className="font-semibold text-purple-800 mb-3 flex items-center">
//                   <div className="w-6 h-6 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center mr-2 text-xs font-semibold">
//                     I
//                   </div>
//                   Infants ({savedTravelerDetails.infants.length})
//                 </h4>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                   {savedTravelerDetails.infants.map((infant, index) => (
//                     <div key={index} className="bg-white rounded-md p-3 border border-purple-50">
//                       <div className="flex items-center justify-between mb-1">
//                         <span className="font-medium text-gray-800 text-base">
//                           {infant.firstName} {infant.lastName}
//                         </span>
//                         <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
//                           Infant {index + 1}
//                         </span>
//                       </div>
//                       <div className="text-xs text-gray-600 space-y-1">
//                         <div className="flex items-center">
//                           <Calendar className="w-3 h-3 mr-1" />
//                           DOB: {infant.dob}
//                         </div>
//                         {infant.passportNumber && (
//                           <div className="flex items-center">
//                             <Briefcase className="w-3 h-3 mr-1" />
//                             Passport: {infant.passportNumber}
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Contact Information */}
//             <div className="bg-white/80 rounded-lg p-4 border border-blue-100">
//               <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
//                 <div className="w-6 h-6 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center mr-2 text-xs font-semibold">
//                   @
//                 </div>
//                 Contact Information
//               </h4>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
//                 <div className="bg-white rounded-md p-3 border border-blue-50">
//                   <div className="flex items-center mb-1">
//                     <Mail className="w-3 h-3 text-blue-600 mr-1" />
//                     <span className="font-medium text-gray-700">Email:</span>
//                   </div>
//                   <div className="text-gray-600">
//                     {savedTravelerDetails.contact?.email ? savedTravelerDetails.contact?.email : ""}
//                   </div>
//                 </div>
//                 <div className="bg-white rounded-md p-3 border border-blue-50">
//                   <div className="flex items-center mb-1">
//                     <Phone className="w-3 h-3 text-green-600 mr-1" />
//                     <span className="font-medium text-gray-700">Phone:</span>
//                   </div>
//                   <div className="text-gray-600">
//                     {savedTravelerDetails.contact?.phone ? savedTravelerDetails.contact?.phone : ""}
//                   </div>
//                 </div>
//                 <div className="md:col-span-2 bg-white rounded-md p-3 border border-blue-50">
//                   <div className="flex items-center mb-1">
//                     <MapPin className="w-3 h-3 text-purple-600 mr-1" />
//                     <span className="font-medium text-gray-700">Address:</span>
//                   </div>
//                   <div className="text-gray-600">
//                     {savedTravelerDetails.contact?.addressLine}, {savedTravelerDetails.contact?.city},{" "}
//                     {savedTravelerDetails.contact?.state} {savedTravelerDetails.contact?.postalCode},{" "}
//                     {savedTravelerDetails.contact?.country}
//                   </div>
//                 </div>
//                 {savedTravelerDetails.contact?.gstNumber && (
//                   <div className="md:col-span-2 bg-white rounded-md p-3 border border-blue-50">
//                     <div className="flex items-center mb-1">
//                       <Briefcase className="w-3 h-3 text-amber-600 mr-1" />
//                       <span className="font-medium text-gray-700">GST Number:</span>
//                     </div>
//                     <div className="text-gray-600">{savedTravelerDetails.contact.gstNumber}</div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Seat Selection Card */}
//         <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-xl font-semibold text-green-900 flex items-center">
//               <div className="bg-green-500 p-2 rounded-full mr-3">
//                 <Armchair className="w-5 h-5 text-white" />
//               </div>
//               Seat Selection
//             </h3>
//             <button
//               onClick={() => navigateToSeatSelection()}
//               className="flex items-center bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
//             >
//               {totalSelectedSeats > 0 ? (
//                 <>
//                   <Edit className="w-3 h-3 mr-1" />
//                   Edit
//                 </>
//               ) : (
//                 <>
//                   <Armchair className="w-3 h-3 mr-1" />
//                   Choose
//                 </>
//               )}
//             </button>
//           </div>

//           {totalSelectedSeats > 0 ? (
//             <div className="space-y-3">
//               <div className="bg-white/80 rounded-lg p-4 border border-green-100">
//                 <div className="flex items-center justify-between mb-3">
//                   <span className="text-green-800 font-semibold text-base flex items-center">
//                     <CheckCircle2 className="w-4 h-4 mr-2" />
//                     {totalSelectedSeats} seats selected
//                   </span>
//                   <span className="text-xl font-semibold text-green-900">₹{seatsTotal.toLocaleString()}</span>
//                 </div>

//                 {Object.keys(selectedSeats).map((segmentId) => {
//                   const segmentSeats = selectedSeats[segmentId]
//                   if (!segmentSeats || segmentSeats.length === 0) return null

//                   const firstSeat = segmentSeats[0]
//                   const flightInfo = firstSeat.segmentInfo || {}

//                   return (
//                     <div key={segmentId} className="bg-white rounded-md p-3 border border-green-50 mb-3 last:mb-0">
//                       <div className="flex items-center justify-between mb-2">
//                         <div className="flex items-center">
//                           <Plane className="w-3 h-3 text-green-600 mr-1" />
//                           <span className="font-medium text-green-800 text-sm">
//                             {flightInfo.origin} → {flightInfo.destination}
//                           </span>
//                         </div>
//                         <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
//                           {flightInfo.carrier} {flightInfo.flightNumber}
//                         </span>
//                       </div>
//                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                         {segmentSeats.map((seat, idx) => (
//                           <div key={idx} className="flex justify-between items-center bg-green-50 rounded-md p-2">
//                             <div className="flex items-center">
//                               <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center mr-2">
//                                 <User className="w-3 h-3 text-green-700" />
//                               </div>
//                               <div>
//                                 <div className="font-medium text-gray-800 text-sm">{seat.passengerName}</div>
//                                 <div className="text-xs text-gray-600">Seat {seat.seatNumber}</div>
//                               </div>
//                             </div>
//                             <span className="font-semibold text-green-700 text-sm">₹{seat.price}</span>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             </div>
//           ) : (
//             <div className="bg-white/80 rounded-lg p-4 border border-green-100 text-center">
//               <Armchair className="w-12 h-12 text-green-400 mx-auto mb-2" />
//               <h4 className="font-semibold text-green-800 mb-1">No seats selected</h4>
//               <p className="text-green-600 text-sm mb-3">Select your preferred seats for a better travel experience.</p>
//               <button
//                 className="bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
//                 onClick={() => navigateToSeatSelection()}
//               >
//                 Select Seats
//               </button>
//             </div>
//           )}
//         </div>

//         {/* Add-ons Card */}
//         <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-purple-50 to-pink-100">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-xl font-semibold text-purple-900 flex items-center">
//               <div className="bg-purple-500 p-2 rounded-full mr-3">
//                 <ShoppingBag className="w-5 h-5 text-white" />
//               </div>
//               Add-ons & Extras
//             </h3>
//             <button
//               onClick={navigateToAddOns}
//               className="flex items-center bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-lg transition-colors text-sm"
//             >
//               {totalAddOnsSelected > 0 ? (
//                 <>
//                   <Edit className="w-3 h-3 mr-1" />
//                   Edit
//                 </>
//               ) : (
//                 <>
//                   <ShoppingBag className="w-3 h-3 mr-1" />
//                   Choose
//                 </>
//               )}
//             </button>
//           </div>

//           {totalAddOnsSelected > 0 ? (
//             <div className="space-y-3">
//               <div className="bg-white/80 rounded-lg p-4 border border-purple-100">
//                 <div className="flex items-center justify-between mb-3">
//                   <span className="text-purple-800 font-semibold text-base flex items-center">
//                     <CheckCircle2 className="w-4 h-4 mr-2" />
//                     {totalAddOnsSelected} add-ons selected
//                   </span>
//                   <span className="text-xl font-semibold text-purple-900">₹{totalAddons}</span>
//                 </div>

//                 {Object.keys(addOns).map((category) => {
//                   if (category === "insurance" && addOns.insurance) {
//                     return (
//                       <div key={category} className="bg-white rounded-md p-3 border border-purple-50 mb-3 last:mb-0">
//                         <div className="flex items-center justify-between mb-1">
//                           <div className="flex items-center">
//                             <Shield className="w-4 h-4 text-purple-600 mr-1" />
//                             <span className="font-medium text-purple-800 text-sm">Travel Insurance</span>
//                           </div>
//                           <span className="font-semibold text-purple-700 text-sm">₹{addOns.insurance.price}</span>
//                         </div>
//                         <div className="text-xs text-gray-600">{addOns.insurance.name}</div>
//                       </div>
//                     )
//                   }
//                   const itemsObj = addOns[category]
//                   if (
//                     category !== "seats" &&
//                     itemsObj &&
//                     typeof itemsObj === "object" &&
//                     Object.keys(itemsObj).length > 0
//                   ) {
//                     return (
//                       <div key={category} className="bg-white rounded-md p-3 border border-purple-50 mb-3 last:mb-0">
//                         <div className="flex items-center mb-2">
//                           <Gift className="w-4 h-4 text-purple-600 mr-1" />
//                           <span className="font-medium text-purple-800 text-sm capitalize">
//                             {category.charAt(0).toUpperCase() + category.slice(1)}
//                           </span>
//                         </div>
//                         <div className="space-y-2">
//                           {Object.entries(itemsObj).map(([travelerKey, item]) => {
//                             console.log(item)
//                             return (
//                               <div
//                                 key={travelerKey}
//                                 className="flex justify-between items-center bg-purple-50 rounded-md p-2"
//                               >
//                                 <div>
//                                   <div className="font-medium text-gray-800 text-sm">
//                                     {item?.optionalService?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"]}
//                                   </div>
//                                   {item.passenger && <div className="text-xs text-gray-600">For: {item.passenger}</div>}
//                                 </div>
//                                 <span className="font-semibold text-purple-700 text-sm">
//                                   ₹{stripCurrency(item?.optionalService?.ApproximateTotalPrice)}
//                                 </span>
//                               </div>
//                             )
//                           })}
//                         </div>
//                       </div>
//                     )
//                   }
//                   return null
//                 })}
//               </div>
//             </div>
//           ) : (
//             <div className="bg-white/80 rounded-lg p-4 border border-purple-100 text-center">
//               <ShoppingBag className="w-12 h-12 text-purple-400 mx-auto mb-2" />
//               <h4 className="font-semibold text-purple-800 mb-1">No add-ons selected</h4>
//               <p className="text-purple-600 text-sm mb-3">Add meals, baggage, or insurance to enhance your trip.</p>
//               <button
//                 className="bg-purple-500 hover:bg-purple-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
//                 onClick={navigateToAddOns}
//               >
//                 Browse Add-ons
//               </button>
//             </div>
//           )}
//         </div>

//         {/* Complete Booking Card */}
//         <div className="rounded-xl shadow-md p-6 bg-gradient-to-br from-green-50 to-emerald-100">
//           <h3 className="text-xl font-semibold text-green-900 flex items-center mb-4">
//             <div className="bg-green-500 p-2 rounded-full mr-3">
//               <CheckCircle2 className="w-5 h-5 text-white" />
//             </div>
//             Complete Your Booking
//           </h3>

//           <div className="bg-white/80 rounded-lg p-4 border border-green-100 mb-4">
//             <h4 className="font-semibold text-green-800 mb-2">Booking Summary</h4>
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
//               <div className="bg-white rounded-md p-2 border border-green-50">
//                 <div className="text-xl font-semibold text-green-700">{travelers.adults + travelers.children}</div>
//                 <div className="text-xs text-gray-600">Passengers</div>
//               </div>
//               <div className="bg-white rounded-md p-2 border border-green-50">
//                 <div className="text-xl font-semibold text-blue-700">{totalSelectedSeats}</div>
//                 <div className="text-xs text-gray-600">Seats</div>
//               </div>
//               <div className="bg-white rounded-md p-2 border border-green-50">
//                 <div className="text-xl font-semibold text-purple-700">{totalAddOnsSelected}</div>
//                 <div className="text-xs text-gray-600">Add-ons</div>
//               </div>
//               <div className="bg-white rounded-md p-2 border border-green-50">
//                 <div className="text-xl font-semibold text-green-700">₹{totalPrice.toLocaleString()}</div>
//                 <div className="text-xs text-gray-600">Total</div>
//               </div>
//             </div>
//           </div>

//           {/* <button
//             onClick={handleNavigateToPayment}
//             disabled={buttonLoading.completeBooking}
//             className={`flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base w-full md:w-auto ${
//               buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
//             }`}
//           >
//             {buttonLoading.completeBooking ? (
//               <>
//                 <Loader2 className="w-5 h-5 mr-2 animate-spin" />
//                 Processing...
//               </>
//             ) : (
//               <>
//                 <CreditCard className="w-5 h-5 mr-2" />
//                 Proceed to Payment
//               </>
//             )}
//           </button> */}

//           <div className="flex justify-between">
//             <button
//               onClick={handlePrevStep}
//               disabled={buttonLoading.prevStep}
//               className={`border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-lg transition duration-200 flex items-center shadow-sm hover:shadow ${
//                 buttonLoading.prevStep ? "opacity-70 cursor-not-allowed" : ""
//               }`}
//             >
//               {buttonLoading.prevStep ? (
//                 <>
//                   <Loader2 className="animate-spin mr-2 h-4 w-4" />
//                   Loading...
//                 </>
//               ) : (
//                 <>
//                   <ChevronLeft className="mr-2 w-5 h-5" />
//                   Back
//                 </>
//               )}
//             </button>

//             <button
//               onClick={handleNavigateAddMarkUpPage}
//               disabled={buttonLoading.completeBooking}
//               className={`flex items-center justify-center bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base ${
//                 buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
//               }`}
//             >
//               {buttonLoading.completeBooking ? (
//                 <>
//                   <Loader2 className="w-5 h-5 mr-2 animate-spin" />
//                   Processing...
//                 </>
//               ) : (
//                 <>
//                   <Plus className="w-5 h-5 mr-2" />
//                   Add Markup
//                 </>
//               )}
//             </button>

//             <button
//               onClick={handleNavigateToPayment}
//               disabled={buttonLoading.completeBooking}
//               className={`flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base ${
//                 buttonLoading.completeBooking ? "opacity-50 cursor-not-allowed" : ""
//               }`}
//             >
//               {buttonLoading.completeBooking ? (
//                 <>
//                   <Loader2 className="w-5 h-5 mr-2 animate-spin" />
//                   Processing...
//                 </>
//               ) : (
//                 <>
//                   <CreditCard className="w-5 h-5 mr-2" />
//                   Proceed to Payment
//                 </>
//               )}
//             </button>
//           </div>
//           <div className="mt-3 text-center text-xs text-green-700">
//             <Shield className="w-3 h-3 inline mr-1" />
//             Secure payment • 24-hour refund
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 ">
//       {/* Success Message */}
//       {showSuccessMessage && (
//         <div className="fixed top-20 right-4 z-50 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center">
//           <CheckCircle2 className="w-6 h-6 mr-3" />
//           <div>
//             <p className="font-bold">Success!</p>
//             <p>{successMessage}</p>
//           </div>
//         </div>
//       )}

//       <div className="container mx-auto px-4 py-8">
//         <BookingProgress currentStep={currentStep} totalSteps={totalSteps} />

//         {error && (
//           <div className="bg-red-50 border border-red-300 text-red-700 px-6 py-4 rounded-lg mb-6 shadow-sm">
//             <div className="flex items-start">
//               <AlertCircle className="w-6 h-6 mr-3 text-red-500 flex-shrink-0" />
//               <div>
//                 <p className="font-bold">An error occurred</p>
//                 <p>{error}</p>
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="flex flex-col lg:flex-row gap-8 mt-6">
//           <div className="lg:w-2/3">
//             {/* Saved Traveler Details Section - Show on all steps after step 2 */}
//             {currentStep > 2 && savedTravelerDetails && !showSummaryView && (
//               <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border border-gray-100">
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-lg font-semibold text-gray-800 flex items-center">
//                     <UserCircle className="w-5 h-5 mr-2" />
//                     Traveler Details
//                   </h3>
//                   <button
//                     onClick={editTravelerDetails}
//                     className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
//                   >
//                     <Edit className="w-4 h-4 mr-1" />
//                     Edit
//                   </button>
//                 </div>

//                 <div className="space-y-6">
//                   {/* Adults */}
//                   {savedTravelerDetails.adults?.length > 0 && (
//                     <div>
//                       <h4 className="font-medium text-gray-700 mb-3 flex items-center">
//                         <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mr-2 text-xs">
//                           A
//                         </div>
//                         Adults ({savedTravelerDetails.adults.length})
//                       </h4>
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                         {savedTravelerDetails.adults.map((adult, index) => (
//                           <div key={`adult-${index}`} className="bg-amber-50 border border-amber-200 rounded-lg p-4">
//                             <div className="flex items-center justify-between mb-2">
//                               <span className="font-medium text-gray-800">
//                                 {adult.firstName} {adult.lastName}
//                               </span>
//                               <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded">
//                                 Adult {index + 1}
//                               </span>
//                             </div>
//                             <div className="text-sm text-gray-600 space-y-1">
//                               <div>DOB: {adult.dob}</div>
//                               {adult.passportNumber && <div>Passport: {adult.passportNumber}</div>}
//                               {adult.mealPreference && <div>Meal: {adult.mealPreference}</div>}
//                               {adult.seatPreference && <div>Seat: {adult.seatPreference}</div>}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}

//                   {/* Children */}
//                   {savedTravelerDetails.children?.length > 0 && (
//                     <div>
//                       <h4 className="font-medium text-gray-700 mb-3 flex items-center">
//                         <div className="w-6 h-6 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center mr-2 text-xs">
//                           C
//                         </div>
//                         Children ({savedTravelerDetails.children.length})
//                       </h4>
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                         {savedTravelerDetails.children.map((child, index) => (
//                           <div key={`child-${index}`} className="bg-sky-50 border border-sky-200 rounded-lg p-4">
//                             <div className="flex items-center justify-between mb-2">
//                               <span className="font-medium text-gray-800">
//                                 {child.firstName} {child.lastName}
//                               </span>
//                               <span className="text-xs bg-sky-200 text-sky-800 px-2 py-1 rounded">
//                                 Child {index + 1}
//                               </span>
//                             </div>
//                             <div className="text-sm text-gray-600 space-y-1">
//                               <div>DOB: {child.dob}</div>
//                               {child.age && <div>Age: {child.age}</div>}
//                               {child.passportNumber && <div>Passport: {child.passportNumber}</div>}
//                               {child.mealPreference && <div>Meal: {child.mealPreference}</div>}
//                               {child.seatPreference && <div>Seat: {child.seatPreference}</div>}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}

//                   {/* Infants */}
//                   {savedTravelerDetails.infants?.length > 0 && (
//                     <div>
//                       <h4 className="font-medium text-gray-700 mb-3 flex items-center">
//                         <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mr-2 text-xs">
//                           I
//                         </div>
//                         Infants ({savedTravelerDetails.infants.length})
//                       </h4>
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                         {savedTravelerDetails.infants.map((infant, index) => (
//                           <div key={`infant-${index}`} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
//                             <div className="flex items-center justify-between mb-2">
//                               <span className="font-medium text-gray-800">
//                                 {infant.firstName} {infant.lastName}
//                               </span>
//                               <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded">
//                                 Infant {index + 1}
//                               </span>
//                             </div>
//                             <div className="text-sm text-gray-600 space-y-1">
//                               <div>DOB: {infant.dob}</div>
//                               {infant.passportNumber && <div>Passport: {infant.passportNumber}</div>}
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}

//                   {/* Contact Information */}
//                   <div>
//                     <h4 className="font-medium text-gray-700 mb-3 flex items-center">
//                       <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2 text-xs">
//                         @
//                       </div>
//                       Contact Information
//                     </h4>
//                     <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
//                         <div>
//                           <span className="font-medium text-gray-700">Email:</span>
//                           <div className="text-gray-600">{savedTravelerDetails.contact?.email}</div>
//                         </div>
//                         <div>
//                           <span className="font-medium text-gray-700">Phone:</span>
//                           <div className="text-gray-600">{savedTravelerDetails.contact?.phone}</div>
//                         </div>
//                         <div className="md:col-span-2">
//                           <span className="font-medium text-gray-700">Address:</span>
//                           <div className="text-gray-600">
//                             {savedTravelerDetails.contact?.addressLine}, {savedTravelerDetails.contact?.city},{" "}
//                             {savedTravelerDetails.contact?.state} {savedTravelerDetails.contact?.postalCode},{" "}
//                             {savedTravelerDetails.contact?.country}
//                           </div>
//                         </div>
//                         {savedTravelerDetails.contact?.gstNumber && (
//                           <div className="md:col-span-2">
//                             <span className="font-medium text-gray-700">GST Number:</span>
//                             <div className="text-gray-600">{savedTravelerDetails.contact.gstNumber}</div>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Step Content */}
//             {currentStep === 1 && (
//               <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
//                 <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
//                   <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
//                     <Plane className="w-5 h-5" />
//                   </div>
//                   Flight Details
//                 </h2>

//                 {tripType === "multi-city" ? (
//                   data?.isInternational ? (
//                     <FlightDetailsMulticity flight={segments} type="outbound" />
//                   ) : (
//                     flightsGrouping.map((flight, index) => (
//                       <div key={`flight-${index}`}>
//                         <FlightDetails
//                           flight={flight}
//                           type="multicity"
//                           tripType={tripType}
//                           isInternational={isInternational}
//                           className={index > 0 ? "mt-8" : ""}
//                         />
//                       </div>
//                     ))
//                   )
//                 ) : data?.tripType === "round-trip" && data?.isInternational ? (
//                   <FlightDetailsCombined flight={segments} type="international" />
//                 ) : (
//                   <>
//                     <FlightDetails
//                       flight={outboundFlights}
//                       type="outbound"
//                       tripType={tripType}
//                       isInternational={isInternational}
//                     />
//                     {tripType === "round-trip" && (
//                       <FlightDetails
//                         flight={returnFlights}
//                         type="return"
//                         tripType={tripType}
//                         isInternational={isInternational}
//                       />
//                     )}
//                   </>
//                 )}

//                 <div className="mt-8 flex justify-end">
//                   <button
//                     onClick={handleNextStep}
//                     disabled={buttonLoading.nextStep}
//                     className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
//                       buttonLoading.nextStep ? "opacity-70 cursor-not-allowed" : ""
//                     }`}
//                   >
//                     {buttonLoading.nextStep ? (
//                       <>
//                         <Loader2 className="animate-spin mr-3 h-5 w-5" />
//                         Loading...
//                       </>
//                     ) : (
//                       <>
//                         Continue to Traveler Details
//                         <ChevronRight className="ml-2 w-5 h-5" />
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             )}

//             {currentStep === 2 && (
//               <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
//                 <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
//                   <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
//                     <UserCircle className="w-5 h-5" />
//                   </div>
//                   Traveler Details
//                 </h2>
//                 <TravelerDetails
//                   travelers={travelers}
//                   setPassengerDetails={setPassengerDetails}
//                   initialPassengerDetails={passengerDetails}
//                   savedTravelerDetails={savedTravelerDetails}
//                   setLocalPassengerDetails={setLocalPassengerDetails}
//                   originAirport={data?.originAirport}
//                   destinationAirport={data?.destinationAirport}
//                   searchParams={data?.searchParams}
//                   error={errors}
//                   useGST={useGST}
//                   setUseGST={setUseGST}
//                 />
//                 <div className="mt-8 flex justify-between">
//                   <button
//                     onClick={handlePrevStep}
//                     disabled={buttonLoading.prevStep}
//                     className={`border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-6 rounded-lg transition duration-200 flex items-center shadow-sm hover:shadow ${
//                       buttonLoading.prevStep ? "opacity-70 cursor-not-allowed" : ""
//                     }`}
//                   >
//                     {buttonLoading.prevStep ? (
//                       <>
//                         <Loader2 className="animate-spin mr-2 h-4 w-4" />
//                         Loading...
//                       </>
//                     ) : (
//                       <>
//                         <ChevronLeft className="mr-2 w-5 h-5" />
//                         Back to Flight Details
//                       </>
//                     )}
//                   </button>

//                   <button
//                     onClick={openDetailsModal}
//                     disabled={buttonLoading.saveTraveler}
//                     className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
//                       buttonLoading.saveTraveler ? "opacity-70 cursor-not-allowed" : ""
//                     }`}
//                   >
//                     {buttonLoading.saveTraveler ? (
//                       <>
//                         <Loader2 className="animate-spin mr-3 h-5 w-5" />
//                         Processing...
//                       </>
//                     ) : (
//                       <>
//                         <Award className="w-5 h-5 mr-2" />
//                         Save Passenger Details
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             )}

//             {currentStep === 3 && !showSummaryView && (
//               <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
//                 <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
//                   <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
//                     <Armchair className="w-5 h-5" />
//                   </div>
//                   Seat Selection
//                 </h2>
//                 <SeatMapSelection
//                   seatData={seatData}
//                   passengers={traveler}
//                   onSeatSelect={handleSeatSelection}
//                   selectedSeats={savedSeats}
//                 />
//                 <div className="mt-8 flex justify-end">
//                   <button
//                     onClick={handleContinueToAddOnsFromStep3}
//                     disabled={buttonLoading.addOns}
//                     className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
//                       buttonLoading.addOns ? "opacity-70 cursor-not-allowed" : ""
//                     }`}
//                   >
//                     {buttonLoading.addOns ? (
//                       <>
//                         <Loader2 className="animate-spin mr-3 h-5 w-5" />
//                         Processing...
//                       </>
//                     ) : (
//                       <>
//                         Continue to Add-ons
//                         <ChevronRight className="ml-2 w-5 h-5" />
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             )}

//             {currentStep === 4 && !showSummaryView && (
//               <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
//                 <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
//                   <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
//                     <Gift className="w-5 h-5" />
//                   </div>
//                   Add-ons & Extras
//                 </h2>

//                 <FlightAddOns
//                   addOns={addOns}
//                   onAddOnChange={handleAddOnChange}
//                   travelers={travelers}
//                   selectedSeats={selectedSeats}
//                   alloptionalServicewithSegmentRef={alloptionalServicewithSegmentRef}
//                   onNavigateToSeatSelection={navigateToSeatSelection}
//                   airSegments={airSegmentsReserv}
//                 />

//                 <div className="mt-8 flex justify-end">
//                   <button
//                     onClick={handleCompleteBookingClick}
//                     disabled={buttonLoading.completeBooking}
//                     className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition duration-200 flex items-center shadow-md hover:shadow-lg ${
//                       buttonLoading.completeBooking ? "opacity-70 cursor-not-allowed" : ""
//                     }`}
//                   >
//                     {buttonLoading.completeBooking ? (
//                       <>
//                         <Loader2 className="animate-spin mr-3 h-5 w-5" />
//                         Processing...
//                       </>
//                     ) : (
//                       <>
//                         Complete Booking
//                         <CheckCircle2 className="ml-2 w-5 h-5" />
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </div>
//             )}

//             {/* Summary View - Show when seats and/or add-ons are skipped */}
//             {showSummaryView && currentStep === 4 && (
//               <div className="bg-white rounded-lg shadow-lg p-8 mb-6 border border-gray-100">
//                 <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
//                   <div className="bg-blue-600 text-white rounded-full w-10 h-10 inline-flex items-center justify-center mr-3 shadow-md">
//                     <CheckCircle2 className="w-5 h-5" />
//                   </div>
//                   Booking Summary
//                 </h2>

//                 <SummaryCards />
//               </div>
//             )}
//           </div>

//           <div className="lg:w-1/3">
//             <div className="sticky top-6">
//               <PriceSummary
//                 flightTotalPrice={flightTotal}
//                 seatsTotal={seatsTotal}
//                 travelers={travelers}
//                 travelerPrice={travelerPrice}
//                 totalPrice={totalPrice}
//                 addOnsTotal={addOnsTotal}
//                 currentStep={currentStep}
//                 tripType="roundtrip"
//               />
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Seat Selection Modal */}
//       {showSeatModal && (
//         <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="text-lg font-semibold">Seat Selection</h3>
//                 <button onClick={() => setShowSeatModal(false)} className="text-gray-500 hover:text-gray-700">
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               <div className="mb-6">
//                 <p className="text-gray-600 mb-4">
//                   Your reservation has been created successfully! Would you like to select seats for your flight?
//                 </p>

//                 <div className="space-y-2 text-sm text-gray-500">
//                   <p>• Premium seats available</p>
//                   <p>• Window and aisle seats available</p>
//                   <p>• You can also skip and select later</p>
//                 </div>
//               </div>

//               <div className="flex space-x-3">
//                 <button
//                   onClick={handleSeatModalSkip}
//                   className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
//                 >
//                   Skip Seat Selection
//                 </button>
//                 {/* <button
//                   onClick={handleSeatModalContinue}
//                   disabled={buttonLoading.seatSelection}
//                   className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors ${
//                     buttonLoading.seatSelection ? "opacity-70 cursor-not-allowed" : ""
//                   }`}
//                 >
//                   {buttonLoading.seatSelection ? (
//                     <>
//                       <Loader2 className="animate-spin mr-2 h-4 w-4" />
//                       Loading...
//                     </>
//                   ) : (
//                     "Select Seats"
//                   )}
//                 </button> */}
//                 <button
//                   onClick={handleSeatModalContinue}
//                   disabled={buttonLoading.seatSelection}
//                   className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center ${
//                     buttonLoading.seatSelection ? "opacity-70 cursor-not-allowed" : ""
//                   }`}
//                 >
//                   {buttonLoading.seatSelection ? (
//                     <>
//                       <Loader2 className="animate-spin mr-2 h-4 w-4" />
//                       Loading Seats...
//                     </>
//                   ) : (
//                     "Select Seats"
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Add-ons Modal */}
//       {showAddOnsModal && (
//         <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="text-lg font-semibold">Add-ons & Extras</h3>
//                 <button onClick={() => setShowAddOnsModal(false)} className="text-gray-500 hover:text-gray-700">
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               <div className="mb-6">
//                 <p className="text-gray-600 mb-4">
//                   Enhance your travel experience with additional services like meals, baggage, and travel insurance.
//                 </p>

//                 <div className="space-y-2 text-sm text-gray-500">
//                   <p>• Extra baggage from ₹1,500</p>
//                   <p>• Special meals from ₹800</p>
//                   <p>• Travel insurance from ₹699</p>
//                   <p>• You can also skip and continue</p>
//                 </div>
//               </div>

//               <div className="flex space-x-3">
//                 <button
//                   onClick={handleAddOnsModalSkip}
//                   className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
//                 >
//                   Skip Add-ons
//                 </button>
//                 <button
//                   onClick={handleAddOnsModalContinue}
//                   disabled={buttonLoading.addOns}
//                   className={`flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors ${
//                     buttonLoading.addOns ? "opacity-70 cursor-not-allowed" : ""
//                   }`}
//                 >
//                   {buttonLoading.addOns ? (
//                     <>
//                       <Loader2 className="animate-spin mr-2 h-4 w-4" />
//                       Loading...
//                     </>
//                   ) : (
//                     "Select Add-ons"
//                   )}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Traveler Details Edit Modal */}
//       {showTravelerModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="text-lg font-semibold">Edit Traveler Details</h3>
//                 <button onClick={() => setShowTravelerModal(false)} className="text-gray-500 hover:text-gray-700">
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               <TravelerDetails travelers={travelers} setPassengerDetails={saveTravelerDetailsFromModal} />

//               <div className="flex justify-end space-x-3 mt-6">
//                 <button
//                   onClick={() => setShowTravelerModal(false)}
//                   className="border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={() => saveTravelerDetailsFromModal(passengerDetails)}
//                   className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
//                 >
//                   Save Changes
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Enhanced Modal with Horizontal Card Layout */}
//       {showModal && (
//         <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
//             <div className="p-6">
//               <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
//                 <h2 className="text-2xl font-bold text-gray-800 flex items-center">
//                   <Award className="w-6 h-6 text-amber-500 mr-2" />
//                   Passenger Details Summary
//                 </h2>
//                 <button
//                   onClick={closeModal}
//                   className="text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>

//               <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
//                 {/* Contact Information */}
//                 <div className="mb-8">
//                   <h3 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2 flex items-center">
//                     <div className="bg-blue-100 p-2 rounded-full mr-3">
//                       <Mail className="w-5 h-5 text-blue-600" />
//                     </div>
//                     Contact Information
//                   </h3>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-xl">
//                     {/* Email */}
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Mail className="w-5 h-5 text-blue-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Email</p>
//                         <p className="font-medium">{localPassengerDetails.contact.email}</p>
//                       </div>
//                     </div>

//                     {/* Phone */}
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Phone className="w-5 h-5 text-green-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Phone</p>
//                         <p className="font-medium">{localPassengerDetails.contact.phone}</p>
//                       </div>
//                     </div>

//                     {/* Address Line
//                     <div className="flex items-center md:col-span-2">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <MapPin className="w-5 h-5 text-purple-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Address</p>
//                         <p className="font-medium">{localPassengerDetails.contact.addressLine}</p>
//                       </div>
//                     </div>

//                     {/* City 
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Building className="w-5 h-5 text-indigo-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">City</p>
//                         <p className="font-medium">{localPassengerDetails.contact.city}</p>
//                       </div>
//                     </div>

//                     {/* State 
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Globe2 className="w-5 h-5 text-pink-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">State</p>
//                         <p className="font-medium">{localPassengerDetails.contact.state}</p>
//                       </div>
//                     </div>

//                     {/* Postal Code 
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <LocateFixed className="w-5 h-5 text-teal-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Postal Code</p>
//                         <p className="font-medium">{localPassengerDetails.contact.postalCode}</p>
//                       </div>
//                     </div>

//                     {/* Country 
//                     <div className="flex items-center">
//                       <div className="bg-white p-2 rounded-lg mr-3">
//                         <Flag className="w-5 h-5 text-red-600" />
//                       </div>
//                       <div>
//                         <p className="text-sm text-gray-500">Country</p>
//                         <p className="font-medium">{localPassengerDetails.contact.country}</p>
//                       </div>
//                     </div> */}

//                     {/* GST Number - Only if useGST and gstNumber is available */}
//                     {/* {useGST && localPassengerDetails.contact.gstNumber && (
//                       <div className="flex items-center md:col-span-2">
//                         <div className="bg-white p-2 rounded-lg mr-3">
//                           <Briefcase className="w-5 h-5 text-amber-600" />
//                         </div>
//                         <div>
//                           <p className="text-sm text-gray-500">GST Number</p>
//                           <p className="font-medium">{localPassengerDetails.contact.gstNumber}</p>
//                         </div>
//                       </div>
//                     )} */}

//                     {useGST && (
//                       <>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Briefcase className="w-5 h-5 text-amber-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">GST Number</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstNumber}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Briefcase className="w-5 h-5 text-amber-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">Company Name</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstCompanyName}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Briefcase className="w-5 h-5 text-amber-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">GST Address</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstAddress}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Briefcase className="w-5 h-5 text-amber-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">GST Area/Street</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstArea}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Briefcase className="w-5 h-5 text-amber-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">GST City</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstCity}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Briefcase className="w-5 h-5 text-amber-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">GST Postal Code</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstPostalCode}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Mail className="w-5 h-5 text-blue-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">GST Email</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstEmail}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center md:col-span-2">
//                           <div className="bg-white p-2 rounded-lg mr-3">
//                             <Phone className="w-5 h-5 text-blue-700" />
//                           </div>
//                           <div>
//                             <p className="text-sm text-gray-500">GST Phone Number</p>
//                             <p className="font-medium">{localPassengerDetails.contact.gstPhoneNumber}</p>
//                           </div>
//                         </div>
//                       </>
//                     )}
//                   </div>
//                 </div>

//                 {/* Adults Section */}
//                 {localPassengerDetails.adults.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-amber-100 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-amber-600" />
//                       </div>
//                       Adults ({localPassengerDetails.adults.length})
//                     </h3>
//                     <div className="flex gap-4 overflow-x-auto pb-4">
//                       {localPassengerDetails.adults.map((adult, index) => (
//                         <PassengerCard key={`adult-${index}`} passenger={adult} type="adult" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* Children Section */}
//                 {localPassengerDetails.children.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-sky-100 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-sky-600" />
//                       </div>
//                       Children ({localPassengerDetails.children.length})
//                     </h3>
//                     <div className="flex gap-4 overflow-x-auto pb-4">
//                       {localPassengerDetails.children.map((child, index) => (
//                         <PassengerCard key={`child-${index}`} passenger={child} type="child" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* Infants Section */}
//                 {localPassengerDetails.infants.length > 0 && (
//                   <div className="mb-8">
//                     <h3 className="text-xl font-semibold mb-6 text-gray-800 border-b pb-3 flex items-center">
//                       <div className="bg-purple-100 p-2 rounded-full mr-3">
//                         <User className="w-5 h-5 text-purple-600" />
//                       </div>
//                       Infants ({localPassengerDetails.infants.length})
//                     </h3>
//                     <div className="flex gap-4 overflow-x-auto pb-4">
//                       {localPassengerDetails.infants.map((infant, index) => (
//                         <PassengerCard key={`infant-${index}`} passenger={infant} type="infant" index={index} />
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>

//               <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
//                 <button
//                   onClick={closeModal}
//                   className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 shadow-sm transition-all duration-200 font-medium"
//                 >
//                   Edit Details
//                 </button>
//                 <button
//                   onClick={savePassengerDetails}
//                   className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50 shadow-md hover:shadow-lg transition-all duration-200 font-medium flex items-center"
//                 >
//                   <Check className="w-5 h-5 mr-2" />
//                   Confirm & Save
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// export default FlightBookingPage
