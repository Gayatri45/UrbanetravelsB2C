"use client"
import { useLocation, Link } from "react-router-dom"
import {
  CheckCircle2,
  Download,
  Printer,
  XCircle,
  Plane,
  Clock,
  MapPin,
  User,
  Mail,
  Phone,
  CreditCard,
  Users,
  Star,
  Percent,
  Armchair,
  Gift,
  Save,
  CheckCircle,
  Shield,
  AlertTriangle,
  Info,
  Calendar,
  Plus,
  Award,
  Building,
  Briefcase,
  Share2,
  FileText,
  X
} from "lucide-react"
import { useState, useEffect, useRef } from "react"
import jsPDF from "jspdf"
import urbaneLogo from "../assets/logo.png"
import { AirCancelTicketingReq, AirTicketingReq, API_URL, saveCorporateSellPrice } from "../api/api"
import html2pdf from "html2pdf.js"
import { toast } from 'react-toastify';
import axios from "axios"
import ptBR from "date-fns/locale/pt-BR"

const TicketingSuccess = () => {
  const location = useLocation()
  const { supplierLocatorCode, traceId } = location.state || {}
  const [universalRecords, setUniversalRecords] = useState([])
  const [recordData, setRecordData] = useState({})
  const [successMessage, setSuccessMessage] = useState("")
  const [isGenerating, setIsGenerating] = useState({})
  const [tickets, setTickets] = useState({})
  const [markupData, setMarkupData] = useState({})
  const [isMarkupSaved, setIsMarkupSaved] = useState({})
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [bookingContext, setBookingContext] = useState({})
  const [imageFiles, setImageFiles] = useState({})
  const [isUploading, setIsUploading] = useState({})
  const [uploadedImages, setUploadedImages] = useState({})
  const [email, setEmail] = useState("gayatri251101@gmail.com")
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [modalData, setModalData] = useState(null)
  const [universalRecordsByDB, setUniversalRecordsByDB] = useState([])
  const [recordDataByDB, setRecordDataDB] = useState({})
  const [searchId, setSearchId] = useState();

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  useEffect(() => {
    const storedValue = sessionStorage.getItem("ticketResponse")
    const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
    console.log("Booking respCreateReservation:", respCreateReservation)    
    setSearchId(respCreateReservation?.searchId);
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
    if (!storedValue) {
      console.error("ticketResponse not found in sessionStorage")
      setSuccessMessage("No booking data found. Please try again.")
      return
    }

    try {
      const response = JSON.parse(storedValue)
      console.log("Parsed response:", response)

      const responseArray = Array.isArray(response) ? response : [response]
      const universalRecords = responseArray.map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"]).filter(Boolean)
      const universalRecordArray = universalRecords.flatMap(record => Array.isArray(record) ? record : [record])
      if (universalRecordArray.length === 0) {
        console.error("No UniversalRecord found in response")
        setSuccessMessage("No booking data available.")
        return
      }
      setUniversalRecords(universalRecordArray)
      const newUploadedImages = {};
      const newRecordData = {}
      universalRecordArray.forEach(record => {
        const locatorCode = record?.LocatorCode
        const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        const airReservations = Array.isArray(record?.["air:AirReservation"]) ? record["air:AirReservation"] : record?.["air:AirReservation"] ? [record["air:AirReservation"]] : []
        const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"]) ? record["common_v52_0:BookingTraveler"] : record?.["common_v52_0:BookingTraveler"] ? [record["common_v52_0:BookingTraveler"]] : []
        const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]) ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"] : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"] ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]] : []
        const optionalServices = airReservations.flatMap(reservation => {
          const services = reservation?.["air:OptionalServices"]?.["air:OptionalService"]
          const total = reservation?.["air:OptionalServices"]?.["air:OptionalServicesTotal"]
          return { services: Array.isArray(services) ? services : services ? [services] : [], total }
        })
        newRecordData[locatorCode] = {
          locatorCode: locatorCode,
          gdspnr: gdslocatorCode,
          airlinepnr: airReservations[0]?.["common_v52_0:SupplierLocator"]?.SupplierLocatorCode || "N/A",
          airReservations,
          bookingTravelers: travelers,
          formOfPayment: record?.["common_v52_0:FormOfPayment"] || null,
          freeSeats,
          optionalServices: optionalServices.map(os => os.services).flat(),
          optionalServiceTotal: optionalServices.find(os => os.total)?.total || null,
          isCancelled: record?.Status === "Cancelled",
          isCancelling: false,
        }
      })
      setRecordData(newRecordData)
    } catch (error) {
      console.error("Error parsing ticketResponse:", error)
      setSuccessMessage("Failed to load booking data. Please try again.")
    }
    const fetchFlightBookingBySearchId = async () => {
      try {
        const url = `${API_URL}/bookings/staff/${staff?.staffId}/${respCreateReservation?.searchId}`
        console.log(`Sending request to: ${url}`)
        const config = {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        };
        console.log("Axios request config:", config)
        const response = await axios.get(url, config)
        console.log("IMPORT PNR RESPONSE:", response.data)
        const flightBookings = response.data?.searchRequests?.flightBookingList || [];
        const newRecordDataByDB = {};
        setTickets(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)               
        const newUploadedImages = {};
        flightBookings.forEach((booking, index) => {
          const locatorCode = booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;
          const optionalServicesByDB = Array.isArray(booking?.OptionalServices?.OptionalServiceList) ? booking.OptionalServices?.OptionalServiceList : [];
          const optionalServiceTotalValue = booking?.OptionalServices?.OptionalServiceTotal ? booking?.OptionalServices?.OptionalServiceTotal : optionalServices.reduce((sum, s) => {
            const price = typeof s?.TotalPrice === "string" ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0 : 0;
            return sum + price;
          }, 0);

          newRecordDataByDB[locatorCode] = {
            bookingTravelersByDB: booking?.FlightTravelersList || [],
            airSegmentsByDB: booking?.AirSegmentList || [],
            pricingInfoByDB: booking?.AirPricingInfo || [],
            optionalServicesByDB,
            optionalServiceTotalByDB: { TotalPrice: "INR" + optionalServiceTotalValue },
            airReservationsByDB: [{
              "air:AirPricingInfo": booking?.AirPricingInfo || [],
              "air:AirSegment": booking?.AirSegmentList || [],
            }],
            gdspnrByDB: locatorCode,
            airlinepnrByDB: response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
            freeSeatsByDB: booking?.FreeSeats || [],
            isCancelledByDB: false,
            isCancellingByDB: false,
            UploadImageDocumentUrlByDB: booking?.UploadImageDocumentUrl || null,
          };

          // ✅ Initialize uploadedImages state if URL exists
          if (booking?.UploadImageDocumentUrl) {
            newUploadedImages[locatorCode] = booking.UploadImageDocumentUrl;
          }
        });
        setUploadedImages(newUploadedImages);
        setRecordDataDB(newRecordDataByDB);
        setUniversalRecordsByDB(flightBookings);      
      } catch (err) {
        console.error("Error fetching projects:", err.message, err.response?.data)
        const errorMsg = err.response?.data?.error || "Failed to load projects"
        setError(errorMsg)
        toast.error(errorMsg)
        if (err.response?.status === 403 || err.response?.status === 404) {
          navigate("/corporate/productions")
        }
      }
    }
    fetchFlightBookingBySearchId()        
  }, [])

  const getSeatForSegment = (segmentKey, freeSeats = [], optionalServices = []) => {
    // Normalize freeSeats
    const free = Array.isArray(freeSeats) ? freeSeats : [freeSeats]

    // 1️⃣ Check in freeSeats first
    const freeSeat = free.find(seat => seat?.SegmentRef?.trim() === segmentKey?.trim())
    if (freeSeat) {
      return freeSeat.Seat || "Preferred Seats"
    }

    // 2️⃣ Check in optionalServices
    const seatService = optionalServices.find(
      service =>
        service?.Type === "PreReservedSeatAssignment" &&
        service?.["common_v52_0:ServiceData"]?.AirSegmentRef?.trim() === segmentKey?.trim()
    )

    if (seatService) {
      const serviceData = seatService["common_v52_0:ServiceData"]
      return serviceData?.Data ||
            seatService?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] ||
            "Preferred Seats"
    }

    // 3️⃣ Default fallback
    return "Preferred Seats"
  }

  const uploadPDF = async (blob, locatorCode, type) => {
    const formData = new FormData();
    formData.append("pdf", blob, `${locatorCode}_${type}.pdf`);

    const res = await fetch("http://192.168.1.31:3000/api/upload-pdf", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();

    if (!data.success) throw new Error("Upload failed");
    return data.path; // returns /uploads/filename.pdf
  };

  const generatePDFfromHTML = async (html) => {
    const element = document.createElement("div");
    element.style.position = "absolute";
    element.style.left = "-9999px";
    element.innerHTML = html;

    document.body.appendChild(element);

    const opt = {
      margin: 2,
      filename: "ticket.pdf",
      image: { type: "jpeg", quality: 1 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        onclone: (clonedDoc) => {
          // ✅ sanitize colors to avoid oklch()
          clonedDoc.querySelectorAll("*").forEach((el) => {
            const style = window.getComputedStyle(el);
            if (style.backgroundColor.includes("oklch")) {
              el.style.backgroundColor = "#ffffff";
            }
            if (style.color.includes("oklch")) {
              el.style.color = "#000000";
            }
          });
        },
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    // Generate PDF and return as Blob (no save)
    const pdfBlob = await html2pdf().set(opt).from(element).outputPdf("blob");

    document.body.removeChild(element);

    return pdfBlob;
  };

  const generateFlightInvoiceHTML = (isFull, recordData, locatorCode, travelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
    let totalBase = 0
    let totalTaxes = 0
    let totalAmount = 0
    airReservations.forEach(reservation => {
      const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]]
      pricingInfos.forEach(pricing => {
        totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0)
        totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0)
        totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0)
      })
    })

    const gst = bookingContext.productionInfo?.GST

    const pricingSection = isFull ? `
      <section class="section pricing">
        <h2>Pricing Details</h2>
        <table>
          <thead>
            <tr><th>Description</th><th>Amount</th></tr>
          </thead>
          <tbody>
            <tr><td>Base Price</td><td>INR${totalBase.toFixed(2)}</td></tr>
            <tr><td>Taxes & Fees</td><td>INR${totalTaxes.toFixed(2)}</td></tr>
            <tr><td>Total Amount</td><td>INR${totalAmount.toFixed(2)}</td></tr>
          </tbody>
        </table>
      </section>
    ` : ''

    const optionalSection = isFull && optionalServices.length > 0 ? `
      <section class="section optional">
        <h2>Additional Services</h2>
        <table>
          <thead>
            <tr><th>Service</th><th>Price</th></tr>
          </thead>
          <tbody>
            ${optionalServices.map(service => `
              <tr>
                <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>
                <td>${service?.TotalPrice || "N/A"}</td>
              </tr>
            `).join('')}
            <tr><td>Total Services</td><td>${optionalServiceTotal?.TotalPrice || "N/A"}</td></tr>
          </tbody>
        </table>
      </section>
    ` : ''

    const gstSection = gst ? `
      <section class="section gst">
        <h2>GST Information</h2>
        <p><strong>GST Number:</strong> ${gst.gstNumber}</p>
        <p><strong>Company Name:</strong> ${gst.gstCompanyName}</p>
        <p><strong>Address:</strong> ${gst.gstAddress}, ${gst.gstArea}, ${gst.gstCity} - ${gst.gstPostalCode}</p>
        <p><strong>Email:</strong> ${gst.gstEmail}</p>
        <p><strong>Phone:</strong> ${gst.gstPhoneNumber}</p>
      </section>
    ` : ''

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Flight Confirmation</title>
        <style>
          body { font-family: 'Arial', sans-serif; margin: 20px; color: #333; }
          .header { background: linear-gradient(to right, #2563eb, #4f46e5); color: white; padding: 40px; text-align: center; border-radius: 10px; }
          .header img { height: 60px; }
          .header h1 { margin: 10px 0; font-size: 32px; }
          .section { margin: 20px 0; padding: 20px; background: #f8fafc; border-radius: 10px; border: 1px solid #e2e8f0; }
          .section h2 { font-size: 24px; color: #2563eb; margin-bottom: 15px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 12px; border: 1px solid #e2e8f0; text-align: left; }
          th { background: #2563eb; color: white; }
          .pnr-info { float: right; background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; }
        </style>
      </head>
      <body>
        <header class="header">
          <img src="${urbaneLogo}" alt="Urbane Logo">
          <h1>Flight Confirmation</h1>
          <div class="pnr-info">
            <p>GDS PNR: ${gdspnr || "N/A"}</p>
            <p>Airline PNR: ${airlinepnr || "N/A"}</p>
          </div>
        </header>

        <section class="section corporate">
          <h2>Corporate & Project Information</h2>
          <p>Corporate Staff: ${bookingContext?.staffInfo?.name || "N/A"}</p>
          <p>Email: ${bookingContext?.staffInfo?.email || "N/A"}</p>
          <p>Production: ${bookingContext?.productionInfo?.productionName || "N/A"}</p>
          <p>Project: ${bookingContext?.project?.name || "N/A"}</p>
          ${gstSection}
        </section>

        <section class="section passengers">
          <h2>Passenger Information</h2>
          <table>
            <thead>
              <tr><th>Full Name</th><th>Contact Number</th><th>Email Address</th><th>Passenger Type</th></tr>
            </thead>
            <tbody>
              ${travelers.map(traveler => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}</td>
                  <td>${traveler?.TravelerType || "N/A"}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>

        <section class="section itinerary">
          <h2>Flight Itinerary</h2>
          <table>
            <thead>
              <tr><th>Flight</th><th>Seat</th></tr>
            </thead>
            <tbody>
              ${segments.map(segment => `
                <tr>
                  <td>${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})</td>
                  <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>

        <section class="section schedule">
          <h2>Flight Schedule</h2>
          <table>
            <thead>
              <tr><th>Flight</th><th>Departure</th><th>Arrival</th><th>Duration</th><th>Class</th></tr>
            </thead>
            <tbody>
              ${segments.map(segment => `
                <tr>
                  <td>${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}</td>
                  <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}</td>
                  <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}</td>
                  <td>${segment?.TravelTime || "N/A"} min</td>
                  <td>${segment?.CabinClass || "N/A"}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>

        ${pricingSection}
        ${optionalSection}

      </body>
      </html>
    `
  }

  const handleSendToWhatsAppGroup = async (locatorCode) => {
    const data = recordData[locatorCode];
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data;
    const segments = airReservations.flatMap(res =>
      Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]]
    );
    // ✅ Group link from context
    const whatsappGroupLink = bookingContext?.productionInfo?.Projects?.[0]?.whatsappGroupLink;
    try {
      const html = generateFlightInvoiceHTML(
        false,
        recordData,
        locatorCode,
        bookingTravelers,
        segments,
        gdspnr,
        airlinepnr,
        airReservations,
        optionalServices,
        optionalServiceTotal
      );

      const blob = await generatePDFfromHTML(html);
      const path = await uploadPDF(blob, locatorCode, "client_ticket");
      const pdfUrl = `http://192.168.1.31:3000${path}`;
      console.log("pdfUrl ", pdfUrl);
      const text = `Ticket copy: ${pdfUrl}`;
      if (whatsappGroupLink) {
        // ✅ Open group invite link and append text
        window.open(`${whatsappGroupLink}?text=${encodeURIComponent(text)}`, "_blank");
      } else {
        // fallback to normal send link
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
      }
    } catch (err) {
      console.error("Error sending to WhatsApp:", err);
      setError("Failed to prepare ticket for WhatsApp");
      setTimeout(() => setError(""), 3000);
    }
  };

  const handlePrintTicket = () => {
    window.print()
  }

  const handleAirCancelTicketingReq = async (locatorCode) => {
    if (recordData[locatorCode]?.isCancelled) return
    setRecordData(prev => ({
      ...prev,
      [locatorCode]: { ...prev[locatorCode], isCancelling: true }
    }))

    try {
      const requestData = {
        universalLocatorCode: locatorCode,
        traceId: traceId
      }
      console.log("Request data ",requestData)
      const response = await AirCancelTicketingReq(requestData)
      setRecordData(prev => ({
        ...prev,
        [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
      }))
      setSuccessMessage(`PNR ${locatorCode} cancelled successfully!`)
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (error) {
      console.error("Error cancelling PNR:", error)
      const isAlreadyCancelled =
        error?.response?.status === 400 &&
        error?.response?.data?.error?.includes(`Universal Record ${locatorCode} has already been cancelled`)
      if (isAlreadyCancelled) {
        setRecordData(prev => ({
          ...prev,
          [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
        }))
        setSuccessMessage(`PNR ${locatorCode} was already cancelled.`)
      } else {
        setSuccessMessage(`Failed to cancel PNR ${locatorCode}. Please try again.`)
      }
      setTimeout(() => setSuccessMessage(""), 3000)
    }
  }

  const getAirlineLogo = (carrier) => {
    return `https://pics.avs.io/al_square/120/120/${carrier}.png`
  }

  const handleAirTicketing = async (locatorCode) => {
    setIsGenerating(prev => ({ ...prev, [locatorCode]: true }))

    try {
      const requestData = {
        locatorCode: locatorCode,
        traceId: traceId
      }

      console.log("Air ticketing request:", requestData)

      const response = await AirTicketingReq(requestData)
      console.log("Air ticketing response:", response)

      const airEtrs = response?.data?.AirTicketingRsp?.["air:ETR"]
      const etrs = Array.isArray(airEtrs) ? airEtrs : airEtrs ? [airEtrs] : []

      if (etrs.length === 0) {
        console.warn("No ETRs found in response for locator:", locatorCode)
        setSuccessMessage(`No tickets found for PNR ${locatorCode}.`)
        setTimeout(() => setSuccessMessage(""), 3000)
        return
      }

      const allTickets = []

      for (const etr of etrs) {
        const tickets = Array.isArray(etr?.["air:Ticket"])
          ? etr["air:Ticket"]
          : etr?.["air:Ticket"]
            ? [etr["air:Ticket"]]
            : []

        if (tickets.length === 0) {
          console.warn("No tickets found in ETR:", etr)
          continue
        }

        for (const ticket of tickets) {
          if (ticket?.TicketNumber) {
            allTickets.push(ticket.TicketNumber)
          } else {
            console.warn("Invalid ticket structure or missing TicketNumber:", ticket)
          }
        }
      }

      if (allTickets.length > 0) {
        setTickets(prev => ({ ...prev, [locatorCode]: allTickets }))
        setSuccessMessage(`Air ticketing completed for PNR ${locatorCode}! Ticket numbers: ${allTickets.join(", ")}`)
      } else {
        setSuccessMessage(`No valid tickets found for PNR ${locatorCode}.`)
      }
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (error) {
      console.error("Error in air ticketing:", error)
      setSuccessMessage(`Air ticketing failed for PNR ${locatorCode}: ${error.message || "Unknown error"}`)
      setTimeout(() => setSuccessMessage(""), 3000)
    } finally {
      setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
    }
  }

  const handleMarkupChange = (locatorCode, category, value) => {
    const cleanValue = value.replace(/[^0-9.]/g, '')
    const parts = cleanValue.split('.')
    const formattedValue = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : cleanValue
    const numValue = Number.parseFloat(formattedValue) || 0
  
    setMarkupData(prev => ({
      ...prev,
      [locatorCode]: {
        ...prev[locatorCode],
        [category]: numValue
      }
    }))
  }

  const handleSaveMarkup = async (locatorCode) => {
    setIsLoading(true)
    if (!markupData || !markupData[locatorCode]) {
      // setError("No markup data found for this booking. Please enter markup values first.")
      setSuccessMessage("Markup already saved, if you want to edit please change the Value!")
      setTimeout(() => setError(""), 5000)
      setIsLoading(false)
      return
    }
    if (isMarkupSaved?.[locatorCode]) {
      setSuccessMessage("Markup already saved, if you want to edit please change the Value!")
      setIsLoading(false)
      return
    }
    try {
      const data = recordData[locatorCode]
      const bookingTravelers = data.bookingTravelers
      const optionalServices = data.optionalServices
      const airReservations = data.airReservations
      let allAssigned = true

      bookingTravelers.forEach(traveler => {
        const pricingInfo = airReservations.reduce((found, res) => {
          const pricingInfos = Array.isArray(res["air:AirPricingInfo"]) ? res["air:AirPricingInfo"] : [res["air:AirPricingInfo"]];
          return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === traveler.TravelerType)
        }, null)

        // console.log(pricingInfo);
        // console.log(pricingInfo?.Key)
        const category = `flight_${pricingInfo?.Key}`
        console.log(category)
        const base = parseFloat(pricingInfo?.TotalPrice.replace("INR", "") || 0)
        const sell = markupData[locatorCode]?.[category] ?? base
        if (sell < base) {
          allAssigned = false
          setError(`Sell price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""} must be at least ₹${base.toLocaleString()}`)
        }
      })

      optionalServices.forEach(service => {
        const category = `optional_${service.Key}`
        const base = parseFloat(service.TotalPrice.replace("INR", "") || 0)
        const sell = markupData[locatorCode]?.[category] ?? base
        if (sell < base) {
          allAssigned = false
          setError(`Sell price for ${service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"} must be at least ₹${base.toLocaleString()}`)
        }
      })

      if (!allAssigned) {
        setTimeout(() => setError(""), 5000)
        return
      }

      console.log("locatorCode ", locatorCode)
      console.log(markupData[locatorCode])
      console.log("Saving markup data:", markupData[locatorCode])

      const flightKeys = [];
      const optionalKeys = [];

      for (const key of Object.keys(markupData[locatorCode])) {
        if (key.startsWith("flight_")) {
          flightKeys.push(key);
        } else if (key.startsWith("optional_")) {
          optionalKeys.push(key);
        }
      }

      console.log("Flight keys (raw):", flightKeys);
      console.log("Optional service keys (raw):", optionalKeys);

      const flightData = flightKeys.map(flightKey => ({
        id: flightKey.split("flight_")[1],
        value: markupData[locatorCode][flightKey],
      }));

      // const optionalData = optionalKeys.map(optionalKey => ({
      //   id: optionalKey.split("optional_")[1],
      //   value: markupData[locatorCode][optionalKey],
      // }));

      const optionalData = (optionalKeys && optionalKeys.length > 0)
      ? optionalKeys.map(optionalKey => ({
          id: optionalKey.split("optional_")[1],
          value: markupData[locatorCode][optionalKey],
        }))
      : null;
      console.log("Flight Data:", flightData);
      console.log("Optional Service Data:", optionalData);
      const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
      console.log("Booking respCreateReservation:", respCreateReservation)

      const requestData = {
        flights: flightData,
        optionals: optionalData,
        bookingContext,
        respCreateReservation
      };
      console.log("Request Data of the Save MarkUp request", requestData);
      const responseSellPrice = await saveCorporateSellPrice(requestData);
      console.log("Saved responseSellPrice Response ", responseSellPrice);

      setSuccessMessage("Markup saved successfully!")
      setIsMarkupSaved(prev => ({ ...prev, [locatorCode]: true }))
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setError("Failed to save markup")
      setTimeout(() => setError(""), 5000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageChange = (locatorCode, e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFiles(prev => ({ ...prev, [locatorCode]: file }))
    }
  }

  const generateFlightInvoicePDF = (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    airReservations,
    optionalServices,
    optionalServiceTotal,
    airReservationsByDB,
    optionalServicesByDB
  ) => {
    const totalSellPrice = optionalServicesByDB.reduce((sum, service) => {
      const price = parseFloat(service?.SellPrice || 0);
      return sum + price;
    }, 0);
   
    const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Pricing Details Table -->           

             <h2 class="section-title">Pricing Details</h2>
               <div class="total-section">
              ${(() => {
                let grandTotal = 0

                const travelerRows = bookingTravelers.map((traveler, index) => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  console.log(traveler)
                  // for (const reservation of airReservations) {
                  //   const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                  //     ? reservation["air:AirPricingInfo"]
                  //     : reservation?.["air:AirPricingInfo"]
                  //       ? [reservation["air:AirPricingInfo"]]
                  //       : []
                  //       console.log(pricingInfos);
                  //  pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"][0].Code === travelerType) //&& p?.["air:PassengerType"].BookingTravelerRef === traveler?.Key
                  //   if (pricingInfo) break
                  // }
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                      ? [reservation["air:AirPricingInfo"]]
                      : [];

                    pricingInfo = pricingInfos.find((p) => {
                      const passengerTypes = Array.isArray(p?.["air:PassengerType"])
                        ? p["air:PassengerType"]
                        : p?.["air:PassengerType"]
                        ? [p["air:PassengerType"]]
                        : [];

                      return passengerTypes.some(
                        (pt) =>
                          pt?.Code === travelerType &&
                          pt?.BookingTravelerRef === traveler?.Key
                      );
                    });

                    if (pricingInfo) break;
                  }


                  const pricingInfoByDB = airReservationsByDB.reduce((found, reservation) => {
                  const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : reservation?.["air:AirPricingInfo"] ? [reservation["air:AirPricingInfo"]] : []
                  return found || pricingInfos.find(p => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType )) //&& pt.BookingTravelerRef === traveler?.Key
                  }, null)
                  const sellPrice = pricingInfoByDB?.SellPrice || 0

                  console.log("pricingInfo ", pricingInfo)
                  console.log("pricingInfo SellPrice ", sellPrice)
                  const total = pricingInfo?.TotalPrice || "INR0.00"
                  const base = pricingInfo?.BasePrice || "INR0.00"
                  const taxes = pricingInfo?.Taxes || "INR0.00"
                  const SellPrice = `INR${sellPrice}` || "INR0.00"
                  // convert "INR80907" → 80907
                  const numeric = parseFloat(total.replace(/[^\d.]/g, "")) || 0
                  grandTotal += numeric

                  return `
                    <tr>
                      <td>${index + 1}</td>
                      <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                      <td>${travelerType}</td>
                      <td>${base}</td>
                      <td>${taxes}</td>
                      <td>${total}</td>
                      <td>${SellPrice}</td>
                    </tr>
                  `
                }).join("")

                return `
                  <table class="pricing-table" border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; text-align:center;">
                    <thead style="background:#f2f2f2;">
                      <tr>
                        <th>#</th>
                        <th>Traveler</th>
                        <th>Type</th>
                        <th>Base Fare</th>
                        <th>Taxes</th>
                        <th>Total</th>
                        <th>Sale Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${travelerRows}
                    </tbody>                  
                  </table>
                `
              })()}
            </div>


           <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Price</th>
                    <th>Sell Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map((service) => {
                      const matchedOptionalService = optionalServicesByDB.find(
                        (opDb) => opDb.Key === service?.Key
                      );
                      const sellPrice = matchedOptionalService?.SellPrice || 0;

                      return `
                        <tr>
                          <td>${
                            service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"
                          }</td>
                          <td>${service?.TotalPrice || "N/A"}</td>
                          <td>${sellPrice ? "INR" + sellPrice : ""}</td>
                        </tr>
                      `;
                    })
                    .join("")}
                  <tr>
                    <td>Total Services</td>
                    <td>${optionalServiceTotal?.TotalPrice || ""}</td>
                    <td>INR${totalSellPrice.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
              `
              : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`

    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_${bookingTravelers[0]}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()
  }

  const generateFlightInvoicePDFNoPrice = (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    optionalServices,
  ) => {

    // const htmlContent = `<!DOCTYPE html>
    //   <html lang="en">
    //   <head>
    //     <meta charset="UTF-8">
    //     <meta name="viewport" content="width=device-width, initial-scale=1.0">
    //     <title>Flight Confirmation (No Price)</title>
    //     <style>
    //       * {
    //         box-sizing: border-box;
    //       }
          
    //       body {
    //         margin: 0;
    //         padding: 0;
    //         font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    //         color: #1e293b;
    //         background-color: #ffffff;
    //         line-height: 1.5;
    //       }
          
    //       .container {
    //         width: 210mm;
    //         min-height: 297mm;
    //         margin: 0;
    //         padding: 8mm;
    //         background-color: #ffffff;
    //       }
          
    //       .header {
    //         background: #1e40af;
    //         color: #ffffff;
    //         padding: 16px 20px;
    //         margin: -8mm -8mm 16px -8mm;
    //         display: flex;
    //         justify-content: space-between;
    //         align-items: center;
    //         border-radius: 0 0 8px 8px;
    //       }
          
    //       .header h1 {
    //         font-size: 24px;
    //         font-weight: 600;
    //         margin: 0;
    //         letter-spacing: -0.025em;
    //       }
          
    //       .header p {
    //         font-size: 14px;
    //         opacity: 0.9;
    //         margin: 4px 0 0 0;
    //         font-weight: 400;
    //       }
          
    //       .header img {
    //         width: 80px;
    //         height: auto;
    //         background: #ffffff;
    //         padding: 6px;
    //         border-radius: 4px;
    //       }
          
    //       .meta-info {
    //         background: #f8fafc;
    //         padding: 16px;
    //         border-radius: 6px;
    //         border-left: 3px solid #3b82f6;
    //         margin-bottom: 20px;
    //       }
          
    //       .meta-info .grid {
    //         display: grid;
    //         grid-template-columns: 1fr 1fr;
    //         gap: 12px;
    //       }
          
    //       .meta-info .grid div {
    //         display: flex;
    //         justify-content: space-between;
    //         align-items: center;
    //         padding: 6px 0;
    //         font-size: 13px;
    //       }
          
    //       .meta-info .grid div span:first-child {
    //         font-weight: 500;
    //         color: #1e40af;
    //       }
          
    //       .meta-info .grid div span:last-child {
    //         font-weight: 600;
    //         color: #0f172a;
    //       }
          
    //       .content {
    //         padding: 0;
    //       }
          
    //       .billing-info {
    //         display: grid;
    //         grid-template-columns: 1fr 1fr;
    //         gap: 16px;
    //         margin-bottom: 24px;
    //       }
          
    //       .billing-card {
    //         background: #ffffff;
    //         border: 1px solid #e2e8f0;
    //         border-radius: 8px;
    //         padding: 16px;
    //         position: relative;
    //         box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    //       }
          
    //       .billing-card::before {
    //         content: '';
    //         position: absolute;
    //         top: 0;
    //         left: 0;
    //         width: 3px;
    //         height: 100%;
    //         background: #3b82f6;
    //         border-radius: 3px 0 0 3px;
    //       }
          
    //       .billing-card h3 {
    //         font-size: 12px;
    //         font-weight: 600;
    //         color: #1e40af;
    //         margin: 0 0 12px 0;
    //         text-transform: uppercase;
    //         letter-spacing: 0.05em;
    //       }
          
    //       .billing-card p {
    //         margin: 3px 0;
    //         font-size: 13px;
    //         color: #475569;
    //       }
          
    //       .billing-card p strong {
    //         color: #0f172a;
    //         font-weight: 600;
    //       }
          
    //       .section-title {
    //         font-size: 14px;
    //         font-weight: 600;
    //         color: #1e40af;
    //         margin: 24px 0 12px 0;
    //         padding-bottom: 6px;
    //         border-bottom: 2px solid #3b82f6;
    //         text-transform: uppercase;
    //         letter-spacing: 0.025em;
    //       }
          
    //       table {
    //         width: 100%;
    //         border-collapse: collapse;
    //         margin-bottom: 20px;
    //         border-radius: 8px;
    //         overflow: hidden;
    //         box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    //         border: 1px solid #e2e8f0;
    //       }
          
    //       table thead tr {
    //         background: #1e40af;
    //         color: #ffffff;
    //       }
          
    //       table th {
    //         padding: 12px 16px;
    //         text-align: left;
    //         font-weight: 500;
    //         font-size: 12px;
    //         text-transform: uppercase;
    //         letter-spacing: 0.025em;
    //         border: none;
    //       }
          
    //       table tbody tr {
    //         background-color: #ffffff;
    //         border-bottom: 1px solid #f1f5f9;
    //       }
          
    //       table tbody tr:nth-child(even) {
    //         background-color: #f8fafc;
    //       }
          
    //       table tbody tr:hover {
    //         background-color: #f1f5f9;
    //       }
          
    //       table td {
    //         padding: 12px 16px;
    //         text-align: left;
    //         font-size: 13px;
    //         color: #475569;
    //         border: none;
    //       }
          
    //       .footer {
    //         background: #0f172a;
    //         color: #e2e8f0;
    //         padding: 16px;
    //         font-size: 11px;
    //         line-height: 1.6;
    //         margin: 20px -8mm -8mm -8mm;
    //         border-radius: 8px 8px 0 0;
    //       }
          
    //       .footer .grid {
    //         display: grid;
    //         grid-template-columns: 1fr 1fr;
    //         gap: 16px;
    //       }
          
    //       .footer p {
    //         margin: 4px 0;
    //       }
          
    //       .footer p strong {
    //         color: #60a5fa;
    //         font-weight: 500;
    //       }
          
    //       /* Modern spacing improvements */
    //       .container > * + * {
    //         margin-top: 16px;
    //       }
          
    //       /* Responsive text sizing */
    //       @media print {
    //         .container {
    //           padding: 4mm;
    //         }
            
    //         .header {
    //           margin: -4mm -4mm 12px -4mm;
    //         }
            
    //         .footer {
    //           margin: 16px -4mm -4mm -4mm;
    //         }
    //       }
    //     </style>
    //   </head>
    //   <body>
    //     <div class="container">
    //       <!-- Header Section -->
    //       <div class="header">
    //         <div>
    //           <h1>Flight Confirmation</h1>
    //           <p>Urbane Travel LLP</p>
    //         </div>
    //         <img src="${urbaneLogo}" alt="Urbane Logo" />
    //       </div>

    //       <!-- Invoice Meta Information -->
    //       <div class="meta-info">
    //         <div class="grid">
    //           <div>
    //             <span>GDS PNR:</span>
    //             <span>${gdspnr || "N/A"}</span>
    //           </div>
    //           <div>
    //             <span>Airline PNR:</span>
    //             <span>${airlinepnr || "N/A"}</span>
    //           </div>
    //         </div>
    //       </div>

    //       <!-- Billing Information -->
    //       <div class="content">
    //         <div class="billing-info">
    //           <div class="billing-card">
    //             <h3>Billed By</h3>
    //             <div>
    //               <p><strong>URBANE TRAVEL LLP</strong></p>
    //               <p>Basement, N-2, DLF Phase-II</p>
    //               <p>Gurugram, Haryana, 122002</p>
    //               <p><strong>Email:</strong> accounts@urbanetravels.com</p>
    //               <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
    //             </div>
    //           </div>
    //           <div class="billing-card">
    //             <h3>Billed To</h3>
    //             <div>
    //               <p><strong>${traveler?.["common_v52_0:BookingTravelerName"]?.First || "N/A"} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || "N/A"}</strong></p>
    //               <p><strong>Email:</strong> ${traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}</p>
    //               <p><strong>Phone:</strong> ${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}</p>
    //             </div>
    //           </div>
    //         </div>

    //         <!-- Passenger Details Table -->
    //         <h2 class="section-title">Passenger Details</h2>
    //         <table>
    //           <thead>
    //             <tr>
    //               <th>Name</th>
    //               <th>Email</th>
    //               <th>Phone</th>
    //               <th>Passenger Type</th>
    //             </tr>
    //           </thead>
    //           <tbody>
    //             <tr>
    //               <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
    //               <td>${traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}</td>
    //               <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}</td>
    //               <td>${traveler?.TravelerType || "N/A"}</td>
    //             </tr>
    //           </tbody>
    //         </table>

    //         <!-- Flight Itinerary Table -->
    //         <h2 class="section-title">Flight Itinerary</h2>
    //         <table>
    //           <thead>
    //             <tr>
    //               <th>Flight</th>
    //             </tr>
    //           </thead>
    //           <tbody>
    //             ${segments
    //               .map(
    //                 (segment) => `
    //               <tr>
    //                 <td>${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})</td>
    //               </tr>
    //             `,
    //               )
    //               .join("")}
    //           </tbody>
    //         </table>

    //         <!-- Flight Schedule Table -->
    //         <h2 class="section-title">Flight Schedule</h2>
    //         <table>
    //           <thead>
    //             <tr>
    //               <th>Flight</th>
    //               <th>Departure</th>
    //               <th>Arrival</th>
    //               <th>Duration</th>
    //               <th>Class</th>
    //             </tr>
    //           </thead>
    //           <tbody>
    //             ${segments
    //               .map(
    //                 (segment) => `
    //               <tr>
    //                 <td>${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}</td>
    //                 <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}</td>
    //                 <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}</td>
    //                 <td>${segment?.TravelTime || "N/A"} min</td>
    //                 <td>${segment?.CabinClass || "N/A"}</td>
    //               </tr>
    //             `,
    //               )
    //               .join("")}
    //           </tbody>
    //         </table>

    //         <!-- Footer -->
    //         <div class="footer">
    //           <div class="grid">
    //             <div>
    //               <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
    //               <p><strong>Or call us on:</strong> +91 98765 43210</p>
    //             </div>
    //             <div>
    //               <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
    //             </div>
    //           </div>
    //         </div>
    //       </div>
    //     </div>
    //   </body>
    //   </html>`

      const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>                     
                    </tr>
                  `,
                    )
                    .join("")}             
                </tbody>
              </table>
            `
                : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`
    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_no_price_${bookingTravelers[0]}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()
  }

  const handleUploadImage = async (locatorCode) => {
    const file = imageFiles[locatorCode];
    if (!file) {
      setError("No image selected");
      setTimeout(() => setError(""), 3000);
      return;
    }

    setIsUploading(prev => ({ ...prev, [locatorCode]: true }));

    try {
      const formData = new FormData();
      formData.append("image", file, `${locatorCode}_${file.name}`);
      formData.append("locatorCode", locatorCode); // ✅ send locatorCode
      formData.append("searchId", searchId)
      const res = await fetch("http://192.168.1.31:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json()
      console.log("Server response:", data);
      
      // if (data.success) {
      //   setUploadedImages(prev => ({ ...prev, [locatorCode]: data.url })); // ✅ public URL
      //   setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
      //   setTimeout(() => setSuccessMessage(""), 3000);
      // }
      if (data.success) {
        setUploadedImages(prev => ({ ...prev, [locatorCode]: data.url }));

        // ✅ Also update recordData for consistency
        setRecordData(prev => ({
          ...prev,
          [locatorCode]: {
            ...prev[locatorCode],
            UploadImageDocumentUrl: data.url,
          }
        }));

        setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error(data.message || "Upload failed");
      }
    } catch (err) {
      setError(`Failed to upload image for PNR ${locatorCode}: ${err.message}`);
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsUploading(prev => ({ ...prev, [locatorCode]: false }));
    }
  };

  const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode, sellPrice }) => {
    const [inputError, setInputError] = useState("")
    // console.log(" locatorCode ",locatorCode)      
    
    const handleInputChange = (e) => {
      const value = e.target.value
      const numValue = Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0
          
      if (numValue < baseAmount) {
        setInputError(`Sell price must be at least ₹${baseAmount.toLocaleString()}`)
      } else {
        setInputError("")
      }  
      handleMarkupChange(locatorCode, category, value)
    }

    return (
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <Icon className="w-5 h-5 text-blue-600 mr-2" />
            <span className="font-medium text-gray-800">{label}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Purchase Price</label>
            <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm font-medium text-blue-700">
              ₹{baseAmount.toLocaleString()}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Sell Price</label>
            <div className="relative">
              <input
                type="number"
                min={baseAmount}
                step="0.01"
                value={markupData[locatorCode]?.[category] ?? (sellPrice > 0 ? sellPrice : '')}
                placeholder={baseAmount.toLocaleString()}
                onChange={handleInputChange}
                disabled={isMarkupSaved[locatorCode]}
                className={`w-full px-3 py-2 border ${inputError ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isMarkupSaved[locatorCode] ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              />
              {inputError && (
                <div className="absolute -bottom-6 text-xs text-red-500">{inputError}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const handleSendEmail = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");

      if (!staff?.staffId) {
        toast.error("Staff information not found. Please log in again.");
        return;
      }
      const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
      console.log("Booking respCreateReservation:", respCreateReservation)

      const response = await axios.post(
        `${API_URL}/bookings/staff/${staff.staffId}/send-csv-email`,
        {
          searchRequestIds: [respCreateReservation?.searchId],
          email,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      console.log("response ",response)
      toast.success(`CSV sent successfully to ${email}!`);
    } catch (err) {
      console.error("Send CSV email error:", err);
      const errorMsg =
        err.response?.data?.message || "Failed to send CSV email. Please try again.";
      toast.error(errorMsg);
    }
  };

  const sendFlightInvoicePDF = async (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    airReservations,
    optionalServices,
    optionalServiceTotal,
    airReservationsByDB,
    optionalServicesByDB,
  ) => {
    const totalSellPrice = optionalServicesByDB.reduce((sum, service) => {
      const price = parseFloat(service?.SellPrice || 0);
      return sum + price;
    }, 0);
   
      const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Pricing Details Table -->           

             <h2 class="section-title">Pricing Details</h2>
               <div class="total-section">
              ${(() => {
                let grandTotal = 0

                const travelerRows = bookingTravelers.map((traveler, index) => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  console.log(traveler)
                  // for (const reservation of airReservations) {
                  //   const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                  //     ? reservation["air:AirPricingInfo"]
                  //     : reservation?.["air:AirPricingInfo"]
                  //       ? [reservation["air:AirPricingInfo"]]
                  //       : []
                  //       console.log(pricingInfos);
                  //  pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"][0].Code === travelerType) //&& p?.["air:PassengerType"].BookingTravelerRef === traveler?.Key
                  //   if (pricingInfo) break
                  // }
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                      ? [reservation["air:AirPricingInfo"]]
                      : [];

                    pricingInfo = pricingInfos.find((p) => {
                      const passengerTypes = Array.isArray(p?.["air:PassengerType"])
                        ? p["air:PassengerType"]
                        : p?.["air:PassengerType"]
                        ? [p["air:PassengerType"]]
                        : [];

                      return passengerTypes.some(
                        (pt) =>
                          pt?.Code === travelerType &&
                          pt?.BookingTravelerRef === traveler?.Key
                      );
                    });

                    if (pricingInfo) break;
                  }


                  const pricingInfoByDB = airReservationsByDB.reduce((found, reservation) => {
                  const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : reservation?.["air:AirPricingInfo"] ? [reservation["air:AirPricingInfo"]] : []
                  return found || pricingInfos.find(p => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType )) //&& pt.BookingTravelerRef === traveler?.Key
                  }, null)
                  const sellPrice = pricingInfoByDB?.SellPrice || 0

                  console.log("pricingInfo ", pricingInfo)
                  console.log("pricingInfo SellPrice ", sellPrice)
                  const total = pricingInfo?.TotalPrice || "INR0.00"
                  const base = pricingInfo?.BasePrice || "INR0.00"
                  const taxes = pricingInfo?.Taxes || "INR0.00"
                  const SellPrice = `INR${sellPrice}` || "INR0.00"
                  // convert "INR80907" → 80907
                  const numeric = parseFloat(total.replace(/[^\d.]/g, "")) || 0
                  grandTotal += numeric

                  return `
                    <tr>
                      <td>${index + 1}</td>
                      <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                      <td>${travelerType}</td>
                      <td>${base}</td>
                      <td>${taxes}</td>
                      <td>${total}</td>
                      <td>${SellPrice}</td>
                    </tr>
                  `
                }).join("")

                return `
                  <table class="pricing-table" border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; text-align:center;">
                    <thead style="background:#f2f2f2;">
                      <tr>
                        <th>#</th>
                        <th>Traveler</th>
                        <th>Type</th>
                        <th>Base Fare</th>
                        <th>Taxes</th>
                        <th>Total</th>
                        <th>Sale Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${travelerRows}
                    </tbody>                  
                  </table>
                `
              })()}
            </div>


           <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Price</th>
                    <th>Sell Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map((service) => {
                      const matchedOptionalService = optionalServicesByDB.find(
                        (opDb) => opDb.Key === service?.Key
                      );
                      const sellPrice = matchedOptionalService?.SellPrice || 0;

                      return `
                        <tr>
                          <td>${
                            service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"
                          }</td>
                          <td>${service?.TotalPrice || "N/A"}</td>
                          <td>${sellPrice ? "INR" + sellPrice : ""}</td>
                        </tr>
                      `;
                    })
                    .join("")}
                  <tr>
                    <td>Total Services</td>
                    <td>${optionalServiceTotal?.TotalPrice || ""}</td>
                    <td>INR${totalSellPrice.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
              `
              : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`

    // Create a div element
    const element = document.createElement("div");
    element.innerHTML = htmlContent;

    // Generate PDF as Blob
    const pdfBlob = await html2pdf()
      .set({
        margin: 2,
        filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
        image: { type: "jpeg", quality: 1 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(element)
      .outputPdf("blob"); // <-- return Blob instead of saving

    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
    const userType = "staff"
    const userId = staff.staffId;
    if (!staff?.staffId) {
      toast.error("Staff information not found. Please log in again.");
      return;
    }
    console.log(pdfBlob)      
    try {
        const formData = new FormData();
        // Attach the PDF blob
        formData.append("pdf", pdfBlob, `flight_invoice_${bookingTravelers[0]?.FirstName}.pdf`);
        // Attach email as a separate field
        // formData.append("email", email);
    
        console.log("FormData keys:", [...formData.keys()]); // Debug to check

        const url = `${API_URL}/bookings/staff/${staff?.staffId}/sendFlightInvoice`

        console.log(`Sending request to: ${url}`)
        const config = {
          withCredentials: true,
          headers: {
            // "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        };
        console.log("Axios request config:", config)
        const response = await axios.post(url, formData, config)
        console.log("RESPONSE:", response.data)


        console.log("Email sent response:", response.data);
    } catch (error) {
      console.error("Error sending flight invoice PDF:", error.response?.data || error.message);
    }      
  };

  const sendFlightInvoicePDFToClient = async (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    optionalServices,
  ) => {
    // Generate HTML content (your existing code)
  //  const htmlContent = `<!DOCTYPE html>
  //       <html lang="en">
  //       <head>
  //         <meta charset="UTF-8">
  //         <meta name="viewport" content="width=device-width, initial-scale=1.0">
  //         <title>Flight Confirmation</title>
  //         <style>
  //           * {
  //             box-sizing: border-box;
  //           }
            
  //           body {
  //             margin: 0;
  //             padding: 0;
  //             font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  //             color: #1e293b;
  //             background-color: #ffffff;
  //             line-height: 1.5;
  //           }
            
  //           .container {
  //             width: 210mm;
  //             min-height: 297mm;
  //             margin: 0;
  //             padding: 8mm;
  //             background-color: #ffffff;
  //           }
            
  //           .header {
  //             background: #1e40af;
  //             color: #ffffff;
  //             padding: 16px 20px;
  //             margin: -8mm -8mm 16px -8mm;
  //             display: flex;
  //             justify-content: space-between;
  //             align-items: center;
  //             border-radius: 0 0 8px 8px;
  //           }
            
  //           .header h1 {
  //             font-size: 24px;
  //             font-weight: 600;
  //             margin: 0;
  //             letter-spacing: -0.025em;
  //           }
            
  //           .header p {
  //             font-size: 14px;
  //             opacity: 0.9;
  //             margin: 4px 0 0 0;
  //             font-weight: 400;
  //           }
            
  //           .header img {
  //             width: 80px;
  //             height: auto;
  //             background: #ffffff;
  //             padding: 6px;
  //             border-radius: 4px;
  //           }
            
  //           .meta-info {
  //             background: #f8fafc;
  //             padding: 16px;
  //             border-radius: 6px;
  //             border-left: 3px solid #3b82f6;
  //             margin-bottom: 20px;
  //           }
            
  //           .meta-info .grid {
  //             display: grid;
  //             grid-template-columns: 1fr 1fr;
  //             gap: 12px;
  //           }
            
  //           .meta-info .grid div {
  //             display: flex;
  //             justify-content: space-between;
  //             align-items: center;
  //             padding: 6px 0;
  //             font-size: 13px;
  //           }
            
  //           .meta-info .grid div span:first-child {
  //             font-weight: 500;
  //             color: #1e40af;
  //           }
            
  //           .meta-info .grid div span:last-child {
  //             font-weight: 600;
  //             color: #0f172a;
  //           }
            
  //           .content {
  //             padding: 0;
  //           }
            
  //           .billing-info {
  //             display: grid;
  //             grid-template-columns: 1fr 1fr;
  //             gap: 16px;
  //             margin-bottom: 24px;
  //           }
            
  //           .billing-card {
  //             background: #ffffff;
  //             border: 1px solid #e2e8f0;
  //             border-radius: 8px;
  //             padding: 16px;
  //             position: relative;
  //             box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  //           }
            
  //           .billing-card::before {
  //             content: '';
  //             position: absolute;
  //             top: 0;
  //             left: 0;
  //             width: 3px;
  //             height: 100%;
  //             background: #3b82f6;
  //             border-radius: 3px 0 0 3px;
  //           }
            
  //           .billing-card h3 {
  //             font-size: 12px;
  //             font-weight: 600;
  //             color: #1e40af;
  //             margin: 0 0 12px 0;
  //             text-transform: uppercase;
  //             letter-spacing: 0.05em;
  //           }
            
  //           .billing-card p {
  //             margin: 3px 0;
  //             font-size: 13px;
  //             color: #475569;
  //           }
            
  //           .billing-card p strong {
  //             color: #0f172a;
  //             font-weight: 600;
  //           }
            
  //           .section-title {
  //             font-size: 14px;
  //             font-weight: 600;
  //             color: #1e40af;
  //             margin: 24px 0 12px 0;
  //             padding-bottom: 6px;
  //             border-bottom: 2px solid #3b82f6;
  //             text-transform: uppercase;
  //             letter-spacing: 0.025em;
  //           }
            
  //           table {
  //             width: 100%;
  //             border-collapse: collapse;
  //             margin-bottom: 20px;
  //             border-radius: 8px;
  //             overflow: hidden;
  //             box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  //             border: 1px solid #e2e8f0;
  //           }
            
  //           table thead tr {
  //             background: #1e40af;
  //             color: #ffffff;
  //           }
            
  //           table th {
  //             padding: 12px 16px;
  //             text-align: left;
  //             font-weight: 500;
  //             font-size: 12px;
  //             text-transform: uppercase;
  //             letter-spacing: 0.025em;
  //             border: none;
  //           }
            
  //           table tbody tr {
  //             background-color: #ffffff;
  //             border-bottom: 1px solid #f1f5f9;
  //           }
            
  //           table tbody tr:nth-child(even) {
  //             background-color: #f8fafc;
  //           }
            
  //           table tbody tr:hover {
  //             background-color: #f1f5f9;
  //           }
            
  //           table td {
  //             padding: 12px 16px;
  //             text-align: left;
  //             font-size: 13px;
  //             color: #475569;
  //             border: none;
  //           }
            
  //           .total-section {
  //             background: #1e40af;
  //             color: #ffffff;
  //             padding: 16px;
  //             border-radius: 8px;
  //             margin-top: 16px;
  //             box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
  //           }
            
  //           .total-section div {
  //             display: flex;
  //             justify-content: space-between;
  //             align-items: center;
  //             font-size: 13px;
  //             margin-bottom: 6px;
  //             font-weight: 400;
  //           }
            
  //           .total-section .grand-total {
  //             font-size: 16px;
  //             font-weight: 600;
  //             border-top: 1px solid rgba(255, 255, 255, 0.2);
  //             padding-top: 12px;
  //             margin-top: 12px;
  //             margin-bottom: 0;
  //           }
            
  //           .footer {
  //             background: #0f172a;
  //             color: #e2e8f0;
  //             padding: 16px;
  //             font-size: 11px;
  //             line-height: 1.6;
  //             margin: 20px -8mm -8mm -8mm;
  //             border-radius: 8px 8px 0 0;
  //           }
            
  //           .footer .grid {
  //             display: grid;
  //             grid-template-columns: 1fr 1fr;
  //             gap: 16px;
  //           }
            
  //           .footer p {
  //             margin: 4px 0;
  //           }
            
  //           .footer p strong {
  //             color: #60a5fa;
  //             font-weight: 500;
  //           }
            
  //           /* Modern spacing improvements */
  //           .container > * + * {
  //             margin-top: 16px;
  //           }
            
  //           /* Responsive text sizing */
  //           @media print {
  //             .container {
  //               padding: 4mm;
  //             }
              
  //             .header {
  //               margin: -4mm -4mm 12px -4mm;
  //             }
              
  //             .footer {
  //               margin: 16px -4mm -4mm -4mm;
  //             }
  //           }
  //         </style>
  //       </head>
  //       <body>
  //         <div class="container">
  //           <!-- Header Section -->
  //           <div class="header">
  //             <div>
  //               <h1>Flight Confirmation</h1>
  //               <p>Urbane Travel LLP</p>
  //             </div>
  //             <img src="${urbaneLogo}" alt="Urbane Logo" />
  //           </div>

  //           <!-- Invoice Meta Information -->
  //           <div class="meta-info">
  //             <div class="grid">
  //               <div>
  //                 <span>GDS PNR:</span>
  //                 <span>${gdspnr || ""}</span>
  //               </div>
  //               <div>
  //                 <span>Airline PNR:</span>
  //                 <span>${airlinepnr || ""}</span>
  //               </div>
  //             </div>
  //           </div>

  //           <!-- Billing Information -->
  //           <div class="content">
  //             <div class="billing-info">
  //               <div class="billing-card">
  //                 <h3>Billed By</h3>
  //                 <div>
  //                   <p><strong>URBANE TRAVEL LLP</strong></p>
  //                   <p>Basement, N-2, DLF Phase-II</p>
  //                   <p>Gurugram, Haryana, 122002</p>
  //                   <p><strong>Email:</strong> accounts@urbanetravels.com</p>
  //                   <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
  //                 </div>
  //               </div>
  //               <div class="billing-card">
  //                 <h3>Billed To</h3>
  //                 <div>
  //                   <p><strong>${bookingTravelers[0]?.FirstName || ""} ${bookingTravelers[0]?.LastName || ""}</strong></p>
  //                   <p><strong>Email:</strong> ${bookingTravelers[0]?.EmailID?.[0]?.EmailID|| ""}</p>
  //                   <p><strong>Phone:</strong> ${bookingTravelers[0]?.PhoneNumber?.[0]?.PhoneNumber || ""}</p>
  //                 </div>
  //               </div>
  //             </div>

  //             <!-- Passenger Details Table -->
  //             <h2 class="section-title">Passenger Details</h2>
  //             <table>
  //               <thead>
  //                 <tr>
  //                   <th>Name</th>
  //                   <th>Email</th>
  //                   <th>Phone</th>
  //                   <th>Passenger Type</th>
  //                 </tr>
  //               </thead>
  //               <tbody>
  //               ${bookingTravelers
  //                   .map(
  //                     (traveler) => `
  //                   <tr>
  //                   <td>${traveler?.Prefix || ""} ${traveler?.FirstName || ""} ${traveler?.LastName || ""}</td>
  //                   <td>${traveler?.EmailID?.[0]?.EmailID|| ""}</td>
  //                   <td>${traveler?.PhoneNumber?.[0]?.PhoneNumber || ""}</td>
  //                   <td>${traveler?.TravelerType || "Adult"}</td>
  //                 </tr>
  //                 `,
  //                   )
  //                   .join("")}            
  //               </tbody>
  //             </table>

  //             <!-- Flight Itinerary Table -->
  //             <h2 class="section-title">Flight Itinerary</h2>
  //             <table>
  //               <thead>
  //                 <tr>
  //                   <th>Flight</th>
  //                   <th>Seat</th>
  //                 </tr>
  //               </thead>
  //               <tbody>
  //                 ${segments
  //                   .map(
  //                     (segment) => `
  //                   <tr>
  //                     <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
  //                     <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
  //                   </tr>
  //                 `,
  //                   )
  //                   .join("")}
  //               </tbody>
  //             </table>

  //             <!-- Flight Schedule Table -->
  //             <h2 class="section-title">Flight Schedule</h2>
  //             <table>
  //               <thead>
  //                 <tr>
  //                   <th>Flight</th>
  //                   <th>Departure</th>
  //                   <th>Arrival</th>
  //                   <th>Duration</th>
  //                   <th>Class</th>
  //                 </tr>
  //               </thead>
  //               <tbody>
  //                 ${segments
  //                   .map(
  //                     (segment) => `
  //                   <tr>
  //                     <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
  //                     <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
  //                     <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
  //                     <td>${segment?.TravelTime || ""} min</td>
  //                     <td>${segment?.CabinClass || ""}</td>
  //                   </tr>
  //                 `,
  //                   )
  //                   .join("")}
  //               </tbody>
  //             </table>             

  //             <!-- Additional Services Table -->
  //             ${
  //               optionalServices.length > 0
  //                 ? `
  //               <h2 class="section-title">Additional Services</h2>
  //               <table>
  //                 <thead>
  //                   <tr>
  //                     <th>Service</th>
  //                   </tr>
  //                 </thead>
  //                 <tbody>
  //                   ${optionalServices
  //                     .map(
  //                       (service) => `
  //                     <tr>
  //                       <td>${service?.ServiceInfo?.["common_v52_0:Description"] || ""}</td>                       
  //                     </tr>
  //                   `,
  //                     )
  //                     .join("")}                   
  //                 </tbody>
  //               </table>
  //             `
  //                 : ""
  //             }            

  //             <!-- Footer -->
  //             <div class="footer">
  //               <div class="grid">
  //                 <div>
  //                   <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
  //                   <p><strong>Or call us on:</strong> +91 98765 43210</p>
  //                 </div>
  //                 <div>
  //                   <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </body>
  //       </html>`;
 
      const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>                     
                    </tr>
                  `,
                    )
                    .join("")}             
                </tbody>
              </table>
            `
                : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`;

    // Create a div element
    const element = document.createElement("div");
    element.innerHTML = htmlContent;

    // Generate PDF as Blob
    const pdfBlob = await html2pdf()
      .set({
        margin: 2,
        filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
        image: { type: "jpeg", quality: 1 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(element)
      .outputPdf("blob"); // <-- return Blob instead of saving

    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
    const userType = "staff"
    const userId = staff.staffId;
    if (!staff?.staffId) {
      toast.error("Staff information not found. Please log in again.");
      return;
    }
    console.log(pdfBlob)      
    try {
        const formData = new FormData();
        // Attach the PDF blob
        formData.append("pdf", pdfBlob, `flight_invoice_${bookingTravelers[0]?.FirstName}.pdf`);
        // Attach email as a separate field
        formData.append("email", email);
        console.log("FormData keys:", [...formData.keys()]); // Debug to check
        const url = `${API_URL}/bookings/staff/${staff?.staffId}/${email}/sendFlightInvoiceToClient`
        console.log(`Sending request to: ${url}`)
        const config = {
          withCredentials: true,
          headers: {
            // "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        };
        console.log("Axios request config:", config)
        const response = await axios.post(url, formData, config)
        console.log("RESPONSE:", response.data)
        setEmailModalOpen(false)
        console.log("Email sent response:", response.data);
    } catch (error) {
      console.error("Error sending flight invoice PDF:", error.response?.data || error.message);
    }      
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
      {successMessage && (
        <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {successMessage}
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Your flight reservation has been successfully processed.
              {universalRecords.reduce((acc, record) => acc + (recordData[record?.LocatorCode]?.bookingTravelers?.length || 0), 0)} traveler(s) confirmed.
            </p>
          </div>     

          {universalRecordsByDB && universalRecords.map((record, recordIndex) => {
            const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
            const airReservationLocatorCode = record?.["air:AirReservation"]?.LocatorCode
            const locatorCode = record?.LocatorCode
            const supplierlocatorCode = record?.["air:AirReservation"]?.["common_v52_0:SupplierLocator"].SupplierLocatorCode || "N/A"
            const data = recordData[locatorCode] || {}
            const {
              airReservations = [],
              bookingTravelers = [],
              airlinepnr = "N/A",
              formOfPayment = null,
              optionalServices = [],
              optionalServiceTotal = null,
              isCancelled = false,
              isCancelling = false,
            } = data
            const dataByDB = recordDataByDB[gdspnr] || {}
            const {
              airReservationsByDB = [],
              bookingTravelersByDB  = [],
              airlinepnrByDB  = "N/A",
              formOfPaymentByDB  = null,
              optionalServicesByDB  = [],
              optionalServiceTotalByDB  = null,
              isCancelledByDB  = false,
              isCancellingByDB  = false,
              UploadImageDocumentUrlByDB,
            } = dataByDB 
            console.log("recordDataByDB[gdspnr]?.UploadImageDocumentUrl ",UploadImageDocumentUrlByDB)
            const segments = airReservations.reduce((acc, reservation) => {
                const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
                  ? reservation["air:AirSegment"]
                  : reservation?.["air:AirSegment"]
                    ? [reservation["air:AirSegment"]]
                    : []
                return [...acc, ...reservationSegments]
              }, [])
              
              const bookingTravelerscard = bookingTravelers.map((traveler, travelerIndex) => {
                const segments = airReservations.reduce((acc, reservation) => {
                  const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
                    ? reservation["air:AirSegment"]
                    : reservation?.["air:AirSegment"]
                      ? [reservation["air:AirSegment"]]
                      : []
                  return [...acc, ...reservationSegments]
                }, [])
                const freeSeats = traveler?.['common_v52_0:AirSeatAssignment'];

                  const travelerServices = optionalServices.filter(service => service?.['common_v52_0:ServiceData']?.BookingTravelerRef === traveler?.Key)                
                  const travelerServicesTotalValue = travelerServices.reduce((sum, s) => {
                    const price = typeof s?.TotalPrice === "string" ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0 : 0;
                    return sum + price;
                  }, 0);

                      const pricingInfo = airReservations.reduce((found, reservation) => {
                          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                            ? reservation["air:AirPricingInfo"]
                            : reservation?.["air:AirPricingInfo"]
                            ? [reservation["air:AirPricingInfo"]]
                            : [];

                          return (
                            found ||
                            pricingInfos.find((p) => {
                              const passengerTypes = Array.isArray(p?.["air:PassengerType"])
                                ? p["air:PassengerType"]
                                : p?.["air:PassengerType"]
                                ? [p["air:PassengerType"]]
                                : [];

                              return passengerTypes.some(
                                (pt) =>
                                  pt?.Code === traveler?.TravelerType &&
                                  pt?.BookingTravelerRef === traveler?.Key
                              );
                            })
                          );
                        }, null);
                      
                        console.log(pricingInfo)

                return (
                  <div
                    key={`${recordIndex}-${travelerIndex}`}
                    className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
                  >
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex items-center gap-4">
                          <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
                          <div>
                            <h2 className="text-2xl font-bold">Flight Confirmation</h2>
                            <p className="text-blue-100">Booking Reference</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
                            <p className="text-xl font-bold">{gdspnr}</p>
                            <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
                            <p className="text-lg font-semibold">{airlinepnr}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* {tickets[airReservationLocatorCode]?.length > 0 && (
                      <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
                        <div className="flex flex-col justify-between items-end">
                          <div className="flex items-center">
                            <div>
                              <h2 className="text-2xl font-bold">Ticket Number</h2>
                              {tickets[airReservationLocatorCode].map((ticket, index) => (
                                <p key={index} className="text-blue-100">
                                  {ticket}
                                </p>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )} */}

                  {bookingContext?.productionInfo &&
                    (<div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Building className="w-5 h-5 text-blue-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <User className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">Corporate Staff</p>
                            <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.name || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">Corporate Email</p>
                            <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.email || "N/A"}</p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <Building className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">Production</p>
                            <p className="font-semibold text-slate-800">{bookingContext?.productionInfo?.productionName || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Briefcase className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">Project</p>
                            <p className="font-semibold text-slate-800">{bookingContext?.project?.name || "N/A"}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {bookingContext.productionInfo?.GST && (
                      <div className="mt-6 space-y-4 border-t pt-4">
                        <div className="flex items-center gap-3">
                          <Shield className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">GST Number</p>
                            <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstNumber || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Building className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">GST Company Name</p>
                            <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstCompanyName || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <MapPin className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">GST Address</p>
                            <p className="font-semibold text-slate-800">
                              {bookingContext.productionInfo.GST.gstAddress}, {bookingContext.productionInfo.GST.gstArea}, {bookingContext.productionInfo.GST.gstCity} - {bookingContext.productionInfo.GST.gstPostalCode}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">GST Email</p>
                            <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstEmail || "N/A"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Phone className="w-5 h-5 text-slate-500" />
                          <div>
                            <p className="text-sm text-slate-500">GST Phone</p>
                            <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstPhoneNumber || "N/A"}</p>
                          </div>
                        </div>
                      </div>
                    )}
                    </div>)}

                    <div className="p-8 space-y-8">
                      <div className="bg-slate-50 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <User className="w-5 h-5 text-slate-500" />
                              <div>
                                <p className="text-sm text-slate-500">Full Name</p>
                                <p className="font-semibold text-slate-800">
                                  {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
                                  {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
                                  {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <Phone className="w-5 h-5 text-slate-500" />
                              <div>
                                <p className="text-sm text-slate-500">Contact Number</p>
                                <p className="font-semibold text-slate-800">
                                  {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <Mail className="w-5 h-5 text-slate-500" />
                              <div>
                                <p className="text-sm text-slate-500">Email Address</p>
                                <p className="font-semibold text-slate-800">
                                  {traveler?.["common_v52_0:Email"]?.EmailID}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <CreditCard className="w-5 h-5 text-slate-500" />
                              <div>
                                <p className="text-sm text-slate-500">Passenger Type</p>
                                <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <Plane className="w-5 h-5 text-indigo-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
                        </div>

                        <div className="space-y-4">
                          {segments.map((segment, segIndex) => (
                            <div
                              key={segIndex}
                              className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
                            >
                              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
                                    <img
                                      src={
                                        getAirlineLogo(segment?.Carrier) ||
                                        "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                      }
                                      alt={`${segment?.Carrier}`}
                                      className="object-contain"
                                      onError={(e) => {
                                        e.target.src =
                                          "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <p className="text-lg font-bold text-slate-800">
                                      {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                                    </p>
                                    <p className="text-slate-600">
                                      {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
                                    </p>
                                  </div>
                                </div>

                                <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
                                  <p className="text-sm text-slate-500">Seat</p>
                                  <p className="font-semibold text-slate-800">
                                    {getSeatForSegment(segment?.Key, freeSeats, data.optionalServices)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                            <Clock className="w-5 h-5 text-emerald-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full bg-white rounded-xl border border-slate-200">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              {segments.map((segment, segIndex) => (
                                <tr key={segIndex} className="hover:bg-slate-50">
                                  <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-800">
                                      {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">
                                    {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">
                                    {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
                                  </td>
                                  <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
                                  <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                      {segment?.CabinClass || "N/A"}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-emerald-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Base Price</p>
                            <p className="text-xl font-bold text-slate-800">
                              {pricingInfo?.BasePrice || "N/A"}
                            </p>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                            <p className="text-xl font-bold text-slate-800">
                              {pricingInfo?.Taxes || "N/A"}
                            </p>
                          </div>
                          <div className="bg-white rounded-xl p-4 border border-emerald-200">
                            <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                            <p className="text-2xl font-bold text-emerald-600">
                              {pricingInfo?.TotalPrice || "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {optionalServices.length > 0 && (
                        <div>
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                              <CreditCard className="w-5 h-5 text-purple-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
                          </div>

                          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                            <table className="w-full">
                              <thead className="bg-slate-50">
                                <tr>
                                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
                                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Price</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {travelerServices.map((service, idx) => (
                                  <tr key={idx} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 text-slate-800">
                                      {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
                                    </td>
                                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                      {service?.TotalPrice || "N/A"}
                                    </td>
                                  </tr>
                                ))}
                                <tr className="bg-slate-50 font-semibold">
                                  <td className="px-6 py-4 text-slate-800">Total Services</td>
                                  <td className="px-6 py-4 text-right text-slate-800">
                                    INR{travelerServicesTotalValue || ""}    {/* {travelerServicesTotalValue?.TotalPrice || "N/A"} */}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>                                                 
                  </div>
                )
              })
              return (
                <div key={locatorCode} className="mb-12">
                  {/* show all traveler cards */}
                  {bookingTravelerscard}
                  <div className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4" >
                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 m-8 border border-purple-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Plus className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Add Charges</h3>
                    </div>

                    <div className="space-y-4">
                      {bookingTravelers.map((traveler, travelerIndex) => {
                        const travelerType = traveler?.TravelerType || "ADT"
                        // const pricingInfo = airReservations.reduce((found, reservation) => {
                        //   const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                        //     ? reservation["air:AirPricingInfo"]
                        //     : reservation?.["air:AirPricingInfo"]
                        //       ? [reservation["air:AirPricingInfo"]]
                        //       : []

                        //       // pricingInfos.find(p => p?.["air:PassengerType"].Code === travelerType && p?.BookingTravelerRef === traveler?.Key) 
                        //       console.log(pricingInfos)
                        //   return found || pricingInfos.find(p => p?.["air:PassengerType"].find((pt) =>  pt?.Code === travelerType && pt?.BookingTravelerRef === traveler?.Key))
                        // }, null)

                        const pricingInfo = airReservations.reduce((found, reservation) => {
                          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                            ? reservation["air:AirPricingInfo"]
                            : reservation?.["air:AirPricingInfo"]
                            ? [reservation["air:AirPricingInfo"]]
                            : [];

                          return (
                            found ||
                            pricingInfos.find((p) => {
                              const passengerTypes = Array.isArray(p?.["air:PassengerType"])
                                ? p["air:PassengerType"]
                                : p?.["air:PassengerType"]
                                ? [p["air:PassengerType"]]
                                : [];

                              return passengerTypes.some(
                                (pt) =>
                                  pt?.Code === travelerType &&
                                  pt?.BookingTravelerRef === traveler?.Key
                              );
                            })
                          );
                        }, null);

                        const baseAmount = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
                        const category = `flight_${pricingInfo.Key}`
                        const label = `Flight Price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`
                        
                        const pricingInfoByDB = airReservationsByDB.reduce((found, reservation) => {
                          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                            ? reservation["air:AirPricingInfo"]
                            : reservation?.["air:AirPricingInfo"]
                              ? [reservation["air:AirPricingInfo"]]
                              : []
                          return found || pricingInfos.find(p => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType )) //&& pt.BookingTravelerRef === traveler?.Key
                        }, null)
                        console.log("pricingInfoByDB ", pricingInfoByDB)
                        console.log("airReservationsByDB ", airReservationsByDB)
                        const sellPrice = pricingInfoByDB?.SellPrice || 0

                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Plane}
                            locatorCode={locatorCode}
                            sellPrice={sellPrice}/>        
                          )
                      })}

                      {optionalServices.map((service, idx) => {
                        const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                        const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
                        const category = `optional_${service.Key || idx}`
                        const matchedOptionalService = optionalServicesByDB.find((opDb) => opDb.Key === service?.Key);
                        // console.log("matchedOptionalService ", matchedOptionalService);
                        const sellPrice =  matchedOptionalService?.SellPrice || 0
                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Gift}
                            locatorCode={locatorCode}
                            sellPrice={sellPrice}/>      
                          )
                        })}
                    </div>

                    <button
                      onClick={() => handleSaveMarkup(locatorCode)}
                      disabled={isLoading || isMarkupSaved[locatorCode]}
                      className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {isLoading ? "Saving..." : "Save Settings"}
                    </button>
                      <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">

                     {(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB) && (
                      <div className="mt-4">
                              <p className="text-sm text-green-600 mb-2">
                                Image uploaded to: {uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB}
                              </p>
                              <img
                                src={uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB}
                                alt="Uploaded Document"
                                className="max-w-full h-auto rounded-md border border-gray-200"
                                onError={(e) => {
                                  e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
                                }} />
                            </div>
                      )}
                      </div>

                    {isMarkupSaved[locatorCode] && (
                      <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                            <Award className="w-4 h-4 text-purple-600" />
                          </div>
                          <h4 className="text-lg font-semibold text-slate-800">Upload Supporting Document</h4>
                        </div>
                        <div className="flex flex-col md:flex-row gap-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(locatorCode, e)}
                            disabled={uploadedImages[locatorCode]}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                          <button
                            onClick={() => handleUploadImage(locatorCode)}
                            disabled={isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]}
                            className={`px-6 py-2 text-white rounded-md transition ${
                              isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-purple-600 hover:bg-purple-700'
                            }`}
                          >
                            {isUploading[locatorCode] ? 'Uploading...' : 'Upload Image'}
                          </button>
                        </div>
                        {/* {uploadedImages[locatorCode] && (
                          <div className="mt-4">
                            <p className="text-sm text-green-600 mb-2">
                              Image uploaded to: {uploadedImages[locatorCode]}
                            </p>
                            <img
                              src={uploadedImages[locatorCode]}
                              alt="Uploaded Document"
                              className="max-w-full h-auto rounded-md border border-gray-200"
                              onError={(e) => {
                                e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
                              }}
                            />
                          </div>
                        )} */}
                         {/* {(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrl) && (
                            <div className="mt-4">
                              <p className="text-sm text-green-600 mb-2">
                                Image uploaded to: {uploadedImages[locatorCode] || recordData[gdspnr]?.UploadImageDocumentUrl}
                              </p>
                              <img
                                src={uploadedImages[locatorCode] || recordData[gdspnr]?.UploadImageDocumentUrl}
                                alt="Uploaded Document"
                                className="max-w-full h-auto rounded-md border border-gray-200"
                                onError={(e) => {
                                  e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
                                }} />
                            </div>
                          )} */}
                      </div>
                    )}
                   </div>

                  <div className="bg-slate-50 p-6 print:hidden">
                    <div className="flex flex-wrap gap-4 justify-center">              
                     <button
                      onClick={() =>
                        generateFlightInvoicePDF(
                          recordData,
                          locatorCode,
                          bookingTravelers,
                          segments,
                          gdspnr,
                          airlinepnr,
                          airReservations,
                          optionalServices,
                          optionalServiceTotal,
                          airReservationsByDB,
                          optionalServicesByDB
                        )
                      }
                      disabled={
                        !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                      }
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                        !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                          ? "bg-slate-400 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700"
                      }`}
                    >
                      <Download className="w-5 h-5" />
                      Download PDF
                    </button>
                      {/* Download PDF (No Price) */}
                      <button
                        onClick={() =>
                          generateFlightInvoicePDFNoPrice(
                            recordData,
                            locatorCode,
                            bookingTravelers,
                            segments,
                            gdspnr,
                            airlinepnr,
                            optionalServices
                          )
                        }
                        disabled={!(
                          uploadedImages[locatorCode] ||
                          recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB
                        )}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                            ? "bg-slate-400 cursor-not-allowed"
                            : "bg-teal-600 hover:bg-teal-700"
                        }`}
                      >
                        <Download className="w-5 h-5" />
                        Download PDF (No Price)
                      </button>

                      {/* Send to WhatsApp Group */}
                      <button
                        onClick={() => handleSendToWhatsAppGroup(locatorCode)}
                        disabled={!(
                          uploadedImages[locatorCode] ||
                          recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB
                        )}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                            ? "bg-slate-400 cursor-not-allowed"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        <Share2 className="w-5 h-5" />
                        Send to WhatsApp Group
                      </button>

                      {/* Print Ticket */}
                      <button
                        onClick={handlePrintTicket}
                        disabled={!(
                          uploadedImages[locatorCode] ||
                          recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB
                        )}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                            ? "bg-slate-400 cursor-not-allowed"
                            : "bg-slate-600 hover:bg-slate-700"
                        }`}
                      >
                        <Printer className="w-5 h-5" />
                        Print Ticket
                      </button>

                      {/* Generate Ticket */}
                      <button
                        onClick={() => handleAirTicketing(locatorCode)}
                        disabled={
                          isGenerating[locatorCode] ||
                          !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                        }
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          isGenerating[locatorCode] ||
                          !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                            ? "bg-slate-400 cursor-not-allowed"
                            : "bg-purple-600 hover:bg-purple-700"
                        }`}
                      >
                        {isGenerating[locatorCode] ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Plane className="w-5 h-5" />
                        )}
                        {isGenerating[locatorCode] ? "Generating..." : "Generate Ticket"}
                      </button>

                      {/* Send PDF Email To Accounts */}
                      <button
                        onClick={() =>
                          sendFlightInvoicePDF(
                            recordData,
                            locatorCode,
                            bookingTravelers,
                            segments,
                            gdspnr,
                            airlinepnr,
                            airReservations,
                            optionalServices,
                            optionalServiceTotal,
                            airReservationsByDB,
                            optionalServicesByDB
                          )
                        }
                        disabled={!(
                          uploadedImages[locatorCode] ||
                          recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB
                        )}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                            ? "bg-slate-400 cursor-not-allowed"
                            : "bg-teal-600 hover:bg-teal-700"
                        }`}
                      >
                        <FileText className="w-5 h-5" />
                        Send PDF Email To Accounts
                      </button>

                      {/* Send PDF Email To Client */}
                      <button
                        onClick={() => {
                          setModalData({
                            recordData,
                            locatorCode,
                            bookingTravelers,
                            segments,
                            gdspnr,
                            airlinepnr,
                            optionalServices,
                          })
                          setEmailModalOpen(true)
                        }}
                        disabled={!(
                          uploadedImages[locatorCode] ||
                          recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB
                        )}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                            ? "bg-slate-400 cursor-not-allowed"
                            : "bg-teal-600 hover:bg-teal-700"
                        }`}
                      >
                        <FileText className="w-5 h-5" />
                        Send PDF Email To Client
                      </button>

                      {/* Cancel Booking */}
                      <div className="relative group">
                        <button
                          onClick={() => handleAirCancelTicketingReq(locatorCode)}
                          disabled={
                            isCancelled ||
                            isCancelling ||
                            !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                          }
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            isCancelled ||
                            isCancelling ||
                            !(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB)
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          {isCancelling ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                          {isCancelling ? "Cancelling..." : "Cancel Booking"}
                        </button>

                        {isCancelled && (
                          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
                            <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
                              Booking already cancelled
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  </div>
                </div>              
              )
          })}
          <div className="text-center mt-12 print:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
            >
              <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>

      {/* Send Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-8 shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Send PDF via Email
              </h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-3">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-indigo-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-300 bg-white/80"
                placeholder="Enter email address"
              />
            </div>         
            <div className="flex gap-4">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all duration-300 font-semibold"
              >
                Cancel
              </button>
             <button
              onClick={() =>
                sendFlightInvoicePDFToClient(
                  modalData?.recordData,
                  modalData?.locatorCode,
                  modalData?.bookingTravelers,
                  modalData?.segments,
                  modalData?.gdspnr,
                  modalData?.airlinepnr,
                  modalData?.optionalServices
                )
              }
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
            >
              <Mail className="w-4 h-4" />
              Send
            </button>

            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default TicketingSuccess



const TicketingSuccessss = () => {
  const location = useLocation()
  const { supplierLocatorCode, traceId } = location.state || {}
  const [universalRecords, setUniversalRecords] = useState([])
  const [recordData, setRecordData] = useState({})
  const [successMessage, setSuccessMessage] = useState("")
  const [isGenerating, setIsGenerating] = useState({})
  const [tickets, setTickets] = useState({})
  const [markupData, setMarkupData] = useState({})
  const [isMarkupSaved, setIsMarkupSaved] = useState({})
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [bookingContext, setBookingContext] = useState({})
  const [imageFiles, setImageFiles] = useState({})
  const [isUploading, setIsUploading] = useState({})
  const [uploadedImages, setUploadedImages] = useState({})
  const [email, setEmail] = useState("gayatri251101@gmail.com")
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [modalData, setModalData] = useState(null)
  const [universalRecordsByDB, setUniversalRecordsByDB] = useState([])
  const [recordDataByDB, setRecordDataDB] = useState({})
  const [searchId, setSearchId] = useState();
  const [isSaving, setIsSaving] = useState({});
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState({});
  const [isSendingInvoice, setIsSendingInvoice] = useState({});
  const [isSendingToClient, setIsSendingToClient] = useState(false);

  useEffect(() => {
    const context = JSON.parse(sessionStorage.getItem("bookingContext") || "{}")
    console.log("Booking Context:", context)
    setBookingContext(context)
  }, [])

  useEffect(() => {
    const storedValue = sessionStorage.getItem("ticketResponse")
    const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
    console.log("Booking respCreateReservation:", respCreateReservation)    
    setSearchId(respCreateReservation?.searchId);
    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
    if (!storedValue) {
      console.error("ticketResponse not found in sessionStorage")
      setSuccessMessage("No booking data found. Please try again.")
      return
    }

    try {
      const response = JSON.parse(storedValue)
      console.log("Parsed response:", response)

      const responseArray = Array.isArray(response) ? response : [response]
      const universalRecords = responseArray.map(res => res?.["UniversalRecordRetrieveRsp"]?.["universal:UniversalRecord"]).filter(Boolean)
      const universalRecordArray = universalRecords.flatMap(record => Array.isArray(record) ? record : [record])
      if (universalRecordArray.length === 0) {
        console.error("No UniversalRecord found in response")
        setSuccessMessage("No booking data available.")
        return
      }
      setUniversalRecords(universalRecordArray)
      const newUploadedImages = {};
      const newRecordData = {}
      universalRecordArray.forEach(record => {
        const locatorCode = record?.LocatorCode
        const gdslocatorCode = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
        const airReservations = Array.isArray(record?.["air:AirReservation"]) ? record["air:AirReservation"] : record?.["air:AirReservation"] ? [record["air:AirReservation"]] : []
        const travelers = Array.isArray(record?.["common_v52_0:BookingTraveler"]) ? record["common_v52_0:BookingTraveler"] : record?.["common_v52_0:BookingTraveler"] ? [record["common_v52_0:BookingTraveler"]] : []
        const freeSeats = Array.isArray(record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"]) ? record["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"] : record?.["common_v52_0:BookingTraveler"]?.["common_v52_0:AirSeatAssignment"] ? [record["common_v52_0:BookingTraveler"]["common_v52_0:AirSeatAssignment"]] : []
        const optionalServices = airReservations.flatMap(reservation => {
          const services = reservation?.["air:OptionalServices"]?.["air:OptionalService"]
          const total = reservation?.["air:OptionalServices"]?.["air:OptionalServicesTotal"]
          return { services: Array.isArray(services) ? services : services ? [services] : [], total }
        })
        newRecordData[locatorCode] = {
          locatorCode: locatorCode,
          gdspnr: gdslocatorCode,
          airlinepnr: airReservations[0]?.["common_v52_0:SupplierLocator"]?.SupplierLocatorCode || "N/A",
          airReservations,
          bookingTravelers: travelers,
          formOfPayment: record?.["common_v52_0:FormOfPayment"] || null,
          freeSeats,
          optionalServices: optionalServices.map(os => os.services).flat(),
          optionalServiceTotal: optionalServices.find(os => os.total)?.total || null,
          isCancelled: record?.Status === "Cancelled",
          isCancelling: false,
        }
      })
      setRecordData(newRecordData)
    } catch (error) {
      console.error("Error parsing ticketResponse:", error)
      setSuccessMessage("Failed to load booking data. Please try again.")
    }
    const fetchFlightBookingBySearchId = async () => {
      try {
        const url = `${API_URL}/bookings/staff/${staff?.staffId}/${respCreateReservation?.searchId}`
        console.log(`Sending request to: ${url}`)
        const config = {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        };
        console.log("Axios request config:", config)
        const response = await axios.get(url, config)
        console.log("IMPORT PNR RESPONSE:", response.data)
        const flightBookings = response.data?.searchRequests?.flightBookingList || [];
        const newRecordDataByDB = {};
        setTickets(response.data?.searchRequests?.flightBookingList?.[0]?.Tickets)               
        const newUploadedImages = {};
        const newIsMarkupSaved = {};
        flightBookings.forEach((booking, index) => {
          const locatorCode = booking?.ProviderReservationInfo?.LocatorCode || `unknown_${index}`;
          const optionalServicesByDB = Array.isArray(booking?.OptionalServices?.OptionalServiceList) ? booking.OptionalServices?.OptionalServiceList : [];
          const optionalServiceTotalValue = booking?.OptionalServices?.OptionalServiceTotal ? booking?.OptionalServices?.OptionalServiceTotal : optionalServices.reduce((sum, s) => {
            const price = typeof s?.TotalPrice === "string" ? parseFloat(s.TotalPrice.replace("INR", "").trim()) || 0 : 0;
            return sum + price;
          }, 0);

          newRecordDataByDB[locatorCode] = {
            bookingTravelersByDB: booking?.FlightTravelersList || [],
            airSegmentsByDB: booking?.AirSegmentList || [],
            pricingInfoByDB: booking?.AirPricingInfo || [],
            optionalServicesByDB,
            optionalServiceTotalByDB: { TotalPrice: "INR" + optionalServiceTotalValue },
            airReservationsByDB: [{
              "air:AirPricingInfo": booking?.AirPricingInfo || [],
              "air:AirSegment": booking?.AirSegmentList || [],
            }],
            gdspnrByDB: locatorCode,
            airlinepnrByDB: response.data?.searchRequests?.airlineLocatorCodes?.[index] || "",
            freeSeatsByDB: booking?.FreeSeats || [],
            isCancelledByDB: false,
            isCancellingByDB: false,
            UploadImageDocumentUrlByDB: booking?.UploadImageDocumentUrl || null,
          };

          // ✅ Initialize uploadedImages state if URL exists
          if (booking?.UploadImageDocumentUrl) {
            newUploadedImages[locatorCode] = booking.UploadImageDocumentUrl;
          }

          // ✅ Check if all sell prices are present to set isMarkupSaved
          const allFlightsHaveSell = booking.AirPricingInfo.every(pi => parseFloat(pi.SellPrice) > 0);
          const optionalList = booking?.OptionalServices?.OptionalServiceList || [];
          const allOptionalsHaveSell = optionalList.length > 0 ? optionalList.every(os => parseFloat(os.SellPrice) > 0) : true;
          newIsMarkupSaved[locatorCode] = allFlightsHaveSell && allOptionalsHaveSell;
        });
        setUploadedImages(newUploadedImages);
        setRecordDataDB(newRecordDataByDB);
        setUniversalRecordsByDB(flightBookings);      
        setIsMarkupSaved(newIsMarkupSaved);
      } catch (err) {
        console.error("Error fetching projects:", err.message, err.response?.data)
        const errorMsg = err.response?.data?.error || "Failed to load projects"
        setError(errorMsg)
        toast.error(errorMsg)
        if (err.response?.status === 403 || err.response?.status === 404) {
          navigate("/corporate/productions")
        }
      }
    }
    fetchFlightBookingBySearchId()        
  }, [])

  const getSeatForSegment = (segmentKey, freeSeats = [], optionalServices = []) => {
    // Normalize freeSeats
    const free = Array.isArray(freeSeats) ? freeSeats : [freeSeats]

    // 1️⃣ Check in freeSeats first
    const freeSeat = free.find(seat => seat?.SegmentRef?.trim() === segmentKey?.trim())
    if (freeSeat) {
      return freeSeat.Seat || "Preferred Seats"
    }

    // 2️⃣ Check in optionalServices
    const seatService = optionalServices.find(
      service =>
        service?.Type === "PreReservedSeatAssignment" &&
        service?.["common_v52_0:ServiceData"]?.AirSegmentRef?.trim() === segmentKey?.trim()
    )

    if (seatService) {
      const serviceData = seatService["common_v52_0:ServiceData"]
      return serviceData?.Data ||
            seatService?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] ||
            "Preferred Seats"
    }

    // 3️⃣ Default fallback
    return "Preferred Seats"
  }

  const uploadPDF = async (blob, locatorCode, type) => {
    const formData = new FormData();
    formData.append("pdf", blob, `${locatorCode}_${type}.pdf`);

    const res = await fetch("http://192.168.1.31:3000/api/upload-pdf", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();

    if (!data.success) throw new Error("Upload failed");
    return data.path; // returns /uploads/filename.pdf
  };

  const generatePDFfromHTML = async (html) => {
    const element = document.createElement("div");
    element.style.position = "absolute";
    element.style.left = "-9999px";
    element.innerHTML = html;

    document.body.appendChild(element);

    const opt = {
      margin: 2,
      filename: "ticket.pdf",
      image: { type: "jpeg", quality: 1 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        onclone: (clonedDoc) => {
          // ✅ sanitize colors to avoid oklch()
          clonedDoc.querySelectorAll("*").forEach((el) => {
            const style = window.getComputedStyle(el);
            if (style.backgroundColor.includes("oklch")) {
              el.style.backgroundColor = "#ffffff";
            }
            if (style.color.includes("oklch")) {
              el.style.color = "#000000";
            }
          });
        },
      },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    // Generate PDF and return as Blob (no save)
    const pdfBlob = await html2pdf().set(opt).from(element).outputPdf("blob");

    document.body.removeChild(element);

    return pdfBlob;
  };

  const generateFlightInvoiceHTML = (isFull, recordData, locatorCode, travelers, segments, gdspnr, airlinepnr, airReservations, optionalServices, optionalServiceTotal) => {
    let totalBase = 0
    let totalTaxes = 0
    let totalAmount = 0
    airReservations.forEach(reservation => {
      const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"]) ? reservation["air:AirPricingInfo"] : [reservation["air:AirPricingInfo"]]
      pricingInfos.forEach(pricing => {
        totalBase += parseFloat(pricing?.BasePrice?.replace("INR", "") || 0)
        totalTaxes += parseFloat(pricing?.Taxes?.replace("INR", "") || 0)
        totalAmount += parseFloat(pricing?.TotalPrice?.replace("INR", "") || 0)
      })
    })

    const gst = bookingContext.productionInfo?.GST

    const pricingSection = isFull ? `
      <section class="section pricing">
        <h2>Pricing Details</h2>
        <table>
          <thead>
            <tr><th>Description</th><th>Amount</th></tr>
          </thead>
          <tbody>
            <tr><td>Base Price</td><td>INR${totalBase.toFixed(2)}</td></tr>
            <tr><td>Taxes & Fees</td><td>INR${totalTaxes.toFixed(2)}</td></tr>
            <tr><td>Total Amount</td><td>INR${totalAmount.toFixed(2)}</td></tr>
          </tbody>
        </table>
      </section>
    ` : ''

    const optionalSection = isFull && optionalServices.length > 0 ? `
      <section class="section optional">
        <h2>Additional Services</h2>
        <table>
          <thead>
            <tr><th>Service</th><th>Price</th></tr>
          </thead>
          <tbody>
            ${optionalServices.map(service => `
              <tr>
                <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>
                <td>${service?.TotalPrice || "N/A"}</td>
              </tr>
            `).join('')}
            <tr><td>Total Services</td><td>${optionalServiceTotal?.TotalPrice || "N/A"}</td></tr>
          </tbody>
        </table>
      </section>
    ` : ''

    const gstSection = gst ? `
      <section class="section gst">
        <h2>GST Information</h2>
        <p><strong>GST Number:</strong> ${gst.gstNumber}</p>
        <p><strong>Company Name:</strong> ${gst.gstCompanyName}</p>
        <p><strong>Address:</strong> ${gst.gstAddress}, ${gst.gstArea}, ${gst.gstCity} - ${gst.gstPostalCode}</p>
        <p><strong>Email:</strong> ${gst.gstEmail}</p>
        <p><strong>Phone:</strong> ${gst.gstPhoneNumber}</p>
      </section>
    ` : ''

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Flight Confirmation</title>
        <style>
          body { font-family: 'Arial', sans-serif; margin: 20px; color: #333; }
          .header { background: linear-gradient(to right, #2563eb, #4f46e5); color: white; padding: 40px; text-align: center; border-radius: 10px; }
          .header img { height: 60px; }
          .header h1 { margin: 10px 0; font-size: 32px; }
          .section { margin: 20px 0; padding: 20px; background: #f8fafc; border-radius: 10px; border: 1px solid #e2e8f0; }
          .section h2 { font-size: 24px; color: #2563eb; margin-bottom: 15px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { padding: 12px; border: 1px solid #e2e8f0; text-align: left; }
          th { background: #2563eb; color: white; }
          .pnr-info { float: right; background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; }
        </style>
      </head>
      <body>
        <header class="header">
          <img src="${urbaneLogo}" alt="Urbane Logo">
          <h1>Flight Confirmation</h1>
          <div class="pnr-info">
            <p>GDS PNR: ${gdspnr || "N/A"}</p>
            <p>Airline PNR: ${airlinepnr || "N/A"}</p>
          </div>
        </header>

        <section class="section corporate">
          <h2>Corporate & Project Information</h2>
          <p>Corporate Staff: ${bookingContext?.staffInfo?.name || "N/A"}</p>
          <p>Email: ${bookingContext?.staffInfo?.email || "N/A"}</p>
          <p>Production: ${bookingContext?.productionInfo?.productionName || "N/A"}</p>
          <p>Project: ${bookingContext?.project?.name || "N/A"}</p>
          ${gstSection}
        </section>

        <section class="section passengers">
          <h2>Passenger Information</h2>
          <table>
            <thead>
              <tr><th>Full Name</th><th>Contact Number</th><th>Email Address</th><th>Passenger Type</th></tr>
            </thead>
            <tbody>
              ${travelers.map(traveler => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}</td>
                  <td>${traveler?.TravelerType || "N/A"}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>

        <section class="section itinerary">
          <h2>Flight Itinerary</h2>
          <table>
            <thead>
              <tr><th>Flight</th><th>Seat</th></tr>
            </thead>
            <tbody>
              ${segments.map(segment => `
                <tr>
                  <td>${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"} (${segment?.Origin || "N/A"} → ${segment?.Destination || "N/A"})</td>
                  <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>

        <section class="section schedule">
          <h2>Flight Schedule</h2>
          <table>
            <thead>
              <tr><th>Flight</th><th>Departure</th><th>Arrival</th><th>Duration</th><th>Class</th></tr>
            </thead>
            <tbody>
              ${segments.map(segment => `
                <tr>
                  <td>${segment?.Carrier || "N/A"} ${segment?.FlightNumber || "N/A"}</td>
                  <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}</td>
                  <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}</td>
                  <td>${segment?.TravelTime || "N/A"} min</td>
                  <td>${segment?.CabinClass || "N/A"}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>

        ${pricingSection}
        ${optionalSection}

      </body>
      </html>
    `
  }

  const handleSendToWhatsAppGroup = async (locatorCode) => {
    setIsSendingWhatsApp(prev => ({ ...prev, [locatorCode]: true }));
    const data = recordData[locatorCode];
    const { bookingTravelers, airReservations, gdspnr, airlinepnr, optionalServices, optionalServiceTotal } = data;
    const segments = airReservations.flatMap(res =>
      Array.isArray(res["air:AirSegment"]) ? res["air:AirSegment"] : [res["air:AirSegment"]]
    );
    // ✅ Group link from context
    const whatsappGroupLink = bookingContext?.productionInfo?.Projects?.[0]?.whatsappGroupLink;
    try {
      const html = generateFlightInvoiceHTML(
        false,
        recordData,
        locatorCode,
        bookingTravelers,
        segments,
        gdspnr,
        airlinepnr,
        airReservations,
        optionalServices,
        optionalServiceTotal
      );

      const blob = await generatePDFfromHTML(html);
      const path = await uploadPDF(blob, locatorCode, "client_ticket");
      const pdfUrl = `http://192.168.1.31:3000${path}`;
      console.log("pdfUrl ", pdfUrl);
      const text = `Ticket copy: ${pdfUrl}`;
      if (whatsappGroupLink) {
        // ✅ Open group invite link and append text
        window.open(`${whatsappGroupLink}?text=${encodeURIComponent(text)}`, "_blank");
      } else {
        // fallback to normal send link
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
      }
    } catch (err) {
      console.error("Error sending to WhatsApp:", err);
      setError("Failed to prepare ticket for WhatsApp");
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsSendingWhatsApp(prev => ({ ...prev, [locatorCode]: false }));
    }
  };

  const handlePrintTicket = () => {
    window.print()
  }

  const handleAirCancelTicketingReq = async (locatorCode) => {
    if (recordData[locatorCode]?.isCancelled) return
    setRecordData(prev => ({
      ...prev,
      [locatorCode]: { ...prev[locatorCode], isCancelling: true }
    }))

    try {
      const requestData = {
        universalLocatorCode: locatorCode,
        traceId: traceId
      }
      console.log("Request data ",requestData)
      const response = await AirCancelTicketingReq(requestData)
      setRecordData(prev => ({
        ...prev,
        [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
      }))
      setSuccessMessage(`PNR ${locatorCode} cancelled successfully!`)
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (error) {
      console.error("Error cancelling PNR:", error)
      const isAlreadyCancelled =
        error?.response?.status === 400 &&
        error?.response?.data?.error?.includes(`Universal Record ${locatorCode} has already been cancelled`)
      if (isAlreadyCancelled) {
        setRecordData(prev => ({
          ...prev,
          [locatorCode]: { ...prev[locatorCode], isCancelled: true, isCancelling: false }
        }))
        setSuccessMessage(`PNR ${locatorCode} was already cancelled.`)
      } else {
        setSuccessMessage(`Failed to cancel PNR ${locatorCode}. Please try again.`)
      }
      setTimeout(() => setSuccessMessage(""), 3000)
    }
  }

  const getAirlineLogo = (carrier) => {
    return `https://pics.avs.io/al_square/120/120/${carrier}.png`
  }

  const handleAirTicketing = async (locatorCode) => {
    setIsGenerating(prev => ({ ...prev, [locatorCode]: true }))

    try {
      const requestData = {
        locatorCode: locatorCode,
        traceId: traceId
      }

      console.log("Air ticketing request:", requestData)

      const response = await AirTicketingReq(requestData)
      console.log("Air ticketing response:", response)

      const airEtrs = response?.data?.AirTicketingRsp?.["air:ETR"]
      const etrs = Array.isArray(airEtrs) ? airEtrs : airEtrs ? [airEtrs] : []

      if (etrs.length === 0) {
        console.warn("No ETRs found in response for locator:", locatorCode)
        setSuccessMessage(`No tickets found for PNR ${locatorCode}.`)
        setTimeout(() => setSuccessMessage(""), 3000)
        return
      }

      const allTickets = []

      for (const etr of etrs) {
        const tickets = Array.isArray(etr?.["air:Ticket"])
          ? etr["air:Ticket"]
          : etr?.["air:Ticket"]
            ? [etr["air:Ticket"]]
            : []

        if (tickets.length === 0) {
          console.warn("No tickets found in ETR:", etr)
          continue
        }

        for (const ticket of tickets) {
          if (ticket?.TicketNumber) {
            allTickets.push(ticket.TicketNumber)
          } else {
            console.warn("Invalid ticket structure or missing TicketNumber:", ticket)
          }
        }
      }

      if (allTickets.length > 0) {
        setTickets(prev => ({ ...prev, [locatorCode]: allTickets }))
        setSuccessMessage(`Air ticketing completed for PNR ${locatorCode}! Ticket numbers: ${allTickets.join(", ")}`)
      } else {
        setSuccessMessage(`No valid tickets found for PNR ${locatorCode}.`)
      }
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (error) {
      console.error("Error in air ticketing:", error)
      setSuccessMessage(`Air ticketing failed for PNR ${locatorCode}: ${error.message || "Unknown error"}`)
      setTimeout(() => setSuccessMessage(""), 3000)
    } finally {
      setIsGenerating(prev => ({ ...prev, [locatorCode]: false }))
    }
  }

  const handleMarkupChange = (locatorCode, category, value) => {
    const cleanValue = value.replace(/[^0-9.]/g, '')
    const parts = cleanValue.split('.')
    const formattedValue = parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : cleanValue
    const numValue = Number.parseFloat(formattedValue) || 0
  
    setMarkupData(prev => ({
      ...prev,
      [locatorCode]: {
        ...prev[locatorCode],
        [category]: numValue
      }
    }))
  }

  const handleSaveMarkup = async (locatorCode) => {
    setIsSaving(prev => ({ ...prev, [locatorCode]: true }));
    if (!markupData || !markupData[locatorCode]) {
      // setError("No markup data found for this booking. Please enter markup values first.")
      setSuccessMessage("Markup already saved, if you want to edit please change the Value!")
      setTimeout(() => setError(""), 5000)
      setIsSaving(prev => ({ ...prev, [locatorCode]: false }));
      return
    }
    if (isMarkupSaved?.[locatorCode]) {
      setSuccessMessage("Markup already saved, if you want to edit please change the Value!")
      setIsSaving(prev => ({ ...prev, [locatorCode]: false }));
      return
    }
    try {
      const data = recordData[locatorCode]
      const bookingTravelers = data.bookingTravelers
      const optionalServices = data.optionalServices
      const airReservations = data.airReservations
      let allAssigned = true
      let allFilled = true

      bookingTravelers.forEach(traveler => {
        const pricingInfo = airReservations.reduce((found, res) => {
          const pricingInfos = Array.isArray(res["air:AirPricingInfo"]) ? res["air:AirPricingInfo"] : [res["air:AirPricingInfo"]];
          return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === traveler.TravelerType)
        }, null)

        // console.log(pricingInfo);
        // console.log(pricingInfo?.Key)
        const category = `flight_${pricingInfo?.Key}`
        console.log(category)
        if (!markupData[locatorCode]?.hasOwnProperty(category)) {
          allFilled = false
          setError(`Please enter sell price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`)
        }
        const base = parseFloat(pricingInfo?.TotalPrice.replace("INR", "") || 0)
        const sell = markupData[locatorCode]?.[category] ?? base
        if (sell < base) {
          allAssigned = false
          setError(`Sell price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""} must be at least ₹${base.toLocaleString()}`)
        }
      })

      optionalServices.forEach(service => {
        const category = `optional_${service.Key}`
        if (!markupData[locatorCode]?.hasOwnProperty(category)) {
          allFilled = false
          setError(`Please enter sell price for ${service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"}`)
        }
        const base = parseFloat(service.TotalPrice.replace("INR", "") || 0)
        const sell = markupData[locatorCode]?.[category] ?? base
        if (sell < base) {
          allAssigned = false
          setError(`Sell price for ${service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"} must be at least ₹${base.toLocaleString()}`)
        }
      })

      if (!allFilled) {
        setError("Please validate the inputs")
        setTimeout(() => setError(""), 5000)
        setIsSaving(prev => ({ ...prev, [locatorCode]: false }));
        return
      }

      if (!allAssigned) {
        setTimeout(() => setError(""), 5000)
        setIsSaving(prev => ({ ...prev, [locatorCode]: false }));
        return
      }

      console.log("locatorCode ", locatorCode)
      console.log(markupData[locatorCode])
      console.log("Saving markup data:", markupData[locatorCode])

      const flightKeys = [];
      const optionalKeys = [];

      for (const key of Object.keys(markupData[locatorCode])) {
        if (key.startsWith("flight_")) {
          flightKeys.push(key);
        } else if (key.startsWith("optional_")) {
          optionalKeys.push(key);
        }
      }

      console.log("Flight keys (raw):", flightKeys);
      console.log("Optional service keys (raw):", optionalKeys);

      const flightData = flightKeys.map(flightKey => ({
        id: flightKey.split("flight_")[1],
        value: markupData[locatorCode][flightKey],
      }));

      // const optionalData = optionalKeys.map(optionalKey => ({
      //   id: optionalKey.split("optional_")[1],
      //   value: markupData[locatorCode][optionalKey],
      // }));

      const optionalData = (optionalKeys && optionalKeys.length > 0)
      ? optionalKeys.map(optionalKey => ({
          id: optionalKey.split("optional_")[1],
          value: markupData[locatorCode][optionalKey],
        }))
      : null;
      console.log("Flight Data:", flightData);
      console.log("Optional Service Data:", optionalData);
      const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
      console.log("Booking respCreateReservation:", respCreateReservation)

      const requestData = {
        flights: flightData,
        optionals: optionalData,
        bookingContext,
        respCreateReservation
      };
      console.log("Request Data of the Save MarkUp request", requestData);
      const responseSellPrice = await saveCorporateSellPrice(requestData);
      console.log("Saved responseSellPrice Response ", responseSellPrice);

      setSuccessMessage("Markup saved successfully!")
      setIsMarkupSaved(prev => ({ ...prev, [locatorCode]: true }))
      setTimeout(() => setSuccessMessage(""), 3000)
    } catch (err) {
      setError("Failed to save markup")
      setTimeout(() => setError(""), 5000)
    } finally {
      setIsSaving(prev => ({ ...prev, [locatorCode]: false }));
    }
  }

  const handleImageChange = (locatorCode, e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFiles(prev => ({ ...prev, [locatorCode]: file }))
    }
  }

  const generateFlightInvoicePDF = (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    airReservations,
    optionalServices,
    optionalServiceTotal,
  ) => {

    const totalSellPrice = optionalServices.reduce((sum, service) => {
      const price = parseFloat(service?.SellPrice || 0);
      return sum + price;
    }, 0);

    const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Pricing Details Table -->           

             <h2 class="section-title">Pricing Details</h2>
               <div class="total-section">
              ${(() => {
                let grandTotal = 0

                const travelerRows = bookingTravelers.map((traveler, index) => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  console.log(traveler)
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                        ? [reservation["air:AirPricingInfo"]]
                        : []
                        console.log(pricingInfos);
                   pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType && p?.["air:PassengerType"].BookingTravelerRef === traveler?.Key)
                    if (pricingInfo) break
                  }
                  console.log("pricingInfo ", pricingInfo)
                  console.log("pricingInfo SellPrice ", pricingInfo?.SellPrice)
                  const total = pricingInfo?.TotalPrice || "INR0.00"
                  const base = pricingInfo?.BasePrice || "INR0.00"
                  const taxes = pricingInfo?.Taxes || "INR0.00"
                  const SellPrice = `INR${pricingInfo?.SellPrice}` || "INR0.00"
                  // convert "INR80907" → 80907
                  const numeric = parseFloat(total.replace(/[^\d.]/g, "")) || 0
                  grandTotal += numeric

                  return `
                    <tr>
                      <td>${index + 1}</td>
                      <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                      <td>${travelerType}</td>
                      <td>${base}</td>
                      <td>${taxes}</td>
                      <td>${total}</td>
                      <td>${SellPrice}</td>
                    </tr>
                  `
                }).join("")

                return `
                  <table class="pricing-table" border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; text-align:center;">
                    <thead style="background:#f2f2f2;">
                      <tr>
                        <th>#</th>
                        <th>Traveler</th>
                        <th>Type</th>
                        <th>Base Fare</th>
                        <th>Taxes</th>
                        <th>Total</th>
                        <th>Sale Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${travelerRows}
                    </tbody>                  
                  </table>
                `
              })()}
            </div>


            <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Price</th>
                    <th>Sell Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>
                      <td>${service?.TotalPrice || "N/A"}</td>
                      <td>${service?.SellPrice || ""}</td>
                    </tr>
                  `,
                    )
                    .join("")}
                  <tr>
                    <td>Total Services</td>
                    <td>${optionalServiceTotal?.TotalPrice || ""}</td>
                    <td>INR${totalSellPrice.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            `
                : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`

    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_${bookingTravelers[0]}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()
  }

  const generateFlightInvoicePDFNoPrice = (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    optionalServices,
  ) => {

      const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>                     
                    </tr>
                  `,
                    )
                    .join("")}             
                </tbody>
              </table>
            `
                : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`
    const element = document.createElement("div")
    element.innerHTML = htmlContent

    const opt = {
      margin: 2,
      filename: `pnr_confirmation_no_price_${bookingTravelers[0]}_${locatorCode || "unknown"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    }

    html2pdf().set(opt).from(element).save()
  }

  const handleUploadImage = async (locatorCode) => {
    const file = imageFiles[locatorCode];
    if (!file) {
      setError("No image selected");
      setTimeout(() => setError(""), 3000);
      return;
    }

    setIsUploading(prev => ({ ...prev, [locatorCode]: true }));

    try {
      const formData = new FormData();
      formData.append("image", file, `${locatorCode}_${file.name}`);
      formData.append("locatorCode", locatorCode); // ✅ send locatorCode
      formData.append("searchId", searchId)
      const res = await fetch("http://192.168.1.31:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json()
      console.log("Server response:", data);
      
      // if (data.success) {
      //   setUploadedImages(prev => ({ ...prev, [locatorCode]: data.url })); // ✅ public URL
      //   setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
      //   setTimeout(() => setSuccessMessage(""), 3000);
      // }
      if (data.success) {
        setUploadedImages(prev => ({ ...prev, [locatorCode]: data.url }));

        // ✅ Also update recordData for consistency
        setRecordData(prev => ({
          ...prev,
          [locatorCode]: {
            ...prev[locatorCode],
            UploadImageDocumentUrl: data.url,
          }
        }));

        setSuccessMessage(`Image uploaded successfully for PNR ${locatorCode}!`);
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error(data.message || "Upload failed");
      }
    } catch (err) {
      setError(`Failed to upload image for PNR ${locatorCode}: ${err.message}`);
      setTimeout(() => setError(""), 3000);
    } finally {
      setIsUploading(prev => ({ ...prev, [locatorCode]: false }));
    }
  };

  const MarkupInput = ({ label, category, baseAmount, icon: Icon, locatorCode, sellPrice }) => {
    const [inputError, setInputError] = useState("")
    // console.log(" locatorCode ",locatorCode)      
    
    const handleInputChange = (e) => {
      const value = e.target.value
      const numValue = Number.parseFloat(value.replace(/[^0-9.]/g, "")) || 0
          
      if (numValue < baseAmount) {
        setInputError(`Sell price must be at least ₹${baseAmount.toLocaleString()}`)
      } else {
        setInputError("")
      }  
      handleMarkupChange(locatorCode, category, value)
    }

    return (
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <Icon className="w-5 h-5 text-blue-600 mr-2" />
            <span className="font-medium text-gray-800">{label}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Purchase Price</label>
            <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-md text-sm font-medium text-blue-700">
              ₹{baseAmount.toLocaleString()}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Sell Price</label>
            <div className="relative">
              <input
                type="number"
                min={baseAmount}
                step="0.01"
                value={markupData[locatorCode]?.[category] ?? (sellPrice > 0 ? sellPrice : '')}
                placeholder={baseAmount.toLocaleString()}
                onChange={handleInputChange}
                disabled={isMarkupSaved[locatorCode]}
                className={`w-full px-3 py-2 border ${inputError ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${isMarkupSaved[locatorCode] ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              />
              {inputError && (
                <div className="absolute -bottom-6 text-xs text-red-500">{inputError}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const handleSendEmail = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");

      if (!staff?.staffId) {
        toast.error("Staff information not found. Please log in again.");
        return;
      }
      const respCreateReservation = JSON.parse(sessionStorage.getItem("respCreateReservation") || "{}")
      console.log("Booking respCreateReservation:", respCreateReservation)

      const response = await axios.post(
        `${API_URL}/bookings/staff/${staff.staffId}/send-csv-email`,
        {
          searchRequestIds: [respCreateReservation?.searchId],
          email,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      console.log("response ",response)
      toast.success(`CSV sent successfully to ${email}!`);
    } catch (err) {
      console.error("Send CSV email error:", err);
      const errorMsg =
        err.response?.data?.message || "Failed to send CSV email. Please try again.";
      toast.error(errorMsg);
    }
  };

  const sendFlightInvoicePDF = async (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    airReservations,
    optionalServices,
    optionalServiceTotal,
  ) => {
    setIsSendingInvoice(prev => ({ ...prev, [locatorCode]: true }));
    // Generate HTML content (your existing code)
      const totalSellPrice = optionalServices.reduce((sum, service) => {
      const price = parseFloat(service?.SellPrice || 0);
      return sum + price;
    }, 0);

    const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Pricing Details Table -->           

             <h2 class="section-title">Pricing Details</h2>
               <div class="total-section">
              ${(() => {
                let grandTotal = 0

                const travelerRows = bookingTravelers.map((traveler, index) => {
                  const travelerType = traveler?.TravelerType || "ADT"
                  let pricingInfo = null
                  console.log(traveler)
                  for (const reservation of airReservations) {
                    const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                      ? reservation["air:AirPricingInfo"]
                      : reservation?.["air:AirPricingInfo"]
                        ? [reservation["air:AirPricingInfo"]]
                        : []
                        console.log(pricingInfos);
                   pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType && p?.["air:PassengerType"].BookingTravelerRef === traveler?.Key)
                    if (pricingInfo) break
                  }
                  console.log("pricingInfo ", pricingInfo)
                  console.log("pricingInfo SellPrice ", pricingInfo?.SellPrice)
                  const total = pricingInfo?.TotalPrice || "INR0.00"
                  const base = pricingInfo?.BasePrice || "INR0.00"
                  const taxes = pricingInfo?.Taxes || "INR0.00"
                  const SellPrice = `INR${pricingInfo?.SellPrice}` || "INR0.00"
                  // convert "INR80907" → 80907
                  const numeric = parseFloat(total.replace(/[^\d.]/g, "")) || 0
                  grandTotal += numeric

                  return `
                    <tr>
                      <td>${index + 1}</td>
                      <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                      <td>${travelerType}</td>
                      <td>${base}</td>
                      <td>${taxes}</td>
                      <td>${total}</td>
                      <td>${SellPrice}</td>
                    </tr>
                  `
                }).join("")

                return `
                  <table class="pricing-table" border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; text-align:center;">
                    <thead style="background:#f2f2f2;">
                      <tr>
                        <th>#</th>
                        <th>Traveler</th>
                        <th>Type</th>
                        <th>Base Fare</th>
                        <th>Taxes</th>
                        <th>Total</th>
                        <th>Sale Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${travelerRows}
                    </tbody>                  
                  </table>
                `
              })()}
            </div>


            <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Price</th>
                    <th>Sell Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>
                      <td>${service?.TotalPrice || "N/A"}</td>
                      <td>${service?.SellPrice || ""}</td>
                    </tr>
                  `,
                    )
                    .join("")}
                  <tr>
                    <td>Total Services</td>
                    <td>${optionalServiceTotal?.TotalPrice || ""}</td>
                    <td>INR${totalSellPrice.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            `
                : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`
    // Create a div element
    const element = document.createElement("div");
    element.innerHTML = htmlContent;

    // Generate PDF as Blob
    const pdfBlob = await html2pdf()
      .set({
        margin: 2,
        filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
        image: { type: "jpeg", quality: 1 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(element)
      .outputPdf("blob"); // <-- return Blob instead of saving

    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
    const userType = "staff"
    const userId = staff.staffId;
    if (!staff?.staffId) {
      toast.error("Staff information not found. Please log in again.");
      return;
    }
    console.log(pdfBlob)      
    try {
        const formData = new FormData();
        // Attach the PDF blob
        formData.append("pdf", pdfBlob, `flight_invoice_${bookingTravelers[0]?.FirstName}.pdf`);
        // Attach email as a separate field
        // formData.append("email", email);
    
        console.log("FormData keys:", [...formData.keys()]); // Debug to check

        const url = `${API_URL}/bookings/staff/${staff?.staffId}/sendFlightInvoice`

        console.log(`Sending request to: ${url}`)
        const config = {
          withCredentials: true,
          headers: {
            // "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        };
        console.log("Axios request config:", config)
        const response = await axios.post(url, formData, config)
        console.log("RESPONSE:", response.data)


        console.log("Email sent response:", response.data);
    } catch (error) {
      console.error("Error sending flight invoice PDF:", error.response?.data || error.message);
    } finally {
      setIsSendingInvoice(prev => ({ ...prev, [locatorCode]: false }));
    }      
  };

  const sendFlightInvoicePDFToClient = async (
    recordData,
    locatorCode,
    bookingTravelers,
    segments,
    gdspnr,
    airlinepnr,
    optionalServices,
  ) => {
    setIsSendingToClient(true);
    const htmlContent = `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Flight Confirmation</title>
        <style>
          * {
            box-sizing: border-box;
          }
          
          body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #1e293b;
            background-color: #ffffff;
            line-height: 1.5;
          }
          
          .container {
            width: 210mm;
            min-height: 297mm;
            margin: 0;
            padding: 8mm;
            background-color: #ffffff;
          }
          
          .header {
            background: #1e40af;
            color: #ffffff;
            padding: 16px 20px;
            margin: -8mm -8mm 16px -8mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 0 0 8px 8px;
          }
          
          .header h1 {
            font-size: 24px;
            font-weight: 600;
            margin: 0;
            letter-spacing: -0.025em;
          }
          
          .header p {
            font-size: 14px;
            opacity: 0.9;
            margin: 4px 0 0 0;
            font-weight: 400;
          }
          
          .header img {
            width: 80px;
            height: auto;
            background: #ffffff;
            padding: 6px;
            border-radius: 4px;
          }
          
          .meta-info {
            background: #f8fafc;
            padding: 16px;
            border-radius: 6px;
            border-left: 3px solid #3b82f6;
            margin-bottom: 20px;
          }
          
          .meta-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }
          
          .meta-info .grid div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            font-size: 13px;
          }
          
          .meta-info .grid div span:first-child {
            font-weight: 500;
            color: #1e40af;
          }
          
          .meta-info .grid div span:last-child {
            font-weight: 600;
            color: #0f172a;
          }
          
          .content {
            padding: 0;
          }
          
          .billing-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .billing-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 16px;
            position: relative;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }
          
          .billing-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 3px;
            height: 100%;
            background: #3b82f6;
            border-radius: 3px 0 0 3px;
          }
          
          .billing-card h3 {
            font-size: 12px;
            font-weight: 600;
            color: #1e40af;
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          
          .billing-card p {
            margin: 3px 0;
            font-size: 13px;
            color: #475569;
          }
          
          .billing-card p strong {
            color: #0f172a;
            font-weight: 600;
          }
          
          .section-title {
            font-size: 14px;
            font-weight: 600;
            color: #1e40af;
            margin: 24px 0 12px 0;
            padding-bottom: 6px;
            border-bottom: 2px solid #3b82f6;
            text-transform: uppercase;
            letter-spacing: 0.025em;
          }
          
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
          }
          
          table thead tr {
            background: #1e40af;
            color: #ffffff;
          }
          
          table th {
            padding: 12px 16px;
            text-align: left;
            font-weight: 500;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            border: none;
          }
          
          table tbody tr {
            background-color: #ffffff;
            border-bottom: 1px solid #f1f5f9;
          }
          
          table tbody tr:nth-child(even) {
            background-color: #f8fafc;
          }
          
          table tbody tr:hover {
            background-color: #f1f5f9;
          }
          
          table td {
            padding: 12px 16px;
            text-align: left;
            font-size: 13px;
            color: #475569;
            border: none;
          }
          
          .total-section {
            background: #1e40af;
            color: #ffffff;
            padding: 16px;
            border-radius: 8px;
            margin-top: 16px;
            box-shadow: 0 4px 6px rgba(30, 64, 175, 0.1);
          }
          
          .total-section div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 13px;
            margin-bottom: 6px;
            font-weight: 400;
          }
          
          .total-section .grand-total {
            font-size: 16px;
            font-weight: 600;
            border-top: 1px solid rgba(255, 255, 255, 0.2);
            padding-top: 12px;
            margin-top: 12px;
            margin-bottom: 0;
          }
          
          .footer {
            background: #0f172a;
            color: #e2e8f0;
            padding: 16px;
            font-size: 11px;
            line-height: 1.6;
            margin: 20px -8mm -8mm -8mm;
            border-radius: 8px 8px 0 0;
          }
          
          .footer .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          
          .footer p {
            margin: 4px 0;
          }
          
          .footer p strong {
            color: #60a5fa;
            font-weight: 500;
          }
          
          /* Modern spacing improvements */
          .container > * + * {
            margin-top: 16px;
          }
          
          /* Responsive text sizing */
          @media print {
            .container {
              padding: 4mm;
            }
            
            .header {
              margin: -4mm -4mm 12px -4mm;
            }
            
            .footer {
              margin: 16px -4mm -4mm -4mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header Section -->
          <div class="header">
            <div>
              <h1>Flight Confirmation</h1>
              <p>Urbane Travel LLP</p>
            </div>
            <img src="${urbaneLogo}" alt="Urbane Logo" />
          </div>

          <!-- Invoice Meta Information -->
          <div class="meta-info">
            <div class="grid">
              <div>
                <span>GDS PNR:</span>
                <span>${gdspnr || "N/A"}</span>
              </div>
              <div>
                <span>Airline PNR:</span>
                <span>${airlinepnr || "N/A"}</span>
              </div>
            </div>
          </div>

          <!-- Billing Information -->
          <div class="content">
            <div class="billing-info">
              <div class="billing-card">
                <h3>Billed By</h3>
                <div>
                  <p><strong>URBANE TRAVEL LLP</strong></p>
                  <p>Basement, N-2, DLF Phase-II</p>
                  <p>Gurugram, Haryana, 122002</p>
                  <p><strong>Email:</strong> accounts@urbanetravels.com</p>
                  <p><strong>GST No:</strong> 06AAGFU7531C2B</p>
                </div>
              </div>
              <div class="billing-card">
                <h3>Billed To</h3>
                <div>
                  <p><strong>${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.First || ""} ${bookingTravelers[0]?.["common_v52_0:BookingTravelerName"]?.Last || ""}</strong></p>
                  <p><strong>Email:</strong> ${bookingTravelers[0]?.["common_v52_0:Email"]?.EmailID || ""}</p>
                  <p><strong>Phone:</strong> ${bookingTravelers[0]?.["common_v52_0:PhoneNumber"]?.Number || ""}</p>
                </div>
              </div>
            </div>

            <!-- Passenger Details Table -->
            <h2 class="section-title">Passenger Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Passenger Type</th>
                </tr>
              </thead>
              <tbody>                          
                ${bookingTravelers.map((traveler) => `
                <tr>
                  <td>${traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}</td>
                  <td>${traveler?.["common_v52_0:Email"]?.EmailID || ""}</td>
                  <td>${traveler?.["common_v52_0:PhoneNumber"]?.Number || ""}</td>
                  <td>${traveler?.TravelerType || ""}</td>
                </tr>
                `).join("")}      
              </tbody>
            </table>

            <!-- Flight Itinerary Table -->
            <h2 class="section-title">Flight Itinerary</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Seat</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""} (${segment?.Origin || ""} → ${segment?.Destination || ""})</td>
                    <td>${getSeatForSegment(segment?.Key, recordData[locatorCode]?.freeSeats, recordData[locatorCode]?.optionalServices)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Flight Schedule Table -->
            <h2 class="section-title">Flight Schedule</h2>
            <table>
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Departure</th>
                  <th>Arrival</th>
                  <th>Duration</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                ${segments
                  .map(
                    (segment) => `
                  <tr>
                    <td>${segment?.Carrier || ""} ${segment?.FlightNumber || ""}</td>
                    <td>${segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : ""}</td>
                    <td>${segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : ""}</td>
                    <td>${segment?.TravelTime || ""} min</td>
                    <td>${segment?.CabinClass || ""}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <!-- Additional Services Table -->
            ${
              optionalServices.length > 0
                ? `
              <h2 class="section-title">Additional Services</h2>
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                  </tr>
                </thead>
                <tbody>
                  ${optionalServices
                    .map(
                      (service) => `
                    <tr>
                      <td>${service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}</td>                     
                    </tr>
                  `,
                    )
                    .join("")}             
                </tbody>
              </table>
            `
                : ""
            }

             <!-- Footer -->
              <div class="footer">
                <div class="grid">
                  <div>
                    <p><strong>For any enquiries, email us on:</strong> accounts@urbanetravels.com</p>
                    <p><strong>Or call us on:</strong> +91 98765 43210</p>
                  </div>
                  <div>
                    <p><strong>OUTSTANDINGS:</strong> We reserve the right to charge interest @ 24% per annum on all outstanding overdue accounts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </body>
      </html>`;

    // Create a div element
    const element = document.createElement("div");
    element.innerHTML = htmlContent;

    // Generate PDF as Blob
    const pdfBlob = await html2pdf()
      .set({
        margin: 2,
        filename: `pnr_confirmation_${bookingTravelers[0]?.FirstName}_${locatorCode || "unknown"}.pdf`,
        image: { type: "jpeg", quality: 1 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(element)
      .outputPdf("blob"); // <-- return Blob instead of saving

    const staff = JSON.parse(localStorage.getItem("staffInfo") || "{}");
    const userType = "staff"
    const userId = staff.staffId;
    if (!staff?.staffId) {
      toast.error("Staff information not found. Please log in again.");
      return;
    }
    console.log(pdfBlob)      
    try {
        const formData = new FormData();
        // Attach the PDF blob
        formData.append("pdf", pdfBlob, `flight_invoice_${bookingTravelers[0]?.FirstName}.pdf`);
        // Attach email as a separate field
        formData.append("email", email);
        console.log("FormData keys:", [...formData.keys()]); // Debug to check
        const url = `${API_URL}/bookings/staff/${staff?.staffId}/${email}/sendFlightInvoiceToClient`
        console.log(`Sending request to: ${url}`)
        const config = {
          withCredentials: true,
          headers: {
            // "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("accessToken") || ""}`,
          },
        };
        console.log("Axios request config:", config)
        const response = await axios.post(url, formData, config)
        console.log("RESPONSE:", response.data)
        setEmailModalOpen(false)
        console.log("Email sent response:", response.data);
    } catch (error) {
      console.error("Error sending flight invoice PDF:", error.response?.data || error.message);
    } finally {
      setIsSendingToClient(false);
    }      
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pt-16 print:bg-white">
      {successMessage && (
        <div className="fixed top-4 right-4 bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {successMessage}
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in z-50 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          {error}
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Booking Confirmed!</h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Your flight reservation has been successfully processed.
              {universalRecords.reduce((acc, record) => acc + (recordData[record?.LocatorCode]?.bookingTravelers?.length || 0), 0)} traveler(s) confirmed.
            </p>
          </div>     

          {universalRecordsByDB && universalRecords.map((record, recordIndex) => {
            const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
            const airReservationLocatorCode = record?.["air:AirReservation"]?.LocatorCode
            const locatorCode = record?.LocatorCode
            const supplierlocatorCode =
              record?.["air:AirReservation"]?.["common_v52_0:SupplierLocator"].SupplierLocatorCode || "N/A"
            const data = recordData[locatorCode] || {}
            const {
              airReservations = [],
              bookingTravelers = [],
              airlinepnr = "N/A",
              formOfPayment = null,
              optionalServices = [],
              optionalServiceTotal = null,
              isCancelled = false,
              isCancelling = false,
            } = data
            const dataByDB = recordDataByDB[gdspnr] || {}
            const {
              airReservationsByDB = [],
              bookingTravelersByDB  = [],
              airlinepnrByDB  = "N/A",
              formOfPaymentByDB  = null,
              optionalServicesByDB  = [],
              optionalServiceTotalByDB  = null,
              isCancelledByDB  = false,
              isCancellingByDB  = false,
              UploadImageDocumentUrlByDB,
            } = dataByDB 
            console.log("recordDataByDB[gdspnr]?.UploadImageDocumentUrl ",UploadImageDocumentUrlByDB)

            return bookingTravelers.map((traveler, travelerIndex) => {
              const segments = airReservations.reduce((acc, reservation) => {
                const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
                  ? reservation["air:AirSegment"]
                  : reservation?.["air:AirSegment"]
                    ? [reservation["air:AirSegment"]]
                    : []
                return [...acc, ...reservationSegments]
              }, [])
              const freeSeats = traveler?.['common_v52_0:AirSeatAssignment'];
              return (
                <div
                  key={`${recordIndex}-${travelerIndex}`}
                  className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
                >
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex items-center gap-4">
                        <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
                        <div>
                          <h2 className="text-2xl font-bold">Flight Confirmation</h2>
                          <p className="text-blue-100">Booking Reference</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                          <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
                          <p className="text-xl font-bold">{gdspnr}</p>
                          <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
                          <p className="text-lg font-bold">{airlinepnr}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {tickets[airReservationLocatorCode]?.length > 0 && (
                    <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
                      <div className="flex flex-col justify-between items-end">
                        <div className="flex items-center">
                          <div>
                            <h2 className="text-2xl font-bold">Ticket Number</h2>
                            {tickets[airReservationLocatorCode].map((ticket, index) => (
                              <p key={index} className="text-blue-100">
                                {ticket}
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                 {bookingContext?.productionInfo &&
                  (<div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Building className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <User className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Corporate Staff</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.name || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Corporate Email</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.email || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Building className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Production</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.productionInfo?.productionName || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Briefcase className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Project</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.project?.name || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {bookingContext.productionInfo?.GST && (
                    <div className="mt-6 space-y-4 border-t pt-4">
                      <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Number</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstNumber || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Building className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Company Name</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstCompanyName || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Address</p>
                          <p className="font-semibold text-slate-800">
                            {bookingContext.productionInfo.GST.gstAddress}, {bookingContext.productionInfo.GST.gstArea}, {bookingContext.productionInfo.GST.gstCity} - {bookingContext.productionInfo.GST.gstPostalCode}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Email</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstEmail || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Phone</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstPhoneNumber || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  </div>)}

                  <div className="p-8 space-y-8">
                    <div className="bg-slate-50 rounded-2xl p-6">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <User className="w-5 h-5 text-slate-500" />
                            <div>
                              <p className="text-sm text-slate-500">Full Name</p>
                              <p className="font-semibold text-slate-800">
                                {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
                                {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
                                {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <Phone className="w-5 h-5 text-slate-500" />
                            <div>
                              <p className="text-sm text-slate-500">Contact Number</p>
                              <p className="font-semibold text-slate-800">
                                {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <Mail className="w-5 h-5 text-slate-500" />
                            <div>
                              <p className="text-sm text-slate-500">Email Address</p>
                              <p className="font-semibold text-slate-800">
                                {traveler?.["common_v52_0:Email"]?.EmailID}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <CreditCard className="w-5 h-5 text-slate-500" />
                            <div>
                              <p className="text-sm text-slate-500">Passenger Type</p>
                              <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                   
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <Plane className="w-5 h-5 text-indigo-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
                      </div>

                      <div className="space-y-4">
                        {segments.map((segment, segIndex) => (
                          <div
                            key={segIndex}
                            className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
                          >
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
                                  <img
                                    src={
                                      getAirlineLogo(segment?.Carrier) ||
                                      "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                    }
                                    alt={`${segment?.Carrier}`}
                                    className="object-contain"
                                    onError={(e) => {
                                      e.target.src =
                                        "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                    }}
                                  />
                                </div>
                                <div>
                                  <p className="text-lg font-bold text-slate-800">
                                    {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                                  </p>
                                  <p className="text-slate-600">
                                    {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
                                  </p>
                                </div>
                              </div>

                              <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
                                <p className="text-sm text-slate-500">Seat</p>
                                <p className="font-semibold text-slate-800">
                                  {getSeatForSegment(segment?.Key, freeSeats, data.optionalServices)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                          <Clock className="w-5 h-5 text-emerald-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full bg-white rounded-xl border border-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {segments.map((segment, segIndex) => (
                              <tr key={segIndex} className="hover:bg-slate-50">
                                <td className="px-6 py-4">
                                  <div className="font-semibold text-slate-800">
                                    {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                  {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                  {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
                                </td>
                                <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
                                <td className="px-6 py-4">
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                    {segment?.CabinClass || "N/A"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-emerald-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
                      </div>

                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Base Price</p>
                          <p className="text-xl font-bold text-slate-800">
                            {airReservations[0]?.["air:AirPricingInfo"]?.BasePrice || "N/A"}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                          <p className="text-xl font-bold text-slate-800">
                            {airReservations[0]?.["air:AirPricingInfo"]?.Taxes || "N/A"}
                          </p>
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-emerald-200">
                          <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                          <p className="text-2xl font-bold text-emerald-600">
                            {airReservations[0]?.["air:AirPricingInfo"]?.TotalPrice || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {optionalServices.length > 0 && (
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <CreditCard className="w-5 h-5 text-purple-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                          <table className="w-full">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
                                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Price</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              {optionalServices.map((service, idx) => (
                                <tr key={idx} className="hover:bg-slate-50">
                                  <td className="px-6 py-4 text-slate-800">
                                    {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
                                  </td>
                                  <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                    {service?.TotalPrice || "N/A"}
                                  </td>
                                </tr>
                              ))}
                              <tr className="bg-slate-50 font-semibold">
                                <td className="px-6 py-4 text-slate-800">Total Services</td>
                                <td className="px-6 py-4 text-right text-slate-800">
                                  {optionalServiceTotal?.TotalPrice || "N/A"}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>                                 

                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 mx-8 border border-purple-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Plus className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Add Charges</h3>
                    </div>

                    <div className="space-y-4">
                      {bookingTravelers.map((traveler, travelerIndex) => {
                        const travelerType = traveler?.TravelerType || "ADT"
                        const pricingInfo = airReservations.reduce((found, reservation) => {
                          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                            ? reservation["air:AirPricingInfo"]
                            : reservation?.["air:AirPricingInfo"]
                              ? [reservation["air:AirPricingInfo"]]
                              : []
                          return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
                        }, null)
                        const baseAmount = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
                        const category = `flight_${pricingInfo.Key}`
                        const label = `Flight Price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`
                        
                        const pricingInfoByDB = airReservationsByDB.reduce((found, reservation) => {
                          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                            ? reservation["air:AirPricingInfo"]
                            : reservation?.["air:AirPricingInfo"]
                              ? [reservation["air:AirPricingInfo"]]
                              : []
                          return found || pricingInfos.find(p => p?.PassengerTypeList.find((pt) =>  pt?.Code === travelerType && pt.BookingTravelerRef === traveler?.Key))
                        }, null)
                        const sellPrice = pricingInfoByDB?.SellPrice || 0
                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Plane}
                            locatorCode={locatorCode}
                            sellPrice={sellPrice}/>        
                          )
                      })}

                      {optionalServices.map((service, idx) => {
                        const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                        const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
                        const category = `optional_${service.Key || idx}`
                        const matchedOptionalService = optionalServicesByDB.find((opDb) => opDb.Key === service?.Key);
                        // console.log("matchedOptionalService ", matchedOptionalService);
                        const sellPrice =  matchedOptionalService?.SellPrice || 0
                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Gift}
                            locatorCode={locatorCode}
                            sellPrice={sellPrice}/>      
                          )
                        })}
                    </div>

                    <button
                      onClick={() => handleSaveMarkup(locatorCode)}
                      disabled={isSaving[locatorCode] || isMarkupSaved[locatorCode]}
                      className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {isSaving[locatorCode] ? "Saving..." : "Save Settings"}
                    </button>

                    {isMarkupSaved[locatorCode] && (
                      <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                            <Award className="w-4 h-4 text-purple-600" />
                          </div>
                          <h4 className="text-lg font-semibold text-slate-800">Upload Supporting Document</h4>
                        </div>
                        <div className="flex flex-col md:flex-row gap-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(locatorCode, e)}
                            disabled={uploadedImages[locatorCode]}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                          <button
                            onClick={() => handleUploadImage(locatorCode)}
                            disabled={isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]}
                            className={`px-6 py-2 text-white rounded-md transition ${
                              isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-purple-600 hover:bg-purple-700'
                            }`}
                          >
                            {isUploading[locatorCode] ? 'Uploading...' : 'Upload Image'}
                          </button>
                        </div>
                        {/* {uploadedImages[locatorCode] && (
                          <div className="mt-4">
                            <p className="text-sm text-green-600 mb-2">
                              Image uploaded to: {uploadedImages[locatorCode]}
                            </p>
                            <img
                              src={uploadedImages[locatorCode]}
                              alt="Uploaded Document"
                              className="max-w-full h-auto rounded-md border border-gray-200"
                              onError={(e) => {
                                e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
                              }}
                            />
                          </div>
                        )} */}
                         {(uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB) && (
                            <div className="mt-4">
                              <p className="text-sm text-green-600 mb-2">
                                Image uploaded to: {uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB}
                              </p>
                              <img
                                src={uploadedImages[locatorCode] || recordDataByDB[gdspnr]?.UploadImageDocumentUrlByDB}
                                alt="Uploaded Document"
                                className="max-w-full h-auto rounded-md border border-gray-200"
                                onError={(e) => {
                                  e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
                                }} />
                            </div>
                          )}
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50 p-6 print:hidden">
                    <div className="flex flex-wrap gap-4 justify-center">              
                      <button
                        onClick={() =>
                        generateFlightInvoicePDF(
                          recordData,
                          locatorCode,
                          bookingTravelers,
                          segments,
                          gdspnr,
                          airlinepnr,
                          airReservations,
                          optionalServices,
                          optionalServiceTotal,
                        )}
                        disabled={!uploadedImages[locatorCode]}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`} >
                        <Download className="w-5 h-5" />
                       Download PDF
                      </button>

                        <button
                            onClick={() =>
                              generateFlightInvoicePDFNoPrice(
                                recordData,
                                locatorCode,
                                bookingTravelers,
                                segments,
                                gdspnr,
                                airlinepnr,
                                optionalServices,
                              )
                            }
                            disabled={!uploadedImages[locatorCode]}
                            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}`}                        
                            >
                            <Download className="w-5 h-5" />
                            Download PDF (No Price)
                        </button>
                                     
                      <button
                      onClick={() => handleSendToWhatsAppGroup(locatorCode)}
                      disabled={isSendingWhatsApp[locatorCode] || !uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${isSendingWhatsApp[locatorCode] || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
                    >
                      <Share2 className="w-5 h-5" />
                      Send to WhatsApp Group
                    </button>

                    <button
                      onClick={handlePrintTicket}
                      disabled={!uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-slate-600 hover:bg-slate-700"}`}
                    >
                      <Printer className="w-5 h-5" />
                      Print Ticket
                    </button>

                    <button
                      onClick={() => handleAirTicketing(locatorCode)}
                      disabled={isGenerating[locatorCode] || !uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                        isGenerating[locatorCode] || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
                      }`}
                    >
                      {isGenerating[locatorCode] ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Plane className="w-5 h-5" />
                      )}
                      {isGenerating[locatorCode] ? "Generating..." : "Generate Ticket"}
                    </button>
                      
                      {/*   <button
                          onClick={() => handleSendEmail(true)}
                            disabled={!uploadedImages[locatorCode]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-yellow-600 hover:bg-yellow-700"}`}
                        >
                          <Mail className="w-5 h-5" />
                          <span className="font-semibold">Send CSV Email To Accounts</span>
                        </button> */}

                        <button
                            onClick={() =>
                              sendFlightInvoicePDF(
                                recordData,
                                locatorCode,
                                bookingTravelers,
                                segments,
                                gdspnr,
                                airlinepnr,
                                airReservations,
                                optionalServices,
                                optionalServiceTotal,                              
                               )
                            }
                            disabled={isSendingInvoice[locatorCode] || !uploadedImages[locatorCode]}
                            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${isSendingInvoice[locatorCode] || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700"}`}                        
                            >
                            <FileText className="w-5 h-5" />
                            Send PDF Email To Accounts
                        </button>

                        <button
                          onClick={() => {
                            setModalData({
                              recordData,
                              locatorCode,
                              bookingTravelers,
                              segments,
                              gdspnr,
                              airlinepnr,
                              optionalServices,
                            })
                            setEmailModalOpen(true)
                          }}
                          disabled={!uploadedImages[locatorCode]}
                          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                            !uploadedImages[locatorCode]
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-teal-600 hover:bg-teal-700"
                          }`}
                        >
                          <FileText className="w-5 h-5" />
                          Send PDF Email To Client
                        </button>
                      
                    <div className="relative group">
                      <button
                        onClick={() => handleAirCancelTicketingReq(locatorCode)}
                        disabled={isCancelled || isCancelling || !uploadedImages[locatorCode]}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          isCancelled || isCancelling || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
                        }`}
                      >
                        {isCancelling ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <XCircle className="w-5 h-5" />
                        )}
                        {isCancelling ? "Cancelling..." : "Cancel Booking"}
                      </button>

                      {isCancelled && (
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
                          <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
                            Booking already cancelled
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                          </div>
                        </div>
                      )}
                    </div>
                    </div>
                  </div>
                </div>
              )
            })
          })}
          <div className="text-center mt-12 print:hidden">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-lg transition-colors duration-200 group"
            >
              <MapPin className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>

      {/* Send Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl max-w-md w-full p-8 shadow-2xl border border-indigo-100 transform animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">
                Send PDF via Email
              </h2>
              <button
                onClick={() => setEmailModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors duration-200"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-3">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-indigo-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-300 bg-white/80"
                placeholder="Enter email address"
              />
            </div>         
            <div className="flex gap-4">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all duration-300 font-semibold"
              >
                Cancel
              </button>
             <button
              onClick={() =>
                sendFlightInvoicePDFToClient(
                  modalData?.recordData,
                  modalData?.locatorCode,
                  modalData?.bookingTravelers,
                  modalData?.segments,
                  modalData?.gdspnr,
                  modalData?.airlinepnr,
                  modalData?.optionalServices
                )
              }
              disabled={isSendingToClient}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-2xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold disabled:bg-indigo-400"
            >
              <Mail className="w-4 h-4" />
              {isSendingToClient ? "Sending..." : "Send"}
            </button>

            </div>
          </div>
        </div>
      )}
    </div>
  )
}


            {/* {universalRecords.map((record, recordIndex) => {
            const locatorCode = record?.LocatorCode
            const data = recordData[locatorCode] || {}
            const { airReservations = [], bookingTravelers = [], airlinepnr = "N/A", formOfPayment = null, optionalServices = [], optionalServiceTotal = null, isCancelled = false, isCancelling = false } = data
            const gdspnr = record?.["universal:ProviderReservationInfo"]?.LocatorCode || "N/A"
            const segments = airReservations.reduce((acc, reservation) => {
              const reservationSegments = Array.isArray(reservation?.["air:AirSegment"])
                ? reservation["air:AirSegment"]
                : reservation?.["air:AirSegment"]
                  ? [reservation["air:AirSegment"]]
                  : []
              return [...acc, ...reservationSegments]
            }, [])
            const airReservationLocatorCode = airReservations[0]?.LocatorCode || ''

            return (
              <div
                key={recordIndex}
                className="bg-white rounded-3xl shadow-xl mb-8 overflow-hidden border border-slate-200 print:shadow-none print:border-none print:mb-4"
              >
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <img src={urbaneLogo || "/placeholder.svg"} alt="Urbane Logo" className="h-12 w-auto" />
                      <div>
                        <h2 className="text-2xl font-bold">Flight Confirmation</h2>
                        <p className="text-blue-100">Booking Reference</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                        <p className="text-sm text-blue-100 mb-1">GDS PNR</p>
                        <p className="text-xl font-bold">{gdspnr}</p>
                        <p className="text-sm text-blue-100 mb-1 mt-2">Airline PNR</p>
                        <p className="text-lg font-semibold">{airlinepnr}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Building className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800">Corporate & Project Information</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <User className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Corporate Staff</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.name || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Corporate Email</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.staffInfo?.email || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Building className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Production</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.productionInfo?.productionName || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Briefcase className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">Project</p>
                          <p className="font-semibold text-slate-800">{bookingContext?.project?.name || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {bookingContext.productionInfo?.GST && (
                    <div className="mt-6 space-y-4 border-t pt-4">
                      <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Number</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstNumber || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Building className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Company Name</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstCompanyName || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Address</p>
                          <p className="font-semibold text-slate-800">
                            {bookingContext.productionInfo.GST.gstAddress}, {bookingContext.productionInfo.GST.gstArea}, {bookingContext.productionInfo.GST.gstCity} - {bookingContext.productionInfo.GST.gstPostalCode}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Email</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstEmail || "N/A"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="text-sm text-slate-500">GST Phone</p>
                          <p className="font-semibold text-slate-800">{bookingContext.productionInfo.GST.gstPhoneNumber || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {tickets[locatorCode]?.length > 0 && (
                  <div className="bg-gradient-to-r from-blue-300 to-indigo-400 text-white px-8 py-2">
                    <div className="flex flex-col justify-between items-end">
                      <div className="flex items-center">
                        <div>
                          <h2 className="text-2xl font-bold">Ticket Number</h2>
                          {tickets[locatorCode].map((ticket, index) => (
                            <p key={index} className="text-blue-100">
                              {ticket}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-8 space-y-8">
                  <div className="space-y-6">
                    {bookingTravelers.map((traveler, travelerIndex) => {
                      const travelerType = traveler?.TravelerType || "ADT"
                      const pricingInfo = airReservations.reduce((found, reservation) => {
                        const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                          ? reservation["air:AirPricingInfo"]
                          : reservation?.["air:AirPricingInfo"]
                            ? [reservation["air:AirPricingInfo"]]
                            : []
                        return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
                      }, null)
                      const basePrice = parseFloat(pricingInfo?.BasePrice?.replace("INR", "") || 0)
                      const taxes = parseFloat(pricingInfo?.Taxes?.replace("INR", "") || 0)
                      const totalPrice = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
                      const flightCategory = `flight_${pricingInfo.Key}`
                      const flightSell = markupData[locatorCode]?.[flightCategory] ?? 0

                      return (
                        <div key={travelerIndex} className="bg-slate-50 rounded-2xl p-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-blue-600" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-800">Passenger Information</h3>
                          </div>

                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                <User className="w-5 h-5 text-slate-500" />
                                <div>
                                  <p className="text-sm text-slate-500">Full Name</p>
                                  <p className="font-semibold text-slate-800">
                                    {traveler?.["common_v52_0:BookingTravelerName"]?.Prefix || ""}{" "}
                                    {traveler?.["common_v52_0:BookingTravelerName"]?.First || ""}{" "}
                                    {traveler?.["common_v52_0:BookingTravelerName"]?.Last || ""}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <Phone className="w-5 h-5 text-slate-500" />
                                <div>
                                  <p className="text-sm text-slate-500">Contact Number</p>
                                  <p className="font-semibold text-slate-800">
                                    {traveler?.["common_v52_0:PhoneNumber"]?.Number || "N/A"}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div className="flex items-center gap-3">
                                <Mail className="w-5 h-5 text-slate-500" />
                                <div>
                                  <p className="text-sm text-slate-500">Email Address</p>
                                  <p className="font-semibold text-slate-800">
                                    {traveler?.["common_v52_0:Email"]?.EmailID || "N/A"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <CreditCard className="w-5 h-5 text-slate-500" />
                                <div>
                                  <p className="text-sm text-slate-500">Passenger Type</p>
                                  <p className="font-semibold text-slate-800">{traveler?.TravelerType || "N/A"}</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="mt-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
                            <div className="flex items-center gap-3 mb-6">
                              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                                <CreditCard className="w-5 h-5 text-emerald-600" />
                              </div>
                              <h3 className="text-2xl font-bold text-slate-800">Pricing Details</h3>
                            </div>
                            <div className="grid md:grid-cols-4 gap-6">
                              <div className="bg-white rounded-xl p-4 border border-emerald-200">
                                <p className="text-sm text-slate-500 mb-1">Base Price</p>
                                <p className="text-xl font-bold text-slate-800">
                                  INR{basePrice.toFixed(2)}
                                </p>
                              </div>
                              <div className="bg-white rounded-xl p-4 border border-emerald-200">
                                <p className="text-sm text-slate-500 mb-1">Taxes & Fees</p>
                                <p className="text-xl font-bold text-slate-800">
                                  INR{taxes.toFixed(2)}
                                </p>
                              </div>
                              <div className="bg-white rounded-xl p-4 border border-emerald-200">
                                <p className="text-sm text-slate-500 mb-1">Total Purchase</p>
                                <p className="text-2xl font-bold text-emerald-600">
                                  INR{totalPrice.toFixed(2)}
                                </p>
                              </div>
                              <div className="bg-white rounded-xl p-4 border border-emerald-200">
                                <p className="text-sm text-slate-500 mb-1">Total Sell</p>
                                <p className="text-2xl font-bold text-emerald-600">
                                  INR{flightSell.toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Plus className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Add Charges</h3>
                    </div>

                    <div className="space-y-4">
                      {bookingTravelers.map((traveler, travelerIndex) => {
                        const travelerType = traveler?.TravelerType || "ADT"
                        const pricingInfo = airReservations.reduce((found, reservation) => {
                          const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                            ? reservation["air:AirPricingInfo"]
                            : reservation?.["air:AirPricingInfo"]
                              ? [reservation["air:AirPricingInfo"]]
                              : []
                          return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
                        }, null)
                        const baseAmount = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
                        const category = `flight_${pricingInfo.Key}`
                        const label = `Flight Price for ${traveler["common_v52_0:BookingTravelerName"]?.First || ""} ${traveler["common_v52_0:BookingTravelerName"]?.Last || ""}`

                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Plane}
                            locatorCode={locatorCode}
                          />
                        )
                      })}

                      {optionalServices.map((service, idx) => {
                        const baseAmount = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                        const label = service["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "Additional Service"
                        const category = `optional_${service.Key || idx}`

                        return (
                          <MarkupInput
                            key={category}
                            label={label}
                            category={category}
                            baseAmount={baseAmount}
                            icon={Gift}
                            locatorCode={locatorCode}
                          />
                        )
                      })}
                    </div>

                    <button
                      onClick={() => handleSaveMarkup(locatorCode)}
                      disabled={isLoading || isMarkupSaved[locatorCode]}
                      className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 rounded-lg transition duration-300 flex items-center justify-center"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {isLoading ? "Saving..." : "Save Settings"}
                    </button>

                    {isMarkupSaved[locatorCode] && (
                      <div className="mt-4 bg-white rounded-xl p-6 border border-purple-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                            <Award className="w-4 h-4 text-purple-600" />
                          </div>
                          <h4 className="text-lg font-semibold text-slate-800">Upload Supporting Document</h4>
                        </div>
                        <div className="flex flex-col md:flex-row gap-4">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(locatorCode, e)}
                            disabled={uploadedImages[locatorCode]}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                          <button
                            onClick={() => handleUploadImage(locatorCode)}
                            disabled={isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]}
                            className={`px-6 py-2 text-white rounded-md transition ${
                              isUploading[locatorCode] || !imageFiles[locatorCode] || uploadedImages[locatorCode]
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-purple-600 hover:bg-purple-700'
                            }`}
                          >
                            {isUploading[locatorCode] ? 'Uploading...' : 'Upload Image'}
                          </button>
                        </div>
                        {uploadedImages[locatorCode] && (
                          <div className="mt-4">
                            <p className="text-sm text-green-600 mb-2">
                              Image uploaded to: {uploadedImages[locatorCode]}
                            </p>
                            <img
                              src={uploadedImages[locatorCode]}
                              alt="Uploaded Document"
                              className="max-w-full h-auto rounded-md border border-gray-200"
                              onError={(e) => {
                                e.target.src = "/placeholder.svg?height=200&width=200&text=Image+Not+Found"
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border-2 border-orange-200">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="text-lg font-semibold text-gray-700">Subtotal (Purchase)</div>
                        <div className="text-xl font-semibold text-gray-800">
                          ₹
                          {formatPrice(
                            bookingTravelers.reduce((travelerSum, traveler) => {
                              const travelerType = traveler?.TravelerType || "ADT";
                              const pricingTotal = airReservations.reduce((resSum, reservation) => {
                                const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                                  ? reservation["air:AirPricingInfo"]
                                  : reservation?.["air:AirPricingInfo"]
                                  ? [reservation["air:AirPricingInfo"]]
                                  : [];
                                return (
                                  resSum +
                                  pricingInfos.reduce(
                                    (pSum, pInfo) =>
                                      pSum + parseFloat(pInfo?.TotalPrice?.replace("INR", "") || 0),
                                    0
                                  )
                                );
                              }, 0);
                              const optionalTotal = optionalServices.reduce(
                                (optSum, service) =>
                                  optSum + parseFloat(service?.TotalPrice?.replace("INR", "") || 0),
                                0
                              );
                              return travelerSum + pricingTotal + optionalTotal;
                            }, 0)
                          )}
                        </div>
                      </div>

                      <div className="border-t border-orange-200 pt-2">
                        <div className="flex justify-between items-center">
                          <div className="font-bold text-xl text-gray-800">Final Total (Sell)</div>
                          <div className="text-3xl font-bold text-orange-600">₹{formatPrice(bookingTravelers.reduce((sum, traveler) => {
                            const travelerType = traveler?.TravelerType || "ADT"
                            const pricingInfo = airReservations.reduce((found, reservation) => {
                              const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
                                ? reservation["air:AirPricingInfo"]
                                : reservation?.["air:AirPricingInfo"]
                                  ? [reservation["air:AirPricingInfo"]]
                                  : []
                              return found || pricingInfos.find(p => p?.["air:PassengerType"]?.Code === travelerType)
                            }, null)
                            const base = parseFloat(pricingInfo?.TotalPrice?.replace("INR", "") || 0)
                            const category = `flight_${pricingInfo.Key}`
                            const sell = markupData[locatorCode]?.[category] ?? base
                            return sum + sell
                          }, 0) + optionalServices.reduce((sum, service) => {
                            const category = `optional_${service.Key || optionalServices.indexOf(service)}`
                            const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                            return sum + sell
                          }, 0))}</div>
                        </div>
                      </div>
                    </div>                                
                  </div>                           

                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Plane className="w-5 h-5 text-indigo-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
                    </div>

                    <div className="space-y-4">
                      {segments.map((segment, segIndex) => (
                        <div
                          key={segIndex}
                          className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
                        >
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
                                <img
                                  src={
                                    getAirlineLogo(segment?.Carrier) ||
                                    "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                  }
                                  alt={`${segment?.Carrier}`}
                                  className="object-contain"
                                  onError={(e) => {
                                    e.target.src =
                                      "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                  }}
                                />
                              </div>
                              <div>
                                <p className="text-lg font-bold text-slate-800">
                                  {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                                </p>
                                <p className="text-slate-600">
                                  {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
                                </p>
                              </div>
                            </div>

                            <div className="bg-white rounded-lg px-4 py-2 border border-blue-200">
                              <p className="text-sm text-slate-500">Seat</p>
                              <p className="font-semibold text-slate-800">
                                {getSeatForSegment(segment?.Key, data.freeSeats, data.optionalServices)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                        <Clock className="w-5 h-5 text-emerald-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-800">Flight Schedule</h3>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full bg-white rounded-xl border border-slate-200">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Flight</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Departure</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Arrival</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Duration</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Class</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {segments.map((segment, segIndex) => (
                            <tr key={segIndex} className="hover:bg-slate-50">
                              <td className="px-6 py-4">
                                <div className="font-semibold text-slate-800">
                                  {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-slate-600">
                                {segment?.DepartureTime ? new Date(segment.DepartureTime).toLocaleString() : "N/A"}
                              </td>
                              <td className="px-6 py-4 text-slate-600">
                                {segment?.ArrivalTime ? new Date(segment.ArrivalTime).toLocaleString() : "N/A"}
                              </td>
                              <td className="px-6 py-4 text-slate-600">{segment?.TravelTime || "N/A"} min</td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                  {segment?.CabinClass || "N/A"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {optionalServices.length > 0 && (
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-purple-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Additional Services</h3>
                      </div>

                      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Service</th>
                              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Purchase Price</th>
                              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-700">Sell Price</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {optionalServices.map((service, idx) => {
                              const base = parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                              const category = `optional_${service.Key || idx}`
                              const sell = markupData[locatorCode]?.[category] ?? base
                              return (
                                <tr key={idx} className="hover:bg-slate-50">
                                  <td className="px-6 py-4 text-slate-800">
                                    {service?.["common_v52_0:ServiceInfo"]?.["common_v52_0:Description"] || "N/A"}
                                  </td>
                                  <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                    {service?.TotalPrice || "N/A"}
                                  </td>
                                  <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                    INR{sell.toFixed(2)}
                                  </td>
                                </tr>
                              )
                            })}
                            <tr className="bg-slate-50 font-semibold">
                              <td className="px-6 py-4 text-slate-800">Total Services</td>
                              <td className="px-6 py-4 text-right text-slate-800">
                                {optionalServiceTotal?.TotalPrice || "N/A"}
                              </td>
                              <td className="px-6 py-4 text-right text-slate-800">
                                INR{optionalServices.reduce((sum, service) => {
                                  const category = `optional_${service.Key || optionalServices.indexOf(service)}`
                                  const sell = markupData[locatorCode]?.[category] ?? parseFloat(service.TotalPrice?.replace("INR", "") || 0)
                                  return sum + sell
                                }, 0).toFixed(2)}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-slate-50 p-6 print:hidden">
                  <div className="flex flex-wrap gap-4 justify-center">
                    <button
                        onClick={() =>
                          generateFlightInvoicePDF(
                            recordData,
                            locatorCode,
                            bookingTravelers[0] || {},
                            segments,
                            gdspnr,
                            airlinepnr,
                            airReservations,
                            optionalServices,
                            optionalServiceTotal,
                          )
                        }
                        disabled={!uploadedImages[locatorCode]}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        <Download className="w-5 h-5" />
                         Download Accountant Copy
                     </button>

                    <button onClick={() =>
                      generateFlightInvoicePDFNoPrice(
                        recordData,
                        locatorCode,
                        bookingTravelers[0] || {},
                        segments,
                        gdspnr,
                        airlinepnr,
                      )
                    }
                        disabled={!uploadedImages[locatorCode]}
                        className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
                      >
                        <Download className="w-5 h-5" />
                          Download Client Copy
                    </button>

                    <button
                      onClick={() => handleGenerateClientPDF(locatorCode)}
                      disabled={!uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
                    >
                      <Download className="w-5 h-5" />
                      Download Client Copy
                    </button>

                    <button
                      onClick={() => handleGenerateAccountantPDF(locatorCode)}
                      disabled={!uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"}`}
                    >
                      <Download className="w-5 h-5" />
                      Download Accountant Copy
                    </button>

                    <button
                      onClick={() => handleSendToWhatsAppGroup(locatorCode)}
                      disabled={!uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
                    >
                      <Share2 className="w-5 h-5" />
                      Send to WhatsApp Group
                    </button>

                    <button
                      onClick={handlePrintTicket}
                      disabled={!uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${!uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-slate-600 hover:bg-slate-700"}`}
                    >
                      <Printer className="w-5 h-5" />
                      Print Ticket
                    </button>

                    <button
                      onClick={() => handleAirTicketing(locatorCode)}
                      disabled={isGenerating[locatorCode] || !uploadedImages[locatorCode]}
                      className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                        isGenerating[locatorCode] || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
                      }`}
                    >
                      {isGenerating[locatorCode] ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Plane className="w-5 h-5" />
                      )}
                      {isGenerating[locatorCode] ? "Generating..." : "Generate Ticket"}
                    </button>

                    <div className="relative group">
                      <button
                        onClick={() => handleAirCancelTicketingReq(locatorCode)}
                        disabled={isCancelled || isCancelling || !uploadedImages[locatorCode]}
                        className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl ${
                          isCancelled || isCancelling || !uploadedImages[locatorCode] ? "bg-slate-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
                        }`}
                      >
                        {isCancelling ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <XCircle className="w-5 h-5" />
                        )}
                        {isCancelling ? "Cancelling..." : "Cancel Booking"}
                      </button>

                      {isCancelled && (
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 hidden group-hover:block">
                          <div className="bg-slate-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap">
                            Booking already cancelled
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })} */}     // <!-- Total Section -->
            // <div class="total-section">
            //   ${(() => {
            //     const travelerType = traveler?.TravelerType || "ADT"
            //     let pricingInfo = null
            //     for (const reservation of airReservations) {
            //       const pricingInfos = Array.isArray(reservation?.["air:AirPricingInfo"])
            //         ? reservation["air:AirPricingInfo"]
            //         : reservation?.["air:AirPricingInfo"]
            //           ? [reservation["air:AirPricingInfo"]]
            //           : []
            //       pricingInfo = pricingInfos.find((p) => p?.["air:PassengerType"].Code === travelerType)
            //       if (pricingInfo) break
            //     }
            //     return `
            //       <div>
            //         <span>Total Amount</span>
            //         <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
            //       </div>
            //       <div>
            //         <span>No. of Travellers</span>
            //         <span>1</span>
            //       </div>
            //       <div class="grand-total">
            //         <span>Grand Total</span>
            //         <span>${pricingInfo?.TotalPrice || "INR0.00"}</span>
            //       </div>
            //     `
            //   })()}
            // </div>
             {/* <div>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <Plane className="w-5 h-5 text-indigo-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800">Flight Itinerary</h3>
                      </div>

                      <div className="space-y-4">
                        {segments.map((segment, segIndex) => (
                          <div
                            key={segIndex}
                            className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100"
                          >
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-blue-200 overflow-hidden">
                                  <img
                                    src={
                                      getAirlineLogo(segment?.Carrier) ||
                                      "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                    }
                                    alt={`${segment?.Carrier}`}
                                    className="object-contain"
                                    onError={(e) => {
                                      e.target.src =
                                        "/placeholder.svg?height=40&width=40&text=" + (segment?.Carrier || "AL")
                                    }}
                                  />
                                </div>
                                <div>
                                  <p className="text-lg font-bold text-slate-800">
                                    {segment?.Carrier || "N/A"} {segment?.FlightNumber || "N/A"}
                                  </p>
                                  <p className="text-slate-600">
                                    {segment?.Origin || "N/A"} → {segment?.Destination || "N/A"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div> */}
