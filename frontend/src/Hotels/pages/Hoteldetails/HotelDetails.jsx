"use client";
import React from "react";
import { useState, useEffect, useMemo } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from 'react-hot-toast';
import {
  GoogleMap,
  Marker,
  InfoWindow,
  useJsApiLoader,
} from "@react-google-maps/api";
import {
  FaStar,
  FaMapMarkerAlt,
  FaBed,
  FaUtensils,
  FaChevronLeft,
  FaChevronRight,
  FaTrash,
  FaSpinner,
  FaArrowLeft,
  FaWifi,
  FaSwimmingPool,
  FaCoffee,
  FaParking,
  FaDumbbell,
  FaGlassMartini,
  FaCreditCard,
  FaWheelchair,
  FaClock,
  FaPhone,
  FaCar,
  FaBus,
  FaConciergeBell,
  FaKey,
  FaMoneyBillWave,
  FaNewspaper,
  FaLuggageCart,
  FaTshirt,
  FaMugHot,
  FaHotel,
  FaBuilding,
  FaUtensilSpoon,
  FaUtensils as FaRestaurant,
  FaDollarSign,
  FaSnowflake,
  FaTree,
  FaUmbrellaBeach,
  FaUser,
  FaTimes,
  FaExpand,
} from "react-icons/fa";
import { faElevator } from '@fortawesome/free-solid-svg-icons';
import AvailabilitySearchBar from "../../components/AvailabilitySearchBar";
import { API_URL } from '../../../api/api';
import Navbar from "../../../components/Navbar";



const HotelDetails = () => {
  const { code } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const hotels = location.state?.hotels || [];
  const [hotel, setHotel] = useState(hotels.find((h) => h.code === Number.parseInt(code)) || null);
  const [promoCode, setPromoCode] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchParams, setSearchParams] = useState({
    checkIn: location.state?.searchParams?.checkIn || "",
    checkOut: location.state?.searchParams?.checkOut || "",
    adults: location.state?.searchParams?.adults || 4,
    children: location.state?.searchParams?.children || 0,
    ages: location.state?.searchParams?.ages || [],
    rooms: location.state?.searchParams?.rooms || 2,
    ...JSON.parse(localStorage.getItem("searchParams") || "{}"),
  });
 
  const [availableRooms, setAvailableRooms] = useState(() => hotel?.rooms || []);
  const [selectedRooms, setSelectedRooms] = useState([]);

  const [isRatesModalOpen, setIsRatesModalOpen] = useState(false);
  const [selectedRoomCode, setSelectedRoomCode] = useState(null);
  const [error, setError] = useState(null);
  const [activeInfoWindow, setActiveInfoWindow] = useState(false);
  const [hotelImageIndex, setHotelImageIndex] = useState(0);
  const [roomImageIndices, setRoomImageIndices] = useState({});
  const [showMoreFacilities, setShowMoreFacilities] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const { checkIn, checkOut, adults, children, ages, rooms } = searchParams;  
  const taxesAndServices = location.state?.taxesAndServices || 0.10;
  const [showPriceNotification, setShowPriceNotification] = useState(false);
  const [animateTicket, setAnimateTicket] = useState(false);
  const [roomCounts, setRoomCounts] = useState({});
  const [selectedOffers, setSelectedOffers] = useState({});
  
  // New states for image gallery modal
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [galleryImageIndex, setGalleryImageIndex] = useState(0);

  const GOOGLE_MAPS_API_KEY = "AIzaSyCYXIDeA7jYOLlN_Ykv4JMSLUlWEIExfls";
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  useEffect(() => {
    if (hotel) {
      console.log("Hotel Data:", JSON.stringify(hotel, null, 2));
      console.log(
        "Hotel Rooms:",
        hotel.rooms ? JSON.stringify(hotel.rooms, null, 2) : "No rooms available"
      );
      setAvailableRooms(hotel.rooms || []);
      setRoomImageIndices(
        hotel.rooms?.reduce(
          (acc, room) => ({
            ...acc,
            [room.code]: 0,
          }),
          {}
        ) || {}
      );
      if (!hotel.rooms) {
        setError("Hotel not found or no rooms available.");
      }
    } else {
      setError("Hotel not found.");
    }
  }, [hotel]);

  
   useEffect(() => {
    const updatedRoomCounts = selectedRooms.reduce((acc, room) => {
      acc[room.roomCode] = (acc[room.roomCode] || 0) + 1;
      return acc;
    }, {});
    setRoomCounts(updatedRoomCounts);
  }, [selectedRooms]);

  const fetchHotelAvailability = async (payload, hotelCode) => {
    setIsSearching(true);
    try {
      if (!payload || typeof payload !== "object") {
        throw new Error("Invalid payload");
      }
      if (!payload.stay || !payload.stay.checkIn || !payload.stay.checkOut) {
        throw new Error("Check-in and check-out dates are required");
      }
      if (!payload.occupancies?.[0]?.adults || !payload.occupancies?.[0]?.rooms) {
        throw new Error("At least one adult and one room are required");
      }
      if (!hotelCode) {
        throw new Error("Hotel code is required");
      }

      console.log("Fetching availability with payload:", JSON.stringify(payload, null, 2));

      const response = await fetch(`${API_URL}/api/hotels/hotel-availability-by-code/${hotelCode}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stay: payload.stay,
          occupancies: payload.occupancies,
          hotels: {
            hotel: [Number.parseInt(hotelCode)],
          },
          ages: payload.ages || [],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error Response:", JSON.stringify(errorData, null, 2));
        throw new Error(`${errorData.error || "Failed to fetch availability"} (${errorData.details || "No details"})`);
      }

      const data = await response.json();
      console.log("Hotel Availability Response:", JSON.stringify(data, null, 2));

      // Handle the new content API response structure
      const updatedHotel = data.hotels?.hotels?.find((h) => h.code === Number.parseInt(hotelCode)) || null;

      if (!updatedHotel) {
        throw new Error(`Hotel with code ${hotelCode} not found in response`);
      }

      // Normalize content data to match previous structure
      updatedHotel.content = updatedHotel.content || {};
      updatedHotel.content.address = updatedHotel.content.address || { content: "No address" };
      updatedHotel.content.city = updatedHotel.content.city || { content: "Unknown city" };
      updatedHotel.content.description = updatedHotel.content.description || { content: "No description available" };
      updatedHotel.content.images = updatedHotel.content.images || [];
      updatedHotel.content.facilities = updatedHotel.content.facilities || [];
      updatedHotel.content.rooms = updatedHotel.content.rooms || [];

      setHotel(updatedHotel);
      setAvailableRooms(updatedHotel?.rooms || []);
      setSearchParams((prev) => ({
        ...prev,
        checkIn: payload.stay.checkIn,
        checkOut: payload.stay.checkOut,
        adults: payload.occupancies[0].adults,
        children: payload.occupancies[0].children,
        rooms: payload.occupancies[0].rooms,
      }));
      setSelectedRooms([]);
      setRoomCounts({});
      setSelectedOffers({});

      // Update room image indices
      setRoomImageIndices(
        updatedHotel.rooms?.reduce(
          (acc, room) => ({
            ...acc,
            [room.code]: 0,
          }),
          {}
        ) || {}
      );

      return data;
    } catch (error) {
      console.error("Error fetching availability:", error);
      setError(error.message || "Failed to fetch hotel availability. Please try again.");
      setAvailableRooms([]);
      throw error;
    } finally {
      setIsSearching(false);
    }
  };

  // Fetch initial availability on page load
  const calculateDiscountedPrice = (originalNet, rateKey) => {
    const selectedOffer = selectedOffers[rateKey] || null;
    const basePrice = Number.parseFloat(originalNet);
    if (!selectedOffer) return basePrice;
    const discount = Number.parseFloat(selectedOffer.amount || 0); // Amount is negative
    return basePrice + discount; // Subtracts the negative discount
  };

  const getLowestRatePrice = (rates) => {
    if (!rates || rates.length === 0) return "N/A";
    const lowestRate = Math.min(
      ...rates.map((r) => {
        const basePrice = Number.parseFloat(r.net) || 0;
        const discountedPrice = calculateDiscountedPrice(basePrice, r.rateKey);
        const tax = discountedPrice * taxesAndServices; // Use taxesAndServices (0.10)
        return discountedPrice + tax || Number.POSITIVE_INFINITY;
      })
    );
    return lowestRate === Number.POSITIVE_INFINITY
      ? "N/A"
      : `₹${Math.round(lowestRate).toLocaleString()}`;
  };

  const formatFacilityDisplay = (facility) => {
    let display = facility.facilityName || "Unknown Facility";

    if (facility.number !== undefined && facility.number !== null) {
      display += `: ${facility.number}`;
    }

    if (facility.timeFrom && facility.timeTo) {
      display += ` (${facility.timeFrom} - ${facility.timeTo})`;
    }

    if (facility.indFee === true) {
      display += " (Paid)";
    }

    return display;
  };

  const countFacilities = () => {
    if (!hotel?.content.facilities) return [];
    return hotel.content.facilities
      .filter(
        (facility) => facility.indYesOrNo === true || facility.indLogic === true
      )
      .map((facility) => ({
        ...facility,
        display: formatFacilityDisplay(facility),
      }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  };

  const parseDescription = (description) => {
    if (!description?.content) return ["No description available"];
    return description.content
      .split(". ")
      .filter((item) => item.trim())
      .map((item) => item.trim() + ".");
  };

  const openRatesModal = (roomCode) => {
    setSelectedRoomCode(roomCode);
    setIsRatesModalOpen(true);
  };

  const handleSelectRate = (rate, roomCode) => {
    const room = hotel.rooms.find((r) => r.code === roomCode);
    if (!room) {
      setError(`Room with code ${roomCode} not found.`);
      return;
    }

    const maxAdults = room.maxAdults || 2;
    const maxChildren = room.maxChildren || 0;
    const maxPax = room.maxPax || maxAdults + maxChildren;
    const minAdults = room.minAdults || 1;
    const minPax = room.minPax || minAdults;

    // Calculate total selected rooms and assigned guests
    const totalSelectedRooms = selectedRooms.length;
    const assignedAdults = selectedRooms.reduce((sum, r) => sum + r.adults, 0);
    const assignedChildren = selectedRooms.reduce((sum, r) => sum + (r.children || 0), 0);
    const remainingAdults = adults - assignedAdults;
    const remainingChildren = children - assignedChildren;

    // Check if more rooms can be selected
    if (totalSelectedRooms >= rooms) {
      setError(`Cannot select more than ${rooms} rooms.`);
      return;
    }

    // Skip if no guests remain to assign
    if (remainingAdults <= 0 && remainingChildren <= 0) {
      setError(`All guests have been assigned to rooms.`);
      return;
    }

    // Assign adults up to maxAdults or remaining adults
    let adultsForRoom = Math.min(remainingAdults, maxAdults);
    let childrenForRoom = 0;

    // Assign children if adultsForRoom is valid and there are remaining children
    if (adultsForRoom >= minAdults) {
      const totalGuestsSoFar = adultsForRoom;
      const remainingPax = maxPax - totalGuestsSoFar;
      childrenForRoom = Math.min(remainingChildren, maxChildren, remainingPax);
    }

    // Ensure minimum occupancy requirements
    const totalGuests = adultsForRoom + childrenForRoom;
    if (totalGuests < minPax || adultsForRoom < minAdults) {
      setError(
        `Room ${room.name} requires at least ${minPax} guests, including ${minAdults} adult(s).`
      );
      return;
    }

    // If no guests can be assigned, try to assign at least one adult
    if (adultsForRoom === 0 && childrenForRoom === 0 && remainingAdults > 0) {
      adultsForRoom = Math.min(1, maxAdults);
      const remainingPax = maxPax - adultsForRoom;
      childrenForRoom = Math.min(remainingChildren, maxChildren, remainingPax);
    }

    // Final check for valid assignment
    if (adultsForRoom === 0 && childrenForRoom === 0) {
      setError(`Room ${room.name} cannot accommodate additional guests.`);
      return;
    }

    // Calculate pricing
    const originalNet = Number.parseFloat(rate.net) || 0;
    const discountedPrice = calculateDiscountedPrice(originalNet, rate.rateKey);
    const tax = discountedPrice * taxesAndServices; // Use taxesAndServices (0.10)
    const totalAfterDiscount = discountedPrice + tax;

    // Create new room object
    const newRoom = {
      rateKey: rate.rateKey,
      roomCode,
      roomName: room.name,
      adults: adultsForRoom,
      children: childrenForRoom,
      net: totalAfterDiscount,
      originalNet: originalNet,
      hotelbedsAmount: discountedPrice,
      includedTax: 0, // No hidden tax, set to 0
      additionalServiceFee: tax, // Tax is the additional service fee
      sellingRate: rate.sellingRate,
      currency: rate.currency || "INR",
      boardName: rate.boardName,
      boardCode: rate.boardCode,
      rateType: rate.rateType || "BOOKABLE",
      childAges: searchParams.ages.slice(0, childrenForRoom) || [],
      promotions: rate.promotions || [],
      offers: selectedOffers[rate.rateKey] ? [selectedOffers[rate.rateKey]] : [],
      cancellationPolicies: rate.cancellationPolicies || [],
    };

    // Update selected rooms and room counts
    setSelectedRooms((prev) => {
      const updatedRooms = [...prev, newRoom];
      setShowPriceNotification(true);
      setTimeout(() => setShowPriceNotification(false), 2000);

      setAnimateTicket(true);
      setTimeout(() => setAnimateTicket(false), 2000);

      // Auto-switch to booking tab if all rooms are selected
      if (updatedRooms.length === rooms) {
        setActiveTab("booking");
        window.scrollTo({ top: 500, behavior: "smooth" });
      }

      return updatedRooms;
    });

    setRoomCounts((prev) => ({
      ...prev,
      [roomCode]: (prev[roomCode] || 0) + 1,
    }));

    setError(null);
    setIsRatesModalOpen(false);
  };

  const handleRemoveRoom = (rateKey) => {
    setSelectedRooms((prev) => prev.filter((r) => r.rateKey !== rateKey));
    setError(null);
  };

  // Collect unique offers from all rooms and rates
  const allOffers = useMemo(() => { 
    const offerMap = new Map();
    
    hotel.rooms?.forEach((room) => {
      room.rates?.forEach((rate) => {
        rate.offers?.forEach((offer) => {
          console.log('Offer:', {
            offer,
            roomCode: room.code,
            roomName: room.name,
          });

          // Use a unique key combining offer code and room code to differentiate offers
          const key = `${offer.code}-${room.code}`;
          offerMap.set(key, {
            ...offer,
            roomCode: room.code,
            roomName: room.name,
          });
        });
      });
    });

    return Array.from(offerMap.values());
  }, [hotel.rooms]);

  const getRoomImages = (roomCode) => {
    if (!roomCode) {
      console.warn(`Invalid roomCode: ${roomCode}`);
      return [`https://placehold.co/400x300?text=Invalid+Room+Code`];
    }

    const normalizedRoomCode = roomCode.toLowerCase().replace(/[\s.-]/g, '');
    const images = hotel.content?.images || [];

    const roomImages = images
      .filter((img) => {
        const imgRoomCode = img.roomCode?.toLowerCase()?.replace(/[\s.-]/g, '') || '';
        const isMatch = imgRoomCode === normalizedRoomCode;
        if (!isMatch && img.roomCode) {
         
        }
        return isMatch;
      })
      .map((img) => {
        const url = `http://photos.hotelbeds.com/giata/original/${img.path}`;
        console.log(`Found image for ${roomCode}: ${url}`);
        return url;
      });

    if (!roomImages.length) {
      console.warn(`No images found for roomCode: ${roomCode}`);
      return [`https://placehold.co/400x300?text=${encodeURIComponent(roomCode)}+No+Image`];
    }

    return roomImages;
  };

  const handleProceedToBooking = () => {
    if (selectedRooms.length !== rooms) {
      toast.error(`Please select exactly ${rooms} room(s).`);
      return;
    }

    const priceDetails = selectedRooms.reduce(
      (acc, r) => {
        const basePrice = Number.parseFloat(r.originalNet) || 0;
        const tax = basePrice * taxesAndServices; // Use taxesAndServices (0.10)
        const discount = r.offers?.reduce((sum, o) => sum + Math.abs(Number.parseFloat(o.amount || 0)), 0) || 0;
        return {
          basePrice: acc.basePrice + basePrice,
          additionalServiceFees: acc.additionalServiceFees + tax,
          includedTaxes: acc.includedTaxes, // No hidden tax, remains 0
          discount: acc.discount + discount,
          total: acc.total + (basePrice + tax - discount),
          hotelbedsAmount: acc.hotelbedsAmount + (Number.parseFloat(r.hotelbedsAmount) || 0),
        };
      },
      { basePrice: 0, additionalServiceFees: 0, includedTaxes: 0, discount: 0, total: 0, hotelbedsAmount: 0 }
    );

    navigate(`/agents/hotels/hotels-booking`, {
      state: {
        hotel,
        selectedRooms,
        searchParams,
        taxesAndServices, // Add this line
        bookingPayload: {
          rooms: selectedRooms.map((r) => ({
            rateKey: r.rateKey,
            roomName: r.roomName,
            adults: r.adults,
            children: r.children || 0,
            hotelbedsAmount: Number.parseFloat(r.hotelbedsAmount) || 0,
            includedTax: 0, // No hidden tax
            additionalServiceFee: Number.parseFloat(r.additionalServiceFee) || 0,
          })),
        },
        priceDetails: {
          basePrice: Math.round(priceDetails.basePrice),
          additionalServiceFees: Math.round(priceDetails.additionalServiceFees),
          includedTaxes: Math.round(priceDetails.includedTaxes),
          discount: Math.round(priceDetails.discount),
          total: Math.round(priceDetails.total),
          hotelbedsAmount: Math.round(priceDetails.hotelbedsAmount),
        },
      },
    });
  };

  const handleBack = () => {
    navigate("/agents/hotels/hotels", { state: { hotels, searchParams } });
  };

  const hotelImages =
    hotel.content.images?.length > 0
      ? hotel.content.images.map((img) => `http://photos.hotelbeds.com/giata/original/${img.path}`)
      : ["https://via.placeholder.com/400x300?text=No+Hotel+Image"];

  const handleRoomNext = (roomCode) => {
    const images = getRoomImages(roomCode)
    setRoomImageIndices((prev) => ({
      ...prev,
      [roomCode]: (prev[roomCode] + 1) % images.length,
    }))
  }

  const handleRoomPrev = (roomCode) => {
    const images = getRoomImages(roomCode)
    setRoomImageIndices((prev) => ({
      ...prev,
      [roomCode]: (prev[roomCode] - 1 + images.length) % images.length,
    }))
  }

  // Gallery modal functions
  const openGalleryModal = (index = 0) => {
    setGalleryImageIndex(index);
    setIsGalleryModalOpen(true);
  };

  const nextGalleryImage = () => {
    setGalleryImageIndex((prev) => (prev + 1) % hotelImages.length);
  };

  const prevGalleryImage = () => {
    setGalleryImageIndex((prev) => (prev - 1 + hotelImages.length) % hotelImages.length);
  };

  if (!hotel) {
    return (
      <p className="text-center text-red-600 text-lg font-medium mt-20">
        Hotel not found.
      </p>
    );
  }

  const mapContainerStyle = {
    height: "300px",
    width: "100%",
    borderRadius: "12px",
  };

  const filteredRooms =
    hotel.rooms?.filter((room) => {
      const maxAdults = room.maxAdults ;
      const maxChildren = room.maxChildren;
      const maxPax = room.maxPax ;
      const minAdults = room.minAdults ;
      const minPax = room.minPax ;

      const totalGuests = adults + children;

      const canAccommodateSomeGuests =
        maxAdults >= 1 && totalGuests >= minPax && adults >= minAdults;

      return canAccommodateSomeGuests;
    }) || [];

  const facilityList = countFacilities();

  const groupedFacilities = facilityList.reduce((acc, facility) => {
    const type = facility.facilityGroupCode || "Other";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(facility);
    return acc;
  }, {});

  const topFacilities = [
    facilityList.find((f) => f.facilityName?.toLowerCase().includes("wifi")),
    facilityList.find((f) => f.facilityName?.toLowerCase().includes("pool")),
    facilityList.find((f) =>
      f.facilityName?.toLowerCase().includes("breakfast")
    ),
    facilityList.find((f) => f.facilityName?.toLowerCase().includes("parking")),
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-white">
      <Navbar/>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      
      {/* Enhanced Hero Section */}
      <div className="relative h-[50vh] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${hotelImages[hotelImageIndex]})`,
            filter: "brightness(0.7)",
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/30"></div>

        <div className="max-w-fullmx-auto px-4 h-full flex flex-col justify-between relative z-10">
          <nav className="pt-6 ">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-white bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full backdrop-blur-sm transition-all cursor-pointer"
            >
              <FaArrowLeft className="h-4 w-4" />
              <span>Back to Search</span>
            </button>
          </nav>

          <div className="pb-12 flex flex-col justify-center items-center text-center mb-10">
            <div className="flex items-center gap-2 mb-2 text-center">
              {[
                ...Array(
                  Number.parseInt(hotel.categoryCode?.match(/\d+/)?.[0] || 0)
                ),
              ].map((_, i) => (
                <FaStar key={i} className="text-yellow-400 h-5 w-5" />
              ))}
              <span className="text-white text-sm">
                ({hotel.categoryName || "N/A"})
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              {hotel.name || "Unnamed Hotel"}
            </h1>
            <p className="text-white/90 flex items-center text-lg gap-2 ">
              {/* <FaMapMarkerAlt className="h-5 w-5" /> */}
              {hotel.content?.address.content || "No address"},{" "}
              {hotel.content?.city.content || "N/A"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-full mx-auto px-4 py-8">
        {/* Enhanced Quick Info Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center flex-1">
              {topFacilities.length > 0 && (
                <div className="flex gap-6">
                  {topFacilities.map((facility, index) => (
                    <div key={index} className="flex flex-col items-center">
                      {facility.facilityName?.toLowerCase().includes("wifi") && (
                        <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mb-2">
                          <FaWifi className="h-6 w-6 text-orange-500" />
                        </div>
                      )}
                      {facility.facilityName?.toLowerCase().includes("pool") && (
                        <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mb-2">
                          <FaSwimmingPool className="h-6 w-6 text-orange-500" />
                        </div>
                      )}
                      {facility.facilityName?.toLowerCase().includes("breakfast") && (
                        <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mb-2">
                          <FaCoffee className="h-6 w-6 text-orange-500" />
                        </div>
                      )}
                      {facility.facilityName?.toLowerCase().includes("parking") && (
                        <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mb-2">
                          <FaParking className="h-6 w-6 text-orange-500" />
                        </div>
                      )}
                      <span className="text-xs text-gray-600 text-center font-medium">
                        {facility.facilityName}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 font-medium">Check-in</span>
                  <span className="font-semibold text-gray-800">{checkIn || "Not specified"}</span>
                </div>

                <div className="h-12 w-px bg-gray-200 hidden md:block"></div>

                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 font-medium">Check-out</span>
                  <span className="font-semibold text-gray-800">{checkOut || "Not specified"}</span>
                </div>

                <div className="h-12 w-px bg-gray-200 hidden md:block"></div>

                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 font-medium">Guests</span>
                  <span className="font-semibold text-gray-800">
                    {adults} Adults, {children} Children
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end bg-orange-50 rounded-xl p-4 border border-orange-100">
          
  <div className="text-right">
    <p className="text-sm text-gray-500 font-medium">Starting from</p>
    <p className="text-3xl font-bold text-orange-500">
      {getLowestRatePrice(hotel.rooms?.flatMap(room => room.rates || []) || [])}
    </p>
</div>
            </div>
          </div>
        </div>

        {/* Enhanced Navigation Tabs */}
   <div className="flex overflow-x-auto mb-5 hide-scrollbar">
  {[
    { id: "overview", label: "Overview" },
    { id: "rooms", label: "Rooms" },
    { id: "location", label: "Location" },
    { id: "agents", label: "Agents Markup" },
    ...(selectedRooms.length > 0? [{ id: "booking", label: `Your Booking (${selectedRooms.length}/${rooms})` }] : []),
  ].map((tab) => (
    <button
      key={tab.id}
      onClick={() => {
        setActiveTab(tab.id);
        window.scrollTo(0, 0);
      }}
      className={`px-6 py-4 font-semibold text-sm whitespace-nowrap transition-all duration-300 ${
        activeTab === tab.id
          ? "text-orange-500 border-b-3 border-orange-500 bg-orange-50"
          : "text-gray-600 hover:text-orange-500 hover:bg-gray-50"
      }`}
    >
      {tab.label}
    </button>
  ))}
</div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2">
            {/* Overview Tab */}
             
            {activeTab === "overview" && (
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-8"
              >
                  <div className="relative">
          {hotelImages.length > 1 ? (
            <div className="grid grid-cols-4 gap-2 h-[60vh]">
              {/* Main large image */}
              <div 
                className="col-span-2 row-span-2 relative overflow-hidden rounded-l-2xl cursor-pointer group"
                onClick={() => openGalleryModal(0)}
              >
                <img
                  src={hotelImages[0] || "/placeholder.svg"}
                  alt="Hotel main view"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => (e.target.src = "https://via.placeholder.com/800x600?text=No+Hotel+Image")}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
                <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-white/90 backdrop-blur-sm rounded-full p-2">
                    <FaExpand className="h-4 w-4 text-gray-700" />
                  </div>
                </div>
              </div>

              {/* Grid of smaller images */}
              {hotelImages.slice(1, 5).map((image, index) => (
                <div 
                  key={index}
                  className={`relative overflow-hidden cursor-pointer group ${
                    index === 1 ? 'rounded-tr-2xl' : 
                    index === 3 ? 'rounded-br-2xl' : ''
                  }`}
                  onClick={() => openGalleryModal(index + 1)}
                >
                  <img
                    src={image || "/placeholder.svg"}
                    alt={`Hotel view ${index + 2}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => (e.target.src = "https://via.placeholder.com/400x300?text=No+Hotel+Image")}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
                  
                  {/* Show +{number} indicator on last visible image if more images exist */}
                  {index === 3 && hotelImages.length > 5 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="text-2xl font-bold">+{hotelImages.length - 5}</div>
                        <div className="text-sm">more photos</div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="h-[60vh] relative overflow-hidden rounded-2xl">
              <img
                src={hotelImages[0] || "/placeholder.svg"}
                alt="Hotel view"
                className="w-full h-full object-cover"
                onError={(e) => (e.target.src = "https://via.placeholder.com/800x600?text=No+Hotel+Image")}
              />
            </div>
          )}

          {/* Hotel Info Overlay */}
      
        </div>
                {/* Hotel Description */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 border-b border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                      About {hotel.name}
                      <span className="ml-3 px-3 py-1 bg-orange-100 text-orange-600 text-xs font-semibold rounded-full">
                        {hotel.categoryName || "Hotel"}
                      </span>
                    </h2>
                  </div>

                  <div className="p-6">
                    <div className="prose max-w-none text-gray-600">
                      {parseDescription(hotel.content.description).map((point, index) => (
                        <div key={index} className="flex mb-4">
                          <div className="flex-shrink-0 mt-2">
                            <div className="h-2 w-2 rounded-full bg-orange-400 mr-4"></div>
                          </div>
                          <p className="text-gray-700 leading-relaxed">{point}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50 px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      {hotel.segmentCodes?.map((segment, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
                        >
                          {segment}
                        </span>
                      ))}
                      {hotel.interestPoints?.slice(0, 3).map((point, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                        >
                          {point.poiName} ({point.distance}km)
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Enhanced Popular Facilities */}
{facilityList?.length > 0 && (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
    <h2 className="text-2xl font-bold text-gray-800 mb-6">
      Popular Facilities
    </h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {facilityList
        .slice(0, showMoreFacilities ? undefined : 9)
        .map((facility, i) => {
          const facilityName = facility?.facilityName?.toLowerCase() || "";
          const isPaid = facility?.indFee === true || facilityName.includes("(paid)");
          let IconComponent = null;

          // Map facility names to icons
          if (facilityName.includes("visa") || facilityName.includes("visa electrón")) {
            IconComponent = FaCreditCard;
          } else if (facilityName.includes("wi-fi")) {
            IconComponent = FaWifi;
          } else if (facilityName.includes("wheelchair-accessible")) {
            IconComponent = FaWheelchair;
          } else if (facilityName.includes("car park") || facilityName.includes("secure parking")) {
            IconComponent = FaParking;
          } else if (facilityName.includes("24-hour")) {
            IconComponent = FaClock;
          } else if (facilityName.includes("mobile phone coverage") || facilityName.includes("local and international calls")) {
            IconComponent = FaPhone;
          } else if (facilityName.includes("car hire")) {
            IconComponent = FaCar;
          } else if (facilityName.includes("transfer service") || facilityName.includes("airport shuttle")) {
            IconComponent = FaBus;
          } else if (facilityName.includes("room service") || facilityName.includes("laundry service") || facilityName.includes("medical service")) {
            IconComponent = FaConciergeBell;
          } else if (facilityName.includes("babysitting service")) {
            IconComponent = FaUser;
          } else if (facilityName.includes("multilingual staff") || facilityName.includes("bellboy service") || facilityName.includes("concierge")) {
            IconComponent = FaConciergeBell;
          } else if (facilityName.includes("air conditioning")) {
            IconComponent = FaSnowflake;
          } else if (facilityName.includes("hotel safe")) {
            IconComponent = FaKey;
          } else if (facilityName.includes("currency exchange")) {
            IconComponent = FaMoneyBillWave;
          } else if (facilityName.includes("lift access")) {
            IconComponent = faElevator; // Icon definition, not a component
          } else if (facilityName.includes("newspaper")) {
            IconComponent = FaNewspaper;
          } else if (facilityName.includes("garden")) {
            IconComponent = FaTree;
          } else if (facilityName.includes("terrace")) {
            IconComponent = FaUmbrellaBeach;
          } else if (facilityName.includes("luggage room")) {
            IconComponent = FaLuggageCart;
          } else if (facilityName.includes("clothes dryer")) {
            IconComponent = FaTshirt;
          } else if (facilityName.includes("electric kettle")) {
            IconComponent = FaMugHot;
          } else if (facilityName.includes("café")) {
            IconComponent = FaCoffee;
          } else if (facilityName.includes("bar")) {
            IconComponent = FaGlassMartini;
          } else if (facilityName.includes("restaurant")) {
            IconComponent = FaRestaurant;
          } else if (facilityName.includes("conference room") || facilityName.includes("meeting room") || facilityName.includes("business centre")) {
            IconComponent = FaBuilding;
          } else if (facilityName.includes("breakfast") || facilityName.includes("snacks")) {
            IconComponent = FaUtensilSpoon;
          } else if (facilityName.includes("fitness")) {
            IconComponent = FaDumbbell;
          } else if (facilityName.includes("hotel")) {
            IconComponent = FaHotel;
          } else {
            IconComponent = FaStar;
          }

          return (
            <div
              key={`${facility?.facilityCode || i}-${facility?.facilityGroupCode || i}-${i}`}
              className="flex items-center gap-3 bg-orange-50 rounded-xl p-4 transition-all duration-300 hover:bg-orange-100 border border-orange-100"
            >
              {IconComponent && (
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                  {IconComponent === faElevator ? (
                    <FontAwesomeIcon icon={faElevator} className="h-5 w-5 text-orange-500" />
                  ) : (
                    <IconComponent className="h-5 w-5 text-orange-500" />
                  )}
                </div>
              )}
              <div className="flex-1">
                <span className="text-gray-800 text-sm font-medium">
                  {facility?.display || facility?.facilityName || "Unknown Facility"}
                </span>
                {isPaid && (
                  <div className="flex items-center mt-1">
                    <FaDollarSign className="h-3 w-3 text-orange-600 mr-1" />
                    <span className="text-xs text-orange-600 font-medium">Paid</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
    </div>
  </div>
)}
                {/* Enhanced Featured Rooms Preview */}
                {filteredRooms.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="flex justify-between items-center p-6 border-b border-gray-100">
                      <h2 className="text-2xl font-bold text-gray-800">
                        Featured Rooms
                      </h2>
                      <button
                        onClick={() => {
                          setActiveTab("rooms");
                          window.scrollTo(0, 0);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-600 rounded-full hover:bg-orange-100 transition-all text-sm font-semibold border border-orange-200"
                      >
                        View all rooms
                        <FaChevronRight className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                      {filteredRooms.slice(0, 2).map((room) => {
                        const images = getRoomImages(room.code);
                        const imageIndex = roomImageIndices[room.code] || 0;
                        const lowestRatePrice = getLowestRatePrice(room.rates);

                        return (
                          <div
                            key={room.code}
                            className="group border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                          >
                            <div className="relative h-56">
                              {images.length > 0 && images[0] !== "https://via.placeholder.com/400x300?text=No+Room+Image" ? (
                                <>
                                  <img
                                    src={images[imageIndex] || "/placeholder.svg"}
                                    alt={`${room.name} image`}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    onError={(e) => (e.target.src = "https://via.placeholder.com/400x300?text=No+Room+Image")}
                                  />

                                  {images.length > 1 && (
                                    <div className="absolute inset-x-0 bottom-0 flex justify-between px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRoomPrev(room.code);
                                        }}
                                        className="bg-white/90 text-gray-800 p-2 rounded-full hover:bg-white shadow-lg"
                                      >
                                        <FaChevronLeft className="h-3 w-3" />
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRoomNext(room.code);
                                        }}
                                        className="bg-white/90 text-gray-800 p-2 rounded-full hover:bg-white shadow-lg"
                                      >
                                        <FaChevronRight className="h-3 w-3" />
                                      </button>
                                    </div>
                                  )}
                                </>
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="w-12 h-12 text-gray-400 mb-2"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <p className="text-sm text-gray-500">No room images available</p>
                                </div>
                              )}

                              <div className="absolute top-4 right-4 bg-orange-500 text-white backdrop-blur-sm rounded-full py-2 px-3 shadow-lg">
                                <p className="font-bold text-sm">{lowestRatePrice}</p>
                              </div>
                            </div>
                            
                            <div className="p-5">
                              <div className="mb-3">
                                <h3 className="font-bold text-lg text-gray-800 mb-2">
                                  {room.name || ""}
                                </h3>
                                <div className="flex items-center gap-4 text-gray-500">
                                  <span className="flex items-center gap-1 text-sm">
                                    <FaBed className="h-4 w-4" />
                                    {room.maxAdults || 2} adults
                                  </span>
                                  <span className="text-gray-300">|</span>
                                  <span className="flex items-center gap-1 text-sm">
                                    <FaUtensils className="h-4 w-4" />
                                    {room.rates?.[0]?.boardName || "Room Only"}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 mb-4">
                                {room.roomFacilities?.slice(0, 3).map((facility, i) => (
                                  <span
                                    key={i}
                                    className="text-xs text-gray-600 bg-gray-100 rounded-full px-3 py-1 border border-gray-200"
                                  >
                                    {facility.facilityName}
                                  </span>
                                ))}
                              </div>

                              <div className="flex items-center gap-3 mt-5">
                                <button
                                  onClick={() => openRatesModal(room.code)}
                                  className="flex-1 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all text-sm font-semibold shadow-lg hover:shadow-xl"
                                >
                                  Select Room
                                </button>
                                <button
                                  onClick={() => setActiveTab("rooms")}
                                  className="py-3 px-4 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all"
                                >
                                  <FaChevronRight className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-orange-50 p-6 text-center border-t border-orange-100">
                      <p className="text-gray-700 mb-4 font-medium">
                        Looking for more options? We have {filteredRooms.length} rooms available
                      </p>
                      <button
                        onClick={() => {
                          setActiveTab("rooms");
                          window.scrollTo(0, 0);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all text-sm font-semibold shadow-lg hover:shadow-xl"
                      >
                        Browse All Rooms
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Rooms Tab */}
            {activeTab === "rooms" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                id="rooms-section"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
              >
                {/* <div className="mb-8">
                  <ErrorBoundary>
                    <AvailabilitySearchBar
                      hotelCode={code}
                      onSearch={fetchHotelAvailability}
                    />
                  </ErrorBoundary>
                </div> */}

                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  Available Rooms
                </h2>
                
                {isSearching ? (
                  <div className="p-12 text-center">
                    <FaSpinner className="animate-spin h-8 w-8 mx-auto text-orange-500 mb-4" />
                    <p className="text-gray-600 font-medium">Checking availability...</p>
                  </div>
                ) : error ? (
                  <div className="p-12 text-center">
                    <p className="text-red-600 mb-2 font-medium">{error}</p>
                    <p className="text-gray-600">Please adjust your search criteria above or try again later.</p>
                  </div>
                ) : !availableRooms.length ? (
                  <div className="p-12 text-center">
                    <p className="text-red-600 mb-2 font-medium">
                      No rooms available for the selected dates and occupancy.
                    </p>
                    <p className="text-gray-600">
                      Please adjust your search criteria above.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {availableRooms.map((room, index) => {
                      const images = getRoomImages(room.code);
                      const imageIndex = roomImageIndices[room.code] || 0;
                      const lowestRatePrice = getLowestRatePrice(room.rates);

                      return (
                        <motion.div
                          key={room.code}
                          className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                            <div className="md:col-span-4 relative h-64 md:h-full">
                              {images.length > 0 && images[0] !== "https://via.placeholder.com/400x300?text=No+Room+Image" ? (
                                <>
                                  <img
                                    src={images[imageIndex] || "/placeholder.svg"}
                                    alt={`${room.name} image`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => (e.target.src = "https://via.placeholder.com/400x300?text=No+Room+Image")}
                                  />
                                  {images.length > 1 && (
                                    <div className="absolute inset-0 flex items-center justify-between px-3">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRoomPrev(room.code);
                                        }}
                                        className="bg-white/90 text-gray-800 p-2 rounded-full hover:bg-white shadow-lg"
                                      >
                                        <FaChevronLeft className="h-4 w-4" />
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRoomNext(room.code);
                                        }}
                                        className="bg-white/90 text-gray-800 p-2 rounded-full hover:bg-white shadow-lg"
                                      >
                                        <FaChevronRight className="h-4 w-4" />
                                      </button>
                                    </div>
                                  )}
                                </>
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="w-12 h-12 text-gray-400 mb-2"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <p className="text-sm text-gray-500">No room images available</p>
                                </div>
                              )}
                            </div>
                            
                            <div className="md:col-span-8 p-6 flex flex-col h-full">
                              <div className="flex flex-col lg:flex-row justify-between gap-4">
                                <div className="flex-1">
                                  <h3 className="text-xl font-bold text-gray-800 mb-3">
                                    {room.name || "Standard Room"}
                                  </h3>
                                  <div className="flex flex-wrap gap-3 mb-4">
                                    <span className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full flex items-center border border-orange-200">
                                      <FaBed className="mr-2 h-4 w-4" /> Up to {room.maxAdults || 2} adults
                                    </span>
                                    <span className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full flex items-center border border-orange-200">
                                      <FaUtensils className="mr-2 h-4 w-4" />
                                      {room.rates?.[0]?.boardName || "Room Only"}
                                    </span>
                                  </div>
                                  {room.roomFacilities?.length > 0 && (
                                    <div className="mb-4">
                                      <div className="flex flex-wrap gap-2">
                                        {room.roomFacilities.slice(0, 4).map((facility, i) => (
                                          <span
                                            key={i}
                                            className="text-xs text-gray-600 bg-gray-50 rounded-full px-3 py-1 border border-gray-200"
                                          >
                                            {facility.facilityName}
                                          </span>
                                        ))}
                                        {room.roomFacilities.length > 4 && (
                                          <span className="text-xs text-orange-500 font-medium">
                                            +{room.roomFacilities.length - 4} more
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                                <div className="flex flex-col items-end justify-between lg:w-auto mt-4 lg:mt-0">
                                  <div className="text-right mb-4">
                                    <p className="text-2xl font-bold text-orange-500">
                                      {lowestRatePrice}
                                    </p>

                                  </div>
                                  <div className="flex items-center gap-3 w-full lg:w-auto">
                                    <button
                                      onClick={() => openRatesModal(room.code)}
                                      className="flex-1 px-6 py-3 bg-orange-500 text-white text-sm rounded-xl hover:bg-orange-600 transition-all font-semibold shadow-lg hover:shadow-xl"
                                    >
                                      Select Room
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* Location Tab */}
            {activeTab === "location" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  Location
                </h2>
                <div className="mb-6">
                  <p className="text-gray-700 flex items-start mb-4">
                    <FaMapMarkerAlt className="h-5 w-5 text-orange-500 mr-3 mt-1" />
                    <span className="font-medium">
                      {hotel.content.address.content || "No address"},{" "}
                      {hotel.content.city.content || "N/A"},{" "}
                      {hotel.content.postalCode || "N/A"}
                    </span>
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100">
                  {hotel.latitude && hotel.longitude ? (
                    !isLoaded ? (
                      <div className="text-center py-10">
                        <FaSpinner className="animate-spin h-8 w-8 mx-auto text-orange-500 mb-4" />
                        <p className="text-gray-600">Loading map...</p>
                      </div>
                    ) : (
                      <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        center={{
                          lat: parseFloat(hotel.latitude),
                          lng: parseFloat(hotel.longitude),
                        }}
                        zoom={15}
                      >
                        <Marker
                          position={{
                            lat: parseFloat(hotel.latitude),
                            lng: parseFloat(hotel.longitude),
                          }}
                          onClick={() => setActiveInfoWindow(true)}
                        />
                        {activeInfoWindow && (
                          <InfoWindow
                            position={{
                              lat: parseFloat(hotel.coordinates.latitude),
                              lng: parseFloat(hotel.coordinates.longitude),
                            }}
                            onCloseClick={() => setActiveInfoWindow(false)}
                          >
                            <div className="text-gray-800 font-medium">
                              {hotel.name || "Hotel"}
                            </div>
                          </InfoWindow>
                        )}
                      </GoogleMap>
                    )
                  ) : (
                    <div className="text-center">
                      <img
                        src="https://via.placeholder.com/400x300?text=No+Location+Provided"
                        alt="No location available"
                        className="w-full h-[300px] object-cover rounded-xl mb-4"
                      />
                      <p className="text-gray-600">
                        No location provided for this hotel.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
  >
    <h2 className="text-2xl font-bold text-gray-800 mb-6">Agents Markup</h2>
    <div className="space-y-4">
      <p className="text-gray-600">Manage your markup settings for this hotel.</p>
      {/* Add markup configuration UI here as needed */}
      <p className="text-sm text-gray-500">This section is visible only to agents.</p>
    </div>
  </motion.div>

            {/* Booking Tab */}
            {activeTab === "booking" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <span className="bg-orange-500 w-10 h-10 rounded-full flex items-center justify-center mr-3 shadow-lg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-5 h-5 text-white"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.5 6v.75H5.513c-.96 0-1.764.724-1.865 1.679l-1.263 12A1.875 1.875 0 004.25 22.5h15.5a1.875 1.875 0 001.865-2.071l-1.263-12a1.875 1.875 0 00-1.865-1.679H16.5V6a4.5 4.5 0 10-9 0zM12 3a3 3 0 00-3 3v.75h6V6a3 3 0 00-3-3zm-3 8.25a3 3 0 106 0v-.75a.75.75 0 011.5 0v.75a4.5 4.5 0 11-9 0v-.75a.75.75 0 011.5 0v.75z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                  Your Booking
                </h2>

                {selectedRooms.length === 0 ? (
                  <div className="text-center p-12 bg-orange-50 rounded-2xl border border-orange-100">
                    <div className="mb-6 mx-auto w-24 h-24 flex items-center justify-center rounded-full bg-white shadow-lg">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-12 h-12 text-orange-500"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-gray-700 mb-8 text-xl font-semibold">
                      You haven't selected any rooms yet.
                    </p>
                    <button
                      onClick={() => setActiveTab("rooms")}
                      className="px-8 py-4 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all font-semibold shadow-lg hover:shadow-xl"
                    >
                      Browse Rooms
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-4 bg-orange-50 rounded-xl border border-orange-200 flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-5 h-5 text-orange-600 mr-3"
                      >
                        <path
                          fillRule="evenodd"
                          d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <p className="text-orange-800 font-semibold">
                        You've selected {selectedRooms.length} of {rooms} required rooms
                      </p>
                    </div>

                    <div className="space-y-4">
                      {Object.entries(
                        selectedRooms.reduce((acc, rate) => {
                          const key = `${rate.roomCode}-${rate.rateKey}`;
                          if (!acc[key]) {
                            acc[key] = { ...rate, count: 0 };
                          }
                          acc[key].count += 1;
                          return acc;
                        }, {})
                      ).map(([key, rate], index) => {
                        const basePrice = Number.parseFloat(rate.originalNet) || 0;
                        const tax = basePrice * taxesAndServices;
                        const discount = rate.offers?.reduce((sum, o) => sum + Math.abs(Number.parseFloat(o.amount || 0)), 0) || 0;
                        const totalPricePerRoom = basePrice + tax - discount;
                        const totalPrice = totalPricePerRoom * rate.count;

                        return (
                          <div
                            key={key}
                            className="bg-white rounded-2xl p-6 hover:shadow-lg transition-all border border-gray-100"
                          >
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                              <div className="flex-1">
                                <h3 className="font-bold text-gray-800 text-lg mb-3 flex items-center">
                                  <span className="w-2 h-6 bg-orange-500 rounded-full mr-3"></span>
                                  {rate.roomName} (x{rate.count})
                                </h3>

                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                                  <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                                    <p className="text-gray-500 text-xs mb-1 font-medium">Price</p>
                                    <p className="font-bold text-gray-800">
                                      ₹{Math.round(totalPrice).toLocaleString()}
                                    </p>
                                    {discount > 0 && (
                                      <p className="text-xs text-gray-500 line-through">
                                        ₹{Math.round((basePrice + tax) * rate.count).toLocaleString()}
                                      </p>
                                    )}
                                    <p className="text-xs text-gray-500">Incl. taxes & fees</p>
                                  </div>

                                  <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                                    <p className="text-gray-500 text-xs mb-1 font-medium">Board Type</p>
                                    <p className="font-bold text-gray-800 flex items-center">
                                      <FaUtensils className="h-3 w-3 mr-2 text-orange-500" />
                                      {rate.boardName || "Room Only"}
                                    </p>
                                    <p className="text-xs text-gray-500">{rate.boardCode || "N/A"}</p>
                                  </div>

                                  <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                                    <p className="text-gray-500 text-xs mb-1 font-medium">Guests</p>
                                    <p className="font-bold text-gray-800 flex items-center">
                                      <FaBed className="h-3 w-3 mr-2 text-orange-500" />
                                      {rate.adults * rate.count} Adults
                                    </p>
                                    {rate.children > 0 && (
                                      <p className="text-xs text-gray-500">{rate.children * rate.count} Children</p>
                                    )}
                                  </div>
                                </div>

                                {rate.offers?.length > 0 && (
                                  <div className="mt-4">
                                    <p className="text-xs font-semibold text-gray-500 mb-2">APPLIED OFFERS</p>
                                    <div className="flex flex-wrap gap-2">
                                      {rate.offers.map((offer, i) => (
                                        <span
                                          key={i}
                                          className="text-xs text-emerald-600 bg-emerald-100 rounded-full px-3 py-1 border border-emerald-200"
                                        >
                                          {offer.name}: ₹{Math.round(Math.abs(offer.amount)).toLocaleString()}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-start">
                                <button
                                  onClick={() => handleRemoveRoom(rate.rateKey)}
                                  className="text-gray-400 hover:text-red-500 p-3 rounded-full hover:bg-red-50 transition-colors"
                                >
                                  <FaTrash className="h-5 w-5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-gray-100 mt-6">
                      <div className="space-y-4 mb-6">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 font-medium">Base Price</span>
                          <span className="font-bold">
                            ₹{Math.round(
                              selectedRooms.reduce((sum, r) => {
                                const basePrice = Number.parseFloat(r.originalNet) || 0;
                                return sum + basePrice;
                              }, 0)
                            ).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 font-medium">Additional Taxes & Services</span>
                          <span className="font-bold">
                            ₹{Math.round(
                              selectedRooms.reduce((sum, r) => {
                                const basePrice = Number.parseFloat(r.originalNet) || 0;
                                const tax = basePrice * taxesAndServices;
                                return sum + tax;
                              }, 0)
                            ).toLocaleString()}
                          </span>
                        </div>
                        {selectedRooms.some((r) => r.offers?.length > 0) && (
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600 font-medium">Discount</span>
                            <span className="font-bold text-emerald-600">
                              -₹{Math.round(
                                selectedRooms.reduce((sum, r) => sum + (r.offers?.reduce((s, o) => s + Math.abs(Number.parseFloat(o.amount || 0)), 0) || 0), 0)
                              ).toLocaleString()}
                            </span>
                          </div>
                        )}
                        <div className="h-px bg-gray-200 my-4"></div>
                        <div className="flex justify-between items-center text-xl font-bold">
                          <span>Total</span>
                          <span className="text-orange-500 bg-orange-50 px-4 py-2 rounded-xl border border-orange-200">
                            ₹{Math.round(
                              selectedRooms.reduce((sum, r) => {
                                const basePrice = Number.parseFloat(r.originalNet) || 0;
                                const tax = basePrice * taxesAndServices;
                                const discount = r.offers?.reduce((s, o) => s + Math.abs(Number.parseFloat(o.amount || 0)), 0) || 0;
                                return sum + (basePrice + tax - discount);
                              }, 0)
                            ).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      
                      <motion.button
                        onClick={handleProceedToBooking}
                        className="w-full py-4 bg-orange-500 text-white text-lg rounded-xl hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl"
                        disabled={isBooking || selectedRooms.length !== rooms}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {isBooking ? (
                          <>
                            <FaSpinner className="animate-spin h-5 w-5" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="w-5 h-5"
                            >
                              <path
                                fillRule="evenodd"
                                d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Proceed to Booking
                          </>
                        )}
                      </motion.button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* Right Column - Enhanced Sidebar */}
          <div className="gap-1 sticky top-14 xl:max-h-screen overflow-hidden flex flex-col">
            {/* Enhanced Price Summary Card */}
            <div className="sticky top-0 z-10">
              <motion.div
                className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6 border border-gray-100"
                transition={{ duration: 1 }}
              >
                <motion.div
                  className="bg-orange-500 px-6 py-4 border-b flex justify-between items-center"
                  transition={{ duration: 1 }}
                >
                  <h3 className="text-lg font-bold text-white">
                    Price Summary
                  </h3>
                </motion.div>
                
                <motion.div
                  className="p-6"
                  transition={{ duration: 1 }}
                >
                  {selectedRooms.length > 0 ? (
                    <>
                      <div className="space-y-4 mb-6">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-600 font-medium">Base Price</span>
                          <motion.span
                            className="font-bold"
                            animate={{
                              scale: animateTicket ? [1, 1.05, 1] : 1,
                            }}
                            transition={{ duration: 0.5 }}
                          >
                            ₹{Math.round(
                              selectedRooms.reduce((sum, r) => {
                                const basePrice = Number.parseFloat(r.originalNet) || 0;
                                return sum + basePrice;
                              }, 0)
                            ).toLocaleString()}
                          </motion.span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-600 font-medium">Service Fees</span>
                          <motion.span
                            className="font-bold"
                            animate={{
                              scale: animateTicket ? [1, 1.05, 1] : 1,
                            }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                          >
                            ₹{Math.round(
                              selectedRooms.reduce((sum, r) => {
                                const basePrice = Number.parseFloat(r.originalNet) || 0;
                                const tax = basePrice * taxesAndServices;
                                return sum + tax;
                              }, 0)
                            ).toLocaleString()}
                          </motion.span>
                        </div>
                        {selectedRooms.some((r) => r.offers?.length > 0) && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600 font-medium">Discount</span>
                            <motion.span
                              className="font-bold text-emerald-600"
                              animate={{
                                scale: animateTicket ? [1, 1.05, 1] : 1,
                              }}
                              transition={{ duration: 0.5, delay: 0.1 }}
                            >
                              -₹{Math.round(
                                selectedRooms.reduce((sum, r) => sum + (r.offers?.reduce((s, o) => s + Math.abs(Number.parseFloat(o.amount || 0)), 0) || 0), 0)
                              ).toLocaleString()}
                            </motion.span>
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                          <span className="font-bold text-gray-800">Total</span>
                          <motion.span
                            className="text-xl font-bold text-orange-500"
                            animate={{
                              scale: animateTicket ? [1, 1.2, 1] : 1,
                            }}
                            transition={{ duration: 0.8 }}
                          >
                            ₹{Math.round(
                              selectedRooms.reduce((sum, r) => {
                                const basePrice = Number.parseFloat(r.originalNet) || 0;
                                const tax = basePrice * taxesAndServices;
                                const discount = r.offers?.reduce((s, o) => s + Math.abs(Number.parseFloat(o.amount || 0)), 0) || 0;
                                return sum + (basePrice + tax - discount);
                              }, 0)
                            ).toLocaleString()}
                          </motion.span>
                        </div>
                      </div>
                      
                      <motion.button
                        onClick={handleProceedToBooking}
                        className="w-full py-3 bg-orange-500 text-white text-sm rounded-xl hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl"
                        disabled={isBooking || selectedRooms.length !== rooms}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {isBooking ? (
                          <>
                            <FaSpinner className="animate-spin h-4 w-4" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="w-4 h-4"
                            >
                              <path
                                fillRule="evenodd"
                                d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Proceed to Booking
                          </>
                        )}
                      </motion.button>
                    </>
                  ) : (
                    <div className="bg-gray-50 rounded-xl p-4 mb-4 flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-8 w-8 text-gray-400 mr-3"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 3h13.856c1.54 0 2.502-1.667 1.732-3L13.732 5c-.77-1.333-7.694 10.667-3.464 6L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                      <div>
                        <p className="text-gray-700 font-semibold">No rooms selected</p>
                        <p className="text-xs text-gray-500">Select rooms to see pricing</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedRooms.length > 0 && (
                    <motion.button
                      onClick={() => {
                        setActiveTab("booking");
                        window.scrollTo({ top: 500, behavior: "smooth" });
                      }}
                      className="w-full py-3 bg-white text-orange-500 border border-orange-500 text-sm rounded-xl hover:bg-orange-50 transition-all flex items-center justify-center gap-2 mt-3 font-semibold"
                      animate={{
                        y: animateTicket ? [0, -4, 0] : 0,
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      View Booking Details
                    </motion.button>
                  )}
                  
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <h4 className="font-semibold text-gray-700 mb-2 text-xs">
                      IMPORTANT INFO
                    </h4>
                    <ul className="text-xs text-gray-500 space-y-2">
                      <li className="flex items-start">
                        <span className="text-orange-500 mr-2">•</span>
                        <span>Additional charges may apply</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-orange-500 mr-2">•</span>
                        <span>Free cancellation may be available</span>
                      </li>
                    </ul>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* Enhanced Promo Code Card */}
            <div className="mb-6 sticky top-2 z-10">
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                <div className="bg-emerald-500 px-6 py-4 flex justify-between items-center">
                  <h3 className="text-lg font-bold text-white flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm4.707 3.707a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L8.414 9H10a3 3 0 013 3v1a1 1 0 102 0v-1a5 5 0 00-5-5H8.414l1.293-1.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Apply Offers
                  </h3>
                  <span className="bg-white text-emerald-500 text-xs font-bold px-3 py-1 rounded-full">
                    SAVE!
                  </span>
                </div>

                <div className="p-6">
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2 font-medium">
                      Select an offer to apply instant discounts to your booking
                    </p>
                  </div>

                  {allOffers.length > 0 ? (
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-3 text-xs">
                        AVAILABLE OFFERS
                      </h4>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {allOffers.map((offer, index) => {
                          const isApplied = !!selectedOffers[offer.rateKey];
                          const hasAnyOfferApplied = Object.keys(selectedOffers).length > 0;
                          return (
                            <div
                              key={`${offer.code}-${offer.roomCode}-${index}`}
                              className="border border-emerald-200 rounded-xl p-4 bg-emerald-50 hover:bg-emerald-100 transition-colors flex justify-between items-center"
                            >
                              <div>
                                <p className="text-sm font-bold text-gray-800">
                                  {offer.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  ₹{Number.parseInt(Math.abs(offer.amount)).toLocaleString()} off on {offer.roomName}
                                </p>
                                <p className="text-xs text-gray-600 font-semibold">
                                  Code: {offer.code}
                                </p>
                              </div>
                              <div>
                                {isApplied ? (
                                  <button
                                    onClick={() => {
                                      setSelectedOffers({});
                                      setSelectedRooms((prev) =>
                                        prev.map((room) =>
                                          room.roomCode === offer.roomCode
                                            ? {
                                                ...room,
                                                net: Number.parseFloat(room.originalNet) + (Number.parseFloat(room.originalNet) * taxesAndServices),
                                                offers: [],
                                              }
                                            : room
                                        )
                                      );
                                      toast.success(`Offer ${offer.name} removed from ${offer.roomName}.`, {
                                        style: {
                                          border: '1px solid #f97316',
                                          padding: '16px',
                                          color: '#1f2937',
                                        },
                                        iconTheme: {
                                          primary: '#f97316',
                                          secondary: '#fff',
                                        },
                                      });
                                      setShowPriceNotification(true);
                                      setTimeout(() => setShowPriceNotification(false), 2000);
                                    }}
                                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition-colors text-xs font-semibold flex items-center"
                                  >
                                    Remove
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      if (selectedRooms.length === 0) {
                                        toast.error('Please select a room first.', {
                                          style: {
                                            border: '1px solid #ef4444',
                                            padding: '16px',
                                            color: '#1f2937',
                                          },
                                          iconTheme: {
                                            primary: '#ef4444',
                                            secondary: '#fff',
                                          },
                                        });
                                        return;
                                      }
                                      if (selectedRooms.some((r) => r.roomCode === offer.roomCode)) {
                                        setSelectedOffers({ [offer.rateKey]: offer });
                                        setSelectedRooms((prev) =>
                                          prev.map((room) =>
                                            room.roomCode === offer.roomCode
                                              ? {
                                                  ...room,
                                                  net: calculateDiscountedPrice(room.originalNet, offer.rateKey) + (calculateDiscountedPrice(room.originalNet, offer.rateKey) * taxesAndServices),
                                                  offers: [offer],
                                                }
                                              : room
                                          )
                                        );
                                        toast.success(`Offer ${offer.name} applied to ${offer.roomName}!`, {
                                          style: {
                                            border: '1px solid #f97316',
                                            padding: '16px',
                                            color: '#1f2937',
                                          },
                                          iconTheme: {
                                            primary: '#f97316',
                                            secondary: '#fff',
                                          },
                                        });
                                        setShowPriceNotification(true);
                                        setTimeout(() => setShowPriceNotification(false), 2000);
                                      } else {
                                        toast.error('Offer not applicable to selected rooms.', {
                                          style: {
                                            border: '1px solid #ef4444',
                                            padding: '16px',
                                            color: '#1f2937',
                                          },
                                          iconTheme: {
                                            primary: '#ef4444',
                                            secondary: '#fff',
                                          },
                                        });
                                      }
                                    }}
                                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl transition-colors text-xs font-semibold flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    disabled={selectedRooms.length === 0 || hasAnyOfferApplied}
                                  >
                                    Apply
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No offers available.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl shadow-xl max-w-md w-full z-50"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-500"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{error}</p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => setError(null)}
                  className="inline-flex rounded-full p-1.5 text-red-500 hover:bg-red-100 focus:outline-none transition-colors"
                >
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Image Gallery Modal */}
      <AnimatePresence>
        {isGalleryModalOpen && (
          <motion.div
            className="fixed inset-0 z-50 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsGalleryModalOpen(false)}
          >
            <div className="absolute top-4 right-4 z-60">
              <button
                onClick={() => setIsGalleryModalOpen(false)}
                className="bg-white/20 backdrop-blur-md text-orange-500 p-3 rounded-full hover:bg-white/30 transition-all"
              >
                <FaTimes className="h-6 w-6" />
              </button>
            </div>

            <div className="absolute top-4 left-4 z-60">
              <div className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full">
                <span className="font-medium">
                  {galleryImageIndex + 1} / {hotelImages.length}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center h-full p-4">
              <div className="relative max-w-6xl max-h-full">
                <img
                  src={hotelImages[galleryImageIndex] || "/placeholder.svg"}
                  alt={`Hotel gallery image ${galleryImageIndex + 1}`}
                  className="max-w-full max-h-full object-contain rounded-2xl"
                  onClick={(e) => e.stopPropagation()}
                />

                {hotelImages.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevGalleryImage();
                      }}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all"
                    >
                      <FaChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextGalleryImage();
                      }}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all"
                    >
                      <FaChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Thumbnail strip */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <div className="flex gap-2 bg-white/20 backdrop-blur-sm rounded-2xl p-3 max-w-screen-lg overflow-x-auto">
                {hotelImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setGalleryImageIndex(index);
                    }}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      index === galleryImageIndex ? 'border-white' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={image || "/placeholder.svg"}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Rates Modal */}
      <AnimatePresence>
        {isRatesModalOpen && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsRatesModalOpen(false)}
          >
            <motion.div
              className="bg-white rounded-3xl p-8 w-full max-w-4xl shadow-2xl max-h-[85vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Select a Rate</h2>
                <button
                  onClick={() => setIsRatesModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 p-3 rounded-full hover:bg-gray-100 transition-all"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {(() => {
                  const rates = hotel.rooms.find((r) => r.code === selectedRoomCode)?.rates || [];
                  const prices = rates.map((rate) => Number.parseFloat(rate.net) || 0);
                  const minPrice = Math.min(...prices.filter(p => p > 0)) || 0;
                  const maxPrice = Math.max(...prices) || 0;

                  return rates.map((rate, index) => {
                    const originalNet = Number.parseFloat(rate.net) || 0;
                    const discountedPrice = calculateDiscountedPrice(originalNet, rate.rateKey);
                    const tax = discountedPrice * taxesAndServices;
                    const discountAmount = originalNet - discountedPrice;
                    const totalPrice = discountedPrice + tax - discountAmount;
                    const isBestPrice = discountedPrice === minPrice && rates.length > 1 && minPrice > 0;
                    const isPremiumPrice = discountedPrice === maxPrice && rates.length > 1 && maxPrice > minPrice;
                    const currentRoomCount = roomCounts[selectedRoomCode] || 0;
                    const totalSelectedRooms = Object.values(roomCounts).reduce((sum, count) => sum + count, 0);

                    return (
                      <div
                        key={index}
                        className={`p-6 border rounded-2xl hover:shadow-lg transition-all duration-300 flex flex-col h-full ${
                          isBestPrice ? "border-emerald-300 bg-emerald-50" : isPremiumPrice ? "border-purple-300 bg-purple-50" : "border-gray-200 bg-gray-50"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-6">
                          <div>
                            <p className="text-2xl font-bold">
                              ₹{Math.round(totalPrice).toLocaleString()}
                              {isBestPrice && (
                                <span className="text-xs bg-emerald-500 text-white px-2 py-1 rounded-full ml-2">
                                  Best Deal
                                </span>
                              )}
                            </p>
                            {discountAmount > 0 && (
                              <p className="text-sm text-emerald-600 font-medium">
                                Discount: ₹{Math.round(discountAmount).toLocaleString()}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200">
                            <FaUtensils className="h-4 w-4 text-gray-700" />
                            <span className="text-sm font-semibold text-gray-700">{rate.boardName || "Room Only"}</span>
                          </div>
                        </div>

                        <div className="space-y-4 mb-6">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="text-sm font-semibold px-3 py-1 bg-white rounded-full text-gray-700 border border-gray-200">
                              {rate.rateType || "BOOKABLE"}
                            </span>
                          </div>

                          {rate.promotions?.length > 0 && (
                            <div>
                              <p className="text-sm font-semibold text-gray-500 mb-2">PROMOTIONS</p>
                              <div className="flex flex-wrap gap-2">
                                {rate.promotions.map((promo, i) => (
                                  <span key={i} className="text-sm font-semibold text-emerald-800 bg-emerald-100 rounded-full px-3 py-1 border border-emerald-200">
                                    {promo.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {rate.cancellationPolicies?.length > 0 && (
                          <div className="border-t border-gray-200 pt-4 mb-6">
                            <p className="text-sm font-semibold text-gray-500 mb-2">CANCELLATION POLICY</p>
                            <div className="text-sm text-gray-600 space-y-2">
                              {rate.cancellationPolicies.map((policy, i) => (
                                <div key={i} className="flex items-start">
                                  <span className="inline-block mt-1 mr-3 w-2 h-2 rounded-full bg-gray-400"></span>
                                  <p>
                                    ₹{Number.parseInt(policy.amount || 0).toLocaleString()} fee if cancelled after {new Date(policy.from).toLocaleDateString()}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="mt-auto flex items-center gap-3">
                          <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                            <button
                              onClick={() => {
                                if (currentRoomCount > 0) {
                                  setRoomCounts((prev) => ({
                                    ...prev,
                                    [selectedRoomCode]: currentRoomCount - 1,
                                  }));
                                  setSelectedRooms((prev) => {
                                    const index = prev.findIndex((r) => r.roomCode === selectedRoomCode && r.rateKey === rate.rateKey);
                                    if (index !== -1) {
                                      return [...prev.slice(0, index), ...prev.slice(index + 1)];
                                    }
                                    return prev;
                                  });
                                }
                              }}
                              className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                              disabled={currentRoomCount === 0}
                            >
                              -
                            </button>
                            <span className="px-6 py-2 text-sm font-bold">{currentRoomCount}</span>
                            <button
                              onClick={() => handleSelectRate(rate, selectedRoomCode)}
                              className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                              disabled={totalSelectedRooms >= rooms}
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => handleSelectRate(rate, selectedRoomCode)}
                            className={`flex-1 py-3 text-white rounded-xl hover:opacity-90 transition-all duration-200 font-bold shadow-lg hover:shadow-xl ${
                              totalSelectedRooms >= rooms ? "bg-gray-400 cursor-not-allowed" : isBestPrice ? "bg-emerald-600" : isPremiumPrice ? "bg-purple-600" : "bg-orange-500"
                            }`}
                            disabled={totalSelectedRooms >= rooms}
                          >
                            {totalSelectedRooms >= rooms ? "Maximum Selected" : "Select Rate"}
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {Object.values(roomCounts).reduce((sum, count) => sum + count, 0) >= rooms && (
                <div className="mt-6 p-4 bg-orange-50 rounded-2xl text-orange-800 text-sm border border-orange-200">
                  <p className="font-medium">
                    You've already selected the maximum number of rooms ({rooms}). Remove a room to select a different one.
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HotelDetails;
